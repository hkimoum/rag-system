import type { ChatMessage } from "@/features/chat/chat.types";
import EmptyMessages from "@/features/messages/components/empty-messages";
import MessagesList from "@/features/messages/components/messages-list";

interface ChatMessagesProps {
    messages: ChatMessage[];
    busy: boolean;
}

export default function ChatMessages({ messages, busy }: ChatMessagesProps) {
    return (
        <div className="min-h-0 flex-1">
            {messages.length === 0 ? <EmptyMessages /> : <MessagesList messages={messages} busy={busy} />}
        </div>
    );
}
