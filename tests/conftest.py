import os
import socket
import threading
import time
from collections.abc import Callable, Iterator

import httpx
import pytest
import uvicorn


def build_chat_request(text: str) -> dict:
    return {"messages": [{"id": "1", "role": "user", "parts": [{"type": "text", "text": text}]}]}


def find_free_port() -> int:
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


def read_text_chunks(response: httpx.Response, count: int) -> None:
    """Read the SSE response until `count` text chunks have arrived."""
    seen = 0
    for line in response.iter_lines():
        if "text-delta" in line:
            seen += 1
            if seen == count:
                return
    raise AssertionError(f"stream ended after {seen} text chunks, expected {count}")


@pytest.fixture
def serve_agent(monkeypatch: pytest.MonkeyPatch) -> Iterator[Callable[[object], str]]:
    """Serve the real FastAPI app on a local port with `agent` swapped in; returns the base URL."""
    monkeypatch.setenv("MISTRAL_API_KEY", os.environ.get("MISTRAL_API_KEY", "test-key"))
    servers: list[tuple[uvicorn.Server, threading.Thread]] = []

    def serve(agent: object) -> str:
        from rag_system.main import app
        from rag_system.routes import chat

        monkeypatch.setattr(chat, "agent", agent)
        server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=find_free_port(), log_level="warning"))
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        while not server.started:
            time.sleep(0.01)
        servers.append((server, thread))
        return f"http://127.0.0.1:{server.config.port}"

    yield serve

    for server, thread in servers:
        server.should_exit = True
        thread.join(timeout=5)
