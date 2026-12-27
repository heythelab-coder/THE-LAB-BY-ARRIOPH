export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export type Dictionary = typeof en;

export const en = {
  meta: {
    title: "4Lab · Digital Agency in Casablanca, Morocco",
    description:
      "4Lab is a digital agency in Casablanca and Paris. We learn what your customers need, then test better ways to grow: brand, web, media, search and AI.",
  },
  nav: {
    work: "Work",
    services: "Capabilities",
    studio: "Approach",
    signals: "Signals",
    community: "Community",
    insights: "Insights",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
    skip: "Skip to main content",
  },
  hero: {
    title: "The living\ninternet agency",
    subtitle:
      "4Lab turns every digital interaction into an opportunity to learn, adapt and convert. We uncover what customers need, then test better ways to turn that insight into growth.",
    primary: "Schedule a conversation",
    secondary: "Discover our method",
    tagline: "The living internet agency",
    learnIdle: "This landscape learns from you. Move, click.",
    learnOne: "This landscape has learned 1 gesture from you.",
    learnMany: "This landscape has learned {n} gestures from you.",
    back: "Welcome back. Last time, you stopped at {section}.",
    backLink: "Pick up there",
  },
  entrance: {
    skip: "Press any key or click to skip the intro.",
  },
  chapters: {
    opening: "Opening",
    studio: "Approach",
    needs: "Problems",
    work: "Work",
    method: "Method",
    partnerships: "Partnerships",
    contact: "Contact",
  },
  approach: {
    title: "Is this still the right thing to do?",
    body: "Most companies operate on decisions made months or years ago. Many were sound at the time. Since then, customers, competitors and the ways people discover a brand have all moved. We reopen the question, and answer it with evidence.",
    pillars: [
      {
        label: "Learn",
        body: "A customer who reads your delivery terms three times and leaves has told you something. We identify these signals across every touchpoint and establish what they mean for the business.",
      },
      {
        label: "Adapt",
        body: "Each insight leads to several possible responses: a clearer promise, a different journey, a revised offer. Customer behavior determines which one deserves investment.",
      },
      {
        label: "Convert",
        body: "What improves results is extended. What does not tells us which assumption to revisit. In both cases, the next decision starts from better knowledge.",
      },
    ],
  },
  test: {
    title: "What if what works could work better?",
    body: "One online store, three arguments. Visitors respond to the one that addresses their main concern, and the experience gradually gives it priority.",
    prompt: "What matters most to your customers today?",
    routes: ["Next-day delivery", "Free returns", "Best price"],
    note: "This is a simulation, not client data. Change the priority and the system has to learn again. Markets shift in the same way, without notice.",
  },
  needs: {
    title: "The business issues we address",
    body: "We start with the commercial issue. The right combination of capabilities follows from it.",
    items: [
      {
        q: "Traffic is growing. Revenue is not.",
        a: "We locate the point where customers hesitate, then test what resolves it: the message, the journey, the offer or the checkout.",
        link: "Digital Experiences",
        id: "experiences",
      },
      {
        q: "Acquisition costs more each quarter.",
        a: "Media settings explain only part of it. We examine the message, the landing experience and the reasons customers return, then move investment accordingly.",
        link: "Acquisition & Performance",
        id: "acquisition",
      },
      {
        q: "Our brand is hard to tell apart.",
        a: "We compare what the company says about itself with what customers value in it. The strongest position is often found in the gap between the two.",
        link: "Brand Intelligence & Strategy",
        id: "strategy",
      },
      {
        q: "Customers now ask AI. Are we part of the answer?",
        a: "We structure what search engines and AI assistants can read, understand and cite about your company, so that you appear when a decision is being made.",
        link: "Search & Discovery",
        id: "search",
      },
      {
        q: "Skilled teams are absorbed by repetitive work.",
        a: "Reporting, follow-up, catalog updates: we identify what can be automated reliably, and return your teams' time to the work that requires judgment.",
        link: "AI & Intelligent Workflows",
        id: "ai",
      },
    ],
  },
  clients: {
    eyebrow: "CLIENTS & PARTNERS",
    cta: "WORK WITH US",
  },
  work: {
    eyebrow: "SELECTED",
    title: "Work",
    all: "View all work",
    allFilter: "All",
    view: "View",
  },
  quote:
    "Brands are never finished. Customers evolve, markets evolve, and last year's right answer loses its value without warning. AI helps us see the change sooner. People decide how to respond.",
  process: {
    title: "Discover. Experiment. Build. Evolve.",
    exampleLabel: "For example",
    steps: [
      {
        title: "Discover",
        body: "We study the business as a whole: customers, objectives, positioning, resources, technology and performance. We identify friction, risks and opportunities that remain unexplored.",
        example: "An online store attracts qualified visitors, yet many abandon their basket at the delivery step.",
      },
      {
        title: "Experiment",
        body: "Each insight becomes a hypothesis with a measurable objective. We develop alternatives and test them with real customers, at a controlled scale.",
        example: "Is the delivery cost disclosed too late? Half of visitors now see it on the product page.",
      },
      {
        title: "Build",
        body: "What the evidence supports, we build to last: the website, the campaign, the content or the internal system. Investment follows proof, so the budget goes to what customers have already responded to.",
        example: "If conversion improves, the delivery cost is built into every product page. If not, that cause is ruled out.",
      },
      {
        title: "Evolve",
        body: "We measure performance over time, document what was learned and adapt the strategy as customers and markets change. Each result opens the next question, and the cycle continues.",
        example: "Once the delivery step is resolved, attention turns to the next obstacle: customers who buy once and never return.",
      },
    ],
  },
  partnerships: {
    title: "Two partnership models",
    body: "The distinction is who executes. Both models are built around your business objectives, and priorities adapt as performance and opportunities evolve.",
    includes: "Scope",
    compare: "Compare both models",
    models: [
      {
        name: "Advisory partnership",
        forWho: "For companies with an internal team that needs strategic direction, intelligence and independent expertise.",
        split: "We guide the strategy. Your team executes.",
        cta: "Discuss an advisory partnership",
        items: [
          "Business and digital diagnosis",
          "Strategic direction",
          "Performance analysis",
          "Experimentation roadmap",
          "AI consulting",
          "Workflow recommendations",
          "Team training",
          "Ongoing strategic reviews",
        ],
      },
      {
        name: "Managed partnership",
        forWho: "For companies that want one integrated external team accountable for strategy, execution and improvement.",
        split: "We build, operate and evolve the system.",
        cta: "Discuss a managed partnership",
        items: [
          "Strategic direction",
          "Creative production",
          "Website build and optimization",
          "Social media and content",
          "Paid acquisition",
          "Search visibility",
          "AI workflows and automation",
          "Continuous experimentation",
          "Performance intelligence",
        ],
      },
    ],
  },
  intelligence: {
    title: "AI informs.\nPeople decide.",
    body: "AI can analyze thousands of customer reviews and show that delivery is a recurring concern. It cannot decide whether to change the carrier, the promise or the price. That decision requires context, judgment and accountability.",
    points: [
      {
        label: "What AI does",
        body: "Detects signals, compares performance, summarizes feedback, prepares alternatives and handles repetitive tasks.",
      },
      {
        label: "What people do",
        body: "Set the strategy, exercise judgment and take responsibility. Nothing reaches your customers without your approval.",
      },
      {
        label: "How data is handled",
        body: "We agree with you which data is used, by whom and for what purpose. Confidentiality is defined before work begins.",
      },
    ],
    osLabel: "4Lab OS, in development",
    osBody:
      "We are developing an internal operating system in which each client will have a dedicated knowledge base: brand identity, business objectives, customer insight and the outcome of every experiment. Specialized AI agents will work in it alongside our team. It is not a commercial product, and it is still being built. Its purpose is to ensure that what a company learns is never lost.",
  },
  faq: {
    eyebrow: "FREQUENTLY ASKED",
    title: "FAQ",
    items: [
      {
        q: "What does 4Lab do?",
        a: "We help companies understand how their brand performs online, challenge what no longer serves the business and test better alternatives. Depending on the partnership, we advise your team or take responsibility for execution across strategy, digital experiences, content, acquisition, search and AI.",
      },
      {
        q: "Which companies do you work with?",
        a: "Our partnerships are designed for established companies with an active digital presence, often including e-commerce: companies with customers, traffic and growth ambitions, whose leadership is willing to question existing practices. Our initial market is Morocco, with an international ambition.",
      },
      {
        q: "How do we choose between advisory and managed?",
        a: "If your team has the capacity to execute, the advisory model is usually the right one. If you need both direction and execution, the managed model is better suited. The first conversation helps determine which applies.",
      },
      {
        q: "Will we need to rebuild what already exists?",
        a: "Not necessarily. We first establish what performs well and preserve it. Every change must be supported by a clear hypothesis and a measurable objective.",
      },
      {
        q: "What happens when an experiment fails?",
        a: "Some will, and that is part of the method. Testing at a limited scale avoids a costly mistake at full scale. The result is documented and informs the next decision.",
      },
      {
        q: "Do we need in-house AI expertise?",
        a: "No. You bring knowledge of your business. We explain in plain terms what AI can do, where its limits are and what it changes for your teams, and we train them where needed.",
      },
      {
        q: "How is a partnership priced?",
        a: "Pricing depends on the model, the scope and what is already in place. We present a proposal after the first conversation, once the business issue is clearly defined.",
      },
      {
        q: "What is the role of Arrioph?",
        a: "Arrioph is our consulting partner. When an issue concerns the organization of the company or its internal systems, we address it together.",
      },
    ],
  },
  cta: {
    eyebrow: "NEXT STEP",
    availability: "Next opening:",
    title: "Which decision deserves a second look?",
    body: "A campaign, a customer journey, an entire strategy. In a thirty-minute conversation, we review your situation and identify where to begin.",
    button: "Schedule a conversation",
    lighter: "Ask one question first",
    // La fin de page, reecrite autour du probleme qui a retenu le visiteur.
    focus: {
      experiences: "Let's start with the revenue.",
      acquisition: "Let's start with acquisition costs.",
      strategy: "Let's start with your brand.",
      search: "Let's start with AI answers.",
      ai: "Let's start with the repetitive work.",
    } as Record<string, string>,
    focusBody: "It is the problem you spent the most time on. In a thirty-minute conversation, we look at where yours comes from and what to test first.",
  },
  concierge: {
    // Une accroche par profil : la bulle parle du probleme du visiteur, pas de nous.
    greeting: {
      all: "Growth stalled somewhere? Tell us where. We will tell you where we would start.",
      ceo: "Traffic up, revenue flat? Tell us where it stalls. We will tell you where we would start.",
      marketing: "Not sure which test to run next? Send us the campaign. We will tell you what we would test first.",
      founder: "Carts filling, sales not closing? Tell us about your store. We will show you where customers hesitate.",
    },
    // Le releve de la visite : les vrais chiffres du visiteur, puis ce que nous en ferions.
    visit: {
      title: "While you were reading, we were measuring.",
      time: "Active time",
      read: "Sections read",
      longest: "Longest stop",
      next: "What we would test next",
      insight: {
        studio: "Our approach held you longest. We would move that argument higher on the page and see if more people reach the end.",
        needs: "You stopped on the problems, not the services. We would test a page that opens with the problem.",
        method: "You wanted to know how we work. We would test showing the method before the offer.",
        partnerships: "You stopped where people choose. We would test one clearer next step, right there.",
        work: "You stopped on the work. We would test showing proof before the promise.",
        contact: "You reached the end and paused. We would test a lighter first step than a call.",
      } as Record<string, string>,
      changed: "Already changed for you:",
      changes: { focus: "the end of this page", button: "the main button" },
      cta: "Read my site like this",
      privacy: "Counted in your browser. Nothing is sent to us.",
    },
    // Remarques de l'observateur : chacune part d'un geste reel (voir lib/visit.ts).
    // `from` : la marque et le site pour Ayman (0), le business pour El Mehdi (1).
    notes: {
      focus: { from: 0, text: "You stayed longest on “{problem}” So we rewrote the end of this page around it.", action: "See it", href: "#contact" },
      button: { from: 0, text: "You hesitated on that button, so we changed it. Hesitation is usually a question nobody answered.", action: "Ask yours", href: "#founders" },
      test: { from: 0, text: "You told the store “{choice}” matters most. Watch the routes: it is relearning from your answer." },
      back: { from: 1, text: "You came back to {section}. A second look says more than a click, so that is the part we would work on first." },
      skim: { from: 1, text: "You are moving fast, so here is the short version: we find where customers hesitate, test a fix, and keep what works." },
      select: { from: 0, text: "You selected “{text}”. When visitors mark a line, we test it as a headline." },
      away: { from: 1, text: "You were away for {time}. You had stopped at {section}." },
      services: { from: 1, text: "You opened {first}, then {second}. If the question is which one comes first, that is a good question for us.", action: "Ask it", href: "#founders" },
      article: { from: 1, text: "{time} on this article, and you are past the halfway point. If it sounds like your company, tell us which part.", action: "Tell us", href: "#founders" },
    } as Record<string, { from: number; text: string; action?: string; href?: string }>,
    role: "Co-founder, 4Lab",
    why: "How it works",
    open: "Talk to the founders",
    close: "Close",
    title: "Talk to a founder",
    body: "No sales team, no ticket. Pick the person who fits your question and write to them directly.",
    people: [
      { name: "Ayman Nejmi", photo: "/team/ayman.webp", email: "a.nejmi@arrioph.com", topic: "The brand", line: "Strategy, content, websites, creative direction." },
      { name: "El Mehdi Safraoui", photo: "/team/mehdi.webp", email: "esafraoui@arrioph.com", topic: "The business", line: "Consulting, organisation, internal systems." },
    ],
    // Deux options, comme une livraison standard et une livraison express.
    book: { label: "Book a call", note: "30 min, pick a slot" },
    quick: { label: "Quick email" },
    newsTitle: "Not ready to talk?",
    newsBody: "The Second Look: once a week, one workflow, test or system we built, explained step by step. No sales emails.",
    newsEmail: "Your email",
    newsSubmit: "Subscribe",
    newsErrors: { email: "Check your email address, something is missing.", other: "Your email was not saved. You can subscribe by writing to" },
    newsDone: "You're in. The next issue arrives in your inbox.",
  },
  footer: {
    pagesLabel: "Pages",
    socialsLabel: "Socials",
    contactLabel: "Contact",
    rights: "All rights reserved.",
    tagline: "The internet changes. So should your brand.",
    blurb: "4Lab is a digital agency based in Casablanca and Paris.",
    clocks: [
      { city: "Casablanca", zone: "Africa/Casablanca" },
      { city: "Paris", zone: "Europe/Paris" },
    ],
    backToTop: "Back to top ↑",
    pages: [
      { label: "Home", href: "" },
      { label: "Work", href: "/work" },
      { label: "Capabilities", href: "/services" },
      { label: "Partnerships", href: "/services#partnerships" },
      { label: "Approach", href: "/studio" },
      { label: "Signals", href: "/signals" },
      { label: "Community", href: "/community" },
      { label: "Insights", href: "/insights" },
      { label: "Contact", href: "/contact" },
    ],
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en };

export function resolveLocale(value: string): Locale {
  return (locales as readonly string[]).includes(value) ? (value as Locale) : defaultLocale;
}

export function getDictionary(locale: string): Dictionary {
  return dictionaries[resolveLocale(locale)];
}
