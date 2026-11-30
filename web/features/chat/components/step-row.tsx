import type { ChatPart } from "@/features/chat/chat.types";
import ReasoningRow from "@/features/chat/components/reasoning-row";
import ToolRow from "@/features/chat/components/tool-row";

export default function StepRow({ part, streaming }: { part: ChatPart; streaming: boolean }) {
    if (part.type === "reasoning") {
        return <ReasoningRow text={part.text} running={part.state === "streaming"} />;
    }

    if (part.type === "tool-runCommand" || part.type === "tool-searchWeb") {
        return <ToolRow part={part} streaming={streaming} />;
    }

    return null;
}
