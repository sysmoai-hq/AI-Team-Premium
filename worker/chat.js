// worker/chat.js — same-origin web chat for www.aiteampremium.com.
//
// The browser talks only to /api/chat and /api/chat/erase (the CSP is
// connect-src 'self'); this file is the only place that talks to the engine.
//
// OFF BY DEFAULT: every call answers 503 until the Worker has CHAT_ENABLED="true",
// CHAT_ENGINE_URL (https) and the secret CHAT_ENGINE_KEY. The widget then points
// the visitor to WhatsApp. Message text and IP addresses are never logged here.

export const CHAT_PATH = "/api/chat";
export const ERASE_PATH = "/api/chat/erase";

const MAX_MESSAGE_CHARS = 1000;
const MAX_BODY_CHARS = 8000;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function reply(status, data, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      ...extra,
    },
  });
}

function engineSettings(env) {
  const url = (env.CHAT_ENGINE_URL || "").trim().replace(/\/+$/, "");
  const key = (env.CHAT_ENGINE_KEY || "").trim();
  if ((env.CHAT_ENABLED || "").trim().toLowerCase() !== "true") return null;
  return /^https:\/\/[^/]/.test(url) && key ? { url, key } : null;
}

async function readJson(request) {
  if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return null;
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return null;
  try {
    const data = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

/** The cleaned message, or null when anything required is missing or wrong. */
function readMessage(body) {
  const text = typeof body.message === "string" ? body.message.trim() : "";
  if (!text || text.length > MAX_MESSAGE_CHARS) return null;
  // Path only: query strings can carry personal details.
  const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page.split(/[?#]/)[0].slice(0, 200) : "/";
  return { message: text, lang: body.lang === "en" ? "en" : "bn", page };
}

export async function handleChat(request, env) {
  const url = new URL(request.url);
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" }, { Allow: "POST" });
  const engine = engineSettings(env);
  if (!engine) return reply(503, { error: "agent_disabled" });
  if (request.headers.get("origin") !== url.origin) return reply(403, { error: "origin_not_allowed" });

  const body = await readJson(request);
  if (!body || typeof body.session_id !== "string" || !UUID_V4.test(body.session_id)) return reply(400, { error: "bad_request" });
  if (url.pathname === CHAT_PATH && !readMessage(body)) return reply(400, { error: "bad_request" });

  // The call to the chat engine is added here once its API is agreed. Until then
  // a valid request gets the same honest answer as a switched-off chat.
  return reply(503, { error: "agent_disabled" });
}
