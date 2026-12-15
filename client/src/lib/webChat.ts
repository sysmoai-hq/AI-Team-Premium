// Browser side of the AI Team Premium web chat. The CSP is connect-src 'self',
// so it calls only this site's own /api/chat (worker/chat.js).
// OFF unless the build sets VITE_CHAT_WIDGET=on; the Worker has its own switch.

export const CHAT_WIDGET_ON = import.meta.env.VITE_CHAT_WIDGET === "on";
export const MAX_MESSAGE_CHARS = 1000;

export type ChatLang = "bn" | "en";
export type ChatResult =
  | { kind: "reply"; texts: string[]; handoff: boolean }
  | { kind: "busy" }
  | { kind: "unavailable" };

const STORAGE_KEY = "aitp_chat_session";

/** A random id for this browser tab. It carries no name, phone or order data. */
export function currentSession(): string {
  try {
    let id = sessionStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID(); // storage blocked: single messages still work
  }
}

function postJson(path: string, body: object) {
  return fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(35000) });
}

export async function askChat(text: string, lang: ChatLang, page: string): Promise<ChatResult> {
  try {
    const res = await postJson("/api/chat", { session_id: currentSession(), message_id: crypto.randomUUID(), text, lang, page });
    if (res.status === 429) return { kind: "busy" };
    const data = res.ok ? await res.json() : null;
    if (!Array.isArray(data?.replies)) return { kind: "unavailable" };
    const texts = data.replies.filter((r: unknown): r is string => typeof r === "string" && r.trim() !== "");
    // No reply text means a person has taken over the chat.
    return { kind: "reply", texts, handoff: data.handoff === true || texts.length === 0 };
  } catch {
    return { kind: "unavailable" };
  }
}

/** Resolves true only when the server confirmed the deletion. */
export async function deleteChat(): Promise<boolean> {
  try {
    const res = await postJson("/api/chat/erase", { session_id: currentSession() });
    if (!res.ok || (await res.json())?.ok !== true) return false;
    sessionStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
