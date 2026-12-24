/**
 * Le site s'adapte a la personne qui le visite : dirigeant, responsable
 * marketing ou fondateur e-commerce. Seuls l'accroche et le pop-up changent ;
 * le reste du site est le meme pour tous, et Google ne voit que la version par
 * defaut (le profil n'est connu qu'apres chargement, dans le navigateur).
 */

export const PROFILES = ["ceo", "marketing", "founder"] as const;
export type Profile = (typeof PROFILES)[number];

export const isProfile = (v: unknown): v is Profile =>
  typeof v === "string" && (PROFILES as readonly string[]).includes(v);

import type { Scene } from "@/components/Landscape";

type ProfileCopy = {
  label: string;
  hero: { title: string; subtitle: string };
  /** L'ambiance du paysage d'accueil : chaque profil entre dans un monde different. */
  scene: Scene;
  /** Ce que chaque bloc de l'accueil dit a ce profil. Le reste garde le texte general. */
  home: {
    approach: { title: string; body: string };
    test: { title: string };
    needs: { title: string; order: string[] };
    partnerships: { title: string; recommended: number };
    cta: { title: string; body: string };
  };
};

export const PROFILE_COPY: Record<Profile, ProfileCopy> = {
  ceo: {
    label: "CEO",
    hero: {
      title: "Traffic is growing.\nRevenue is not.",
      subtitle:
        "Most companies run on decisions made months or years ago. We find the ones that no longer serve the business, then test better answers with your customers before you invest.",
    },
    scene: { top: 0.4, bottom: 1.02, amp: 0.7, hue: -0.45, riders: 3, flowers: 8 },
    home: {
      approach: {
        title: "Which of your decisions are still paying off?",
        body: "A positioning, a pricing logic, a channel mix: each was sound when it was set. We reopen the ones that weigh most on revenue and answer them with evidence, before you commit more budget.",
      },
      test: { title: "What if your best argument is not the one you lead with?" },
      needs: { title: "The issues leadership teams bring us", order: ["experiences", "acquisition", "strategy", "search", "ai"] },
      partnerships: { title: "One question: who executes?", recommended: 1 },
      cta: {
        title: "Which decision deserves a second look?",
        body: "A strategy, a market, a budget line. In a thirty-minute conversation with a founder, we review your situation and identify where to begin.",
      },
    },
  },
  marketing: {
    label: "Marketing lead",
    hero: {
      title: "Prove what works.\nBefore you scale it.",
      subtitle:
        "We turn campaigns, pages and journeys into tests with a measurable objective, so every budget decision rests on evidence. Your team executes, or we take it on.",
    },
    scene: { top: 0.26, bottom: 1.02, amp: 1.25, hue: 0.15, riders: 10, flowers: 20 },
    home: {
      approach: {
        title: "Which campaigns deserve next quarter's budget?",
        body: "Budgets are often set on last year's results. Customers, channels and costs have moved since. We turn your assumptions into measurable tests, so every budget decision rests on what customers actually did.",
      },
      test: { title: "Same traffic. Three arguments. One winner." },
      needs: { title: "What marketing teams bring us", order: ["acquisition", "experiences", "search", "ai", "strategy"] },
      partnerships: { title: "Keep your team. Add the method.", recommended: 0 },
      cta: {
        title: "Which test should you run next?",
        body: "A campaign, a landing page, a funnel. In a thirty-minute conversation, we review your numbers and identify the first test worth running.",
      },
    },
  },
  founder: {
    label: "Founder",
    hero: {
      title: "Customers fill the basket.\nThen they leave.",
      subtitle:
        "A delivery cost shown too late, a payment option that is missing, a question nobody answers. We find where your customers hesitate and test what resolves it.",
    },
    scene: { top: 0.33, bottom: 1.02, amp: 0.95, hue: 0.45, riders: 4, flowers: 70 },
    home: {
      approach: {
        title: "Is your store still built for today's customer?",
        body: "A store runs on choices made at launch: the offer, the payment options, the delivery promise. Customers have moved since. We find where they hesitate and test what resolves it, one step at a time.",
      },
      test: { title: "What if what works could work better?" },
      needs: { title: "What founders bring us", order: ["experiences", "strategy", "acquisition", "ai", "search"] },
      partnerships: { title: "Two ways to grow the store", recommended: 1 },
      cta: {
        title: "Where do your customers leave?",
        body: "A product page, a checkout, a delivery step. In a thirty-minute conversation, we look at your store and identify where to begin.",
      },
    },
  },
};

export const PROFILE_UI = {
  chooser: "You are",
  recommended: "Recommended for you",
};
