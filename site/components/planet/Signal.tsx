"use client";

import { useRef, useState } from "react";
import { useScene, ease } from "@/components/signals/useScene";
import { bar, box, cloud, folk, foliage, ink, INK, line, oval, path, ROBES, star } from "@/lib/tower/ink";
import { PLANET } from "@/content/planet";

const POST = [40, 180, 320];
const TINTS = [["#ff5d8f", "#a92c78"], ["#ffd23f", "#dd7a2a"], ["#43d6c5", "#17838f"]];

/** La machine trouve le signal ; c'est le visiteur qui choisit quoi changer. */
export default function Signal() {
  const [pick, setPick] = useState<number | null>(null);
  const chosen = useRef<number | null>(null);
  chosen.current = pick;
  const at = useRef(-70);

  const canvas = useScene(({ ctx: c, w, h, t, dt }) => {
    const s = Math.min(w / 860, h / 330), k = chosen.current;
    c.save();
    c.translate(w / 2, h - 74 * s);
    c.scale(s, s);
    for (let i = 0; i < 5; i++) cloud(c, ((i * 420 + t * 9) % 2100) - 1050, -230 + (i % 3) * 44, 250, "#ffe0b8");
    foliage(c, -430, -34, 170, 120, ["#ff7a3c", "#b9313f", "#ffc24d"], 4);
    foliage(c, 440, -30, 150, 104, ["#ff8fc4", "#c23f94", "#ffd0e6"], 6);
    ink(c, path((p) => { p.moveTo(-1600, 4); p.quadraticCurveTo(-500, -14, 0, 2); p.quadraticCurveTo(600, 16, 1600, -6); p.lineTo(1600, 200); p.lineTo(-1600, 200); p.closePath(); }), "#8a6bf0", "#5a3cc4", { dx: 0, dy: 14 });
    // La machine : un ecran, des yeux qui suivent, un ruban de papier.
    const look = Math.sign(at.current + 200) * 5;
    for (const x of [-300, -236]) bar(c, "#4a2fae", 11, x, -20, x, 6);
    ink(c, box(-346, -168, 156, 152, 22), "#43b8d6", "#21689f", { dx: 16, dy: 12 });
    ink(c, box(-328, -150, 120, 78, 12), "#22123f");
    for (const x of [-294, -242]) { const blink = Math.sin(t * 1.1) > 0.97; ink(c, oval(x, -112, 17, blink ? 2 : 20), "#fff3df", undefined, { lw: 2 }); if (!blink) { c.fillStyle = INK; c.fill(oval(x + look, -112, 8, 9)); } }
    line(c, "#ffd23f", 3, -282, -84, -268, -80, -254, -84);
    bar(c, "#ffd23f", 4, -268, -168, -268, -196);
    ink(c, oval(-268, -204, 9 + Math.sin(t * 5) * 1.6), "#ff3f5f");
    for (let i = 0; i < 3; i++) { const on = Math.sin(t * 3 + i * 1.6) > 0; ink(c, oval(-310 + i * 24, -46, 7), on ? "#ffd23f" : "#21689f", undefined, { lw: 2 }); }
    const slip = ((t * 22) % 40);
    ink(c, path((p) => { p.moveTo(-226, -58); p.lineTo(-196, -58); p.lineTo(-150, -30 + Math.sin(t * 2) * 3); p.lineTo(-150, 0); p.lineTo(-206, -34); p.lineTo(-226, -34); p.closePath(); }), "#fff3df", "#e6c9b5", { dx: 0, dy: 5 });
    c.save(); c.clip(path((p) => { p.moveTo(-226, -58); p.lineTo(-196, -58); p.lineTo(-150, -28); p.lineTo(-150, 0); p.lineTo(-206, -34); p.lineTo(-226, -34); p.closePath(); })); for (let i = 0; i < 5; i++) line(c, INK, 2.4, -236 + i * 20 + slip * 0.5, -52 + i * 9, -224 + i * 20 + slip * 0.5, -38 + i * 9); c.restore();
    // Trois leviers. Celui qui est choisi se baisse.
    POST.forEach((x, i) => {
      const on = k === i;
      ink(c, box(x - 40, -42, 80, 48, 8), TINTS[i][0], TINTS[i][1], { dx: 12, dy: 5 });
      c.save(); c.translate(x, -42); c.rotate(on ? 0.75 : -0.5 + Math.sin(t * 2 + i) * (k === null ? 0.07 : 0)); bar(c, "#fff3df", 7, 0, 0, 0, -56); ink(c, oval(0, -62, 13), on ? "#ffd23f" : "#ff3f5f", on ? "#dd7a2a" : "#a91f3f", { dx: 4, dy: 4 }); c.restore();
      if (on) for (let n = 0; n < 5; n++) star(c, x + Math.cos(n * 1.26 + t) * 66, -90 + Math.sin(n * 1.26 + t) * 46, 9, "#ffffff", t);
    });
    // La personne qui decide va au levier choisi.
    const goal = k === null ? -70 : POST[k] - 62, gap = goal - at.current;
    at.current = Math.abs(gap) < 1 ? goal : ease(at.current, goal, dt, 3);
    folk(c, at.current, 22, 88, ROBES[1], { step: Math.abs(gap) > 6 ? t * 10 : undefined, dir: Math.abs(gap) > 6 ? Math.sign(gap) : k === null ? -1 : 1, arm: k !== null && Math.abs(gap) < 20 ? 1.8 : k === null ? 1.5 + Math.sin(t * 3) * 0.2 : 0 });
    c.restore();
  });

  return (
    <div className="relative overflow-hidden rounded-[20px] border-[2.5px] border-[#1b1033] bg-[#ffc98a] text-[#1b1033]">
      <div className="p-5 pb-0 md:p-8 md:pb-0" aria-live="polite">
        <p className="t-h3 max-w-[38ch]">{pick === null ? PLANET.signal : PLANET.decided}</p>
      </div>
      <div aria-hidden className="h-[180px] md:h-[330px]"><canvas ref={canvas} className="h-full w-full" /></div>
      <div className="grid grid-cols-3 gap-2 border-t-[2.5px] border-[#1b1033] bg-[#fff3df] p-3 md:gap-3 md:p-4">
        {PLANET.choices.map((choice, i) => (
          <button key={choice} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className="t-body rounded-full border-2 border-[#1b1033] px-2 py-2.5 font-semibold transition-transform duration-300 ease-expo hover:-translate-y-0.5" style={{ background: pick === i ? "#ffd23f" : "#ffffff" }}>
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
