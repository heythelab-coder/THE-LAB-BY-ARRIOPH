/**
 * Le tour de la planete (page Approche). Huit arrets : les quatre convictions
 * puis les quatre etapes de la methode, dans l'ordre de `pages.ts` et du
 * dictionnaire. `ask` est le geste, `after` ce que l'on en retient.
 */
export const PLANET = {
  hint: "This shop is your brand. Click any part of it to change it.",
  shuffle: "Change something",
  version: "Version",
  start: "Take it around the planet",
  stops: [
    { ask: "Turn the brief over", after: "They asked for a new website. The offer was the problem." },
    { ask: "Plant the next tree", after: "The first tree still gives fruit. That is why there was time to plant the second." },
    { ask: "Let customers choose", after: "The prettier door lost. We keep the one people walk through." },
    { ask: "Plug the leak", after: "Each repair moved the leak further along. The fix was upstream, at the valve." },
    { ask: "Open the baskets", after: "Every basket holds the same note: delivery cost, seen too late." },
    { ask: "Show the cost to half of them", after: "Same product, same price. Only one group sees the delivery cost early. Now there is something to compare." },
    { ask: "Lay the next floor", after: "Built to last, because the proof came first." },
    { ask: "Raise the next question", after: "Delivery is solved. Now, why do some customers buy once and never return?" },
  ],
  end: "You are back where you started. Your brand is not.",
  endBody: "Every change you made on the way is still on it. The next lap starts from here.",
  again: "Go around again",
  cans: "Pick one and knock it over.",
  cansDone: "All down. Now we can look at what is worth putting back.",
  cansAgain: "Put them back up",
  signal: "The machine found a signal: customers keep mentioning delivery. What do you change?",
  choices: ["The carrier", "The promise", "The price"],
  decided: "Your decision. The machine found the signal, it did not choose for you.",
} as const;
