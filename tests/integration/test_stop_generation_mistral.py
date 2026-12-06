import os
import threading
import time

import httpx
import pytest
from conftest import build_chat_request, read_text_chunks
from dotenv import load_dotenv
from langchain.agents import create_agent
from langchain_core.callbacks import AsyncCallbackHandler
from langchain_mistralai import ChatMistralAI

load_dotenv()

pytestmark = pytest.mark.skipif(not os.environ.get("MISTRAL_API_KEY"), reason="needs a real MISTRAL_API_KEY")

OBSERVATION_SECONDS = 2.0
LONG_ANSWER_REQUEST = build_chat_request("Write a 1500 word essay on the history of the Roman Empire.")


class MistralTokenRecorder(AsyncCallbackHandler):
    """Counts the tokens Mistral streams back and notes whether the generation completed."""

    def __init__(self) -> None:
        self.tokens_received = 0
        self.completed = threading.Event()

    async def on_llm_new_token(self, token: str, **kwargs) -> None:
        self.tokens_received += 1

    async def on_llm_end(self, response, **kwargs) -> None:
        self.completed.set()


def test_mistral_stops_streaming_tokens_when_the_client_aborts_the_request(serve_agent) -> None:
    recorder = MistralTokenRecorder()
    model = ChatMistralAI(model="mistral-small-latest", callbacks=[recorder])
    base_url = serve_agent(create_agent(model, tools=[]))

    with httpx.Client(timeout=30) as client:
        with client.stream("POST", f"{base_url}/api/chat", json=LONG_ANSWER_REQUEST) as response:
            read_text_chunks(response, count=20)

        time.sleep(OBSERVATION_SECONDS)
        tokens_after_abort = recorder.tokens_received
        time.sleep(OBSERVATION_SECONDS)

        assert recorder.tokens_received == tokens_after_abort
        assert not recorder.completed.is_set()
