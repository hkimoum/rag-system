from collections.abc import AsyncIterator

from fastapi import APIRouter, Response
from fastapi.sse import EventSourceResponse, ServerSentEvent

from rag_system.agent.agent import agent
from rag_system.schemas.chat import ChatRequest
from rag_system.streaming import ui_message_stream
from rag_system.utils.background_stream import stream_from_background_task
from rag_system.utils.messages import last_user_text

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_class=EventSourceResponse)
async def chat(request: ChatRequest, response: Response) -> AsyncIterator[ServerSentEvent]:
    """Run the agent and stream its events as an AI SDK UI message stream."""
    response.headers["x-vercel-ai-ui-message-stream"] = "v1"

    agent_input = {"messages": [{"role": "user", "content": last_user_text(request.messages)}]}
    agent_events = await agent.astream_events(agent_input, version="v3")

    async for chunk in stream_from_background_task(ui_message_stream(agent_events)):
        yield ServerSentEvent(data=chunk)

    yield ServerSentEvent(raw_data="[DONE]")

@router.post("/chat/naive", response_class=EventSourceResponse)
async def chat_naive(request: ChatRequest, response: Response) -> AsyncIterator[ServerSentEvent]:
    """Run the agent and stream its events as an AI SDK UI message stream."""
    response.headers["x-vercel-ai-ui-message-stream"] = "v1"

    agent_input = {"messages": [{"role": "user", "content": last_user_text(request.messages)}]}

    async for chunk in await agent.astream_events(agent_input, version="v3"):
        yield ServerSentEvent(data=chunk)

    yield ServerSentEvent(raw_data="[DONE]")
