/**
 * Articles de la page Insights.
 *
 * Regles : une decision par article, chaque chiffre renvoie a sa source, aucun
 * resultat client qui n'ait ete valide. Les liens s'ecrivent [texte](adresse) ;
 * une adresse interne commence par `/` et recoit la langue a l'affichage.
 */

export type Block =
  | { p: string }
  | { h2: string }
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } };

export type Article = {
  slug: string;
  title: string;
  /** Pour Google : 60 caracteres au plus. */
  metaTitle: string;
  description: string;
  image: string;
  imageAlt: string;
  date: string;
  /** Expertise liee, par `id`. */
  service: string;
  blocks: Block[];
  sources: { label: string; href: string }[];
  /** Recit anime a la place des paragraphes. Son texte est dans content/till.ts. */
  story?: "till";
  /** Duree, quand elle ne se deduit pas des paragraphes. */
  minutes?: number;
};

export const ARTICLES: Article[] = [
  {
    slug: "walmart-chatgpt-checkout",
    title: "How Walmart moved the till out of ChatGPT",
    metaTitle: "How Walmart's ChatGPT Checkout Works Now",
    description:
      "Walmart let people pay inside ChatGPT, then took the till back. Follow one order through the new system, step by step, and try both versions yourself.",
    image: "/insights/walmart-moved-the-till.jpg",
    imageAlt: "Illustration of a two-storey building: ChatGPT upstairs, Walmart downstairs, and a till being lowered between them",
    date: "2026-12-27",
    service: "experiences",
    story: "till",
    minutes: 3,
    blocks: [],
    sources: [
      { label: "WIRED, March 18, 2026: Walmart's results with Instant Checkout, interview with Daniel Danker", href: "https://www.wired.com/story/ai-lab-walmart-openai-shaking-up-agentic-shopping-deal/" },
      { label: "OpenAI, March 24, 2026: checkout goes back to merchants, Walmart's app in ChatGPT", href: "https://openai.com/index/powering-product-discovery-in-chatgpt/" },
      { label: "Dialog, September 2, 2026: a hands-on test of Sparky inside ChatGPT", href: "https://www.askdialog.com/resources/club/sparky-walmart" },
    ],
  },
  {
    slug: "cash-on-delivery-morocco",
    title: "Cash on delivery in Morocco: the order is only half the sale",
    metaTitle: "Cash on Delivery in Morocco: Improving Real Sales",
    description:
      "84% of online buyers in Morocco pay on delivery. Why the conversion rate misleads, which figures to follow and what to change between order and door.",
    image: "/insights/cash-on-delivery-morocco.jpg",
    imageAlt: "Illustration of two birds in flight over a grainy coral and blue sky",
    date: "2026-12-18",
    service: "experiences",
    blocks: [
      {
        p: "In 2024, 84.1% of people who bought online in Morocco said they paid in cash on delivery, according to the [national ICT survey by the ANRT](https://www.anrt.ma/sites/default/files/2025-10/Enqu%C3%AAte%20TIC%202024-2025.pdf). Five years earlier the figure was 79.2%. Card payment grew as well, from 34.2% to 43.3%. Respondents could give several answers, so the two habits coexist.",
      },
      {
        p: "For a leadership team, this changes the meaning of a basic word. On a store where most customers pay by card, an order is a sale. On a store where most pay at the door, an order is an intention. The sale happens later, in a conversation between a courier and a customer, on a day the website knows nothing about.",
      },
      { h2: "Why the conversion rate misleads" },
      {
        p: "Imagine two campaigns that cost the same. These figures are invented for the example. Campaign A brings 100 orders, of which 55 are delivered and paid. Campaign B brings 80 orders, of which 64 are delivered and paid. The advertising platform declares A the winner. The bank account disagrees, and A has also paid for 45 parcels that came back.",
      },
      {
        p: "If the platform only receives the order, it will look for more people who order. It has no way of knowing who pays. This is how a company can improve its conversion rate for a year and lose money more efficiently.",
      },
      { h2: "Four figures to follow together" },
      {
        list: [
          "Confirmation rate: orders confirmed by the customer, divided by orders placed.",
          "Delivery rate: parcels accepted and paid, divided by parcels shipped.",
          "Cost per delivered order: media, confirmation, shipping and returns, divided by orders that were paid.",
          "Second-order rate: customers who buy again. A bad delivery is often visible here first.",
        ],
      },
      {
        p: "Follow them by campaign, by city and by product. An average hides the problem. A delivery rate that looks acceptable nationally can be excellent in Casablanca and ruinous elsewhere, or perfect for one product and poor for another whose photographs promise too much.",
      },
      { h2: "What to change between the order and the door" },
      {
        p: "Start before the order. State the total amount to be paid, delivery included, on the product page. A customer who discovers the price in front of the courier has an easy way out. Say when the parcel will arrive and what happens if the product does not suit.",
      },
      {
        p: "Then shorten the silence. Between the order and the delivery, doubt grows. Confirm quickly, on the channel the customer already uses, with the exact product, the amount and the day. Let them move the date in one message. A postponed delivery costs less than a refused one.",
      },
      {
        p: "Finally, make payment by card a comfortable choice rather than an obligation. Removing cash on delivery to reduce returns asks the customer to take the risk you no longer want. A modest, clear advantage for paying in advance lets those who trust you say so. Whether it works for your customers is a matter for [a controlled test](/services/ab-testing), because the effect depends on the basket and on the brand.",
      },
      { h2: "Where to start on Monday" },
      {
        p: "Take last month’s orders. Add one column: paid, refused or unreachable. Sort by campaign, then by product. Most teams can do this in an afternoon, and it usually changes at least one decision about where the budget goes.",
      },
    ],
    sources: [
      {
        label: "ANRT, ICT indicators survey of households and individuals 2024-2025, page 41 (in French)",
        href: "https://www.anrt.ma/sites/default/files/2025-10/Enqu%C3%AAte%20TIC%202024-2025.pdf",
      },
    ],
  },
  {
    slug: "website-traffic-but-no-sales",
    title: "Traffic is growing. Revenue is not. Where to look first",
    metaTitle: "Website Traffic but No Sales: Where to Look First",
    description:
      "More visitors and the same revenue: a five-step order of investigation to find out whether the problem is the audience, the offer, the page or the checkout.",
    image: "/insights/website-traffic-but-no-sales.jpg",
    imageAlt: "Illustration of two butterflies over a grainy pink and blue background",
    date: "2026-12-18",
    service: "experiences",
    blocks: [
      {
        p: "When visits rise and revenue stays flat, the first reflex is to change the website. It is the visible part, and everyone has an opinion about it. It is also the most expensive place to begin if the cause is elsewhere. We suggest an order of investigation that goes from the cheapest question to the most expensive one.",
      },
      { h2: "1. Are these the same visitors as before?" },
      {
        p: "Separate the traffic by source and by page of arrival, then compare the conversion rate of each source with its own past. If every source is stable and the total has fallen, nothing is broken. You have simply added visitors who were not looking to buy: a popular article, a viral video, a broad campaign. The site converts as it always did.",
      },
      {
        p: "This check takes an hour. It settles a surprising number of redesign projects before they start.",
      },
      { h2: "2. Is the measurement right?" },
      {
        p: "Place an order yourself, on a phone, with mobile data. Check that it appears once, with the right amount, in the store, in the analytics tool and in the advertising platform. Duplicate events, a missing confirmation page or a consent banner that blocks everything can each produce a crisis that does not exist.",
      },
      { h2: "3. Does the offer survive the comparison?" },
      {
        p: "Open your product page beside those of two competitors, as a customer would. Compare price, delivery time, return conditions and proof. If yours is weaker on all four, the page is doing its job by letting people leave. No button color compensates for an offer that loses the comparison.",
      },
      { h2: "4. At which step do people stop?" },
      {
        p: "Now look at the journey: product, basket, delivery, payment, confirmation. Compare the loss at each step between mobile and desktop, then between new and returning customers. Look for the step that differs from the others, rather than the step with the largest loss.",
      },
      {
        p: "For a reference point, the [Baymard Institute](https://baymard.com/blog/cart-abandonment-rate) averages 50 published studies and finds that about 70% of online baskets are abandoned. Many of those people were only browsing. Among the others in its survey of US shoppers, 40% mentioned extra costs that were too high, 20% slow delivery and 19% a lack of trust in the site with card details. These are American answers, so treat them as hypotheses for your market and not as conclusions.",
      },
      { h2: "5. What do customers say when they hesitate?" },
      {
        p: "Figures show where people stop. They do not say why. Read the last hundred messages received by your customer service and group the questions asked before a purchase. If one question returns every week, its answer is missing from the page, or placed where nobody reads it.",
      },
      { h2: "Then, and only then, change something" },
      {
        p: "By this stage you usually have one or two probable causes. Write them as hypotheses: we believe that people leave at the delivery step because the cost appears too late; if we show it on the product page, more of them will complete the order. Then check whether your traffic allows [a proper A/B test](/insights/ab-testing-low-traffic), or whether the change should be made and monitored.",
      },
      {
        p: "A complete rebuild remains a valid answer when the platform prevents the corrections customers need. It should be the conclusion of the investigation, never its starting point.",
      },
    ],
    sources: [
      { label: "Baymard Institute, Cart Abandonment Rate Statistics (updated October 2026)", href: "https://baymard.com/blog/cart-abandonment-rate" },
    ],
  },
  {
    slug: "ab-testing-low-traffic",
    title: "A/B testing with limited traffic: what your figures can prove",
    metaTitle: "A/B Testing With Low Traffic: How Much Is Enough?",
    description:
      "How many visitors an A/B test needs, with a simple formula and a table, and what to do instead when your website does not have enough traffic to conclude.",
    image: "/insights/ab-testing-low-traffic.jpg",
    imageAlt: "Illustration of three flowers on a grainy orange and blue background",
    date: "2026-12-18",
    service: "experimentation",
    blocks: [
      {
        p: "Most advice on A/B testing comes from companies with millions of visitors. Applied to a store with ten thousand visits a month, it produces tests that run for four days, show a beautiful green figure and mean nothing. The useful question comes before the test: what can our traffic prove?",
      },
      { h2: "One formula worth keeping" },
      {
        p: "A common approximation gives the number of visitors needed in each version, for a 5% significance level and an 80% chance of detecting a real effect: 16 × p × (1 − p) ÷ d². Here p is your current conversion rate and d is the difference you hope to see, both written as decimals.",
      },
      {
        p: "The important part is the square. To detect an effect half as large, you need four times as many visitors. Small improvements are expensive to prove.",
      },
      {
        table: {
          head: ["Current rate", "Improvement sought", "Visitors per version", "Time at 10,000 visits a month"],
          rows: [
            ["2% (orders)", "+10%, to 2.2%", "78,400", "About 16 months"],
            ["2% (orders)", "+20%, to 2.4%", "19,600", "About 4 months"],
            ["2% (orders)", "+50%, to 3%", "3,136", "About 3 weeks"],
            ["10% (add to basket)", "+10%, to 11%", "14,400", "About 3 months"],
            ["10% (add to basket)", "+20%, to 12%", "3,600", "About 3 weeks"],
          ],
        },
      },
      {
        p: "The times assume that all visitors enter the test and are divided equally between two versions. The formula is approximate, especially for large improvements, so use it to decide whether a test is reasonable and a proper calculator to plan it.",
      },
      { h2: "What the table says to a small store" },
      {
        p: "At ten thousand visits a month, testing the color of a button is a waste of a quarter. Even if it works, the effect will be too small to see. Testing whether delivery is free above a certain basket, whether the price includes shipping or whether the page opens on a different promise is reasonable, because such changes can move behavior by a large margin.",
      },
      { h2: "Three ways to learn with less traffic" },
      {
        list: [
          "Test bolder differences. Compare two promises rather than two wordings of the same promise.",
          "Measure an earlier step. Adding to the basket happens more often than ordering, so conclusions come sooner. Check afterwards that orders follow, because more baskets do not always mean more sales.",
          "Replace the test. Five conversations with customers who abandoned an order can reveal an obstacle that no test would have thought of examining.",
        ],
      },
      { h2: "Rules that protect the result" },
      {
        p: "Write the hypothesis, the main measure and the end date before launch. Run the test over complete weeks, since Friday does not resemble Tuesday. Do not stop on the first favorable day: checking every morning and stopping when the figure is green greatly increases the chance of a false winner.",
      },
      {
        p: "And accept the third result. Better and worse are not the only outcomes. No visible difference is an answer too: it means the subject matters less to customers than it did to the meeting room, and that the energy belongs elsewhere.",
      },
      { h2: "When not to test" },
      {
        p: "Do not test a correction. If the payment button is hidden on a common phone, repair it. Do not test a legal obligation or a promise you cannot keep. Testing is for decisions where reasonable people disagree and where the answer would change what you do next.",
      },
    ],
    sources: [
      { label: "Ron Kohavi et al., Controlled experiments on the web: survey and practical guide", href: "https://link.springer.com/article/10.1007/s10618-008-0114-1" },
    ],
  },
  {
    slug: "aeo-geo-ai-search",
    title: "AEO, GEO and AI search: what Google actually says",
    metaTitle: "AEO and GEO: What Google Says About AI Search",
    description:
      "AEO and GEO are sold as new disciplines. Google says they are still SEO. What changes for your company, what does not, and what to ask before paying for it.",
    image: "/insights/aeo-geo-ai-search.jpg",
    imageAlt: "Illustration of a shoal of fish on a grainy turquoise background",
    date: "2026-12-18",
    service: "search",
    blocks: [
      {
        p: "Two abbreviations have entered agency proposals: AEO, for answer engine optimization, and GEO, for generative engine optimization. We use them ourselves, because clients search for them. They describe a real change in behavior. They do not describe a secret technique, and a leadership team should know the difference before approving a budget.",
      },
      { h2: "Google’s position is clear" },
      {
        p: "In its [guide to generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), Google explains that AI Overviews and AI Mode rely on its existing ranking systems and index. From its point of view, optimizing for them is still SEO. The guide adds that creating separate pages for every possible wording of a question, mainly to influence rankings, falls under its policy against scaled content abuse.",
      },
      {
        p: "Other assistants work differently and publish less about their methods. Nobody outside those companies can promise you a place in their answers.",
      },
      { h2: "What has changed" },
      {
        p: "The customer’s effort has moved. Someone who once opened six tabs now reads one paragraph with a few names in it. The comparison is made before the visit, on the basis of what the assistant found and understood. A company whose site is vague about what it does, for whom and where gives the assistant nothing to repeat.",
      },
      {
        p: "Google also describes a technique it calls query fan-out: the system breaks a question into several related searches. A question about the best supplier for a hotel in Marrakech may become separate searches on delivery areas, minimum quantities and certifications. A site that answers those precise questions has more than one way to be found.",
      },
      { h2: "What to do, in order" },
      {
        list: [
          "Verify access. Pages must be indexed and allowed to show an excerpt. Google also asks that the site be included in Search generative AI features in Search Console, so check that setting.",
          "State the facts plainly: what you sell, to whom, where, under which conditions. Put them in text, not only in images.",
          "Publish what only you can know: your method, your measurements, your mistakes, the questions your customers really ask.",
          "Support claims with sources, and correct pages when facts change.",
          "Earn mentions elsewhere: press, partners, professional directories, customer reviews. An assistant that finds you only on your own site has only your word for it.",
        ],
      },
      { h2: "Five questions to ask before paying for GEO" },
      {
        list: [
          "Which part of this work is different from good SEO?",
          "Which questions from our customers will you track, and on which assistants?",
          "How will you handle answers that vary from one day to the next?",
          "How many pages will you publish, and who will write them?",
          "What will you do if we are cited more often and sell no more than before?",
        ],
      },
      {
        p: "The last question matters most. Being cited is a means. The purpose is that a person with a real need reaches you, understands your offer and decides. Our own approach is described on the [SEO and AI search](/services/seo-and-ai-search) page, and you are welcome to ask us the same five questions.",
      },
    ],
    sources: [
      {
        label: "Google Search Central, Optimizing your website for generative AI features on Google Search",
        href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
      },
    ],
  },
  {
    slug: "choosing-a-digital-agency-in-morocco",
    title: "How to choose a digital agency in Morocco: eight questions to ask",
    metaTitle: "How to Choose a Digital Agency in Morocco",
    description:
      "Eight questions to ask a digital agency in Morocco before signing, the answers that should reassure you and the ones that should end the meeting.",
    image: "/insights/choosing-a-digital-agency-in-morocco.jpg",
    imageAlt: "Illustration of sailing boats on rounded waves under a grainy evening sky",
    date: "2026-12-18",
    service: "strategy",
    blocks: [
      {
        p: "We are a digital agency in Casablanca, so we have an interest in this subject. We have tried to write the list we would give a friend who was about to sign with someone else. Directories and rankings will help you find names. These questions help you choose between them.",
      },
      { h2: "1. What would make you refuse this project?" },
      {
        p: "An agency that accepts everything has no position on anything. A good answer names a situation: too little budget to learn something, a product that is not ready, a deadline that leaves no time to think. Hesitation is acceptable. Enthusiasm without conditions is not.",
      },
      { h2: "2. Who will work on our account, by name?" },
      {
        p: "The people who present are often not the people who produce. Ask to meet those who will write, design and manage the campaigns, and ask how many other clients they have. If part of the work is subcontracted, that is not a fault. Hiding it is.",
      },
      { h2: "3. Who owns the accounts, the files and the domain?" },
      {
        p: "The answer should be immediate: you do. Advertising accounts, analytics, the domain name, the source files and the website should be in the name of your company, with access granted to the agency. Put it in the contract. This is the clause that companies regret most when a relationship ends badly.",
      },
      { h2: "4. How will we know it is working?" },
      {
        p: "Beware of reports that count impressions and followers. Ask for the figure that matters to you, such as delivered orders, qualified requests or repeat purchases, and for its value today. If nobody asks about your starting point, nobody will be able to show progress. In Morocco, a store that relies on cash on delivery should insist on [delivered orders rather than orders placed](/insights/cash-on-delivery-morocco).",
      },
      { h2: "5. Can we speak to a client whose project was difficult?" },
      {
        p: "Every portfolio shows successes. A client who went through a delay or a disagreement will tell you how the agency behaves when things go wrong, which is when you will need it.",
      },
      { h2: "6. In which languages do you think, as well as translate?" },
      {
        p: "A campaign for Moroccan customers may need French, Arabic, Darija and English, sometimes on the same day. Translation is the easy part. Ask to see a text conceived in the language of your customers, and have it read by someone who speaks it at home.",
      },
      { h2: "7. What do you use AI for, and who checks it?" },
      {
        p: "Nearly every agency uses it. The useful answer describes which tasks, which data and which person approves the result before it reaches a customer. Ask specifically whether your customer data is entered into external tools.",
      },
      { h2: "8. How do we leave?" },
      {
        p: "Ask about notice, the transfer of access and the delivery of files. An agency that is confident in its work answers calmly. A long commitment with no exit clause protects only one of the two parties.",
      },
      { h2: "Before the first meeting" },
      {
        p: "Prepare one page: the business problem, what has already been tried, the amount you can invest and the person who decides. You will receive proposals that can be compared, and you will quickly see which agencies read the page. The best sign is an agency that disagrees with part of it and explains why.",
      },
      {
        p: "And if you put these questions to us, [begin with the most uncomfortable one](/contact).",
      },
    ],
    sources: [],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

/** Minutes de lecture, a 220 mots par minute. */
export function readingTime(article: Article): number {
  return article.minutes ?? Math.max(1, Math.round(JSON.stringify(article.blocks).split(/\s+/).length / 220));
}
