import { Markdown } from "@/components/markdown";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Trace } from "@/components/ui/trace";
import StepRow from "@/features/chat/components/step-row";
import { getMessageText } from "@/lib/ai";
import { MESSAGE_ANIMATIONS } from "@/lib/message-animation";
import type { UIMessage } from "@ai-sdk/react";
import type { UIDataTypes, UITools } from "ai";
import { motion, useReducedMotion } from "motion/react";

const MotionMessageScrollerItem = motion.create(MessageScrollerItem);

interface MessagesListProps {
    messages: UIMessage<unknown, UIDataTypes, UITools>[];
    busy: boolean;
}

export default function MessagesList({ messages, busy }: MessagesListProps) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <MessageScroller>
            <MessageScrollerViewport>
                <MessageScrollerContent aria-busy={busy} className="gap-6 px-8 py-0">
                    {messages.map(message => {
                        if (message.role === "user") {
                            return (
                                <MotionMessageScrollerItem
                                    key={message.id}
                                    messageId={message.id}
                                    scrollAnchor
                                    variants={MESSAGE_ANIMATIONS["slide-up"].variants}
                                    initial={shouldReduceMotion ? false : "initial"}
                                    animate="animate"
                                >
                                    <Message align="end">
                                        <MessageContent>
                                            <Bubble align="end" variant="muted">
                                                <BubbleContent>{getMessageText(message)}</BubbleContent>
                                            </Bubble>
                                        </MessageContent>
                                    </Message>
                                </MotionMessageScrollerItem>
                            );
                        }

                        const streaming = busy && message === messages.at(-1);
                        const steps = message.parts.filter(
                            part =>
                                part.type === "reasoning" ||
                                part.type === "tool-runCommand" ||
                                part.type === "tool-searchWeb",
                        );
                        const reply = getMessageText(message);

                        return (
                            <MessageScrollerItem key={message.id} messageId={message.id}>
                                <Message>
                                    <MessageContent className="gap-3">
                                        {steps.length > 0 && (
                                            <Trace>
                                                {steps.map((part, index) => (
                                                    <StepRow key={index} part={part} streaming={streaming} />
                                                ))}
                                            </Trace>
                                        )}
                                        {reply && <Markdown>{reply}</Markdown>}
                                    </MessageContent>
                                </Message>
                            </MessageScrollerItem>
                        );
                    })}
                </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
        </MessageScroller>
    );
}
