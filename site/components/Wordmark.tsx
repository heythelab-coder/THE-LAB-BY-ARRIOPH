"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Les habitants ne servent qu'a l'ecran : leur dessin arrive apres la page.
const Residents = dynamic(() => import("./Residents"), { ssr: false });

type Oval = [cx: number, cy: number, rx: number, ry: number];
const oval = ([cx, cy, rx, ry]: Oval) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/** Un anneau : le rond du a et celui du b. L'interieur est un peu decale, comme dans le fichier. */
const ring = (outer: Oval, inner: Oval) => oval(outer) + oval(inner);

/**
 * Le logotype 4Lab en trace, releve au pixel sur `brand/wordmark-4lab.png` :
 * le fichier fait 904px de large, il serait flou en pleine largeur. Chaque
 * lettre porte son morceau de la barre commune.
 */
const LETTERS = [
  { color: "#ff5d8f", d: ["M164.4 0H171V307H140.5V238H0V234.6ZM140.5 84V208H53.4Z", "M140 208H209V238H140Z"] },
  { color: "#ffb400", d: ["M244.5 7.7H274V277.6H390V307H244.5Z", "M207.5 208H395V238H207.5Z"] },
  { color: "#0c9a8a", d: [ring([511, 196.5, 114.5, 116.3], [513.8, 196.9, 87.3, 88.7]), "M599.6 85.7H628V307H599.6Z", "M393.5 208H652V238H393.5Z"] },
  { color: "#6a45d8", d: [ring([790.3, 196.7, 113.7, 116.4], [787.3, 195.7, 87.3, 89.2]), "M672.6 0.5H701.4V307H672.6Z", "M650.5 208H890V238H650Z"] },
];

/** Le logotype en pleine largeur. Une lettre survolee ou touchee prend une couleur. */
export default function Wordmark() {
  const [painted, setPainted] = useState([false, false, false, false]);
  return (
    <div className="relative pt-[14%] md:pt-[8%]">
      <svg viewBox="0 0 904 313" role="img" aria-label="4Lab" className="block h-auto w-full overflow-visible">
        {LETTERS.map((letter, i) => (
          <g
            key={letter.color}
            onClick={() => setPainted((was) => was.map((v, k) => (k === i ? !v : v)))}
            className="wordmark-letter"
            style={{ "--paint": letter.color, fill: painted[i] ? letter.color : undefined } as React.CSSProperties}
          >
            {letter.d.map((d) => <path key={d} d={d} fillRule="evenodd" />)}
          </g>
        ))}
      </svg>
      <Residents />
    </div>
  );
}
