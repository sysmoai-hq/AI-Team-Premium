import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search, ExternalLink, ArrowRight, X } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { usePageMeta } from "@/hooks/use-page-meta";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { trackWhatsAppClick } from "@/lib/analytics";
import { bnDigits } from "@/lib/bangla-numerals";
import { config } from "@/lib/config";
import { isPublicReviewPath } from "@shared/public-review.js";
import { DIRECTORY_BASE, DIRECTORY_PAGES as RAW_PAGES } from "@shared/ai-for-teams-pages.js";
import NotFound from "@/pages/not-found";

/**
 * AI for Teams: a directory of AI tools for teams and organisations.
 *
 * The tool data is exported from the UTSHO master catalog into
 * client/public/data/ai-for-teams/ (see shared/ai-for-teams-pages.js), so a
 * catalog update needs no code change here. One component serves the hub, the
 * need pages and the category pages. A tool's details open in a side panel
 * (?tool=<slug>) rather than on a page of their own: the same tool text is
 * already published elsewhere, and a second indexable copy would compete.
 *
 * Prices: only the provider's own list price, only where the catalog marks it
 * checked, always with the date. AI Team Premium's own prices are not shown
 * here; a tool links to its product page when the site sells it.
 */

type Lang = "en" | "bn";
interface Bi { en: string; bn: string }
interface Money { cur: string; v: number; per?: string }
interface ShopLink { href: string; label: string }
type Status = "verified" | "cross-checked" | "unchecked" | "closed";

interface IndexTool {
  slug: string;
  name: string;
  category: string;
  needs: string[];
  demand: number;
  status: Status;
  free: boolean;
  /** The panel shows at least one provider price. */
  priced: boolean;
  what: Bi;
  aka: string[];
  from?: Money;
  checkedOn?: string;
  shop?: ShopLink[];
}

interface Plan { name: string; price: Money | null; per: string; unit: string; yearly?: number; limits?: string }

interface FullTool extends IndexTool {
  provider: string;
  uses: { en: string[]; bn: string[] };
  limits: { en: string[]; bn: string[] };
  freeDetail: string;
  officialUrl: string;
  pricingUrl: string;
  plans: Plan[];
}

interface Category { key: string; en: string; bn: string; icon: string; count: number }
interface Need extends Category { group: string; featured: boolean }
interface Sector { key: string; en: string; bn: string; count: number }
interface Task { id: string; sector: string; en: string; bn: string; how: Bi; caution: Bi; tools: string[] }

interface DirectoryMeta {
  updated: string;
  toolCount: number;
  checkedCount: number;
  pricedCount: number;
  closedCount: number;
  unit: { cta: Bi; disclaimer: Bi; promises: Bi[]; policyUrl: string };
  categories: Category[];
  needs: Need[];
  groups: { key: string; en: string; bn: string }[];
  sectors: Sector[];
  tasks: Task[];
  taskTools: Record<string, { name: string; category: string }>;
}

interface DirectoryPage {
  kind: "hub" | "need" | "category";
  key: string;
  title: string;
  description: string;
  h1: Bi;
  intro: Bi;
}

const PAGES = RAW_PAGES as Record<string, DirectoryPage | undefined>;
const DATA = "/data/ai-for-teams";
const FIRST_PAGE = 24;
const LANG_KEY = "ai-for-teams-lang";
const BANGLA_FONT = "'Hind Siliguri', Inter, sans-serif";

