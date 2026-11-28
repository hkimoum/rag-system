import type { UIMessage } from "ai";

export function getMessageText(message: Pick<UIMessage, "parts">) {
    return message.parts.reduce((text, part) => (part.type === "text" ? text + part.text : text), "");
}
