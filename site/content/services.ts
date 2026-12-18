import type { Locale } from "./dictionary";

/**
 * Les sept expertises.
 *
 * Elles disent SUR QUOI on travaille ; la methode (`process` dans
 * `dictionary.ts`) dit COMMENT. Chacune s'ouvre sur la question que se pose un
 * dirigeant, pas sur le nom du metier, et se ferme sur ce qui la relie aux
 * autres : on vend un partenariat, pas un catalogue.
 *
 * `id` sert d'ancre : l'accueil y renvoie depuis ses problemes.
 */

export type ServiceCopy = {
  title: string;
  /** La question du dirigeant. */
  need: string;
  summary: string;
  /** Ce qui relie cette expertise aux autres. */
  link: string;
  deliverables: string[];
};

export type Service = {
  id: string;
  n: string;
  en: ServiceCopy;
};

export const SERVICES: Service[] = [
  {
    id: "strategy",
    n: "01",
    en: {
      title: "Brand Intelligence & Strategy",
      need: "Why should customers choose us?",
      summary:
        "When a leadership team gives three different answers, customers retain none. We study the market, the competition and the people who buy, then define what the brand stands for and where growth should come from.",
      link: "Provides the hypotheses the other capabilities test.",
      deliverables: [
        "Brand positioning",
        "Business and market analysis",
        "Customer intelligence",
        "Competitive intelligence",
        "Consumer behavior research",
        "Growth strategy",
        "Opportunity identification",
        "Strategic consulting",
      ],
    },
  },
  {
    id: "experiences",
    n: "02",
    en: {
      title: "Digital Experiences",
      need: "Why do visitors leave without buying?",
      summary:
        "A website begins to create value the day it goes live, because that is when it starts to reveal how customers behave. We design it, build it and improve it continuously on the basis of that evidence.",
      link: "Where most experiments take place.",
      deliverables: [
        "Website design and development",
        "E-commerce experiences",
        "UX/UI design",
        "Landing pages",
        "Customer journey optimization",
        "Conversion rate optimization",
        "Personalization",
        "Continuous website experimentation",
      ],
    },
  },
  {
    id: "creative",
    n: "03",
    en: {
      title: "Creative & Content",
      need: "Why does our brand go unnoticed?",
      summary:
        "Publishing more has little effect when everything looks alike. We define a distinctive idea, give it a recognizable form and produce it to a high standard. AI widens the range of options. Creative judgment selects the right one.",
      link: "Gives every channel something worth saying.",
      deliverables: [
        "Creative direction",
        "Brand identity",
        "Content strategy",
        "Social media management",
        "Campaign concepts",
        "Photography and video production",
        "AI-assisted creative production",
        "Creative experimentation",
      ],
    },
  },
  {
    id: "acquisition",
    n: "04",
    en: {
      title: "Acquisition & Performance",
      need: "What does our media budget really return?",
      summary:
        "A low cost per click means little if the customer never buys. We measure value from first impression to repeat purchase, and direct investment to the channels that generate profitable growth.",
      link: "Brings the audiences that experiments rely on.",
      deliverables: [
        "Paid media",
        "Meta Ads",
        "Google Ads",
        "Funnel optimization",
        "Retargeting",
        "Customer acquisition",
        "Retention strategies",
        "Performance analytics",
      ],
    },
  },
  {
    id: "search",
    n: "05",
    en: {
      title: "Search & Discovery",
      need: "Are we visible where decisions begin?",
      summary:
        "Customers once compared a page of links. Many now ask an AI assistant, which names only a few companies. We structure your content so that search engines and AI assistants understand what you do and when you are relevant.",
      link: "What customers search for informs the strategy.",
      deliverables: [
        "Search engine optimization (SEO)",
        "Answer engine optimization (AEO)",
        "Generative engine optimization (GEO)",
        "AI search visibility",
        "Content architecture",
        "Organic discovery",
        "Brand authority",
      ],
    },
  },
  {
    id: "ai",
    n: "06",
    en: {
      title: "AI & Intelligent Workflows",
      need: "Where is our teams' time being lost?",
      summary:
        "We begin with how your teams work, before recommending any tool. We then automate repetitive tasks, connect systems that operate in isolation and train the people who will use them.",
      link: "Frees capacity for higher-value work.",
      deliverables: [
        "AI agents and multi-agent workflows",
        "Business process automation",
        "Marketing automation",
        "CRM integration",
        "Custom AI workflows",
        "Internal knowledge systems",
        "AI implementation and consulting",
        "Team training and adoption",
      ],
    },
  },
  {
    id: "experimentation",
    n: "07",
    en: {
      title: "Experimentation & Intelligence",
      need: "How do we know this is the right decision?",
      summary:
        "Seniority is not evidence. We turn differing opinions into structured tests, define the criteria for success in advance and document every outcome.",
      link: "Connects the others: every result returns here.",
      deliverables: [
        "A/B testing",
        "Customer behavior analysis",
        "Performance monitoring",
        "Experiment design",
        "Offer testing",
        "Creative testing",
        "Customer journey testing",
        "Continuous optimization",
      ],
    },
  },
];

export function serviceCopy(service: Service, locale: Locale): ServiceCopy {
  return service[locale];
}
