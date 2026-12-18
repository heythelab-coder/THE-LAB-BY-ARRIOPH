import type { Locale } from "./dictionary";

/**
 * Source unique des projets.
 *
 * Les projets vivaient jusqu'ici en double dans `dictionary.ts` (une copie par
 * langue). Avec des pages de detail qui ajoutent slug, galerie, livrables et
 * credits, la duplication garantissait la desynchronisation : une image changee
 * d'un cote, oubliee de l'autre.
 *
 * Ici, tout ce qui est neutre (slug, visuel, annee, client) est declare une
 * fois ; seul le texte est localise.
 */

export type ProjectCopy = {
  title: string;
  category: string;
  /** Une phrase, affichee sous la carte dans la grille. */
  desc: string;
  /** Deux a trois phrases, en tete de la page de detail. */
  intro: string;
  deliverables: string[];
};

export type Project = {
  slug: string;
  image: string;
  /** Vide tant que l'annee n'est pas confirmee : l'affichage s'adapte. */
  year: string;
  client: string;
  /** Visuels supplementaires de la page de detail. Vide pour l'instant. */
  gallery: string[];
  en: ProjectCopy;
};

export const PROJECTS: Project[] = [
  {
    slug: "red-bull-morocco",
    image: "/work/red-bull-morocco.jpg",
    year: "",
    client: "Red Bull Morocco",
    gallery: [],
    en: {
      title: "Red Bull Morocco",
      category: "Brand content",
      desc: "Photo coverage and social content for a community event.",
      intro:
        "The brief called for live coverage of a community event, with content expected within hours. We handled photography and editing, composed for vertical formats from the outset. The objective was to convey the atmosphere of the event rather than document it, with images taken at crowd level.",
      deliverables: ["Event photography", "Social content", "Short edits", "48h delivery"],
    },
  },
  {
    slug: "wac-official-brand",
    image: "/work/wac-official.jpg",
    year: "",
    client: "Wydad AC",
    gallery: [],
    en: {
      title: "WAC Official Brand",
      category: "Campaign",
      desc: "Art direction and photo production for the club's official line.",
      intro:
        "The club wished to present its official line through its own supporters rather than professional models. We were responsible for art direction, casting and photo production. Studio and lighting were designed to keep the garment legible while giving full presence to the person wearing it.",
      deliverables: ["Art direction", "Casting", "Photo production", "Retouching"],
    },
  },
  {
    slug: "le-temple",
    image: "/work/le-temple.jpg",
    year: "",
    client: "Le Temple",
    gallery: [],
    en: {
      title: "Le Temple",
      category: "Brand film",
      desc: "Fashion film and design of its on-site screen installation.",
      intro:
        "A fashion film created for a large on-site screen, in a space that visitors pass through rather than sit in. We were responsible for art direction, filming and editing, developed together with the display itself. Framing, rhythm and typography were calibrated to the actual viewing distance.",
      deliverables: ["Art direction", "Direction", "Edit", "Installation"],
    },
  },
  {
    slug: "beyond-fears",
    image: "/work/beyond-fears.jpg",
    year: "2026",
    client: "Beyond Fears",
    gallery: [],
    en: {
      title: "Beyond Fears",
      category: "Event",
      desc: "Identity and campaign poster for the Marrakech edition.",
      intro:
        "The Marrakech edition required an identity that would remain consistent from the poster to the on-site signage. We designed the event identity and its applications. It rests on a single contrast, an unaltered photograph of the sky with handwriting set over it, which defines the tone of the edition.",
      deliverables: ["Identity", "Poster", "Social assets", "Signage"],
    },
  },
  {
    slug: "sneaks-plus",
    image: "/work/sneaks-plus.jpg",
    year: "",
    client: "Sneaks Plus",
    gallery: [],
    en: {
      title: "Sneaks Plus",
      category: "Product photo",
      desc: "Product photography and lighting direction for the e-commerce storefront.",
      intro:
        "The e-commerce storefront needed product listings that would remain consistent as the catalog expanded. We handled product photography and lighting direction. A controlled backdrop, a precise shadow and a single repeatable angle maintain visual coherence over time.",
      deliverables: ["Product photography", "Lighting direction", "Retouching", "Catalog template"],
    },
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function projectCopy(project: Project, locale: Locale): ProjectCopy {
  return project[locale];
}

/** Projet suivant, en bouclant sur le premier. Alimente la navigation de fin de page. */
export function nextProject(slug: string): Project {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(index + 1) % PROJECTS.length];
}
