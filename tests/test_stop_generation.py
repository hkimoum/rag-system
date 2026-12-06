import asyncio
import threading
import time

import httpx
import pytest
from conftest import build_chat_request, read_text_chunks
from langchain.agents import create_agent
from langchain_core.callbacks import AsyncCallbackHandler
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel

WORD_COUNT = 400
SECONDS_PER_TOKEN = 0.02
OBSERVATION_SECONDS = 1.0
CHAT_REQUEST = build_chat_request("explain something long")


class SlowTokenRecorder(AsyncCallbackHandler):
    """Slows the fake model to a realistic pace and records how its generation ended."""

    def __init__(self) -> None:
        self.tokens_generated = 0
        self.finished = threading.Event()

    async def on_llm_new_token(self, token: str, **kwargs) -> None:
        self.tokens_generated += 1
        await asyncio.sleep(SECONDS_PER_TOKEN)

    async def on_llm_end(self, response, **kwargs) -> None:
        self.finished.set()


@pytest.fixture
def served_slow_model(serve_agent) -> tuple[str, SlowTokenRecorder]:
    recorder = SlowTokenRecorder()
    long_answer = " ".join(f"word{index}" for index in range(WORD_COUNT))
    model = GenericFakeChatModel(messages=iter([long_answer]), callbacks=[recorder])
    return serve_agent(create_agent(model, tools=[])), recorder


def test_model_keeps_generating_while_the_client_stays_connected(served_slow_model) -> None:
    base_url, recorder = served_slow_model

    with httpx.Client(timeout=5) as client, client.stream("POST", f"{base_url}/api/chat", json=CHAT_REQUEST) as response:
        read_text_chunks(response, count=40)

        assert recorder.tokens_generated >= 40
        assert not recorder.finished.is_set()


def test_model_stops_generating_when_the_client_aborts_the_request(served_slow_model) -> None:
    base_url, recorder = served_slow_model

    with httpx.Client(timeout=5) as client:
        with client.stream("POST", f"{base_url}/api/chat", json=CHAT_REQUEST) as response:
            read_text_chunks(response, count=10)

        time.sleep(OBSERVATION_SECONDS)
        tokens_after_abort = recorder.tokens_generated
        time.sleep(OBSERVATION_SECONDS)

        assert recorder.tokens_generated == tokens_after_abort
        assert not recorder.finished.is_set()
