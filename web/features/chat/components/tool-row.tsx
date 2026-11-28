import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import type { ToolPart } from "@/features/chat/chat.types";
import { TerminalIcon } from "lucide-react";

export default function ToolRow({ part, streaming }: { part: ToolPart; streaming: boolean }) {
    const command = part.input?.command;

    if (part.state === "output-available" || part.state === "output-error") {
        const failed = part.state === "output-error";

        return (
            <TraceCollapsible>
                <TraceCollapsibleTrigger>
                    <TraceLine status={failed ? "error" : undefined}>
                        <TraceIcon>
                            <TerminalIcon />
                        </TraceIcon>
                        <TraceTitle>
                            {failed ? "Failed to run" : "Ran"} {command}
                        </TraceTitle>
                    </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                    <CodeBlock size="sm">
                        <CodeBlockContent wrap className="max-h-64">
                            {failed ? part.errorText : part.output.stdout}
                        </CodeBlockContent>
                    </CodeBlock>
                </TraceCollapsibleContent>
            </TraceCollapsible>
        );
    }

    return (
        <TraceLine status={streaming ? "running" : "error"}>
            <TraceIcon>
                <TerminalIcon />
            </TraceIcon>
            <TraceTitle>
                {streaming ? "Running" : "Failed to run"} {command}
            </TraceTitle>
        </TraceLine>
    );
}
