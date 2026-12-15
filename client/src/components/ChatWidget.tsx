import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { SendHorizontal, X } from "lucide-react";
import { config } from "@/lib/config";
import { MAX_MESSAGE_CHARS, askChat, deleteChat, type ChatLang, type ChatLink } from "@/lib/webChat";

interface Entry { who: "visitor" | "assistant" | "notice"; text: string; links?: ChatLink[] }

const COPY = {
  bn: {
    launcher: "AI সহকারীকে জিজ্ঞেস করুন",
    name: "সাথী",
    role: "AI সহকারী, মানুষ নয়",
    hello:
      "আসসালামু আলাইকুম! আমি সাথী, AI Team Premium-এর AI সহকারী। AI টুলটা একা ব্যবহার করবেন, নাকি কয়েকজন মিলে কাজে লাগাবেন? মানুষের সাথে কথা বলতে চাইলে \"মানুষ\" লিখুন।",
    privacy:
      "AI ভুল করতে পারে; দাম আর শর্ত টাকা দেওয়ার আগে টিম নিশ্চিত করবে। উত্তর দেওয়ার জন্য এই চ্যাট রাখা হয়, চাইলে মুছে দিতে পারেন। পাসওয়ার্ড, OTP, PIN বা কার্ড নম্বর লিখবেন না।",
    placeholder: "আপনার প্রশ্ন লিখুন",
    send: "পাঠান",
    close: "চ্যাট বন্ধ করুন",
    remove: "চ্যাট মুছুন",
    removed: "এই চ্যাট মুছে দেওয়া হয়েছে।",
    removeFailed: "এখন মোছা গেল না। একটু পরে আবার চেষ্টা করুন, অথবা WhatsApp-এ টিমকে জানান।",
    typing: "লিখছে…",
    busy: "একসাথে অনেক মেসেজ এসেছে। একটু পরে আবার লিখুন, অথবা WhatsApp-এ টিমকে জানান।",
    unavailable: "এখন উত্তর দিতে পারছি না। WhatsApp-এ টিমকে লিখুন।",
    person: "WhatsApp-এ মানুষের সাথে কথা বলুন",
    you: "আপনি",
  },
  en: {
    launcher: "Ask our AI assistant",
    name: "Sathi",
    role: "AI assistant, not a person",
    hello:
      "Hello! I'm Sathi, AI Team Premium's AI assistant. Is the AI tool for you alone, or for a few people at work? To talk to a person, just type \"human\".",
    privacy:
      "AI can make mistakes; the team confirms price and terms before you pay. This chat is stored so it can answer you, and you can delete it. Do not type a password, OTP, PIN or card number.",
    placeholder: "Type your question",
    send: "Send",
    close: "Close chat",
    remove: "Delete chat",
    removed: "This chat has been deleted.",
    removeFailed: "It could not be deleted just now. Try again shortly, or tell the team on WhatsApp.",
    typing: "Typing…",
    busy: "Too many messages at once. Try again in a moment, or message the team on WhatsApp.",
    unavailable: "I can't answer right now. Please message the team on WhatsApp.",
    person: "Talk to a person on WhatsApp",
    you: "You",
  },
} as const;

