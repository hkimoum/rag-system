import { formatValueAsText } from "@/lib/utils/format-value";
import type { DynamicToolUIPart, ToolUIPart } from "ai";

type ToolPart = ToolUIPart | DynamicToolUIPart;

export function describeToolState(part: ToolPart) {
    switch (part.state) {
        case "output-available":
            return { verb: "Ran", status: undefined, body: formatValueAsText(part.output) };
        case "output-error":
            return { verb: "Failed to run", status: "error" as const, body: part.errorText };
        case "output-denied":
            return { verb: "Denied", status: "error" as const, body: "The tool call was denied." };
        default:
            return { verb: "Running", status: "running" as const, body: undefined };
    }
}