const UI = {
  en: {
    home: "Home",
    directory: "AI for Teams",
    language: "বাংলা",
    languageLabel: "Show this page in Bangla",
    search: "Search tools, needs or tasks, e.g. meeting notes, CRM, Bangla",
    tools: (n: string) => `${n} tools`,
    needs: (n: string) => `${n} needs`,
    categories: (n: string) => `${n} categories`,
    pricedTools: (n: string) => `${n} show the provider's price`,
    closedTools: (n: string) => `${n} closed, kept for reference`,
    updated: (d: string) => `Updated ${d}`,
    featured: "Start with what your team needs",
    moreNeeds: "More needs",
    byCategory: "Browse by category",
    allTools: "All tools",
    needTools: "Tools for this need",
    categoryTools: "Tools in this category",
    allNeeds: "All needs",
    allCategories: "All categories",
    onlyChecked: "Shows provider price",
    onlyFree: "Has a free plan",
    showing: (a: string, b: string) => `Showing ${a} of ${b}`,
    showMore: "Show more tools",
    none: "No tool matches. Try fewer words, or ask us on WhatsApp.",
    clear: "Clear filters",
    status: {
      verified: (d: string) => `Price checked ${d}`,
      "cross-checked": (d: string) => `Price cross-checked ${d}`,
      unchecked: (_d: string) => "Price not yet checked",
      closed: (_d: string) => "Closed — not recommended",
    },
    checkedNoPrice: (d: string) => `Checked ${d}`,
    from: "Provider price from",
    free: "Free plan",
    details: "Details",
    tasks: "Real-life tasks, step by step",
    tasksIntro: "Common jobs at work, with tools that fit and a first step to try.",
    allSectors: "All",
    note: "Keep in mind:",
    inThisNeed: "Categories in this need",
    inThisCategory: "Needs these tools cover",
    otherNeeds: "Other needs",
    otherCategories: "Other categories",
    what: "What it does",
    goodFor: "Good for",
    keepInMind: "Keep in mind",
    plans: "Provider plans and list prices",
    planChecked: (d: string) => `Checked on ${d} on the provider's own pricing page.`,
    planCross: (d: string) => `Cross-checked on ${d} with a reliable source.`,
    planChange: "Prices change, so confirm on the provider's page before you buy.",
    noPrice: "We have not checked this tool's price yet. See the provider's page for current plans.",
    noPlans: (d: string) => `Checked on ${d}, but the plan list could not be shown here. See the provider's pricing page.`,
    closedNote: "This product has closed or been replaced. It stays listed so that anyone looking for it can see that.",
    yearly: (p: string) => `${p}/month if billed yearly`,
    priceOnPage: "see provider",
    officialSite: "Official website",
    pricingPage: "Provider pricing page",
    fromUs: "Plans from AI Team Premium",
    ask: (tool: string) => `Ask AI Team Premium about ${tool}`,
    englishOnly: "Bangla text is not available yet for this item.",
    infoNote:
      "This directory is for information. A tool listed here is not necessarily sold by AI Team Premium; ask us what we can arrange for your team.",
    priceNote:
      "Prices in this directory are the provider's own list prices, in the provider's currency, with the date they were checked. They are not AI Team Premium's prices, and your final cost can differ because of tax, card fees and exchange rates.",
    policy: "Refund and order policy",
    close: "Close",
    loading: "Loading the directory…",
    failed: "The directory could not be loaded. Please refresh the page.",
    per: { month: "/month", year: "/year", usage: " per use", one_time: " one-time" } as Record<string, string>,
    unit: { seat: "per seat", user: "per user", credit: "per credit pack", "add-on": "add-on", usage: "pay as you go" } as Record<string, string>,
  },
  bn: {
    home: "হোম",
    directory: "টিমের জন্য AI",
    language: "English",
    languageLabel: "Show this page in English",
    search: "টুল, প্রয়োজন বা কাজ খুঁজুন, যেমন মিটিং, CRM, বাংলা",
    tools: (n: string) => `${n}টি টুল`,
    needs: (n: string) => `${n}টি প্রয়োজন`,
    categories: (n: string) => `${n}টি ক্যাটাগরি`,
    pricedTools: (n: string) => `${n}টিতে প্রোভাইডারের দাম দেখানো`,
    closedTools: (n: string) => `${n}টি বন্ধ, রেফারেন্সের জন্য রাখা`,
    updated: (d: string) => `আপডেট ${d}`,
    featured: "আপনার টিমের প্রয়োজন দিয়ে শুরু করুন",
    moreNeeds: "আরও প্রয়োজন",
    byCategory: "ক্যাটাগরি অনুযায়ী দেখুন",
    allTools: "সব টুল",
    needTools: "এই প্রয়োজনের টুল",
    categoryTools: "এই ক্যাটাগরির টুল",
    allNeeds: "সব প্রয়োজন",
    allCategories: "সব ক্যাটাগরি",
    onlyChecked: "প্রোভাইডারের দাম আছে",
    onlyFree: "ফ্রি প্ল্যান আছে",
    showing: (a: string, b: string) => `${b}টির মধ্যে ${a}টি দেখানো হচ্ছে`,
    showMore: "আরও টুল দেখুন",
    none: "কোনো টুল মেলেনি। কম শব্দে খুঁজুন, অথবা WhatsApp-এ আমাদের জিজ্ঞেস করুন।",
    clear: "ফিল্টার মুছুন",
    status: {
      verified: (d: string) => `দাম যাচাই ${d}`,
      "cross-checked": (d: string) => `দাম মিলিয়ে দেখা ${d}`,
      unchecked: (_d: string) => "দাম এখনো যাচাই হয়নি",
      closed: (_d: string) => "বন্ধ — সুপারিশ করা হয় না",
    },
    checkedNoPrice: (d: string) => `যাচাই ${d}`,
    from: "প্রোভাইডারের দাম শুরু",
    free: "ফ্রি প্ল্যান",
    details: "বিস্তারিত",
    tasks: "বাস্তব কাজ, ধাপে ধাপে",
    tasksIntro: "কাজের সাধারণ চাহিদা, মানানসই টুল ও চেষ্টা করার প্রথম ধাপসহ।",
    allSectors: "সব",
    note: "খেয়াল রাখুন:",
    inThisNeed: "এই প্রয়োজনের ক্যাটাগরি",
    inThisCategory: "এই টুলগুলো যে প্রয়োজন মেটায়",
    otherNeeds: "অন্য প্রয়োজন",
    otherCategories: "অন্য ক্যাটাগরি",
    what: "কী করে",
    goodFor: "যে কাজে ভালো",
    keepInMind: "মনে রাখুন",
    plans: "প্রোভাইডারের প্ল্যান ও তালিকা মূল্য",
    planChecked: (d: string) => `${d} তারিখে প্রোভাইডারের নিজের প্রাইসিং পেজে যাচাই করা।`,
    planCross: (d: string) => `${d} তারিখে নির্ভরযোগ্য সূত্রে মিলিয়ে দেখা।`,
    planChange: "দাম বদলায়, তাই কেনার আগে প্রোভাইডারের পেজে নিশ্চিত হয়ে নিন।",
    noPrice: "এই টুলের দাম আমরা এখনো যাচাই করিনি। বর্তমান প্ল্যান প্রোভাইডারের পেজে দেখুন।",
    noPlans: (d: string) => `${d} তারিখে যাচাই করা, তবে প্ল্যানের তালিকা এখানে দেখানো যাচ্ছে না। প্রোভাইডারের প্রাইসিং পেজ দেখুন।`,
    closedNote: "এই প্রোডাক্ট বন্ধ হয়ে গেছে বা অন্য কিছু এর জায়গা নিয়েছে। কেউ খুঁজলে যেন সেটা জানতে পারেন, তাই তালিকায় রাখা হয়েছে।",
    yearly: (p: string) => `বছরে বিল হলে মাসে ${p}`,
    priceOnPage: "প্রোভাইডারের পেজ দেখুন",
    officialSite: "অফিশিয়াল ওয়েবসাইট",
    pricingPage: "প্রোভাইডারের প্রাইসিং পেজ",
    fromUs: "AI Team Premium-এর প্ল্যান",
    ask: (tool: string) => `${tool} নিয়ে AI Team Premium-কে জিজ্ঞেস করুন`,
    englishOnly: "এই অংশের বাংলা লেখা এখনো তৈরি হয়নি।",
    infoNote:
      "এই তালিকা তথ্যের জন্য। এখানে থাকা প্রতিটি টুল AI Team Premium বিক্রি করে, এমন নয়; আপনার টিমের জন্য কী ব্যবস্থা করা যায় আমাদের জিজ্ঞেস করুন।",
    priceNote:
      "এই তালিকার দাম প্রোভাইডারের নিজের তালিকা মূল্য, প্রোভাইডারের মুদ্রায়, যাচাইয়ের তারিখসহ। এগুলো AI Team Premium-এর দাম নয়, আর কর, কার্ড ফি ও বিনিময় হারের কারণে আপনার চূড়ান্ত খরচ আলাদা হতে পারে।",
    policy: "রিফান্ড ও অর্ডার নীতিমালা",
    close: "বন্ধ করুন",
    loading: "তালিকা লোড হচ্ছে…",
    failed: "তালিকা লোড করা যায়নি। পেজটি আবার লোড করুন।",
    per: { month: "/মাস", year: "/বছর", usage: " প্রতি ব্যবহারে", one_time: " এককালীন" } as Record<string, string>,
    unit: { seat: "প্রতি সিট", user: "প্রতি ইউজার", credit: "প্রতি ক্রেডিট প্যাক", "add-on": "অ্যাড-অন", usage: "যত ব্যবহার তত দাম" } as Record<string, string>,
  },
};
type Strings = (typeof UI)["en"];

