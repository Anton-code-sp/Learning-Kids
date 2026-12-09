import { api } from "./client";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export const askLouz = async (token: string | null, message: string, history: ChatTurn[]) =>
  (await api<{ answer: string }>("/chat-messages/ask", { method: "POST", token, body: JSON.stringify({ message, history }) })).answer;
