"use client";

import { useState } from "react";
import { PLANET } from "@/content/planet";

const COLORS = [["#ff5d8f", "#a92c78"], ["#43d6c5", "#17838f"], ["#ffd23f", "#dd7a2a"], ["#8a6bf0", "#4a2fae"], ["#ff8a3d", "#c24a3a"]];
// Une pyramide de neuf : quatre boites, trois, deux. Rang et place de chacune.
const SPOTS = [4, 3, 2].flatMap((n, row) => Array.from({ length: n }, (_, i) => ({ row, i })));

/** Le chamboule-tout : ce que l'on accepte de remettre en cause. Une boite sans appui tombe aussi. */
export default function Cans({ label, items }: { label: string; items: string[] }) {
  const [down, setDown] = useState<number[]>([]);
  const all = down.length === items.length;

  const hit = (k: number) => setDown((was) => {
    const next = [...was, k];
    SPOTS.forEach(({ row, i }, n) => {
      if (!row || next.includes(n)) return;
      if (SPOTS.some((s, m) => next.includes(m) && s.row === row - 1 && (s.i === i || s.i === i + 1))) next.push(n);
    });
    return next;
  });

  return (
    <div className="relative">
      <p className="t-h3">{label}</p>
      <p className="t-body mt-2 min-h-[2.6em] text-paper/75" aria-live="polite">
        {all ? PLANET.cansDone : PLANET.cans}{" "}
        {all && <button type="button" onClick={() => setDown([])} className="font-medium underline underline-offset-4">{PLANET.cansAgain}</button>}
      </p>
      <ul className="relative mt-6 aspect-[4/3.05] w-full">
        {SPOTS.map(({ row, i }, k) => {
          const [base, shade] = COLORS[k % COLORS.length], off = down.indexOf(k);
          return (
            <li key={items[k]} className="absolute h-[31%] w-[23%]" style={{ left: `${1 + row * 12.25 + i * 24.5}%`, bottom: `${2 + row * 31.5}%`, zIndex: 3 - row }}>
              <button
                type="button"
                onClick={() => hit(k)}
                disabled={off >= 0}
                className={`can block h-full w-full ${off >= 0 ? "can-down" : ""}`}
                style={{ "--x": `${(row * 12.25 + i * 24.5 < 36 ? 1 : -1) * (12 + ((k * 37) % 50))}%`, "--y": `${row * 101.6 + 8}%`, "--r": `${(k % 2 ? 1 : -1) * (80 + ((k * 7) % 22))}deg`, transitionDelay: `${Math.max(0, off >= 0 ? (k * 40) % 140 : 0)}ms` } as React.CSSProperties}
              >
                <span className="flex h-full w-full flex-col overflow-hidden rounded-[14%/9%] border-[2.5px] border-[#1b1033]" style={{ background: `linear-gradient(90deg, ${base} 72%, ${shade} 72%)` }}>
                  <span className="h-[12%] border-b-[2.5px] border-[#1b1033] bg-[#dfe3ff]" />
                  <span className="my-auto flex min-h-[46%] items-center justify-center border-y-[2.5px] border-[#1b1033] bg-[#fff3df] px-0.5 text-center text-[clamp(10px,2.7vw,12px)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1b1033] md:text-[clamp(11px,1.05vw,15px)]">
                    {items[k]}
                  </span>
                  <span className="h-[9%] border-t-[2.5px] border-[#1b1033] bg-[#dfe3ff]" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-hidden className="h-4 rounded-[6px] border-[2.5px] border-[#1b1033] bg-[#c9693f]" />
      <div aria-hidden className="mx-auto flex w-[86%] justify-between"><span className="h-9 w-4 border-x-[2.5px] border-b-[2.5px] border-[#1b1033] bg-[#8c3b3a]" /><span className="h-9 w-4 border-x-[2.5px] border-b-[2.5px] border-[#1b1033] bg-[#8c3b3a]" /></div>
    </div>
  );
}
