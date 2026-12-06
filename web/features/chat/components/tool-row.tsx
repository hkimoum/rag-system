import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import { describeToolState } from "@/lib/utils/tool-state";
import { getToolName, type DynamicToolUIPart, type ToolUIPart } from "ai";
import { BanIcon, TerminalIcon } from "lucide-react";

export default function ToolRow({ part }: { part: ToolUIPart | DynamicToolUIPart }) {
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
