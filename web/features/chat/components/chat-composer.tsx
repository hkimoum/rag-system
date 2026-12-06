import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import ChatAttachments from "@/features/chat/components/chat-attachments";
import { cn } from "@/lib/utils";
import { ArrowUpIcon } from "lucide-react";
import { useRef } from "react";

interface ChatComposerProps {
    value: string;
    canSend: boolean;
    onChange: (value: string) => void;
    onSubmit: () => void;
}

export default function ChatComposer({ value, canSend, onChange, onSubmit }: ChatComposerProps) {
    const formRef = useRef<HTMLFormElement>(null);
    const hasLineBreak = value.includes("\n");

    const sendButton = (
        <InputGroupButton type="submit" variant="default" size="icon-sm" disabled={!canSend} className="ml-auto">
            <ArrowUpIcon />
            <span className="sr-only">Send</span>
        </InputGroupButton>
    );

    return (
        <form
            ref={formRef}
            onSubmit={event => {
                event.preventDefault();
                onSubmit();
            }}
            className="w-full"
        >
            <InputGroup className={cn(!hasLineBreak && "items-end")}>
                {!hasLineBreak && (
                    <InputGroupAddon align="inline-start" className="pb-1.5">
                        <ChatAttachments />
                    </InputGroupAddon>
                )}
                <InputGroupTextarea
                    value={value}
                    onChange={event => onChange(event.target.value)}
                    placeholder="Ask the agent..."
                    aria-label="Message"
                    className={cn("bg-transparent! text-foreground dark:bg-transparent!", hasLineBreak ? "min-h-14" : "min-h-11 py-3")}
                    onKeyDown={event => {
                        if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            formRef.current?.requestSubmit();
                        }
                    }}
                />
                {hasLineBreak ? (
                    <InputGroupAddon align="block-end" className="pt-1">
                        <ChatAttachments />
                        {sendButton}
                    </InputGroupAddon>
                ) : (
                    <InputGroupAddon align="inline-end" className="pb-1.5">
                        {sendButton}
                    </InputGroupAddon>
                )}
            </InputGroup>
        </form>
    );
}
