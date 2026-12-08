"use client";

import { MessageScrollerProvider } from "@/components/ui/message-scroller";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

import type { ChatMessage } from "@/features/chat/chat.types";
import ChatComposer from "@/features/chat/components/chat-composer";
import ChatHeader from "@/features/chat/components/chat-header";
import ChatMessages from "@/features/chat/components/chat-messages";
import { useState } from "react";

export default function ChatInterface() {
    const { messages, sendMessage, setMessages, status, stop, regenerate } = useChat<ChatMessage>({
        transport: new DefaultChatTransport({
            api: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/chat`,
        }),
        onFinish: ({ message, isAbort }) => {
            if (isAbort) markMessageStopped(message.id);
        },
    });

    function markMessageStopped(messageId: string) {
        setMessages(current =>
            current.map(message =>
                message.id === messageId ? { ...message, metadata: { ...message.metadata, stopped: true } } : message,
            ),
        );
    }

    const [userMessage, setUserMessage] = useState("");
    const busy = status === "submitted" || status === "streaming";
    const canSend = userMessage.trim().length > 0 && !busy;

    function onSubmit() {
        if (!canSend) {
            return;
        }
        void sendMessage({ text: userMessage.trim() });
        setUserMessage("");
    }

    return (
        <MessageScrollerProvider>
            <div className="relative flex h-full w-full flex-col gap-4 [[data-slot=preview]:has(&)]:bg-background [[data-slot=preview]:has(&)>div]:p-0!">
                <div className="flex h-full w-full flex-col gap-4">
                    <ChatHeader />
                    <ChatMessages messages={messages} busy={busy} regenerate={regenerate} />
                    <div className="px-4 lg:px-[20%] pb-8">
                        <ChatComposer
                            value={userMessage}
                            canSend={canSend}
                            busy={busy}
                            onStop={stop}
                            onChange={setUserMessage}
                            onSubmit={onSubmit}
                        />
                    </div>
                </div>
            </div>
        </MessageScrollerProvider>
    );
}
