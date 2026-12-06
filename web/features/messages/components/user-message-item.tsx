import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import type { ChatMessage } from "@/features/chat/chat.types";
import { getMessageText } from "@/lib/ai";
import { MESSAGE_ANIMATIONS } from "@/lib/message-animation";
import { motion, useReducedMotion } from "motion/react";

const MotionMessageScrollerItem = motion.create(MessageScrollerItem);

export default function UserMessageItem({ message }: { message: ChatMessage }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <MotionMessageScrollerItem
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
