import EmptyMessages from "@/features/messages/components/empty-messages";
import MessagesList from "@/features/messages/components/messages-list";
import type { UIMessage } from "@ai-sdk/react";
import type { UIDataTypes, UITools } from "ai";

interface ChatMessagesProps {
    messages: UIMessage<unknown, UIDataTypes, UITools>[];
    busy: boolean;
}

export default function ChatMessages({ messages, busy }: ChatMessagesProps) {
    return (
        <div className="min-h-0 flex-1">
            {messages.length === 0 ? <EmptyMessages /> : <MessagesList messages={messages} busy={busy} />}
        </div>
    );
}
