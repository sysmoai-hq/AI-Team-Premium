// Browser side of the AI Team Premium web chat. The CSP is connect-src 'self',
// so it calls only this site's own /api/chat (worker/chat.js).
// OFF unless the build sets VITE_CHAT_WIDGET=on; the Worker has its own switch.
import { config } from "@/lib/config";

export const CHAT_WIDGET_ON = import.meta.env.VITE_CHAT_WIDGET === "on";
export const MAX_MESSAGE_CHARS = 1000;

export type ChatLang = "bn" | "en";
export interface ChatLink { label: string; url: string }
export type ChatResult =
  | { kind: "reply"; text: string; links: ChatLink[] }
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

/** Links may only open this site's pages or AI Team Premium's own WhatsApp. */
export function allowedLinks(value: unknown): ChatLink[] {
  if (!Array.isArray(value)) return [];
  const own = config.whatsappUrl;
  const out: ChatLink[] = [];
  for (const item of value) {
    if (typeof item?.label !== "string" || !item.label.trim() || typeof item?.url !== "string") continue;
    const internal = /^\/(?![/\\])/.test(item.url);
    if (internal || item.url === own || item.url.startsWith(`${own}?`)) out.push({ label: item.label.slice(0, 60), url: item.url });
  }
  return out.slice(0, 3);
}

function postJson(path: string, body: object) {
  return fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

export async function askChat(message: string, lang: ChatLang, page: string): Promise<ChatResult> {
  try {
    const res = await postJson("/api/chat", { session_id: currentSession(), message, lang, page });
    if (res.status === 429) return { kind: "busy" };
    const data = res.ok ? await res.json() : null;
    if (typeof data?.reply !== "string" || !data.reply.trim()) return { kind: "unavailable" };
    return { kind: "reply", text: data.reply, links: allowedLinks(data.actions) };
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
