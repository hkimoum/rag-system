import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import type { ChatMessage } from "@/features/chat/chat.types";
import AssistantMessageItem from "@/features/messages/components/assistant-message-item";
import UserMessageItem from "@/features/messages/components/user-message-item";

interface MessagesListProps {
    messages: ChatMessage[];
    busy: boolean;
    regenerate: () => void;
}

export default function MessagesList({ messages, busy, regenerate }: MessagesListProps) {
    const lastMessage = messages.at(-1);

    return (
        <MessageScroller>
            <MessageScrollerViewport>
                <MessageScrollerContent aria-busy={busy} className="gap-6 px-4 lg:px-[20%] py-0">
                    {messages.map(message =>
                        message.role === "user" ? (
                            <UserMessageItem key={message.id} message={message} />
                        ) : message.role === "assistant" ? (
                            <AssistantMessageItem key={message.id} message={message} isStreaming={busy && message === lastMessage} regenerate={regenerate}/>
                        ) : null
                    )}
                </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
        </MessageScroller>
    );
}
