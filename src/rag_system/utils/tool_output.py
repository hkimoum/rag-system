"""Turn a LangChain tool result into plain JSON for the UI."""

import json
from typing import Any


def tool_message_content(tool_output: Any) -> Any:
    """Unwrap a ToolMessage (or dict) and JSON-decode string content."""
    if hasattr(tool_output, "content"):
        content = tool_output.content
    elif isinstance(tool_output, dict):
        content = tool_output.get("content", tool_output)
    else:
        content = tool_output

    if isinstance(content, str):
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass
    return content


def tool_message_failed(tool_output: Any) -> bool:
    """True when the tool result carries `status == "error"`."""
    status = getattr(tool_output, "status", None)
    if status is None and isinstance(tool_output, dict):
        status = tool_output.get("status")
    return status == "error"


def sources_from_tool_content(content: Any) -> list[dict[str, str]]:
    """Find Tavily-style `{"results": [{"url", "title"}]}` in a decoded tool result."""
    if not isinstance(content, dict):
        return []
    search_results = content.get("results")
    if not isinstance(search_results, list):
        return []
    return [
        {"url": search_result["url"], "title": search_result.get("title") or search_result["url"]}
        for search_result in search_results
        if isinstance(search_result, dict) and isinstance(search_result.get("url"), str)
    ]
