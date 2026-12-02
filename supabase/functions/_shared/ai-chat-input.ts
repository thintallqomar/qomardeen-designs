export type ChatInputMessage = { role: "user" | "assistant"; content: string };

/** Keeps visitor roles unforgeable while preserving verified staff conversation history. */
export function parseChatMessages(rawMessages: unknown, allowAssistant: boolean): ChatInputMessage[] {
  if (!Array.isArray(rawMessages)) return [];

  return rawMessages
    .filter((message): message is { role: unknown; content: unknown } =>
      !!message && typeof message === "object" &&
      (message as { role?: unknown }).role !== undefined &&
      (message as { content?: unknown }).content !== undefined
    )
    .filter((message) =>
      (message.role === "user" || (allowAssistant && message.role === "assistant")) &&
      typeof message.content === "string"
    )
    .slice(-20)
    .map((message) => ({
      role: message.role as "user" | "assistant",
      content: (message.content as string).slice(0, 2000),
    }));
}