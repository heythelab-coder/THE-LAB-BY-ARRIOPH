/**
 * Le recit anime sur la caisse de Walmart. Chaque fait vient des sources de
 * l'article (content/articles.ts). Les trois conseils sont notre lecture, et la page le dit.
 */
export const till = {
  lead: "In November 2025, Walmart let people pay inside ChatGPT. In March 2026, it took the till back. Scroll to follow one order.",
  steps: [
    { k: "November 2025", t: "The till was upstairs.", b: "About 200,000 Walmart products could be bought in ChatGPT. You asked, tapped Buy and paid without leaving the conversation." },
    { k: "What went wrong", t: "One item, one payment.", b: "Every product was checked out alone, and shoppers feared five boxes instead of one. The conversion rate was three times lower than when they clicked through to Walmart's site." },
    { k: "March 2026", t: "So the till moved downstairs.", b: "OpenAI gave checkout back to merchants. Walmart stayed in the conversation, but payment returned to its own floor." },
    { k: "1. Ask", t: "You talk to ChatGPT.", b: "You sign in with your Walmart account once, then ask in your own words." },
    { k: "2. Call", t: "ChatGPT calls Walmart.", b: "It works out what you need and sends the request down to Sparky, the assistant Walmart built." },
    { k: "3. Answer", t: "The shelf comes up to you.", b: "Sparky chooses the products and checks price and stock. They appear in the conversation, in Walmart's colours." },
    { k: "4. Cart", t: "Everything lands in one cart.", b: "What you add in ChatGPT joins what you left on Walmart's site and in its app. It is the same basket everywhere." },
    { k: "5. Pay", t: "One cart, one payment.", b: "Payment, delivery and customer care stay with Walmart. ChatGPT brings the customer. Walmart makes the sale." },
  ],
  labels: { ask: "I need vitamins", sparky: "Sparky", stock: "In stock", site: "Site", app: "App", chat: "ChatGPT", pay: "PAY", paid: "PAID" },
  play: {
    title: "Now order five things.",
    body: "Each tap sends the same product through both systems. Watch what happens to the boxes.",
    items: ["Vitamins", "Shampoo", "Cereal", "Toothpaste", "A ball"],
    old: "Till in the chat",
    now: "Till at Walmart",
    payments: "Payments",
    boxes: "Boxes",
    start: "Tap a product to begin.",
    during: "Same shopping, and the left side already asks for more.",
    end: "Same five products. Five payments on the left, one on the right.",
    again: "Empty both",
    note: "A simplified model of what shoppers feared. Real orders can still ship in several parcels.",
  },
  split: {
    title: "Who does what now",
    chat: { t: "ChatGPT keeps the conversation", list: ["Understands the request", "Decides when to call Walmart", "Brings new customers, at about twice the rate of search engines"] },
    shop: { t: "Walmart keeps the shop", list: ["Chooses the products", "Holds the cart", "Takes payment, delivers and answers questions afterwards"] },
  },
  copy: {
    title: "What to check on your own site",
    note: "Our reading of one retailer's test.",
    items: [
      { t: "Can an assistant read your shelf?", b: "Names, prices and stock should be written on the page and correct today." },
      { t: "Does the cart survive?", b: "Add a product on your phone, then open the site on a computer. If the cart is empty, you have found a leak." },
      { t: "Is the till yours?", b: "People can discover you anywhere. Payment, delivery and support are where they decide to come back." },
    ],
  },
  limits: {
    t: "What nobody can tell you yet",
    b: "We found no published conversion rate for the new version. The earlier figures come from Walmart's own executive and have not been checked independently.",
  },
};
