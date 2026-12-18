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

/** Contenu de la page propre a l'expertise. */
export type ServicePage = {
  metaTitle: string;
  metaDescription: string;
  headline: string;
  sections: { title: string; body: string }[];
  questions: { q: string; a: string }[];
  /** Articles lies, par slug. */
  reading: string[];
};

export type Service = {
  id: string;
  slug: string;
  page: ServicePage;
  n: string;
  en: ServiceCopy;
};

export const SERVICES: Service[] = [
  {
    id: "strategy",
    slug: "brand-strategy",
    page: {
      metaTitle: "Brand Strategy Agency in Casablanca, Morocco",
      metaDescription:
        "Positioning, customer research and competitive analysis for companies in Morocco that need one clear answer to the question: why should customers choose us?",
      headline: "Brand strategy built on what customers actually value.",
      sections: [
        {
          title: "When to call us",
          body: "Your sales team, your website and your management each describe the company differently. A competitor with a weaker product is easier to explain. Price has become the main argument. These are strategy problems, and a new visual identity will not solve them.",
        },
        {
          title: "What we do first",
          body: "We read what customers already say: reviews, messages, support requests, search queries and the reasons deals are lost. We then compare those words with the ones the company uses about itself. The distance between the two is where positioning work begins.",
        },
        {
          title: "What you receive",
          body: "A positioning your teams can repeat without a document in hand, the evidence behind it, and a short list of hypotheses to test. Strategy stays open to revision: if the market contradicts it, we would rather know early.",
        },
      ],
      questions: [
        {
          q: "Do we need to change our name or logo?",
          a: "Rarely at the start. We settle what the brand must stand for first. Visual changes follow only if the current identity prevents people from understanding it.",
        },
        {
          q: "Can you work with our existing research?",
          a: "Yes. We review it before commissioning anything new, and tell you which conclusions still hold.",
        },
      ],
      reading: ["choosing-a-digital-agency-in-morocco"],
    },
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
    slug: "website-and-ecommerce",
    page: {
      metaTitle: "Website and E-commerce Agency in Morocco",
      metaDescription:
        "Website design, e-commerce and conversion work for companies in Morocco. We design, build and keep improving the site on the basis of how customers behave.",
      headline: "Websites and online stores that improve after launch.",
      sections: [
        {
          title: "When to call us",
          body: "Visits are rising and orders are not. Mobile visitors leave at the delivery step. The site is slow, hard to update or impossible to measure. Or you are about to commission a complete rebuild and want to know whether it is necessary.",
        },
        {
          title: "What we do first",
          body: "We follow the path of a real order on a real phone, then look for the step where people stop. Delivery cost, payment choice, product information and loading time are examined before appearance, because they decide the sale more often.",
        },
        {
          title: "What we build",
          body: "Websites, online stores and landing pages, designed for the languages and payment habits of your customers. In Morocco, that usually means treating cash on delivery as a full journey, from order confirmation to the door.",
        },
      ],
      questions: [
        {
          q: "Do you rebuild or improve?",
          a: "We prefer to improve when the foundation allows it. We recommend a rebuild when the platform blocks the changes customers need, and we explain why in writing.",
        },
        {
          q: "Will a redesign harm our search rankings?",
          a: "It can, when addresses change without redirects or useful pages disappear. We list the pages that bring visits before any change and plan a redirect for each one.",
        },
      ],
      reading: ["website-traffic-but-no-sales", "cash-on-delivery-morocco"],
    },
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
    slug: "creative-and-content",
    page: {
      metaTitle: "Creative Agency in Casablanca: Brand, Photo and Film",
      metaDescription:
        "Creative direction, brand identity, social content, photography and film from Casablanca. See our work for Red Bull Morocco, Wydad AC and Le Temple.",
      headline: "Creative work people can recognize without the logo.",
      sections: [
        {
          title: "When to call us",
          body: "Your publications could carry a competitor’s name and nobody would notice. Each campaign starts again from zero. Content is produced on time and forgotten the same day.",
        },
        {
          title: "What we do first",
          body: "We define one idea the brand can own, then the rules that make it recognizable: framing, light, color, rhythm and tone. Only then do we plan a calendar. A good system makes the tenth publication easier than the first.",
        },
        {
          title: "What we produce",
          body: "Campaigns, brand identity, social content, photography and film. We use AI to explore more directions at an early stage. A person chooses, directs and signs off everything that is published.",
        },
      ],
      questions: [
        {
          q: "Do you manage social media accounts?",
          a: "Yes, within a managed partnership: content plan, production, publication after your approval, and a review of what each format achieved.",
        },
        {
          q: "Can we see previous work?",
          a: "Yes. The Work page presents projects for Red Bull Morocco, Wydad AC, Le Temple, Beyond Fears and Sneaks Plus, with our role in each.",
        },
      ],
      reading: ["choosing-a-digital-agency-in-morocco"],
    },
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
    slug: "paid-media",
    page: {
      metaTitle: "Google Ads and Meta Ads Agency in Morocco",
      metaDescription:
        "Paid media on Google and Meta for companies in Morocco, measured on delivered orders and repeat customers rather than clicks alone.",
      headline: "Paid media judged on delivered orders, not clicks.",
      sections: [
        {
          title: "When to call us",
          body: "Acquisition costs more each quarter and the platform reports still look healthy. Nobody can say which campaigns bring customers who pay, keep the product and return.",
        },
        {
          title: "What we do first",
          body: "We reconcile three figures that are often kept apart: what the platform declares, what the store records and what is actually delivered and collected. With cash on delivery, the gap between them can change which campaign is the best one.",
        },
        {
          title: "How we manage budgets",
          body: "We agree on the value of a delivered order, then on the maximum cost of winning one. New messages and audiences are tested on a limited share of the budget. Spending increases only on what holds up after returns.",
        },
      ],
      questions: [
        {
          q: "Who owns the advertising accounts?",
          a: "You do. We work inside accounts that belong to your company, so the history and the data remain yours if the partnership ends.",
        },
        {
          q: "Is there a minimum budget?",
          a: "It depends on your margin and on how many orders are needed to draw a conclusion. We calculate it with you, and say so if the budget is too small to learn anything.",
        },
      ],
      reading: ["cash-on-delivery-morocco", "website-traffic-but-no-sales"],
    },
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
    slug: "seo-and-ai-search",
    page: {
      metaTitle: "SEO and AI Search Agency in Casablanca, Morocco",
      metaDescription:
        "SEO, AEO and GEO for companies in Morocco: be found on Google, and understood by the AI assistants your customers now ask for recommendations.",
      headline: "SEO and AI search: be found, then be cited.",
      sections: [
        {
          title: "When to call us",
          body: "Customers find your competitors when they describe the problem you solve. Your name ranks, your services do not. Or an AI assistant is asked for companies like yours and leaves you out.",
        },
        {
          title: "What we do first",
          body: "We check that search engines can read and index the site, then compare what customers search for with what your pages answer. Most of the work lies in that second gap: services without a page, questions without an answer, claims without a source.",
        },
        {
          title: "What we improve",
          body: "Site structure, page content, internal links, speed and structured data. Then the part that takes longest: giving other sites a reason to mention you. Nobody can guarantee a position on Google, and we advise caution with anyone who does.",
        },
      ],
      questions: [
        {
          q: "How long does SEO take?",
          a: "Technical corrections can be taken into account within days or weeks. Competitive subjects usually take months, because they depend on content and on reputation. We report progress on both separately.",
        },
        {
          q: "Which languages should we target in Morocco?",
          a: "It depends on how your customers search. Many sectors need French first, sometimes Arabic or Darija, and English for international buyers. We check the demand before translating anything.",
        },
      ],
      reading: ["aeo-geo-ai-search"],
    },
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
    slug: "ai-automation",
    page: {
      metaTitle: "AI and Automation Agency in Casablanca, Morocco",
      metaDescription:
        "AI agents, process automation and team training for companies in Morocco. We start with how your teams work, then automate what can be checked.",
      headline: "AI and automation, starting with how your teams work.",
      sections: [
        {
          title: "When to call us",
          body: "Skilled people copy figures from one tool to another. Reports arrive after the decision. The same customer question is answered by hand forty times a week.",
        },
        {
          title: "What we do first",
          body: "We list repetitive tasks with the people who do them, then sort them by three criteria: time spent, cost of an error and ease of verification. A task that is frequent, low-risk and easy to check is the right place to start.",
        },
        {
          title: "What we put in place",
          body: "Connected tools, automated workflows and AI agents with a defined scope. Anything that reaches a customer, commits money or affects a contract keeps a human approval. Your team is trained to run it and to switch it off.",
        },
      ],
      questions: [
        {
          q: "Is our data safe?",
          a: "We agree in advance which data is used, by which tool and for what purpose. If a task requires data that should not leave your systems, we say so and look for another approach.",
        },
        {
          q: "Will this replace our team?",
          a: "The aim is to return time to work that requires judgment. We choose the tasks with the people concerned, because they know where the exceptions are.",
        },
      ],
      reading: ["aeo-geo-ai-search"],
    },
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
    slug: "ab-testing",
    page: {
      metaTitle: "A/B Testing and Conversion Optimization in Morocco",
      metaDescription:
        "A/B testing and conversion rate optimization for companies in Morocco: which tests your traffic allows, how to run them and how to read the result.",
      headline: "A/B testing for decisions that matter.",
      sections: [
        {
          title: "When to call us",
          body: "Two directors defend two versions of the same page. Changes are made on instinct and nobody knows which one helped. A past test was declared a winner after four days.",
        },
        {
          title: "What we do first",
          body: "We calculate what your traffic can prove. It is the least spectacular step and the most useful: it shows which questions a test can settle in a few weeks, and which ones need customer interviews or a bolder change.",
        },
        {
          title: "How we run a test",
          body: "One hypothesis, one main measure and an end date, written down before launch. The result is documented whatever it is, including when nothing changed. Over time, that record becomes knowledge about your customers that a competitor cannot copy.",
        },
      ],
      questions: [
        {
          q: "How much traffic do we need?",
          a: "It depends on your current conversion rate and on the size of the effect you are looking for. Our article on testing with limited traffic gives the orders of magnitude.",
        },
        {
          q: "What if we have too little traffic?",
          a: "We test larger differences, measure an earlier step of the journey, or replace the test with interviews and session analysis. We do not run a test that cannot conclude.",
        },
      ],
      reading: ["ab-testing-low-traffic", "website-traffic-but-no-sales"],
    },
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

/** Adresse de la page d'une expertise, a partir de son ancre. */
export function servicePath(locale: Locale, id: string): string {
  return `/${locale}/services/${SERVICES.find((service) => service.id === id)!.slug}`;
}
