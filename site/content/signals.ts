import { RULES as R } from "@/lib/rules";

/**
 * La page qui explique le comportement du site. Les seuils viennent du code
 * (lib/rules.ts), jamais recopies a la main. Les trois commerces sont des
 * applications possibles de la methode, et la page le dit.
 */
export const signalsEn = {
  metaTitle: "Signals: How This Site Reads Your Visit",
  metaDescription:
    "4Lab's site measures what visitors do, compares it with written rules and changes the page when a rule is met. Play with every rule on your own visit.",
  hero: {
    title: "Nothing here happens",
    glow: "by chance",
    body: "This site notices what you do, compares it with a written rule, and changes the page when the rule is met. Go ahead, set one off.",
    primary: "Set off a rule",
    secondary: "Feel every rule",
  },
  plunge: {
    title: "Hesitate.",
    body: `Rest on the button without clicking. After ${R.hover} seconds, we take it as a question the page has not answered.`,
    button: "Schedule a conversation",
    after: "Too high?\nWe lowered the board.",
    afterBody: "Same pool, smaller step. The real button on our home page changes in the same way.",
    lighter: "Ask one question first",
    reset: "Raise it again",
  },
  garden: {
    title: "What you look at grows.",
    body: `Five problems our home page asks about. Water one with your attention for ${R.need} seconds.`,
    after: "You chose this title. The end of our home page is rewritten the same way, around the problem that held you longest.",
  },
  banner: {
    start: "Select a few words below",
    text: "A customer who reads your delivery terms three times and leaves has told you something. Most companies record the departure. We look at what came before it, because that is where the sale was decided.",
    body: `People select the words they want to keep. Select at least ${R.selection} characters and watch where they go.`,
    after: "A line someone wanted to keep is a headline worth testing.",
  },
  trail: {
    title: "You have been walking here for",
    body: "This is your real visit. Each flag is a rule you have already set off.",
    resting: "You stopped, so the count is about to stop too. Move and the walk goes on.",
    longest: "Longest stop",
    problem: "Problem that held you",
    pages: "Pages explored",
    none: "Not yet",
    flags: { focus: "Attention", button: "Hesitation", test: "New priority", back: "Came back", skim: "In a hurry", select: "Selection", away: "Left, returned", services: "Comparing", article: "Reading" } as Record<string, string>,
    forget: "Erase my visit",
    forgotten: "Erased. You are back at the start of the trail.",
    privacy: "This record stays in your browser. We cannot see it.",
  },
  rules: {
    title: "Feel every rule",
    body: "Rest on a line. It fills in the time the rule really takes, then shows what changes on the site.",
    before: "Before",
    after: "After",
    waiting: "Waiting for the rule...",
    nothing: "The page stays as it is.",
    rows: [
      { when: "Rest on the main button", then: "It offers a smaller step.", goal: R.hover, unit: "s" },
      { when: "Stay on a problem", then: "The end of the home page is rewritten around it.", goal: R.need, unit: "s" },
      { when: "Scroll in a hurry", then: "You get the short version.", goal: R.skim, unit: "s" },
      { when: "Leave a section, then return", then: "We name it as the place to start.", goal: R.left, unit: "s" },
      { when: "Select a sentence", then: "We quote it back as a headline to test.", goal: R.selection, unit: "characters" },
      { when: "Switch tabs, then come back", then: "We remind you where you stopped.", goal: R.away, unit: "s" },
      { when: "Compare our capabilities", then: "We suggest asking which one comes first.", goal: 2, unit: "pages" },
      { when: "Read past the middle of an article", then: "We ask which part applies to you.", goal: R.article, unit: "s" },
      { when: "Spend time on the home page", then: "You see your own figures.", goal: R.report, unit: "s" },
    ],
  },
  limits:
    "No AI model writes to you here. We wrote every message in advance, and a rule picks one. It sees what is on your screen, never your face or your name. What it learns stays in your browser until you decide to send it.",
  street: {
    title: "Now be the customer",
    body: "Pick a shop. You get one errand, two versions of the page and a stopwatch. The shops are invented. Your result is real.",
    run: "Run the test",
    again: "Run it again",
    measure: "Decided by:",
    items: [
      {
        k: "Online store", s: "They look at the product, wonder what delivery will cost, and walk away.", t: "Version B shows the delivery fee and date next to the product.", m: "orders per visit",
        a: "delivery shown at checkout", b: "delivery shown on the product",
        mission: "You have 400 DH, delivery included. Can you afford this lamp?", missionB: "Still 400 DH, delivery included. Can you afford this clock?",
      },
      {
        k: "Lead generation", s: "They start the form, reach the phone number, and give up.", t: "Version B asks one question first, then only an email.", m: "qualified requests",
        a: "eight required fields", b: "one question, then an email",
        mission: "Your office has a leak. Ask this plumber for a quote.", missionB: "Same leak, same plumber. Ask again.",
      },
      {
        k: "B2B catalog", s: "They go back and forth between three products and choose none.", t: "Version B asks where the chairs will go, then recommends one.", m: "quotes requested",
        a: "three spec sheets to compare", b: "one question, one recommendation",
        mission: "Your terrace needs 40 chairs: made for outdoors, stackable, delivered within 14 days.", missionB: "New catalog, same need: outdoors, stackable, within 14 days.",
      },
    ],
    stage: {
      version: "Version",
      intro: "The clock starts when you do. Leave whenever a real customer would. Nothing you type is sent or kept.",
      between: "Version A took you {s} s. {note} We changed one thing. Try again.",
      startA: "Start version A",
      startB: "Start version B",
      quit: "I give up",
      click: "click",
      clicks: "clicks",
      leftAt: "You gave up at: {place}.",
      leftEarly: "You gave up on the first screen.",
    },
    result: {
      fasterB: "You were {s} s faster on version B.",
      fasterA: "You were {s} s faster on version A.",
      same: "For you, the two versions are equal.",
      lostA: "Version A lost you. Version B did not.",
      lostB: "Version B lost you. We would not keep it.",
      both: "Both versions lost you. We would start again.",
      legend: "Your two visits, replayed on the same clock. One flower per click.",
      caveat: "One visitor proves nothing, and you had already practised on A. On a client's site, each visitor sees one version, picked at random and with their consent. We then compare {measure} across all of them and keep the version that performs.",
      cta: "Test my site",
      close: "Back to the shops",
    },
    pages: {
      store: {
        name: "Maison Exemple",
        budget: 400,
        a: { item: "Table lamp", price: 360, fee: 55 },
        b: { item: "Wall clock", price: 330, fee: 45 },
        steps: ["Product page", "Cart", "Checkout"],
        add: "Add to cart", checkout: "Go to checkout", delivery: "Delivery", arrives: "arrives in 3 days", total: "Total",
        later: "Delivery is calculated at checkout.", needCity: "Choose a city to see the delivery fee.",
        city: "Delivery city", pick: "Choose a city", cities: ["Casablanca", "Marrakech", "Rabat", "Tangier"],
        ask: "With 400 DH, can you afford it?", yes: "Yes, it fits", no: "No, too expensive",
        found: "You knew the total before you answered.", guessed: "You answered without ever seeing the total. That was a guess.", wrong: "You saw the total and still got it wrong.",
      },
      quote: {
        name: "Example Plumbing",
        titleA: "Request a quote", titleB: "What do you need?", where: "Where do we send the quote?",
        fields: [
          { k: "First name", type: "text" }, { k: "Last name", type: "text" }, { k: "Company", type: "text" }, { k: "Job title", type: "text" },
          { k: "Email", type: "email" }, { k: "Phone number", type: "tel" }, { k: "Address", type: "text" }, { k: "Describe your problem", type: "text" },
        ],
        needs: ["Repair a leak", "Install equipment", "Yearly maintenance", "Something else"],
        email: "Email", send: "Get my quote", sent: "You sent the request.",
      },
      catalog: {
        name: "Example Seating",
        maxDays: 14,
        uses: ["Indoors", "Outdoors"],
        a: [{ name: "Alto", use: "Indoors", stack: 10, days: 7 }, { name: "Brera", use: "Outdoors", stack: 8, days: 10 }, { name: "Costa", use: "Outdoors", stack: 0, days: 12 }],
        b: [{ name: "Delta", use: "Outdoors", stack: 6, days: 30 }, { name: "Elba", use: "Indoors", stack: 12, days: 9 }, { name: "Fiore", use: "Outdoors", stack: 10, days: 8 }],
        specs: { use: "Use", stack: "Stacking", days: "Delivery" },
        stacks: "By {n}", flat: "No", days: "days",
        blurb: "A comfortable chair for professional spaces.",
        sheet: "Spec sheet", choose: "Choose", where: "Where will they go?", advised: "Our recommendation",
        right: "You picked a chair that fits all three needs.", wrong: "You picked a chair that misses one of the three needs. It would come back.",
      },
    },
  },
};
export type SignalsCopy = typeof signalsEn;
