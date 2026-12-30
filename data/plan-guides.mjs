// Buyer guides for the plans people ask for most, one per /tools/<slug> page.
//
// Hand-written source. `npm run gen:plan-guides` turns it into
// shared/plan-guides.js, which both the server body (lib/render-page.js) and the
// page (ProductDetail.tsx) render, so a crawler without JavaScript and a visitor
// read the same text.
//
// Rules for editing:
//   - Never type a price in taka. Write {price:<catalog id>}; the generator puts
//     in the catalog price, or "price on request" wording when there is none.
//   - Facts about a plan come from the provider's own page, listed in `sources`,
//     with the date it was read in `checked`. Re-read them when you change them.
//   - No delivery time, warranty, ranking, review or customer number here.
//   - No model version numbers: they change every few weeks.

const ORDER_STEPS = [
  "এই পাতার প্ল্যানের বাটনে চাপুন। WhatsApp খুলবে, প্ল্যানের নাম আর দাম লেখা থাকবে।",
  "আমরা জানাব প্ল্যানটা এখন চালু করা যাচ্ছে কি না, আজকের দাম কত, আর চালু হতে কত সময় লাগবে।",
  "সব মিলে গেলে bKash, Nagad বা ব্যাংকে পেমেন্ট করুন। আন্তর্জাতিক কার্ড লাগে না।",
  "প্ল্যান চালু হলে নিজের অ্যাকাউন্টের Settings-এ গিয়ে প্ল্যানের নাম মিলিয়ে নিন।",
];

const SAFETY_FAQ = {
  q: "অর্ডারের সময় কোন তথ্য কখনো দেব না?",
  a: "bKash বা Nagad-এর PIN, আর ব্যাংক বা মোবাইল ব্যাংকিংয়ের OTP কাউকে দেবেন না, আমাদেরও না। প্ল্যান চালু করতে আপনার কাছ থেকে কী লাগবে, পেমেন্টের আগেই WhatsApp-এ লিখে জেনে নিন।",
};

