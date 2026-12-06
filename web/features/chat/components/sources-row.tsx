import {
    Trace,
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import type { SourceUrlUIPart } from "ai";
import { ArrowUpRightIcon, GlobeIcon } from "lucide-react";

export default function SourcesRow({ sources }: { sources: SourceUrlUIPart[] }) {
    return (
        <TraceCollapsible>
            <TraceCollapsibleTrigger>
                <TraceLine>
                    <TraceIcon>
                        <GlobeIcon />
                    </TraceIcon>
                    <TraceTitle>Used {sources.length} sources</TraceTitle>
                </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
                <Trace>
                    {sources.map(source => (
                        <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                            <TraceLine>
                                <TraceTitle>
                                    {source.title ?? new URL(source.url).hostname}
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </TraceTitle>
                                <TraceIcon>
                                    <ArrowUpRightIcon />
                                </TraceIcon>
                            </TraceLine>
                        </a>
                    ))}
                </Trace>
            </TraceCollapsibleContent>
        </TraceCollapsible>
    );
}
