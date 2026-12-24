import type { Locale } from "./dictionary";

/**
 * Textes des pages internes (projets, contact, studio, 404).
 *
 * Fichier separe de `dictionary.ts`, qui porte deja tout le contenu de la page
 * d'accueil : un seul fichier de 800 lignes rend chaque relecture penible et
 * les conflits de fusion illisibles.
 */

export const pagesEn = {
  work: {
    metaTitle: "Work: Campaigns, Photography and Film in Morocco",
    metaDescription:
      "Campaigns, brand film, event identity and product photography by 4Lab for Red Bull Morocco, Wydad AC, Le Temple, Beyond Fears and Sneaks Plus.",
    eyebrow: "ALL PROJECTS",
    title: "Work",
    intro:
      "Brand identity, campaigns, content, photography and film. Each project sets out the brief, our role and what we delivered.",
  },
  services: {
    metaTitle: "Digital Agency Services in Morocco",
    metaDescription:
      "Brand strategy, websites and e-commerce, content, paid media, SEO and AI search, automation and A/B testing. Seven capabilities, one agency in Casablanca.",
    backToServices: "All capabilities",
    questionsTitle: "Questions we are asked",
    readingTitle: "Further reading",
    eyebrow: "CAPABILITIES",
    title: "Seven capabilities,\none partnership.",
    intro:
      "Customers do not distinguish between an advertisement, a website and a service team. They experience one brand. We work on it as one system, beginning where the business need is greatest.",
    deliverablesLabel: "What it covers",
    engageEyebrow: "HOW WE ENGAGE",
    engageTitle: "Our commitments.",
    engageIntro:
      "Experimentation requires discipline. These principles apply to both partnership models, whatever the scope.",
    engagePoints: [
      "We examine the brief before we execute it.",
      "Every experiment has a purpose and a measurable objective.",
      "We report what did not work as clearly as what did.",
      "Nothing is published without your approval.",
      "The knowledge gained about your customers belongs to you.",
    ],
  },
  project: {
    backToWork: "All projects",
    clientLabel: "Client",
    yearLabel: "Year",
    categoryLabel: "Type of work",
    deliverablesLabel: "Deliverables",
    nextLabel: "Next project",
    ctaTitle: "Facing a similar challenge?",
    ctaButton: "Schedule a conversation",
  },
  studio: {
    metaTitle: "Our Approach: Continuous Brand Intelligence",
    metaDescription:
      "How 4Lab works: evidence before opinion, controlled experiments, and people who decide. Meet the founders and read our answers to frequent questions.",
    eyebrow: "APPROACH",
    title: "Brands are\nnever finished.",
    intro:
      "4Lab is an independent agency. We treat every brand as a living laboratory, in which each website, campaign and interaction is an opportunity to learn. We call it Continuous Brand Intelligence.",
    principlesEyebrow: "WHAT WE BELIEVE",
    principlesTitle: "We question\nthe brief itself.",
    challengeLabel: "What we are prepared to challenge",
    challenges: [
      "Positioning",
      "Assumptions",
      "Customer journeys",
      "Product offering",
      "Creative direction",
      "Communication",
      "Acquisition channels",
      "Conversion",
      "Internal workflows",
    ],
    principles: [
      {
        label: "A brief is a hypothesis",
        body: "A company may request a new website when the real issue is its offer. When the evidence suggests a better direction, we say so before any work begins.",
      },
      {
        label: "Success deserves scrutiny",
        body: "A profitable campaign is the right moment to explore alternatives, while the company still has the time and the means to choose.",
      },
      {
        label: "Evidence before opinion",
        body: "Including our own. When two directions compete, we prefer to test them with customers than to defend the more attractive one.",
      },
      {
        label: "Everything is connected",
        body: "A campaign makes a promise, a website confirms it, the service fulfills it. Improving one element in isolation often moves the problem elsewhere.",
      },
    ],
    founders: {
      title: "Founder-led, by design.",
      role: "Co-founder",
      people: [
        {
          name: "Ayman Nejmi",
          headline: "The brand.",
          before: "Leads strategy, content, digital experiences and",
          mark: "creative direction",
          after: "across our partnerships.",
        },
        {
          name: "El Mehdi Safraoui",
          headline: "The business.",
          before: "Leads the",
          mark: "consulting practice",
          after: "within our partnerships. Also CEO of Arrioph.",
        },
      ],
    },
    partnerLabel: "With Arrioph",
    partnerBody:
      "Arrioph is our consulting partner. When an issue extends beyond the brand to the organization of the company or its internal systems, we address it together.",
  },
  insights: {
    metaTitle: "Insights on E-commerce, Search and Conversion",
    metaDescription:
      "Practical articles from 4Lab for companies that sell online in Morocco: conversion, cash on delivery, A/B testing, AI search and choosing an agency.",
    title: "Insights",
    intro:
      "What we would tell a leadership team before any contract is signed. Each article takes one decision, sets out the evidence and cites its sources.",
    back: "All insights",
    related: "How we work on this",
    sources: "Sources",
    minutes: "min read",
  },
  contact: {
    metaTitle: "Contact Our Casablanca and Paris Team",
    metaDescription:
      "Describe the business issue you are facing, or choose a time for a thirty-minute first conversation with 4Lab. No formal brief is required.",
    eyebrow: "CONTACT",
    title: "Begin with a question.",
    intro:
      "Tell us which result falls short of expectations, or which decision you would like to re-examine. A formal brief is not required.",
    nextLabel: "How we begin",
    next: [
      "Describe your situation in a few lines, or select a time.",
      "We spend around thirty minutes on your business, your customers and the initiatives already undertaken.",
      "We advise whether a partnership is relevant, which model fits and where to start. If we are not the right partner, we will say so.",
    ],
    directLabel: "Email directly",
    phoneLabel: "Phone",
    cityLabel: "Studio",
    responseLabel: "Response time",
    responseValue: "Within one business day",
  },
  form: {
    legendProject: "Your situation",
    legendMeeting: "First conversation",
    legendMeetingHint: "Optional. Leave blank if you prefer a reply by email.",
    name: "Name",
    namePlaceholder: "First and last name",
    email: "Email",
    emailPlaceholder: "you@company.com",
    company: "Company",
    companyPlaceholder: "Optional",
    projectType: "Nature of your request",
    projectTypeOptions: [
      "Advisory partnership",
      "Managed partnership",
      "A specific business issue",
      "To be defined together",
    ],
    placeholderSelect: "Select",
    message: "What would you like to examine?",
    messagePlaceholder:
      "Your activity, the issue you are facing and what has already been tried.",
    consent:
      "I agree to these details being used to handle my request. They are never sold or passed to third parties.",
    submit: "Send request",
    submitting: "Sending…",
    required: "required",
    optional: "optional",
    successTitle: "Request sent.",
    successBody:
      "We will reply within one business day. If you selected a time, confirmation will follow by email.",
    successAgain: "Send another request",
    errors: {
      name: { required: "Please enter your name." },
      email: { invalid: "Please enter a valid email address." },
      message: { tooShort: "Please add a little more detail (20 characters minimum)." },
      consent: { required: "We need your agreement to handle the request." },
      date: {
        required: "Please select a date for this time.",
        unavailable: "That date is no longer available.",
      },
      slot: { required: "Please select a time.", invalid: "This time is not available." },
      form: {
        spam: "Your request could not be submitted. Please try again or email us directly.",
        delivery:
          "Your request could not be recorded. Please email us directly: your message is still in the form below.",
      },
    },
  },
  // Le brouillon tire de la visite, propose sur la page contact.
  visitNote: {
    title: "You don't have to start from a blank page. Your visit already says this:",
    problem: "The problem I stopped on: “{x}”",
    services: "Capabilities I looked at: {x}",
    work: "Projects I looked at: {x}",
    article: "Article I read: {x}",
    add: "Add it to my message",
    added: "Added. Edit it as you like.",
    privacy: "We only receive it if you add it and send the form.",
  },
  booking: {
    dateLabel: "Preferred date",
    slotLabel: "Time slot",
    slotHint: "Casablanca time (UTC+1)",
    noDate: "Please select a date first.",
    clear: "Clear",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    weekdays: ["M", "T", "W", "T", "F", "S", "S"],
    closedHint: "Meetings Monday to Friday.",
    selected: "Selected",
  },
  notFound: {
    title: "Page not found",
    body: "The link may be out of date, or the address mistyped.",
    home: "Back to home",
    work: "View work",
  },
};

export type PagesCopy = typeof pagesEn;

const pages: Record<Locale, PagesCopy> = { en: pagesEn };

export function getPages(locale: Locale): PagesCopy {
  return pages[locale];
}