// ------------------------------------------------------------------ helpers

function num(n: number, lang: Lang) {
  // Usage prices can be fractions of a cent (USD 0.0043 a minute): never round those away.
  const text = n.toLocaleString("en-US", { maximumFractionDigits: n !== 0 && Math.abs(n) < 1 ? 6 : 2 });
  return lang === "bn" ? text.replace(/[0-9]/g, (d) => bnDigits(Number(d))) : text;
}

function date(iso: string | undefined, lang: Lang) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function money(m: Money, lang: Lang) {
  if (m.v === 0) return lang === "bn" ? "ফ্রি" : "Free";
  return `${m.cur} ${num(m.v, lang)}`;
}

/** Bangla when there is Bangla text, English otherwise — and say which. */
function pick(text: Bi, lang: Lang): { text: string; lang: Lang } {
  if (lang === "bn" && text.bn) return { text: text.bn, lang: "bn" };
  return { text: text.en, lang: "en" };
}

function bnStyle(lang: Lang) {
  return lang === "bn" ? { fontFamily: BANGLA_FONT } : undefined;
}

function waHref(message: string) {
  return `${config.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

function readTool(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("tool") ?? "";
}

function writeTool(slug: string) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("tool", slug);
  else url.searchParams.delete("tool");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}

function initialLang(): Lang {
  if (typeof window === "undefined") return "en";
  const asked = new URLSearchParams(window.location.search).get("lang");
  if (asked === "bn" || asked === "en") return asked;
  try {
    return window.localStorage.getItem(LANG_KEY) === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json() as Promise<T>;
}

function useDirectory() {
  const meta = useQuery({ queryKey: ["ai-for-teams", "meta"], queryFn: () => getJson<DirectoryMeta>(`${DATA}/meta.json`), staleTime: Infinity });
  const index = useQuery({
    queryKey: ["ai-for-teams", "index"],
    queryFn: () => getJson<{ tools: IndexTool[] }>(`${DATA}/tools-index.json`),
    staleTime: Infinity,
  });
  return { meta: meta.data, tools: index.data?.tools, failed: meta.isError || index.isError };
}

function normalisePath(location: string) {
  const path = location.split("?")[0].split("#")[0];
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

// ------------------------------------------------------------------ page

export default function AiForTeams() {
  const [location] = useLocation();
  const path = normalisePath(location);
  const page = PAGES[path];

  usePageMeta({
    title: page ? page.title : "Page Not Found",
    description: page?.description,
    path: page ? path : undefined,
  });

  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
  }, [lang]);

  const { meta, tools, failed } = useDirectory();
  const [openSlug, setOpenSlug] = useState<string>(readTool);

  // The same component instance serves every directory route, so moving to another page (a need link
  // inside the panel, say) must re-read ?tool= rather than keep the old panel open.
  useEffect(() => setOpenSlug(readTool()), [path]);

  // Opening a panel is browsing, not an order click, so it is not reported as a CTA event.
  const openTool = (slug: string, _source: string) => {
    setOpenSlug(slug);
    writeTool(slug);
  };
  const closeTool = () => {
    setOpenSlug("");
    writeTool("");
  };

  if (!page) return <NotFound />;

  const t = UI[lang];
  const needLabel = (key: string) => meta?.needs.find((n) => n.key === key);
  // Same items as the server's breadcrumb (lib/structured-data.js): the page title without the brand.
  const crumbs = page.kind === "hub"
    ? [{ name: "Home", path: "/" }, { name: page.title, path: DIRECTORY_BASE }]
    : [{ name: "Home", path: "/" }, { name: "AI for Teams", path: DIRECTORY_BASE }, { name: page.title, path }];

  return (
    <Layout>
      <BreadcrumbSchema items={crumbs} />

      <section className="bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Link href="/" className="hover:underline" lang={lang} style={bnStyle(lang)}>{t.home}</Link>
              <span aria-hidden="true">/</span>
              {page.kind === "hub" ? (
                <span className="font-semibold text-gray-700 dark:text-gray-200" lang={lang} style={bnStyle(lang)}>{t.directory}</span>
              ) : (
                <>
                  <Link href={DIRECTORY_BASE} className="hover:underline" lang={lang} style={bnStyle(lang)}>{t.directory}</Link>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-200" lang={lang} style={bnStyle(lang)}>
                    {page.h1[lang]}
                  </span>
                </>
              )}
            </nav>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              aria-label={t.languageLabel}
              lang={lang === "en" ? "bn" : "en"}
              data-testid="button-directory-language"
              className="rounded-full border border-blue-200 bg-white px-4 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
              style={lang === "en" ? { fontFamily: BANGLA_FONT } : undefined}
            >
              {t.language}
            </button>
          </div>

          <h1 className="mt-6 text-3xl md:text-5xl font-bold tracking-tight text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
            {page.kind === "need" && meta && <span aria-hidden="true" className="mr-3">{needLabel(page.key)?.icon}</span>}
            {page.kind === "category" && meta && (
              <span aria-hidden="true" className="mr-3">{meta.categories.find((c) => c.key === page.key)?.icon}</span>
            )}
            {page.h1[lang]}
          </h1>
          <p className="mt-4 max-w-3xl text-base md:text-lg leading-relaxed text-gray-600 dark:text-gray-300" lang={lang} style={bnStyle(lang)}>
            {lang === "bn" ? page.intro.bn.replace(/[0-9]/g, (d) => bnDigits(Number(d))) : page.intro.en}
          </p>

          {meta && (
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
              {page.kind === "hub" ? (
                <>
                  <span><strong className="text-gray-900 dark:text-white">{t.tools(num(meta.toolCount, lang))}</strong></span>
                  <span>{t.needs(num(meta.needs.length, lang))}</span>
                  <span>{t.categories(num(meta.categories.length, lang))}</span>
                  <span>{t.pricedTools(num(meta.pricedCount, lang))}</span>
                  <span>{t.closedTools(num(meta.closedCount, lang))}</span>
                </>
              ) : (
                <span>
                  <strong className="text-gray-900 dark:text-white">
                    {t.tools(num(
                      page.kind === "need"
                        ? meta.needs.find((n) => n.key === page.key)?.count ?? 0
                        : meta.categories.find((c) => c.key === page.key)?.count ?? 0,
                      lang
                    ))}
                  </strong>
                </span>
              )}
              <span>{t.updated(date(meta.updated, lang))}</span>
            </p>
          )}
        </div>
      </section>

      {failed && (
        <p role="alert" className="mx-auto max-w-7xl px-6 lg:px-10 py-10 text-red-700 dark:text-red-400" lang={lang} style={bnStyle(lang)}>
          {t.failed}
        </p>
      )}
      {!failed && (!meta || !tools) && (
        <p className="mx-auto max-w-7xl px-6 lg:px-10 py-10 text-gray-500" lang={lang} style={bnStyle(lang)}>{t.loading}</p>
      )}

      {meta && tools && (
        <>
          {page.kind === "hub" && <NeedGrid meta={meta} lang={lang} t={t} />}

          <ToolExplorer
            key={path}
            page={page}
            meta={meta}
            tools={tools}
            lang={lang}
            t={t}
            onOpen={openTool}
          />

          {page.kind === "hub" && <TaskSection meta={meta} lang={lang} t={t} onOpen={openTool} />}
          {page.kind === "hub" && <CategoryGrid meta={meta} lang={lang} t={t} heading={t.byCategory} />}
          {page.kind === "need" && <OtherLinks kind="need" current={page.key} meta={meta} lang={lang} t={t} />}
          {page.kind === "category" && <OtherLinks kind="category" current={page.key} meta={meta} lang={lang} t={t} />}

          <TrustPanel meta={meta} lang={lang} t={t} source={page.kind === "hub" ? "hub" : `${page.kind}:${page.key}`} />

          <ToolPanel
            slug={openSlug}
            tools={tools}
            meta={meta}
            lang={lang}
            t={t}
            onClose={closeTool}
          />
        </>
      )}
    </Layout>
  );
}

// ------------------------------------------------------------------ hub blocks

function NeedGrid({ meta, lang, t }: { meta: DirectoryMeta; lang: Lang; t: Strings }) {
  const featured = meta.needs.filter((n) => n.featured);
  const rest = meta.needs.filter((n) => !n.featured);
  return (
    <section className="py-10 md:py-12" aria-labelledby="needs-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <h2 id="needs-heading" className="text-2xl font-bold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
          {t.featured}
        </h2>
        <ul className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {featured.map((n) => (
            <li key={n.key}>
              <Link
                href={`${DIRECTORY_BASE}/need/${n.key}`}
                data-testid={`link-need-${n.key}`}
                className="flex h-full flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:gap-3 sm:p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
              >
                <span aria-hidden="true" className="text-2xl leading-none">{n.icon}</span>
                <span>
                  <span className="block font-semibold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>{n[lang]}</span>
                  <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
                    {t.tools(num(n.count, lang))}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {rest.length > 0 && (
          <>
            <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
              {t.moreNeeds}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {rest.map((n) => (
                <li key={n.key}>
                  <Link
                    href={`${DIRECTORY_BASE}/need/${n.key}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-gray-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-gray-300 dark:hover:text-blue-300"
                    lang={lang}
                    style={bnStyle(lang)}
                  >
                    <span aria-hidden="true">{n.icon}</span>
                    {n[lang]}
                    <span className="text-gray-400">· {num(n.count, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

function CategoryGrid({ meta, lang, t, heading }: { meta: DirectoryMeta; lang: Lang; t: Strings; heading: string }) {
  return (
    <section className="py-10 md:py-12 bg-slate-50 dark:bg-slate-900/40" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <h2 id="categories-heading" className="text-2xl font-bold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
          {heading}
        </h2>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {meta.categories.map((c) => (
            <li key={c.key}>
              <Link
                href={`${DIRECTORY_BASE}/category/${c.key}`}
                data-testid={`link-category-${c.key}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition hover:border-blue-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex items-center gap-2 font-medium text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
                  <span aria-hidden="true">{c.icon}</span>
                  {c[lang]}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>{t.tools(num(c.count, lang))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OtherLinks({ kind, current, meta, lang, t }: { kind: "need" | "category"; current: string; meta: DirectoryMeta; lang: Lang; t: Strings }) {
  const all: Category[] = kind === "need" ? meta.needs : meta.categories;
  const items = all.filter((x) => x.key !== current);
  return (
    <section className="py-10 bg-slate-50 dark:bg-slate-900/40" aria-labelledby="other-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <h2 id="other-heading" className="text-xl font-bold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
          {kind === "need" ? t.otherNeeds : t.otherCategories}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {items.map((x) => (
            <li key={x.key}>
              <Link
                href={`${DIRECTORY_BASE}/${kind}/${x.key}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-gray-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-gray-300"
                lang={lang}
                style={bnStyle(lang)}
              >
                <span aria-hidden="true">{x.icon}</span>
                {x[lang]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ tool list

// Everything a search may match for one tool: its names and summary, its
// category and needs in both languages, and the real-life tasks it is listed
// under (so "invoice" finds the tools of "Send invoices and follow-ups").
function haystack(tool: IndexTool, meta: DirectoryMeta, taskText: Map<string, string[]>) {
  const cat = meta.categories.find((c) => c.key === tool.category);
  const needs = tool.needs.map((k) => meta.needs.find((n) => n.key === k)).filter(Boolean) as Need[];
  return [
    tool.name, ...tool.aka, tool.what.en, tool.what.bn, cat?.en, cat?.bn,
    ...needs.flatMap((n) => [n.en, n.bn]),
    ...(taskText.get(tool.slug) ?? []),
  ].join(" ").toLowerCase();
}

function tasksByTool(meta: DirectoryMeta) {
  const text = new Map<string, string[]>();
  for (const task of meta.tasks) {
    for (const slug of task.tools) text.set(slug, [...(text.get(slug) ?? []), task.en, task.bn, task.how.en, task.how.bn]);
  }
  return text;
}

function ToolExplorer({
  page, meta, tools, lang, t, onOpen,
}: {
  page: DirectoryPage; meta: DirectoryMeta; tools: IndexTool[]; lang: Lang; t: Strings; onOpen: (slug: string, source: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [need, setNeed] = useState("");
  const [category, setCategory] = useState("");
  const [checkedOnly, setCheckedOnly] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);
  const [shown, setShown] = useState(FIRST_PAGE);

  const scoped = useMemo(() => {
    const inPage = tools.filter((tool) =>
      page.kind === "need" ? tool.needs.includes(page.key) : page.kind === "category" ? tool.category === page.key : true
    );
    // Closed products stay findable but never lead a list.
    return [...inPage.filter((x) => x.status !== "closed"), ...inPage.filter((x) => x.status === "closed")];
  }, [tools, page]);

  const searchable = useMemo(() => {
    const taskText = tasksByTool(meta);
    return new Map(scoped.map((tool) => [tool.slug, haystack(tool, meta, taskText)]));
  }, [scoped, meta]);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = scoped.filter((tool) => {
      if (need && !tool.needs.includes(need)) return false;
      if (category && tool.category !== category) return false;
      if (checkedOnly && !tool.priced) return false;
      if (freeOnly && !tool.free) return false;
      const text = searchable.get(tool.slug) ?? "";
      return words.every((w) => text.includes(w));
    });
    if (!words.length) return matched;
    const q = words.join(" ");
    const starts = matched.filter((x) => x.name.toLowerCase().startsWith(q));
    return [...starts, ...matched.filter((x) => !x.name.toLowerCase().startsWith(q))];
  }, [scoped, searchable, query, need, category, checkedOnly, freeOnly]);

  useEffect(() => setShown(FIRST_PAGE), [query, need, category, checkedOnly, freeOnly]);

  // The filter that is not the page's own scope: categories on a need page, needs on a category page.
  const needOptions = meta.needs.filter((n) => scoped.some((x) => x.needs.includes(n.key)));
  const categoryOptions = meta.categories.filter((c) => scoped.some((x) => x.category === c.key));
  const filtered = Boolean(query || need || category || checkedOnly || freeOnly);
  const heading = page.kind === "hub" ? t.allTools : page.kind === "need" ? t.needTools : t.categoryTools;
  const source = page.kind === "hub" ? "hub" : `${page.kind}:${page.key}`;

  return (
    <section className="py-10 md:py-12" aria-labelledby="tools-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <h2 id="tools-heading" className="text-2xl font-bold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>
          {heading}
        </h2>

        {page.kind !== "hub" && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
              {page.kind === "need" ? t.inThisNeed : t.inThisCategory}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {(page.kind === "need" ? categoryOptions : needOptions).map((x) => (
                <li key={x.key}>
                  <Link
                    href={`${DIRECTORY_BASE}/${page.kind === "need" ? "category" : "need"}/${x.key}`}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-800 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-200"
                    lang={lang}
                    style={bnStyle(lang)}
                  >
                    <span aria-hidden="true">{x.icon}</span>
                    {x[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{t.search}</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              data-testid="input-directory-search"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-blue-900"
              lang={lang}
              style={bnStyle(lang)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {page.kind !== "need" && (
              <select
                value={need}
                onChange={(e) => setNeed(e.target.value)}
                aria-label={t.allNeeds}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-gray-800 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-100"
                lang={lang}
                style={bnStyle(lang)}
              >
                <option value="">{t.allNeeds}</option>
                {needOptions.map((n) => <option key={n.key} value={n.key}>{n[lang]}</option>)}
              </select>
            )}
            {page.kind !== "category" && (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label={t.allCategories}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-gray-800 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-100"
                lang={lang}
                style={bnStyle(lang)}
              >
                <option value="">{t.allCategories}</option>
                {categoryOptions.map((c) => <option key={c.key} value={c.key}>{c[lang]}</option>)}
              </select>
            )}
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-gray-800 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-100" lang={lang} style={bnStyle(lang)}>
              <input type="checkbox" checked={checkedOnly} onChange={(e) => setCheckedOnly(e.target.checked)} className="accent-blue-600" />
              {t.onlyChecked}
            </label>
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-gray-800 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-100" lang={lang} style={bnStyle(lang)}>
              <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} className="accent-blue-600" />
              {t.onlyFree}
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400" aria-live="polite" lang={lang} style={bnStyle(lang)}>
          <span>{t.showing(num(Math.min(shown, results.length), lang), num(results.length, lang))}</span>
          {filtered && (
            <button
              type="button"
              onClick={() => { setQuery(""); setNeed(""); setCategory(""); setCheckedOnly(false); setFreeOnly(false); }}
              className="inline-flex items-center gap-1 text-blue-700 hover:underline dark:text-blue-300"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
              {t.clear}
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-gray-600 dark:border-slate-700 dark:text-gray-300" lang={lang} style={bnStyle(lang)}>
            {t.none}
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {results.slice(0, shown).map((tool) => (
              <li key={tool.slug}>
                <ToolCard tool={tool} meta={meta} lang={lang} t={t} onOpen={() => onOpen(tool.slug, source)} />
              </li>
            ))}
          </ul>
        )}

        {shown < results.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShown((n) => n + 48)}
              data-testid="button-directory-more"
              className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              lang={lang}
              style={bnStyle(lang)}
            >
              {t.showMore}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ tool, lang, t }: { tool: IndexTool; lang: Lang; t: Strings }) {
  const styles: Record<Status, string> = {
    verified: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    "cross-checked": "bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    unchecked: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    closed: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${styles[tool.status]}`} lang={lang} style={bnStyle(lang)}>
      {(tool.status === "verified" || tool.status === "cross-checked") && !tool.priced
        ? t.checkedNoPrice(date(tool.checkedOn, lang))
        : t.status[tool.status](date(tool.checkedOn, lang))}
    </span>
  );
}

function ToolCard({ tool, meta, lang, t, onOpen }: { tool: IndexTool; meta: DirectoryMeta; lang: Lang; t: Strings; onOpen: () => void }) {
  const what = pick(tool.what, lang);
  const cat = meta.categories.find((c) => c.key === tool.category);
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-5 transition hover:shadow-md dark:bg-slate-900 ${
        tool.status === "closed" ? "border-slate-200 opacity-75 dark:border-slate-800" : "border-slate-200 hover:border-blue-300 dark:border-slate-800 dark:hover:border-blue-800"
      }`}
      data-testid={`card-tool-${tool.slug}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{tool.name}</h3>
        {tool.free && (
          <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200" lang={lang} style={bnStyle(lang)}>
            {t.free}
          </span>
        )}
      </div>
      {cat && (
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
          <span aria-hidden="true">{cat.icon}</span> {cat[lang]}
        </p>
      )}
      {what.text && (
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-3" lang={what.lang} style={bnStyle(what.lang)}>
          {what.text}
        </p>
      )}
      <div className="mt-auto pt-4 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <StatusBadge tool={tool} lang={lang} t={t} />
          {tool.from && tool.status !== "closed" && (
            <span className="text-xs text-gray-600 dark:text-gray-400" lang={lang} style={bnStyle(lang)}>
              {t.from}{" "}
              <strong className="text-gray-900 dark:text-white">{money(tool.from, lang)}</strong>
              {tool.from.v > 0 && (t.per[tool.from.per ?? ""] ?? "")}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`${t.details}: ${tool.name}`}
          data-testid={`button-tool-${tool.slug}`}
          className="inline-flex items-center gap-1 rounded-full border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-blue-900 dark:text-blue-300 dark:hover:bg-slate-800"
          lang={lang}
          style={bnStyle(lang)}
        >
          {t.details}
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

// ------------------------------------------------------------------ tasks

function TaskSection({ meta, lang, t, onOpen }: { meta: DirectoryMeta; lang: Lang; t: Strings; onOpen: (slug: string, source: string) => void }) {
  const [sector, setSector] = useState(meta.sectors[0]?.key ?? "");
  const shown = meta.tasks.filter((task) => !sector || task.sector === sector);
  return (
    <section className="py-10 md:py-12" aria-labelledby="tasks-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <h2 id="tasks-heading" className="text-2xl font-bold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>{t.tasks}</h2>
        <p className="mt-2 text-gray-600 dark:text-gray-300" lang={lang} style={bnStyle(lang)}>{t.tasksIntro}</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t.tasks}>
          {[{ key: "", en: t.allSectors, bn: t.allSectors, count: meta.tasks.length }, ...meta.sectors].map((s) => (
            <button
              key={s.key || "all"}
              type="button"
              onClick={() => setSector(s.key)}
              aria-pressed={sector === s.key}
              className={`rounded-full px-3 py-1.5 text-sm transition ${
                sector === s.key
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-gray-700 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:text-gray-300"
              }`}
              lang={lang}
              style={bnStyle(lang)}
            >
              {s[lang]} <span className="opacity-70">· {num(s.count, lang)}</span>
            </button>
          ))}
        </div>
        <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {shown.map((task) => {
            const how = pick(task.how, lang);
            const caution = pick(task.caution, lang);
            return (
              <li key={task.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-semibold text-gray-900 dark:text-white" lang={lang} style={bnStyle(lang)}>{task[lang] || task.en}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300" lang={how.lang} style={bnStyle(how.lang)}>{how.text}</p>
                {caution.text && (
                  <p className="mt-2 text-xs text-amber-800 dark:text-amber-300" lang={caution.lang} style={bnStyle(caution.lang)}>
                    <span lang={lang} style={bnStyle(lang)}>{t.note}</span> {caution.text}
                  </p>
                )}
                <ul className="mt-3 flex flex-wrap gap-2">
                  {task.tools.map((slug) => (
                    <li key={slug}>
                      <button
                        type="button"
                        onClick={() => onOpen(slug, `task:${task.id}`)}
                        className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-gray-800 transition hover:bg-blue-100 hover:text-blue-800 dark:bg-slate-800 dark:text-gray-200"
                      >
                        {meta.taskTools[slug]?.name ?? slug}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ trust + CTA

function TrustPanel({ meta, lang, t, source }: { meta: DirectoryMeta; lang: Lang; t: Strings; source: string }) {
  const cta = pick(meta.unit.cta, lang);
  const disclaimer = pick(meta.unit.disclaimer, lang);
  return (
    <section className="py-10 md:py-14" aria-label={cta.text}>
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="rounded-3xl bg-slate-900 p-6 md:p-10 text-white dark:bg-slate-900 dark:ring-1 dark:ring-slate-800">
          <ul className="grid gap-3 md:grid-cols-3">
            {meta.unit.promises.map((p) => {
              const text = pick(p, lang);
              return (
                <li key={p.en} className="rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-slate-100" lang={text.lang} style={bnStyle(text.lang)}>
                  {text.text}
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300" lang={lang} style={bnStyle(lang)}>{t.infoNote}</p>
            <a
              href={waHref("Hi! I'm looking at the AI for Teams directory on AI Team Premium. Can you help my team choose and set up the right tools?")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("ai-for-teams", undefined, undefined, `ai-for-teams:${source}`)}
              data-testid="link-directory-whatsapp"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              lang={cta.lang}
              style={bnStyle(cta.lang)}
            >
              {cta.text}
            </a>
          </div>
          <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400" lang={lang} style={bnStyle(lang)}>
            {t.priceNote}{" "}
            <span lang={disclaimer.lang} style={bnStyle(disclaimer.lang)}>{disclaimer.text}</span>{" "}
            {meta.unit.policyUrl && (
              <Link href={new URL(meta.unit.policyUrl).pathname} className="underline hover:text-white">{t.policy}</Link>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ tool panel

function ToolPanel({
  slug, tools, meta, lang, t, onClose,
}: {
  slug: string; tools: IndexTool[]; meta: DirectoryMeta; lang: Lang; t: Strings; onClose: () => void;
}) {
  const summary = tools.find((x) => x.slug === slug);
  const category = summary?.category ?? "";
  const detail = useQuery({
    queryKey: ["ai-for-teams", "category", category],
    queryFn: () => getJson<{ tools: FullTool[] }>(`${DATA}/categories/${category}.json`),
    enabled: Boolean(category),
    staleTime: Infinity,
  });
  const tool = detail.data?.tools.find((x) => x.slug === slug);

  return (
    <Sheet open={Boolean(summary)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl" data-testid="panel-tool">
        {summary && (
          <>
            <SheetHeader className="text-left">
              <SheetTitle className="text-2xl">{summary.name}</SheetTitle>
              <SheetDescription asChild>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tool={summary} lang={lang} t={t} />
                  {summary.free && (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200" lang={lang} style={bnStyle(lang)}>
                      {t.free}
                    </span>
                  )}
                  {tool?.provider && <span className="text-xs text-gray-500">{tool.provider}</span>}
                </div>
              </SheetDescription>
            </SheetHeader>

            {!tool && !detail.isError && <p className="mt-6 text-sm text-gray-500" lang={lang} style={bnStyle(lang)}>{t.loading}</p>}
            {detail.isError && <p role="alert" className="mt-6 text-sm text-red-700" lang={lang} style={bnStyle(lang)}>{t.failed}</p>}

            {tool && <ToolDetail tool={tool} meta={meta} lang={lang} t={t} />}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ToolDetail({ tool, meta, lang, t }: { tool: FullTool; meta: DirectoryMeta; lang: Lang; t: Strings }) {
  const what = pick(tool.what, lang);
  const useList = lang === "bn" && tool.uses.bn.length ? { items: tool.uses.bn, lang: "bn" as Lang } : { items: tool.uses.en, lang: "en" as Lang };
  const limitList = lang === "bn" && tool.limits.bn.length ? { items: tool.limits.bn, lang: "bn" as Lang } : { items: tool.limits.en, lang: "en" as Lang };
  const englishFallback = lang === "bn" && (what.lang === "en" || useList.lang === "en" || limitList.lang === "en") && Boolean(what.text || useList.items.length);
  const shop = (tool.shop ?? []).filter((s) => !isPublicReviewPath(s.href));
  const checked = tool.status === "verified" || tool.status === "cross-checked";
  const needs = tool.needs.map((k) => meta.needs.find((n) => n.key === k)).filter(Boolean) as Need[];
  const sectionTitle = "mt-6 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400";

  return (
    // Extra room at the bottom on phones: the site's sticky WhatsApp bar sits over the panel there.
    <div className="pb-28 md:pb-8">
      {tool.status === "closed" && (
        <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200" lang={lang} style={bnStyle(lang)}>{t.closedNote}</p>
      )}
      {englishFallback && <p className="mt-5 text-xs text-gray-500" lang="bn" style={bnStyle("bn")}>{t.englishOnly}</p>}

      {what.text && (
        <>
          <h3 className={sectionTitle} lang={lang} style={bnStyle(lang)}>{t.what}</h3>
          <p className="mt-2 leading-relaxed text-gray-700 dark:text-gray-200" lang={what.lang} style={bnStyle(what.lang)}>{what.text}</p>
        </>
      )}

      {needs.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {needs.map((n) => (
            <li key={n.key}>
              <Link href={`${DIRECTORY_BASE}/need/${n.key}`} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-800 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-200" lang={lang} style={bnStyle(lang)}>
                <span aria-hidden="true">{n.icon}</span>{n[lang]}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {useList.items.length > 0 && (
        <>
          <h3 className={sectionTitle} lang={lang} style={bnStyle(lang)}>{t.goodFor}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-200">
            {useList.items.map((u) => <li key={u} lang={useList.lang} style={bnStyle(useList.lang)}>{u}</li>)}
          </ul>
        </>
      )}

      {limitList.items.length > 0 && (
        <>
          <h3 className={sectionTitle} lang={lang} style={bnStyle(lang)}>{t.keepInMind}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-200">
            {limitList.items.map((u) => <li key={u} lang={limitList.lang} style={bnStyle(limitList.lang)}>{u}</li>)}
          </ul>
        </>
      )}

      {tool.status !== "closed" && <h3 className={sectionTitle} lang={lang} style={bnStyle(lang)}>{t.plans}</h3>}
      {checked && tool.plans.length > 0 && (
        <>
          <ul className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {tool.plans.map((p) => (
              <li key={p.name} className="p-3 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium text-gray-900 dark:text-white">{p.name}</span>
                  <span className="text-gray-800 dark:text-gray-100" lang={lang} style={bnStyle(lang)}>
                    {p.price ? (
                      <>
                        <strong>{money(p.price, lang)}</strong>
                        {p.price.v > 0 && (t.per[p.per] ?? "")}
                        {p.price.v > 0 && p.per !== "usage" && t.unit[p.unit] && <span className="text-gray-500"> · {t.unit[p.unit]}</span>}
                      </>
                    ) : (
                      <span className="text-gray-500">{t.priceOnPage}</span>
                    )}
                  </span>
                </div>
                {p.yearly !== undefined && p.price && (
                  <p className="mt-0.5 text-xs text-gray-500" lang={lang} style={bnStyle(lang)}>{t.yearly(money({ cur: p.price.cur, v: p.yearly }, lang))}</p>
                )}
                {p.limits && <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{p.limits}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-500" lang={lang} style={bnStyle(lang)}>
            {tool.status === "verified" ? t.planChecked(date(tool.checkedOn, lang)) : t.planCross(date(tool.checkedOn, lang))} {t.planChange}
          </p>
        </>
      )}
      {checked && tool.plans.length === 0 && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300" lang={lang} style={bnStyle(lang)}>{t.noPlans(date(tool.checkedOn, lang))}</p>
      )}
      {tool.status === "unchecked" && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300" lang={lang} style={bnStyle(lang)}>{t.noPrice}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {tool.officialUrl && (
          <a href={tool.officialUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-sm text-gray-800 hover:border-blue-300 dark:border-slate-700 dark:text-gray-100" lang={lang} style={bnStyle(lang)}>
            {t.officialSite} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        )}
        {tool.pricingUrl && tool.pricingUrl !== tool.officialUrl && (
          <a href={tool.pricingUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-sm text-gray-800 hover:border-blue-300 dark:border-slate-700 dark:text-gray-100" lang={lang} style={bnStyle(lang)}>
            {t.pricingPage} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {shop.length > 0 && (
        <>
          <h3 className={sectionTitle} lang={lang} style={bnStyle(lang)}>{t.fromUs}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {shop.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-800 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-200">
                  {s.label} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {tool.status !== "closed" && (
        <a
          href={waHref(`Hi! I'm looking at ${tool.name} in the AI for Teams directory on AI Team Premium. Can you help my team with it?`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick(tool.slug, undefined, undefined, "ai-for-teams:panel")}
          data-testid="link-tool-whatsapp"
          className="mt-8 flex w-full items-center justify-center rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          lang={lang}
          style={bnStyle(lang)}
        >
          {t.ask(tool.name)}
        </a>
      )}
    </div>
  );
}
