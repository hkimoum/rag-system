import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import { formatValueAsText } from "@/lib/utils/format-value";
import { getToolName, type DynamicToolUIPart, type ToolUIPart } from "ai";
import { BanIcon, TerminalIcon } from "lucide-react";

type ToolPart = ToolUIPart | DynamicToolUIPart;

function describeToolState(part: ToolPart) {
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

export default function ToolRow({ part }: { part: ToolPart }) {
    const { verb, status, body } = describeToolState(part);
    const icon = part.state === "output-denied" ? <BanIcon /> : <TerminalIcon />;
    const line = (
        <TraceLine status={status}>
            <TraceIcon>{icon}</TraceIcon>
            <TraceTitle>
                {verb} {getToolName(part)}
                {part.input ? ` with ${JSON.stringify(part.input)}` : ""}
            </TraceTitle>
        </TraceLine>
    );

    if (body === undefined) return line;

    return (
        <TraceCollapsible>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
                <CodeBlock size="sm">
                    <CodeBlockContent wrap className="max-h-64">
                        {body}
                    </CodeBlockContent>
                </CodeBlock>
            </TraceCollapsibleContent>
        </TraceCollapsible>
    );
}
