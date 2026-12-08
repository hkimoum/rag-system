import { Markdown } from "@/components/markdown";
import { Message, MessageContent, MessageFooter } from "@/components/ui/message";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { Source, SourceContent, SourceTrigger } from "@/components/ui/source";
import { Trace } from "@/components/ui/trace";
import type { ChatMessage, ChatPart } from "@/features/chat/chat.types";
import PlanRow from "@/features/chat/components/plan-row";
import ReasoningRow from "@/features/chat/components/reasoning-row";
import ToolRow from "@/features/chat/components/tool-row";
import { getMessageText } from "@/lib/ai";
import { groupMessageParts } from "@/lib/utils/group-message-parts";
import { isToolUIPart } from "ai";
import { RefreshCcwIcon } from "lucide-react";
import CopyMessageAction from "./copy-message-action";
import FeedbackMessageAction from "./feedback-message-action";
import MessageAction from "./message-action";

function TracePart({ part, running, stopped }: { part: ChatPart; running: boolean; stopped: boolean }) {
    if (part.type === "reasoning")
        return <ReasoningRow text={part.text} running={running && part.state === "streaming"} />;
    if (part.type === "data-todos") return <PlanRow todos={part.data} streaming={running} />;
    if (isToolUIPart(part)) return <ToolRow part={part} streaming={running} stopped={stopped} />;
    return null;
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

interface AssistantMessageItemProps {
    message: ChatMessage;
    isStreaming: boolean;
    regenerate: () => void;
}

export default function AssistantMessageItem({ message, isStreaming, regenerate }: AssistantMessageItemProps) {
    const sources = message.parts
        .filter(part => part.type === "source-url")
        .filter((part, index, all) => all.findIndex(other => other.url === part.url) === index);
    const blocks = groupMessageParts(message.parts);
    if (blocks.length === 0 && sources.length === 0) return null;

    return (
        <MessageScrollerItem messageId={message.id}>
            <Message>
                <MessageContent className="gap-3">
                    {blocks.map((block, index) =>
                        block.kind === "trace" ? (
                            <Trace key={index}>
                                {block.parts.map((part, partIndex) => (
                                    <TracePart
                                        key={partIndex}
                                        part={part}
                                        running={isStreaming}
                                        stopped={message.metadata?.stopped === true}
                                    />
                                ))}
                            </Trace>
                        ) : (
                            <PartBlock key={index} part={block.part} />
                        ),
                    )}
                    {sources.length > 0 && (
                        // <Trace>
                        //     <SourcesRow sources={sources} />
                        // </Trace>

                        <div className="flex flex-wrap gap-2">
                            {sources.map(source => (
                                <Source href={source.url} key={source.url}>
                                    <SourceTrigger showFavicon />
                                    <SourceContent title={source.title ?? "Source"} description="" />
                                </Source>
                            ))}
                        </div>
                    )}
                    <MessageFooter className="px-0">
                        <CopyMessageAction message={getMessageText(message)} />
                        <FeedbackMessageAction />
                        <MessageAction onClick={regenerate} label="Retry" disabled={isStreaming}>
                            <RefreshCcwIcon />
                        </MessageAction>
                    </MessageFooter>
                </MessageContent>
            </Message>
        </MessageScrollerItem>
    );
}
