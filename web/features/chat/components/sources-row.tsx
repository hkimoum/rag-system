import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import type { SourceUrlUIPart } from "ai";
import { GlobeIcon } from "lucide-react";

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
                <ul className="flex flex-col gap-1 text-sm">
                    {sources.map(source => (
                        <li key={source.sourceId}>
                            <a href={source.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                                {source.title ?? source.url}
                            </a>
                        </li>
                    ))}
                </ul>
            </TraceCollapsibleContent>
        </TraceCollapsible>
    );
}