export const PLAN_GUIDES = {
  "chatgpt-plus-bangladesh": {
    name: "ChatGPT Plus",
    checked: "2026-12-15",
    description:
      "ChatGPT Plus price in Bangladesh: {price:chatgpt-plus-personal}/month on your own account, paid with bKash or Nagad. What Plus includes, Go vs Plus, and how to order.",
    answer:
      "বাংলাদেশে ChatGPT Plus-এর দাম আমাদের কাছে মাসে {price:chatgpt-plus-personal}। প্ল্যান চালু হয় আপনার নিজের ChatGPT অ্যাকাউন্টে, শেয়ার্ড অ্যাকাউন্টে নয়। পেমেন্ট bKash, Nagad বা ব্যাংকে।",
    answerEn:
      "ChatGPT Plus costs {price:chatgpt-plus-personal} a month from AI Team Premium in Bangladesh. It is activated on your own ChatGPT account and paid with bKash, Nagad or bank transfer, so you do not need an international card.",
    plans: [
      { label: "ChatGPT Go", id: "chatgpt-go-personal", href: "/tools/chatgpt-go-bangladesh", suits: "প্রতিদিনের প্রশ্ন, লেখা আর অনুবাদ, কম বাজেটে" },
      { label: "ChatGPT Plus", id: "chatgpt-plus-personal", suits: "নিয়মিত কাজ, গবেষণা, কোডিং আর ফাইল নিয়ে কাজ" },
    ],
    gets: [
      "Go-এর সবকিছু, সাথে জটিল প্রশ্নের জন্য উন্নত রিজনিং মডেল",
      "বেশি মেসেজ, ফাইল আপলোড আর ছবি তৈরির সুযোগ",
      "Deep Research: অনেক উৎস পড়ে সূত্রসহ রিপোর্ট",
      "Projects, নিজের Custom GPT আর সময় ধরে চলা টাস্ক",
      "কোডিংয়ের জন্য Codex-এর বাড়তি ব্যবহার",
    ],
    suits: [
      "ছাত্রছাত্রী: থিসিস আর অ্যাসাইনমেন্টে উৎস খোঁজা, বড় PDF বোঝা",
      "ফ্রিল্যান্সার: প্রপোজাল, ক্লায়েন্টের ইমেইল আর কোডের ভুল ধরা",
      "ছোট ব্যবসা: পেজের পোস্ট, পণ্যের বর্ণনা আর গ্রাহকের উত্তরের খসড়া",
    ],
    limits: [
      "Plus আনলিমিটেড নয়। OpenAI মেসেজ আর টুলের ব্যবহারে সীমা রাখে, আর সেই সীমা বদলায়।",
      "API আলাদা জিনিস। Plus কিনলে API-এর খরচ এর মধ্যে পড়ে না।",
      "সপ্তাহে দু-একবার ব্যবহার করলে ফ্রি প্ল্যান বা Go-ই যথেষ্ট হতে পারে।",
    ],
    faqs: [
      { q: "বাংলাদেশে ChatGPT Plus-এর দাম কত?", a: "আমাদের কাছে মাসে {price:chatgpt-plus-personal}, নিজের অ্যাকাউন্টে। OpenAI-এর নিজের দাম মাসে $20, যা কার্ডে দিতে হয়।" },
      { q: "How can I buy ChatGPT Plus in Bangladesh with bKash or Nagad?", a: "Press the order button on this page to open WhatsApp, wait for us to confirm the current price and availability, then pay with bKash, Nagad or bank transfer. The plan is activated on your own account." },
      { q: "ChatGPT Premium আর ChatGPT Plus কি এক?", a: "OpenAI-এর তালিকায় Premium নামে কোনো প্ল্যান নেই। ব্যক্তিগত পেইড প্ল্যান তিনটা: Go, Plus আর Pro। অনেকে Plus-কেই ChatGPT Premium বলেন।" },
      { q: "Go নাকি Plus, কোনটা নেব?", a: "শুধু লেখা, অনুবাদ আর সাধারণ প্রশ্ন হলে Go ({price:chatgpt-go-personal})। গবেষণা, কোডিং, বড় ফাইল বা জটিল হিসাব নিয়মিত করলে Plus ({price:chatgpt-plus-personal})। Go-তে বিজ্ঞাপন থাকতে পারে।" },
      { q: "এটা কি শেয়ার্ড অ্যাকাউন্ট?", a: "না। এই পাতার প্ল্যানটা আপনার নিজের অ্যাকাউন্টের জন্য, অন্য গ্রাহকের সাথে ভাগ করা নয়।" },
      { q: "আমার আগের চ্যাট কি থাকবে?", a: "নিজের পুরোনো অ্যাকাউন্টেই Plus চালু করলে আগের চ্যাট সেখানেই থাকে। অর্ডারের সময় বলে দিন কোন অ্যাকাউন্টে চান।" },
      { q: "Can I use ChatGPT Plus on my phone?", a: "Yes. The plan belongs to your account, so sign in with the same account on the phone app and on the web." },
      SAFETY_FAQ,
    ],
    related: [
      ["/tools/chatgpt-go-bangladesh", "ChatGPT Go-এর দাম"],
      ["/tools/chatgpt-business-bangladesh", "টিমের জন্য ChatGPT Business"],
      ["/compare/chatgpt-vs-claude", "ChatGPT আর Claude-এর তুলনা"],
    ],
    sources: [
      ["ChatGPT plans and pricing (OpenAI)", "https://chatgpt.com/pricing/"],
      ["What is ChatGPT Plus? (OpenAI Help Center)", "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus"],
    ],
  },

  "chatgpt-go-bangladesh": {
    name: "ChatGPT Go",
    checked: "2026-12-15",
    description:
      "ChatGPT Go price in Bangladesh: {price:chatgpt-go-personal}/month on your own account, paid with bKash or Nagad. What Go includes, its limits, and when Plus is worth it.",
    answer:
      "বাংলাদেশে ChatGPT Go-এর দাম আমাদের কাছে মাসে {price:chatgpt-go-personal}। এটা OpenAI-এর সবচেয়ে কম দামের পেইড প্ল্যান, চালু হয় আপনার নিজের অ্যাকাউন্টে। পেমেন্ট bKash, Nagad বা ব্যাংকে।",
    answerEn:
      "ChatGPT Go costs {price:chatgpt-go-personal} a month from AI Team Premium in Bangladesh. Go is OpenAI's lowest-priced paid plan. It is activated on your own account and paid with bKash, Nagad or bank transfer.",
    plans: [
      { label: "ChatGPT Go", id: "chatgpt-go-personal", suits: "প্রতিদিনের প্রশ্ন, লেখা আর অনুবাদ, কম বাজেটে" },
      { label: "ChatGPT Plus", id: "chatgpt-plus-personal", href: "/tools/chatgpt-plus-bangladesh", suits: "নিয়মিত কাজ, গবেষণা, কোডিং আর ফাইল নিয়ে কাজ" },
    ],
    gets: [
      "ফ্রি প্ল্যানের সবকিছু, সাথে টুলসহ বেশি মেসেজ",
      "বেশি ফাইল আপলোড আর ছবি তৈরি",
      "বেশি সময় ভয়েসে কথা বলার সুযোগ",
      "আগের কথা বেশি মনে রাখে, তাই বারবার বুঝিয়ে বলতে হয় না",
    ],
    suits: [
      "যাঁরা ফ্রি প্ল্যানের সীমায় প্রায়ই আটকে যান",
      "ছাত্রছাত্রী: ইংরেজি লেখা ঠিক করা, পড়া বুঝে নেওয়া",
      "অনলাইন বিক্রেতা: পোস্ট, ক্যাপশন আর মেসেজের খসড়া",
    ],
    limits: [
      "OpenAI জানিয়েছে, Go প্ল্যানে বিজ্ঞাপন দেখা যেতে পারে।",
      "উন্নত রিজনিং মডেল আর বড় পরিসরের Deep Research-এর জন্য Plus লাগে।",
      "API-এর খরচ এই প্ল্যানে পড়ে না।",
    ],
    faqs: [
      { q: "বাংলাদেশে ChatGPT Go-এর দাম কত?", a: "আমাদের কাছে মাসে {price:chatgpt-go-personal}। যুক্তরাষ্ট্রে OpenAI-এর দাম মাসে $8, কিছু দেশে স্থানীয় দাম আলাদা।" },
      { q: "ChatGPT Go আর Plus-এর পার্থক্য কী?", a: "Go-তে ফ্রি প্ল্যানের চেয়ে বেশি মেসেজ, আপলোড আর ছবি পাওয়া যায়। Plus-এ এর ওপর উন্নত রিজনিং মডেল, বেশি Deep Research, Custom GPT আর কোডিংয়ের Codex বেশি মেলে, দাম মাসে {price:chatgpt-plus-personal}।" },
      { q: "ChatGPT Go কি ১২ মাস ফ্রি পাওয়া যায়?", a: "OpenAI-এর Go প্ল্যানের পাতায় ডিসেম্বর ২০২৬-এ আমরা এমন কোনো অফার পাইনি। কেউ ফ্রি বছরের কথা বললে টাকা বা লগইন দেওয়ার আগে OpenAI-এর নিজের পাতায় মিলিয়ে নিন।" },
      { q: "Is ChatGPT Go unlimited?", a: "OpenAI describes text chats on Go as unlimited subject to its abuse guardrails. Tools such as image creation, uploads and voice still have limits, which are higher than on the free plan." },
      { q: "পরে Go থেকে Plus-এ যাওয়া যাবে?", a: "যাবে, একই অ্যাকাউন্টে। চলতি মেয়াদের কতদিন বাকি, সেটা WhatsApp-এ জানিয়ে তারপর অর্ডার করুন, যাতে দুবার টাকা না যায়।" },
      SAFETY_FAQ,
    ],
    related: [
      ["/tools/chatgpt-plus-bangladesh", "ChatGPT Plus-এর দাম"],
      ["/tools/claude-pro-bangladesh", "Claude Pro-এর দাম"],
      ["/pricing", "সব প্ল্যানের দাম"],
    ],
    sources: [
      ["ChatGPT plans and pricing (OpenAI)", "https://chatgpt.com/pricing/"],
      ["Introducing ChatGPT Go (OpenAI)", "https://openai.com/index/introducing-chatgpt-go/"],
    ],
  },

  "claude-pro-bangladesh": {
    name: "Claude Pro",
    title: "Claude Pro Price in Bangladesh — from {price:claude-pro-personal}/mo",
    checked: "2026-12-30",
    description:
      "Claude Pro price in Bangladesh: {price:claude-pro-personal}/month on your own account, paid with bKash or Nagad. What Pro includes, Pro vs Max, usage limits and how to order.",
    answer:
      "বাংলাদেশে Claude Pro-এর দাম আমাদের কাছে মাসে {price:claude-pro-personal}। প্ল্যান চালু হয় আপনার নিজের Claude অ্যাকাউন্টে। বাংলাদেশ Anthropic-এর সমর্থিত দেশের তালিকায় আছে। পেমেন্ট bKash, Nagad বা ব্যাংকে।",
    answerEn:
      "Claude Pro costs {price:claude-pro-personal} a month from AI Team Premium in Bangladesh, on your own account, paid with bKash, Nagad or bank transfer. Bangladesh is on Anthropic's list of supported countries.",
    plans: [
      { label: "Claude Pro", id: "claude-pro-personal", suits: "লেখা, ডকুমেন্ট বিশ্লেষণ আর নিয়মিত কোডিং" },
      { label: "Claude Max 5x", id: "claude-max-5x", suits: "যাঁদের Pro-এর সীমা প্রায়ই শেষ হয়ে যায়" },
      { label: "Claude Max 20x", id: "claude-max-20x", suits: "সারাদিন Claude Code চালানো ডেভেলপার" },
      { label: "Claude Team, প্রতি সিট", id: "claude-team-personal", suits: "অফিসের টিম, কমপক্ষে ২টা সিট" },
    ],
    gets: [
      "Opus, Sonnet আর Haiku মডেল। ফ্রি প্ল্যানে Opus নেই",
      "ফ্রি প্ল্যানের চেয়ে প্রতি সেশনে কমপক্ষে ৫ গুণ ব্যবহার",
      "Claude Code: টার্মিনাল আর এডিটরে কোড লেখা ও ঠিক করা",
      "যত খুশি Projects, আর উৎসসহ Research",
    ],
    suits: [
      "লেখক ও গবেষক: লম্বা লেখা গুছিয়ে আনা, বড় রিপোর্ট পড়ে সারাংশ",
      "ডেভেলপার: পুরো প্রজেক্ট ধরে কোড বদলানো",
      "অফিস: চুক্তি, প্রস্তাব আর নীতিমালার খসড়া",
    ],
    limits: [
      "Pro আনলিমিটেড নয়। পাঁচ ঘণ্টার একটা সীমা আর সপ্তাহের একটা সীমা আছে।",
      "API ব্যবহারের খরচ আলাদা, Pro-এর মধ্যে নেই।",
      "Anthropic-এর দামের পাতায় $200-এর প্ল্যানের নাম এখন Ultra। আমাদের তালিকার Max 20x নিতে চাইলে কোন নামে চালু হবে, আগে জেনে নিন।",
    ],
    faqs: [
      { q: "বাংলাদেশে Claude Pro-এর দাম কত?", a: "আমাদের কাছে মাসে {price:claude-pro-personal}, নিজের অ্যাকাউন্টে। Anthropic-এর নিজের দাম মাসে $20, ট্যাক্স ছাড়া।" },
      { q: "বিকাশ দিয়ে কি Claude Pro কেনা যায়?", a: "Anthropic-এর ওয়েবসাইটে কার্ড লাগে। আমাদের কাছ থেকে নিলে bKash, Nagad বা ব্যাংকে দিতে পারেন।" },
      { q: "Is Claude available in Bangladesh?", a: "Yes. Bangladesh is on Anthropic's published list of supported countries, so you can open and use a Claude account from here." },
      { q: "Claude Pro নাকি Max, কোনটা নেব?", a: "আগে Pro দিয়ে শুরু করুন। প্রতিদিন সীমা শেষ হয়ে কাজ আটকে গেলে তখন Max 5x ভাবুন, এতে Pro-এর ৫ গুণ ব্যবহার মেলে।" },
      { q: "Max কি আনলিমিটেড?", a: "না। Max-এও সাপ্তাহিক সীমা আছে, শুধু Pro-এর চেয়ে অনেক বেশি।" },
      { q: "Does Claude Pro include Claude Code?", a: "Yes. Claude Code is part of the Pro plan. What you use there counts toward your plan's limits." },
      SAFETY_FAQ,
    ],
    related: [
      ["/compare/chatgpt-vs-claude", "ChatGPT আর Claude-এর তুলনা"],
      ["/tools/chatgpt-plus-bangladesh", "ChatGPT Plus-এর দাম"],
      ["/tools/cursor-bangladesh", "কোডিংয়ের জন্য Cursor"],
    ],
    sources: [
      ["Claude plans and pricing (Anthropic)", "https://claude.com/pricing"],
      ["What is the Pro plan? (Claude Help Center)", "https://support.claude.com/en/articles/8325606-what-is-the-pro-plan"],
      ["Supported countries (Anthropic)", "https://www.anthropic.com/supported-countries"],
    ],
  },

  // Both SuperGrok plans are closed to new customers, so this guide says so first
  // and names the plans Grok sells now. It must not carry a taka price for them.
  "supergrok-bangladesh": {
    name: "SuperGrok",
    title: "SuperGrok Price in Bangladesh: Closed to New Customers, What to Take Now",
    checked: "2026-12-30",
    description:
      "SuperGrok and SuperGrok Lite are closed to new customers since October 2026. See which Grok plans replaced them, what each one adds, and how to ask for today's price in Bangladesh.",
    answer:
      "নতুন গ্রাহক এখন আর SuperGrok বা SuperGrok Lite কিনতে পারেন না। ১২ অক্টোবর ২০২৬ থেকে Grok নতুন গ্রাহকের কাছে শুধু The X Subscription বেচে: Plus, Premium, Super আর Ultra। যাঁদের SuperGrok আগে থেকে চালু, তাঁদেরটা চলবে। SuperGrok-এর বদলে দেখুন Premium, আর Lite-এর বদলে Plus।",
    answerEn:
      "New customers can no longer buy SuperGrok or SuperGrok Lite. Since 12 October 2026 Grok sells only The X Subscription to new customers: Plus, Premium, Super and Ultra. Existing SuperGrok plans continue. Look at Premium in place of SuperGrok, and at Plus in place of Lite.",
    plans: [
      { label: "SuperGrok Lite", id: "supergrok-lite-personal", suits: "নতুন গ্রাহকের জন্য বন্ধ। দামে কাছাকাছি এখনকার প্ল্যান Plus" },
      { label: "SuperGrok", id: "supergrok-personal", suits: "নতুন গ্রাহকের জন্য বন্ধ। এর সুবিধাগুলো এখন Premium প্ল্যানে" },
    ],
    gets: [
      "Plus: Grok-এ চ্যাট, সাথে X-এর চেকমার্ক। ভিডিও তৈরি নেই",
      "Premium: Plus-এর ৪ গুণ ব্যবহার, নতুন মডেল, ছবি আর ভিডিও তৈরি",
      "Super: Plus-এর ১৫ গুণ ব্যবহার, ভিড়ের সময় দ্রুত উত্তর",
      "Ultra: Plus-এর ৫০ গুণ ব্যবহার, নতুন ফিচার সবার আগে",
    ],
    getsTitle: "SuperGrok-এর বদলে এখন Grok-এর যে প্ল্যানগুলো আছে",
    suits: [
      "X-এ যাঁরা নিয়মিত লেখেন বা খবর অনুসরণ করেন",
      "চলতি ঘটনা নিয়ে দ্রুত উত্তর যাঁদের দরকার",
      "ছোট ভিডিও আর ছবি বানান এমন কনটেন্ট নির্মাতা",
    ],
    limits: [
      "কেউ নতুন SuperGrok বিক্রি করতে চাইলে সাবধান থাকুন। Grok-এর নিজের পাতা অনুযায়ী নতুন প্ল্যান হিসেবে এখন শুধু The X Subscription কেনা যায়।",
      "আগের SuperGrok চালু থাকলে ভেবে বদলান। নতুন সাবস্ক্রিপশনে একবার গেলে পুরোনোটায় ফেরা যায় না।",
      "নতুন প্ল্যানে প্রতি সপ্তাহে ব্যবহারের সীমা থাকে, Grok আর Grok Build মিলিয়ে।",
      "শুধু লেখা বা পড়াশোনার কাজ হলে ChatGPT বা Claude মিলিয়ে দেখুন।",
    ],
    steps: [
      "এই পাতার বাটনে চাপুন। WhatsApp খুলবে, কোন Grok প্ল্যান চান তা লিখুন।",
      ...ORDER_STEPS.slice(1),
    ],
    faqs: [
      { q: "বাংলাদেশে SuperGrok-এর দাম কত?", a: "নতুন গ্রাহকের জন্য SuperGrok আর SuperGrok Lite বন্ধ, তাই এগুলোর দাম আমরা আর দেখাই না। Plus বা Premium নিতে চাইলে আজকের দাম আর চালু করা যাবে কি না, WhatsApp-এ জেনে নিন।" },
      { q: "SuperGrok কি বন্ধ হয়ে গেছে?", a: "নতুন গ্রাহকের জন্য বন্ধ। যাঁদের আগে থেকে SuperGrok আছে, তাঁদের প্ল্যান চলবে, যতক্ষণ না তাঁরা নিজেরা বদলান বা বাতিল করেন।" },
      { q: "What replaced SuperGrok?", a: "The X Subscription, announced on 12 October 2026. Grok's announcement says the Premium plan includes the benefits of SuperGrok, Cursor Pro and X Premium+. Grok lists Plus at $8 and Premium at $30 a month before tax." },
      { q: "SuperGrok থেকে নতুন প্ল্যানে গেলে কি ফেরা যাবে?", a: "না। Grok-এর নিজের পাতায় লেখা, এই বদল স্থায়ী। তাই চালু SuperGrok থাকলে ভেবে তারপর বদলান।" },
      { q: "Can I get Grok for free?", a: "Yes. Grok has a free plan with limited chats. Try it first if you only need Grok now and then." },
      SAFETY_FAQ,
    ],
    related: [
      ["/tools/chatgpt-plus-bangladesh", "ChatGPT Plus-এর দাম"],
      ["/tools/claude-pro-bangladesh", "Claude Pro-এর দাম"],
      ["/tools/perplexity-pro-bangladesh", "Perplexity Pro-এর দাম"],
    ],
    sources: [
      ["The X Subscription: pricing (Grok docs)", "https://docs.grok.com/x-subscription/pricing"],
      ["The X Subscription: overview (Grok docs)", "https://docs.grok.com/x-subscription/overview"],
      ["Introducing The X Subscription (Grok)", "https://grok.com/news/x-subscription"],
    ],
  },

  "perplexity-pro-bangladesh": {
    name: "Perplexity Pro",
    title: "Perplexity Pro Price in Bangladesh — from {price:perplexity-pro-personal}/mo",
    checked: "2026-12-30",
    description:
      "Perplexity Pro price in Bangladesh: {price:perplexity-pro-personal}/month on your own account, paid with bKash or Nagad. What Pro adds, its weekly limits, and who should stay free.",
    answer:
      "বাংলাদেশে Perplexity Pro-এর দাম আমাদের কাছে মাসে {price:perplexity-pro-personal}। এটা উত্তরের সাথে উৎসের লিংক দেয়, তাই গবেষণা আর তথ্য যাচাইয়ে কাজে লাগে। চালু হয় আপনার নিজের অ্যাকাউন্টে, পেমেন্ট bKash, Nagad বা ব্যাংকে।",
    answerEn:
      "Perplexity Pro costs {price:perplexity-pro-personal} a month from AI Team Premium in Bangladesh, on your own account, paid with bKash, Nagad or bank transfer. Perplexity answers with links to its sources, which suits research and fact-checking.",
    plans: [
      { label: "Perplexity Pro", id: "perplexity-pro-personal", suits: "থিসিস, বাজার গবেষণা আর নিয়মিত তথ্য খোঁজা" },
      { label: "Perplexity Max", id: "perplexity-max-personal", suits: "প্রতিদিন ভারী গবেষণা করেন এমন পেশাদার" },
    ],
    gets: [
      "ফ্রি প্ল্যানের চেয়ে বেশি গভীর সার্চ আর Research",
      "কয়েকটা কোম্পানির উন্নত মডেল থেকে বেছে নেওয়ার সুযোগ",
      "ফাইল আপলোড করে তার ভেতর থেকে উত্তর",
      "রিপোর্ট, স্প্রেডশিট আর ছবি তৈরি",
    ],
    suits: [
      "ছাত্রছাত্রী: লিটারেচার রিভিউয়ের জন্য উৎস খোঁজা",
      "সাংবাদিক ও লেখক: দাবি যাচাই করা",
      "ব্যবসা: প্রতিযোগী আর বাজারের তথ্য জোগাড়",
    ],
    limits: [
      "Pro আনলিমিটেড নয়। Perplexity সাপ্তাহিক সীমা রাখে, অব্যবহৃত অংশ পরের সপ্তাহে যায় না।",
      "উৎসের লিংক থাকলেও ভুল হতে পারে। থিসিস বা রিপোর্টে বসানোর আগে মূল উৎসটা পড়ে নিন।",
      "মাসে কয়েকবার সার্চ করলে ফ্রি প্ল্যানেই চলে।",
    ],
    faqs: [
      { q: "বাংলাদেশে Perplexity Pro-এর দাম কত?", a: "আমাদের কাছে মাসে {price:perplexity-pro-personal}, নিজের অ্যাকাউন্টে।" },
      { q: "Perplexity আর ChatGPT-এর পার্থক্য কী?", a: "Perplexity মূলত উৎস দেখিয়ে তথ্য খোঁজার জন্য। ChatGPT বেশি কাজে লাগে লেখা, আইডিয়া আর কোডিংয়ে। গবেষণা বেশি হলে Perplexity, নানা রকম কাজ হলে ChatGPT Plus।" },
      { q: "How many searches does Perplexity Pro include?", a: "Perplexity sets weekly allowances instead of a fixed public number. You can see what is left under Settings, Usage and credits in your account." },
      { q: "থিসিসে কি Perplexity ব্যবহার করা যায়?", a: "উৎস খুঁজতে আর পড়ার তালিকা বানাতে পারেন। লেখাটা নিজের হওয়া দরকার, আর আপনার বিশ্ববিদ্যালয়ের AI নীতিমালা আগে দেখে নিন।" },
      { q: "Can I pay for Perplexity Pro with bKash?", a: "Yes, when you order through us. We confirm the current price and availability on WhatsApp first, then you pay with bKash, Nagad or bank transfer." },
      SAFETY_FAQ,
    ],
    related: [
      ["/tools/chatgpt-plus-bangladesh", "ChatGPT Plus-এর দাম"],
      ["/tools/claude-pro-bangladesh", "Claude Pro-এর দাম"],
      ["/pricing", "সব প্ল্যানের দাম"],
    ],
    sources: [
      ["What is Perplexity Pro? (Perplexity Help Center)", "https://www.perplexity.ai/help-center/en/articles/10352901-what-is-perplexity-pro"],
      ["Search and Computer are now one (Perplexity Help Center)", "https://www.perplexity.ai/help-center/en/articles/2026121508-search-and-computer-are-now-one-in-perplexity"],
    ],
  },
};

export { ORDER_STEPS };
