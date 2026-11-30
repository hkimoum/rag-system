import json
import logging
from collections.abc import AsyncIterator

from fastapi import APIRouter, FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel

from rag_system.agent.agent import agent

logger = logging.getLogger(__name__)

app = FastAPI()
router = APIRouter(prefix="/api", tags=["chat"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["x-vercel-ai-ui-message-stream"],
)


class ChatRequest(BaseModel):
    messages: list[dict]  # UI messages from useChat


def last_user_text(messages: list[dict]) -> str:
    for m in reversed(messages):
        if m.get("role") == "user":
            return "".join(p.get("text", "") for p in m.get("parts", []) if p.get("type") == "text")
    return ""


@router.post("/chat", response_class=EventSourceResponse)
async def chat(request: ChatRequest, response: Response) -> AsyncIterator[ServerSentEvent]:
    response.headers["x-vercel-ai-ui-message-stream"] = "v1"

    user_input = last_user_text(request.messages)
    input = {"messages": [{"role": "user", "content": user_input}]}

    async for event in await agent.astream_events(input, version="v3"):
        # yield event
        if event["method"] == "messages":
            data = event["params"]["data"]
            payload = data[0] if isinstance(data, (tuple, list)) else data
            if not isinstance(payload, dict):
                continue

            kind = payload.get("event")

            if kind == "message-start":
                yield ServerSentEvent(data={"type": "start", "messageId": payload.get("id")})

            elif kind == "content-block-start":
                if payload["content"]["type"] == "text":
                    yield ServerSentEvent(data={"type": "text-start", "id": str(payload["index"])})
                elif payload["content"]["type"] == "reasoning":
                    yield ServerSentEvent(data={"type": "reasoning-start", "id": str(payload["index"])})

            elif kind == "content-block-delta":
                if payload["delta"]["type"] == "text-delta":
                    yield ServerSentEvent(
                        data={
                            "type": "text-delta",
                            "id": str(payload["index"]),
                            "delta": payload["delta"]["text"],
                        }
                    )
                elif payload["delta"]["type"] == "reasoning-delta":
                    yield ServerSentEvent(
                        data={
                            "type": "reasoning-delta",
                            "id": str(payload["index"]),
                            "delta": payload["delta"]["reasoning"],
                        }
                    )
            elif kind == "content-block-finish":
                if payload["content"]["type"] == "text":
                    yield ServerSentEvent(data={"type": "text-end", "id": str(payload["index"])})
                elif payload["content"]["type"] == "reasoning":
                    yield ServerSentEvent(data={"type": "reasoning-end", "id": str(payload["index"])})
            elif kind == "message-finish":
                yield ServerSentEvent(data={"type": "finish"})

        elif event["method"] == "tools":
            data = event["params"]["data"]
            payload = data[0] if isinstance(data, (tuple, list)) else data
            if not isinstance(payload, dict):
                continue

            kind = payload.get("event")

            if kind == "tool-started":
                yield ServerSentEvent(
                    data={
                        "type": "tool-input-start",
                        "toolCallId": payload.get("tool_call_id"),
                        "toolName": payload.get("tool_name"),
                    }
                )
                yield ServerSentEvent(
                    data={
                        "type": "tool-input-available",
                        "toolCallId": payload.get("tool_call_id"),
                        "toolName": payload.get("tool_name"),
                        "input": payload.get("input"),
                    }
                )
            if kind == "tool-finished":
                output = payload.get("output")

                # Normalize: ToolMessage object, dict, or raw value
                if hasattr(output, "content"):  # ToolMessage instance
                    content = output.content
                elif isinstance(output, dict):  # serialized ToolMessage
                    content = output.get("content")
                else:
                    content = output

                # Optional: parse JSON strings into structured data
                if isinstance(content, str):
                    try:
                        content = json.loads(content)
                    except json.JSONDecodeError:
                        pass  # keep as plain text

                yield ServerSentEvent(
                    data={
                        "type": "tool-output-available",
                        "toolCallId": payload.get("tool_call_id"),
                        "output": content,
                    }
                )
                
    yield ServerSentEvent(raw_data="[DONE]")


app.include_router(router)
