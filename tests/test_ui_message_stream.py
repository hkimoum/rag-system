import asyncio
import json
from pathlib import Path

from rag_system.streaming import ui_message_stream

FIXTURE = Path(__file__).parent / "fixtures" / "deep_agent_run.json"


async def replay(events):
    async def source():
        for event in events:
            yield event

    return [chunk async for chunk in ui_message_stream(source())]


def message_event(payload, namespace=()):
    return {"method": "messages", "params": {"namespace": list(namespace), "data": [payload, {}]}}


def test_recorded_run_is_one_well_formed_message():
    chunks = asyncio.run(replay(json.loads(FIXTURE.read_text())))
    types = [chunk["type"] for chunk in chunks]

    assert types[0] == "start" and types[-1] == "finish"
    assert types.count("start") == 1 and types.count("finish") == 1
    assert types.count("start-step") == types.count("finish-step") >= 2
    for kind in ("text", "reasoning"):
        assert types.count(f"{kind}-start") == types.count(f"{kind}-end") > 0
    input_ids = [chunk["toolCallId"] for chunk in chunks if chunk["type"] == "tool-input-available"]
    output_ids = {chunk["toolCallId"] for chunk in chunks if chunk["type"] == "tool-output-available"}
    assert input_ids and len(input_ids) == len(set(input_ids))
    assert output_ids <= set(input_ids)
    assert any(chunk["type"] == "source-url" for chunk in chunks)


def test_streamed_tool_args_and_subagent_text_filtered():
    events = [
        message_event({"event": "message-start", "role": "ai", "id": "m1"}),
        message_event({"event": "content-block-start", "index": 0, "content": {"type": "tool_call_chunk", "id": "t1", "name": "search", "args": ""}}),
        message_event({"event": "content-block-delta", "index": 0, "delta": {"type": "tool-call-delta", "args": '{"q":'}}),
        message_event({"event": "content-block-delta", "index": 0, "delta": {"type": "tool-call-delta", "args": '"x"}'}}),
        message_event({"event": "content-block-finish", "index": 0, "content": {"type": "tool_call", "id": "t1", "name": "search", "args": {"q": "x"}}}),
        message_event({"event": "content-block-start", "index": 0, "content": {"type": "text", "text": ""}}, namespace=["sub"]),
        {"method": "tools", "params": {"namespace": [], "data": {"event": "tool-started", "tool_call_id": "t1", "tool_name": "search", "input": {"q": "x"}}}},
        {"method": "tools", "params": {"namespace": [], "data": {"event": "tool-error", "tool_call_id": "t1", "message": "boom"}}},
    ]
    types = [chunk["type"] for chunk in asyncio.run(replay(events))]

    assert types == [
        "start", "start-step", "tool-input-start", "tool-input-delta", "tool-input-delta",
        "tool-input-available", "tool-output-error", "finish-step", "finish",
    ]


def test_failure_becomes_error_chunk_and_closes_message():
    async def boom():
        yield message_event({"event": "message-start", "role": "ai", "id": "m1"})
        raise RuntimeError("model down")

    async def run():
        return [chunk async for chunk in ui_message_stream(boom())]

    types = [chunk["type"] for chunk in asyncio.run(run())]
    assert types == ["start", "start-step", "error", "finish-step", "finish"]
