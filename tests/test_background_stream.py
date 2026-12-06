import asyncio

import pytest

from rag_system.utils.background_stream import stream_from_background_task

pytestmark = pytest.mark.anyio


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


async def numbers_then_failure():
    yield 1
    yield 2
    raise ValueError("model exploded")


async def endless_numbers(cancelled: asyncio.Event):
    try:
        number = 0
        while True:
            number += 1
            yield number
            await asyncio.sleep(0)
    except asyncio.CancelledError:
        cancelled.set()
        raise


async def test_reader_receives_every_chunk_in_order() -> None:
    async def three_numbers():
        for number in (1, 2, 3):
            yield number

    assert [chunk async for chunk in stream_from_background_task(three_numbers())] == [1, 2, 3]


async def test_reader_sees_the_error_raised_by_the_source() -> None:
    received = []

    with pytest.raises(ValueError):
        async for chunk in stream_from_background_task(numbers_then_failure()):
            received.append(chunk)

    assert received == [1, 2]


async def test_source_is_cancelled_when_the_reader_stops_early() -> None:
    cancelled = asyncio.Event()
    stream = stream_from_background_task(endless_numbers(cancelled))

    async for chunk in stream:
        if chunk == 3:
            break
    await stream.aclose()

    await asyncio.wait_for(cancelled.wait(), timeout=1)
