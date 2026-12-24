"use client";

import { useEffect, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import RulePreview, { type Change } from "./RulePreview";

const PAINT = ["#0a5fd0, #8fc1ff", "#0c9a50, #a6dc63", "#8cc92f, #ecf78f", "#ff6b4a, #ffb38a", "#f2b632, #ffe28a"];

/** On ne lit pas les seuils, on les vit : la barre met le vrai temps a se remplir. */
export default function Rulebook({ copy, changes }: { copy: SignalsCopy["rules"]; changes: Change[] }) {
  const [on, setOn] = useState(-1);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (on < 0) return;
    const { goal, unit } = copy.rows[on];
    const span = (unit === "s" ? goal : 0.9) * 1000;
    const start = performance.now();
    let raf = 0;
    const run = (now: number) => {
      const p = Math.min(1, Math.max(0, now - start) / span);
      setValue(p * goal);
      if (p < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [on, copy.rows]);

  const pick = (i: number) => {
    if (i !== on) { setValue(0); setOn(i); }
  };

  const shown = Math.max(0, on), metNow = on >= 0 && value >= copy.rows[on].goal;

  return (
    <div className="md:grid md:grid-cols-[7fr_4fr] md:gap-10">
    <ul>
      {copy.rows.map((r, i) => {
        const live = on === i, met = live && value >= r.goal;
        return (
          <li key={r.when} className="border-t border-line last:border-b">
            <button type="button" onPointerEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(i)} className="relative grid w-full gap-1 overflow-hidden px-3 py-5 text-left md:grid-cols-12 md:items-center md:gap-5 md:px-5 md:py-6">
              <span aria-hidden className="absolute inset-0 origin-left" style={{ background: `linear-gradient(90deg, ${PAINT[i % PAINT.length]})`, opacity: live ? 0.42 : 0, transform: `scaleX(${live ? value / r.goal : 0})` }} />
              <span className="relative text-[clamp(1.35rem,1.8vw,1.7rem)] leading-tight tracking-[-0.03em] md:col-span-5">{r.when}</span>
              <span className={`t-body relative leading-snug transition-colors duration-300 md:col-span-4 ${met ? "text-paper" : "text-paper/65"}`}>{r.then}</span>
              <span className="t-body relative tabular-nums md:col-span-3 md:text-right">
                {live && `${r.unit === "s" ? value.toFixed(1) : Math.floor(value)} / `}{r.goal} {r.unit === "s" ? "s" : r.unit}
              </span>
            </button>
            {live && <div className="px-3 pb-5 md:hidden"><RulePreview change={changes[i]} met={met} copy={copy} /></div>}
          </li>
        );
      })}
    </ul>
      <div className="hidden md:block"><div className="sticky top-28"><RulePreview key={shown} change={changes[shown]} met={metNow} copy={copy} /></div></div>
    </div>
  );
}
