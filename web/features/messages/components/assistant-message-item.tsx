import { Markdown } from "@/components/markdown";
import { Message, MessageContent } from "@/components/ui/message";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { Trace } from "@/components/ui/trace";
import type { ChatMessage, ChatPart } from "@/features/chat/chat.types";
import PlanRow from "@/features/chat/components/plan-row";
import ReasoningRow from "@/features/chat/components/reasoning-row";
import SourcesRow from "@/features/chat/components/sources-row";
import ToolRow from "@/features/chat/components/tool-row";
import { isToolUIPart } from "ai";

function TracePart({ part, running }: { part: ChatPart; running: boolean }) {
    if (part.type === "reasoning") return <ReasoningRow text={part.text} running={running && part.state === "streaming"} />;
    if (part.type === "data-todos") return <PlanRow todos={part.data} />;
    if (isToolUIPart(part)) return <ToolRow part={part} />;
    return null;
}

function isTracePart(part: ChatPart) {
    return part.type === "reasoning" || part.type === "data-todos" || isToolUIPart(part);
}

const HIDDEN_PART_TYPES = new Set(["step-start", "source-url", "data-non-standard"]);

type Block = { kind: "trace"; parts: ChatPart[] } | { kind: "part"; part: ChatPart };

function groupParts(parts: ChatPart[]): Block[] {
    const blocks: Block[] = [];
    for (const part of parts.filter(part => !HIDDEN_PART_TYPES.has(part.type))) {
        const last = blocks.at(-1);
        if (isTracePart(part) && last?.kind === "trace") last.parts.push(part);
        else if (isTracePart(part)) blocks.push({ kind: "trace", parts: [part] });
        else blocks.push({ kind: "part", part });
    }
    return blocks;
}

function PartBlock({ part }: { part: ChatPart }) {
    if (part.type === "text") return part.text ? <Markdown>{part.text}</Markdown> : null;
    if (part.type === "file" && part.mediaType.startsWith("image/")) {
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={part.url} alt={part.filename ?? "Generated image"} className="max-w-full rounded-lg" />;
    }
    if (part.type === "file") {
        return (
            <a href={part.url} download={part.filename} className="text-sm underline underline-offset-4">
                {part.filename ?? "Download file"}
            </a>
        );
    }
    return null;
}

export default function AssistantMessageItem({ message, isStreaming }: { message: ChatMessage; isStreaming: boolean }) {
    const sources = message.parts.filter(part => part.type === "source-url");
    const blocks = groupParts(message.parts);
    if (blocks.length === 0 && sources.length === 0) return null;

    return (
        <MessageScrollerItem messageId={message.id}>
            <Message>
                <MessageContent className="gap-3">
                    {blocks.map((block, index) =>
                        block.kind === "trace" ? (
                            <Trace key={index}>
                                {block.parts.map((part, partIndex) => (
                                    <TracePart key={partIndex} part={part} running={isStreaming} />
                                ))}
                            </Trace>
                        ) : (
                            <PartBlock key={index} part={block.part} />
                        )
                    )}
                    {sources.length > 0 && (
                        <Trace>
                            <SourcesRow sources={sources} />
                        </Trace>
                    )}
                </MessageContent>
            </Message>
        </MessageScrollerItem>
    );
}
