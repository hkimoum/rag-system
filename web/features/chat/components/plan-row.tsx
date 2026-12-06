import {
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace";
import type { Todo } from "@/features/chat/chat.types";
import { CircleCheckIcon, CircleDashedIcon, ListTodoIcon, LoaderCircleIcon } from "lucide-react";

const TODO_ICONS = {
    completed: <CircleCheckIcon />,
    in_progress: <LoaderCircleIcon className="animate-spin" />,
    pending: <CircleDashedIcon />,
};

export default function PlanRow({ todos }: { todos: Todo[] }) {
    const done = todos.filter(todo => todo.status === "completed").length;

    return (
        <TraceCollapsible defaultOpen>
            <TraceCollapsibleTrigger>
                <TraceLine>
                    <TraceIcon>
                        <ListTodoIcon />
                    </TraceIcon>
                    <TraceTitle>
                        Plan ({done}/{todos.length})
                    </TraceTitle>
                </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
                <ul className="flex flex-col gap-1">
                    {todos.map((todo, index) => (
                        <li key={index}>
                            <TraceLine status={todo.status === "pending" ? "pending" : undefined}>
                                <TraceIcon>{TODO_ICONS[todo.status]}</TraceIcon>
                                <TraceTitle>{todo.content}</TraceTitle>
                            </TraceLine>
                        </li>
                    ))}
                </ul>
            </TraceCollapsibleContent>
        </TraceCollapsible>
    );
}
