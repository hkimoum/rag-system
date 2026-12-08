import type { UIMessage } from "ai";

export interface Todo {
    content: string;
    status: "pending" | "in_progress" | "completed";
}

export interface ChatMetadata {
    model?: string;
    stopped?: boolean;
    usage?: { input_tokens?: number; output_tokens?: number; total_tokens?: number };
}

export type ChatDataParts = {
    todos: Todo[];
    "non-standard": unknown;
};

export type ChatMessage = UIMessage<ChatMetadata, ChatDataParts>;
export type ChatPart = ChatMessage["parts"][number];
