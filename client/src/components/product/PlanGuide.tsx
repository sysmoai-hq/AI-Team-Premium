import { Link } from "wouter";
import { langOf } from "@/lib/lang";
import { FAQSchema } from "@/components/seo/JsonLd";

export interface PlanGuideData {
  name: string;
  title?: string;
  description: string;
  checked: string;
  answer: string;
  answerEn: string;
  plans: { label: string; id: string; href?: string; suits: string; price: string | null }[];
  gets: string[];
  getsTitle?: string;
  suits: string[];
  limits: string[];
  steps: string[];
  faqs: { q: string; a: string }[];
  related: string[][];
  sources: string[][];
}

const H2 = "text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 leading-snug";
const BODY = "text-base leading-relaxed text-gray-700 dark:text-gray-300";
const LINK = "font-semibold text-blue-700 dark:text-blue-300 underline underline-offset-2";

function List({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`mt-4 space-y-2 pl-5 ${ordered ? "list-decimal" : "list-disc"} ${BODY}`}>
      {items.map((x) => <li key={x} {...langOf(x)}>{x}</li>)}
    </Tag>
  );
}

// Buyer guide for the plans in data/plan-guides.mjs. lib/render-page.js serves the
// same sections as plain HTML: change the two together. The answers use <details>
// so that every one of them is in the page, open or closed.
export function PlanGuide({ guide }: { guide: PlanGuideData }) {
  return (
    <section className="py-12 md:py-16" data-testid="plan-guide">
      <FAQSchema items={guide.faqs} />
      <div className="mx-auto max-w-3xl px-6 space-y-10">
        <div>
          <h2 lang="bn" className={H2}>{guide.name} ও কাছাকাছি প্ল্যানের দাম</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table lang="bn" className="w-full text-left text-sm md:text-base text-gray-800 dark:text-gray-200">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th scope="col" className="px-4 py-3">প্ল্যান</th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">মাসে দাম</th>
                  <th scope="col" className="px-4 py-3">কার জন্য</th>
                </tr>
              </thead>
              <tbody>
                {guide.plans.map((p) => (
                  <tr key={p.id} className="border-t border-gray-200 dark:border-gray-700 align-top">
                    <td className="px-4 py-3 font-semibold">
                      {p.href ? <Link href={p.href} className={LINK}>{p.label}</Link> : p.label}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-semibold">{p.price ?? "দাম জেনে নিন"}</td>
                    <td className="px-4 py-3">{p.suits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 lang="bn" className={H2}>{guide.getsTitle ?? `${guide.name}-এ কী পাবেন`}</h2>
          <List items={guide.gets} />
        </div>
        <div>
          <h2 lang="bn" className={H2}>কার কাজে লাগবে</h2>
          <List items={guide.suits} />
        </div>
        <div>
          <h2 lang="bn" className={H2}>কেনার আগে জেনে রাখুন</h2>
          <List items={guide.limits} />
        </div>
        <div>
          <h2 lang="bn" className={H2}>কীভাবে অর্ডার করবেন</h2>
          <List items={guide.steps} ordered />
        </div>

        <div>
          <h2 lang="bn" className={H2}>সাধারণ প্রশ্ন</h2>
          <div className="mt-4 space-y-2">
            {guide.faqs.map((f, i) => (
              <details
                key={f.q}
                open={i === 0}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-5 py-4"
                data-testid={`guide-faq-${i}`}
              >
                <summary className="cursor-pointer font-semibold text-gray-900 dark:text-gray-100">
                  <h3 {...langOf(f.q)} className="inline text-base">{f.q}</h3>
                </summary>
                <p {...langOf(f.a)} className={`mt-3 ${BODY}`}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div>
          <h2 lang="bn" className={H2}>আরও দেখুন</h2>
          <ul className="mt-4 space-y-2">
            {guide.related.map(([href, text]) => (
              <li key={href}><Link href={href} lang="bn" className={LINK}>{text}</Link></li>
            ))}
          </ul>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          <h2 lang="bn" className="font-bold text-gray-900 dark:text-gray-100">তথ্যের উৎস</h2>
          <p lang="bn" className="mt-2">
            কোম্পানির নিজের পাতা, দেখা হয়েছে <time dateTime={guide.checked}>{guide.checked}</time>
          </p>
          <ul className="mt-2 space-y-1 list-disc pl-5">
            {guide.sources.map(([text, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{text}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
