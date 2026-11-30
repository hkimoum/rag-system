"use client";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { MessageScrollerProvider } from "@/components/ui/message-scroller";
import { useChat } from "@ai-sdk/react";
import { ArrowUpIcon } from "lucide-react";

import ChatAttachments from "@/features/chat/components/chat-attachments";
import ChatHeader from "@/features/chat/components/chat-header";
import ChatMessages from "@/features/chat/components/chat-messages";
import { DefaultChatTransport } from "ai";
import { useRef, useState } from "react";

export default function ChatInterface() {
    const { messages, sendMessage, status } = useChat({
        transport: new DefaultChatTransport({
            api: "http://localhost:8000/api/chat",
        }),
    });

    const [userMessage, setUserMessage] = useState<string | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const busy = status === "submitted" || status === "streaming";
    const canSend = userMessage && userMessage.trim().length > 0 && !busy;

    function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canSend) {
            return;
        }
        void sendMessage({ text: userMessage.trim() });
        setUserMessage(null);
    }

    return (
        <MessageScrollerProvider>
            <div className="relative flex w-full flex-col gap-4 [[data-slot=preview]:has(&)]:bg-background [[data-slot=preview]:has(&)>div]:p-0!">
                <div className="flex h-200 w-full flex-col gap-4">
                    <ChatHeader />
                    <ChatMessages messages={messages} busy={busy} />
                    <div className="p-8 pt-0">
                        <form ref={formRef} onSubmit={onSubmit} className="w-full">
                            <InputGroup>
                                <InputGroupTextarea
                                    value={userMessage ?? ""}
                                    onChange={event => setUserMessage(event.target.value)}
                                    placeholder="Ask the agent..."
                                    aria-label="Message"
                                    className="min-h-14"
                                    onKeyDown={event => {
                                        if (event.key === "Enter" && !event.shiftKey) {
                                            event.preventDefault();
                                            formRef.current?.requestSubmit();
                                        }
                                    }}
                                />
                                <InputGroupAddon align="block-end" className="pt-1">
                                    <ChatAttachments />
                                    <InputGroupButton
                                        type="submit"
                                        variant="default"
                                        size="icon-sm"
                                        disabled={!canSend}
                                        className="ml-auto"
                                    >
                                        <ArrowUpIcon />
                                        <span className="sr-only">Send</span>
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </form>
                    </div>
                </div>
            </div>
        </MessageScrollerProvider>
    );
}
