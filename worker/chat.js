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
const BUSINESS_ID = "aitp";
const ENGINE_TIMEOUT_MS = 30000;

// Visitor limit: 12 requests a minute per IP, kept in this isolate's memory
// only. Cloudflare runs many isolates, so add a WAF rate-limiting rule on
// /api/chat* before go-live. The engine has its own session and daily limits.
const WINDOW_MS = 60000;
const MAX_PER_WINDOW = 12;
const recent = new Map();

function retryAfter(ip, now = Date.now()) {
  if (recent.size > 5000) recent.clear();
  const hits = (recent.get(ip) || []).filter((at) => now - at < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) return Math.ceil((hits[0] + WINDOW_MS - now) / 1000);
  hits.push(now);
  recent.set(ip, hits);
  return 0;
}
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
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (typeof body.message_id !== "string" || !UUID_V4.test(body.message_id)) return null;
  if (!text || text.length > MAX_MESSAGE_CHARS) return null;
  // Path only: query strings can carry personal details.
  const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page.split(/[?#]/)[0].slice(0, 200) : "/";
  return { message_id: body.message_id, text, lang: body.lang === "en" ? "en" : "bn", page };
}

/** Only a status is logged: never message text or a session id. */
function engineFailed(path, why) {
  console.error(JSON.stringify({ aitp_chat: path, engine: why }));
  return reply(503, { error: "unavailable" });
}

/** Web chat API v1 of the engine. */
async function forward(engine, path, body) {
  try {
    const res = await fetch(`${engine.url}/web/v1/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Web-Chat-Key": engine.key },
      body: JSON.stringify({ business_id: BUSINESS_ID, ...body }),
      redirect: "manual", // never carry the key to another address
      signal: AbortSignal.timeout(ENGINE_TIMEOUT_MS),
    });
    if (res.status === 429) return reply(429, { error: "rate_limited" }, { "Retry-After": res.headers.get("retry-after") || "60" });
    if (!res.ok) return engineFailed(path, res.status);
    const data = await res.json();
    if (path === "erase") return data?.ok === true ? reply(200, { ok: true }) : engineFailed(path, "not_confirmed");
    if (!Array.isArray(data?.replies) || data.replies.some((r) => typeof r !== "string")) return engineFailed(path, "bad_reply");
    // Only what the widget shows; the hand-over reason is internal.
    return reply(200, { replies: data.replies, handoff: data.handoff === true });
  } catch (error) {
    return engineFailed(path, error?.name || "error");
  }
}

export async function handleChat(request, env) {
  const url = new URL(request.url);
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" }, { Allow: "POST" });
  const engine = engineSettings(env);
  if (!engine) return reply(503, { error: "agent_disabled" });
  if (request.headers.get("origin") !== url.origin) return reply(403, { error: "origin_not_allowed" });
  const wait = retryAfter(request.headers.get("cf-connecting-ip") || "unknown");
  if (wait > 0) return reply(429, { error: "rate_limited" }, { "Retry-After": String(wait) });

  const body = await readJson(request);
  if (!body || typeof body.session_id !== "string" || !UUID_V4.test(body.session_id)) return reply(400, { error: "bad_request" });
  const session_id = body.session_id;
  if (url.pathname === ERASE_PATH) return forward(engine, "erase", { session_id });

  const message = readMessage(body);
  return message ? forward(engine, "chat", { session_id, ...message }) : reply(400, { error: "bad_request" });
}
