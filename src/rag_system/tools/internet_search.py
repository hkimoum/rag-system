import itertools
from typing import Literal
from urllib.parse import urlparse

from rag_system.utils.tavily import tavily_client


reference_ids = itertools.count()


def internet_search(
    query: str,
    max_results: int = 5,
    topic: Literal["general", "news", "finance"] = "general",
    include_raw_content: bool = False,
) -> dict[str, dict]:
    """Run a web search. Results are keyed by the integer id that answers cite as a reference.

    Ids never repeat across searches, so parallel searches in one answer stay distinguishable.
    """
    response = tavily_client().search(
        query,
        max_results=max_results,
        include_raw_content=include_raw_content,
        topic=topic,
    )
    return {str(next(reference_ids)): mistral_reference(tavily_result) for tavily_result in response["results"]}


def mistral_reference(tavily_result: dict) -> dict:
    """Shape one Tavily result like the reference entries Mistral's citations guide describes."""
    passages = [tavily_result["content"]]
    if tavily_result.get("raw_content"):
        passages.append(tavily_result["raw_content"])
    return {
        "url": tavily_result["url"],
        "title": tavily_result.get("title") or tavily_result["url"],
        "snippets": [passages],
        "description": None,
        "date": tavily_result.get("published_date"),
        "source": urlparse(tavily_result["url"]).hostname,
    }
