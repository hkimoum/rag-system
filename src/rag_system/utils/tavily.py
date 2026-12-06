"""Shared Tavily search client."""

import os
from functools import cache

from tavily import TavilyClient


@cache
def tavily_client() -> TavilyClient:
    """Return one Tavily client, built from the TAVILY_API_KEY environment variable."""
    return TavilyClient(api_key=os.environ["TAVILY_API_KEY"])