/** Mounted once in App, so the conversation survives moving between pages. */
export default function ChatWidget() {
  const [path] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<ChatLang>("bn");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const [working, setWorking] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const c = COPY[lang];

  useEffect(() => {
    if (isOpen) box.current?.focus();
    else if (opened.current) launcher.current?.focus();
    opened.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [entries, working]);

  async function send() {
    const message = text.trim();
    if (!message || working) return;
    setText("");
    setWorking(true);
    setEntries((prev) => [...prev, { who: "visitor", text: message }]);
    const result = await askChat(message, lang, path);
    setEntries((prev) => [
      ...prev,
      result.kind === "reply"
        ? { who: "assistant", text: result.text, links: result.links }
        : { who: "notice", text: c[result.kind] },
    ]);
    setWorking(false);
  }

  async function remove() {
    if (working) return;
    setWorking(true);
    const done = await deleteChat();
    setEntries((prev) => (done ? [{ who: "notice", text: c.removed }] : [...prev, { who: "notice", text: c.removeFailed }]));
    setWorking(false);
  }

  // Clear of the sticky bar on phones and of the two round buttons on desktop.
  if (!isOpen) {
    return (
      <button
        ref={launcher}
        type="button"
        data-testid="button-chat-open"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-3 md:bottom-8 md:right-28 z-40 h-12 min-w-12 rounded-full bg-primary px-3 md:px-4 text-sm font-semibold text-primary-foreground shadow-lg"
      >
        {/* Small and round on phones, where the full label covered page buttons. */}
        <span className="md:hidden" aria-hidden>AI</span>
        <span className="sr-only md:not-sr-only">{c.launcher}</span>
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label={`AI Team Premium: ${c.role}`}
      data-testid="chat-panel"
      onKeyDown={(e) => { if (e.key === "Escape") setIsOpen(false); }}
      className="fixed inset-x-2 bottom-2 md:inset-x-auto md:bottom-8 md:right-28 md:w-[380px] z-[110] flex max-h-[85dvh] flex-col rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 shadow-2xl"
    >
      <div className="flex items-center gap-1 rounded-t-xl bg-primary px-4 py-2 text-primary-foreground">
        <div className="flex-1">
          <p className="text-sm font-bold">{c.name} · AI Team Premium</p>
          <p className="text-xs">{c.role}</p>
        </div>
        <button type="button" className="p-2 text-xs font-semibold underline" onClick={() => setLang(lang === "bn" ? "en" : "bn")}>
          {lang === "bn" ? "English" : "বাংলা"}
        </button>
        <button type="button" className="p-2" aria-label={c.close} onClick={() => setIsOpen(false)}>
          <X size={18} aria-hidden />
        </button>
      </div>

      <div role="log" aria-live="polite" className="min-h-[9rem] flex-1 overflow-y-auto p-4 text-sm space-y-3">
        <p className="border-l-2 border-primary pl-3">{c.hello}</p>
        {entries.map((entry, i) => (
          <div key={i} className={entry.who === "visitor" ? "ml-10 rounded-lg bg-primary px-3 py-2 text-primary-foreground" : "border-l-2 border-primary pl-3"}>
            {entry.who === "visitor" && <span className="sr-only">{c.you}: </span>}
            <p className="whitespace-pre-wrap break-words">{entry.text}</p>
            {entry.links?.map((link) => (
              <a
                key={link.url}
                href={link.url}
                className="mt-1 block font-semibold underline"
                {...(link.url.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              >
                {link.label}
              </a>
            ))}
          </div>
        ))}
        {working && <p className="text-xs text-gray-500 dark:text-gray-400">{c.typing}</p>}
        <div ref={bottom} />
      </div>

      <form
        className="flex items-end gap-2 border-t border-gray-200 dark:border-gray-800 p-3"
        onSubmit={(e) => { e.preventDefault(); void send(); }}
      >
        <textarea
          ref={box}
          rows={2}
          value={text}
          maxLength={MAX_MESSAGE_CHARS}
          aria-label={c.placeholder}
          placeholder={c.placeholder}
          data-testid="input-chat"
          className="flex-1 resize-none rounded-md border border-gray-300 dark:border-gray-700 bg-transparent p-2 text-base"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // isComposing: Enter also accepts a word in Bangla keyboards.
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            void send();
          }}
        />
        <button type="submit" aria-label={c.send} disabled={working || !text.trim()} className="rounded-md bg-primary p-3 text-primary-foreground disabled:opacity-50">
          <SendHorizontal size={18} aria-hidden />
        </button>
      </form>

      <div className="px-3 pb-3 text-xs text-gray-600 dark:text-gray-400">
        <p>{c.privacy}</p>
        <div className="mt-2 flex flex-wrap justify-between gap-2">
          <a href={config.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">{c.person}</a>
          {entries.some((e) => e.who !== "notice") && (
            <button type="button" className="underline disabled:opacity-50" disabled={working} onClick={() => void remove()}>{c.remove}</button>
          )}
        </div>
      </div>
    </section>
  );
}
