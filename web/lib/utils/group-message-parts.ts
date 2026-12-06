import type { ChatPart } from "@/features/chat/chat.types";
import { isToolUIPart } from "ai";

const HIDDEN_PART_TYPES = new Set(["step-start", "source-url", "data-non-standard"]);

export type MessageBlock = { kind: "trace"; parts: ChatPart[] } | { kind: "part"; part: ChatPart };

function isTracePart(part: ChatPart) {
    return part.type === "reasoning" || part.type === "data-todos" || isToolUIPart(part);
}

export function groupMessageParts(parts: ChatPart[]): MessageBlock[] {
    const blocks: MessageBlock[] = [];
    for (const part of parts.filter(part => !HIDDEN_PART_TYPES.has(part.type))) {
        const lastBlock = blocks.at(-1);
        if (isTracePart(part) && lastBlock?.kind === "trace") lastBlock.parts.push(part);
        else if (isTracePart(part)) blocks.push({ kind: "trace", parts: [part] });
        else blocks.push({ kind: "part", part });
    }
    return blocks;
}
