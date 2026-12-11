import { api } from "./client";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatSummary = { _id: string; title?: string; projectId?: string; lastUpdate?: string };
type StoredMessage = { _id: string; role: "STUDENT" | "TEACHER" | "AI"; content: string; date?: string };

// Pregunta a Louz. Sin chatId abre una conversación nueva; la respuesta trae su chatId.
// Con projectId (solo docentes), Louz lee el material de ese proyecto.
export const askLouz = async (token: string | null, message: string, opts: { chatId?: string | null; projectId?: string | null } = {}) => {
  const body = { message, ...(opts.chatId ? { chatId: opts.chatId } : {}), ...(!opts.chatId && opts.projectId ? { projectId: opts.projectId } : {}) };
  const res = await api<{ answer: string; chatId: string | null }>("/chat-messages/ask", { method: "POST", token, body: JSON.stringify(body) });
  return { answer: res.answer, chatId: res.chatId };
};

export const getChats = async (token: string | null, projectId?: string | null) =>
  (await api<{ data: ChatSummary[] }>(`/chats${projectId ? `?projectId=${projectId}` : ""}`, { token })).data || [];

export const getChatTurns = async (token: string | null, chatId: string): Promise<ChatTurn[]> =>
  ((await api<{ data: StoredMessage[] }>(`/chats/${chatId}/messages`, { token })).data || [])
    .map((m) => ({ role: m.role === "AI" ? "assistant" : "user", content: m.content }));

export const deleteChat = (token: string | null, chatId: string) => api(`/chats/${chatId}`, { method: "DELETE", token });
