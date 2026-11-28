"use client";

import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import { CircleCheckIcon, LoaderCircleIcon } from "lucide-react";
import { useState } from "react";

export default function ReasoningRow({ text, running }: { text: string; running: boolean }) {
    const [open, setOpen] = useState<boolean>();

    return (
        <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
            <TraceCollapsibleTrigger>
                <TraceLine status={running ? "running" : undefined}>
                    <TraceIcon>
                        {running ? <LoaderCircleIcon className="animate-spin" /> : <CircleCheckIcon />}
                    </TraceIcon>
                    <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
                </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
        </TraceCollapsible>
    );
}
