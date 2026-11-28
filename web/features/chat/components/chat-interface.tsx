"use client";

import { useChat } from "@ai-sdk/react";
import {
  ArrowUpIcon,
  GlobeIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon
} from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import {
  MessageScrollerProvider,
} from "@/components/ui/message-scroller";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import EmptyMessages from "@/features/messages/components/empty-messages";
import MessagesList from "@/features/messages/components/messages-list";

import chat from "@/features/chat/data/chat.data";
import { getMessageText } from "@/lib/ai";



const initialMessages = chat.get(0);
const transport = chat.transport({
    delayMs: 16,
    fallback: "This demo only knows the scripted turns. Press reset to start over.",
});


export default function ChatInterface() {
    const { messages, sendMessage, setMessages, status } = useChat({
        messages: initialMessages,
        transport,
    });
    const [draft, setDraft] = React.useState<string | null>(null);
    const formRef = React.useRef<HTMLFormElement>(null);
    const nextMessage = chat.next(messages);
    const busy = status === "submitted" || status === "streaming";
    const text = draft ?? (nextMessage ? getMessageText(nextMessage) : "");
    const canSend = text.trim().length > 0 && !busy;

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canSend) {
            return;
        }

        if (draft === null && nextMessage) {
            void sendMessage(nextMessage);
        } else {
            void sendMessage({ text: text.trim() });
        }
        setDraft(null);
    }

    return (
        <MessageScrollerProvider>
            <div className="relative flex w-full flex-col gap-4 [[data-slot=preview]:has(&)]:bg-background [[data-slot=preview]:has(&)>div]:p-0!">
                <div className="flex h-200 w-full flex-col gap-4">
                    <div className="flex items-start justify-between gap-4 p-8 pb-4">
                        <div className="flex flex-col gap-1">
                            <div className="font-medium">New Thread</div>
                            <div className="text-sm text-muted-foreground">Ask the agent to change your code.</div>
                        </div>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Reset conversation"
                                        onClick={() => {
                                            setMessages(initialMessages);
                                            setDraft(null);
                                        }}
                                        disabled={busy}
                                    >
                                        <RotateCwIcon />
                                    </Button>
                                }
                            />
                            <TooltipContent>
                                <p>Reset</p>
                            </TooltipContent>
                        </Tooltip>
                    </div>
                    <div className="min-h-0 flex-1">
                        {messages.length === 0 ? (
                            <EmptyMessages />
                        ) : (
                            <MessagesList messages={messages} busy={busy} />
                        )}
                    </div>
                    <div className="p-8 pt-0">
                        <form ref={formRef} onSubmit={onSubmit} className="w-full">
                            <InputGroup>
                                <InputGroupTextarea
                                    value={text}
                                    onChange={event => setDraft(event.target.value)}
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
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            render={
                                                <InputGroupButton
                                                    aria-label="Add context"
                                                    type="button"
                                                    size="icon-sm"
                                                    variant="outline"
                                                >
                                                    <PlusIcon />
                                                </InputGroupButton>
                                            }
                                        />
                                        <DropdownMenuContent align="start" side="top" className="w-44">
                                            <DropdownMenuItem>
                                                <PaperclipIcon />
                                                Add Photos & Files
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem>
                                                <TelescopeIcon />
                                                Deep Research
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <GlobeIcon />
                                                Web Search
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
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
