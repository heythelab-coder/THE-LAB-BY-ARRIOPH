/**
 * Les gestes de la tour (page Services). Un par expertise, dans l'ordre de
 * `SERVICES`. `ask` est le bouton, `after` ce que l'on retient une fois fait.
 */
export const TOWER = {
  start: "Go down the tower",
  hint: "Seven floors. Each one needs your hand.",
  floors: [
    { ask: "Find the star that stands out", after: "Found. From a distance, most companies in a market look alike. Positioning gives people one reason to pick yours out." },
    { ask: "Open the door", after: "Same visitors, same street. Only the door changed." },
    { ask: "Paint the wall", after: "Now you can recognize it from across the valley. That is the job of a creative idea." },
    { ask: "Call the balloons in", after: "The biggest balloon brought one guest. The smallest brought four. We count guests, not balloons." },
    { ask: "Light up the forest", after: "They were there all along. Nobody could see them." },
    { ask: "Fit the missing gear", after: "The parcels move on their own. The team is having tea." },
    { ask: "Water A and B", after: "This time, B wins. What it taught us goes back up to the first floor.", again: "Back to the first floor" },
  ],
  map: "Floors of the tower",
  lit: "lit",
  all: "All seven floors are lit. That is what one partnership looks like.",
} as const;
