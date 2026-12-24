"use client";

import { useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { drawPerson, STAND, walk } from "@/lib/people";
import { drawFlower, LOOKS, PETALS } from "@/lib/rider";
import ShopTest from "./ShopTest";
import { ease, useScene } from "./useScene";

const WALLS = [["#0a5fd0", "#8fc1ff"], ["#ff6b4a", "#ffc0a0"], ["#0c9a50", "#a6dc63"]];

/** Une boutique et son client. Il repart, jusqu'a ce que le visiteur ait reussi la version B. */
function Shop({ copy, item, i, tested, onRun }: { copy: SignalsCopy["street"]; item: SignalsCopy["street"]["items"][number]; i: number; tested: boolean; onRun: () => void }) {
  const sim = useRef({ t: i * 1.3, sign: 0, flowers: 0, look: i });

  const canvas = useScene(({ ctx, w, h, t, dt }) => {
    const s = sim.current;
    const cycle = tested ? 4.2 : 6.4;
    s.t += dt;
    if (s.t > cycle) { s.t = 0; s.look++; if (tested) s.flowers = Math.min(9, s.flowers + 1); }
    s.sign = ease(s.sign, tested ? 1 : 0, dt, 4);
    const ground = h * 0.83, u = Math.min(w, 420) / 100, left = w * 0.36, right = w * 0.94, roof = h * 0.27, door = left + (right - left) * 0.3, dw = u * 14, dh = u * 31;

    ctx.fillStyle = "#a6dc63"; ctx.fillRect(0, ground, w, h - ground);
    const wall = ctx.createLinearGradient(0, roof, 0, ground);
    wall.addColorStop(0, WALLS[i][0]); wall.addColorStop(1, WALLS[i][1]);
    ctx.fillStyle = wall;
    ctx.beginPath();
    if (i === 0) ctx.roundRect(left, roof, right - left, ground - roof, [u * 5, u * 5, 0, 0]);
    else if (i === 1) { ctx.moveTo(left, ground); ctx.lineTo(left, roof + u * 10); ctx.lineTo((left + right) / 2, roof - u * 5); ctx.lineTo(right, roof + u * 10); ctx.lineTo(right, ground); }
    else { ctx.moveTo(left, ground); ctx.lineTo(left, roof + u * 6); for (let k = 0; k < 3; k++) { const a = left + ((right - left) * k) / 3, b = left + ((right - left) * (k + 1)) / 3; ctx.lineTo(a, roof - u * 3); ctx.lineTo(b, roof + u * 6); } ctx.lineTo(right, ground); }
    ctx.fill();
    ctx.fillStyle = "#14131a"; ctx.beginPath(); ctx.roundRect(door - dw / 2, ground - dh, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.fill();

    // La vitrine montre ce qui bloque, puis ce que le test change
    const vx = door + dw, vw = right - vx - u * 5, vy = ground - u * 32, vh = u * 21;
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, u * 1.6); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, u * 1.6); ctx.clip();
    if (i === 0) {
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(vx + u * 3, vy + u * 7, u * 11, u * 11); ctx.fillStyle = "#f28a2e"; ctx.fillRect(vx + u * 7.3, vy + u * 7, u * 2.4, u * 11);
      ctx.fillStyle = "#0a5fd0"; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.roundRect(vx + u * 17, vy + u * (7 + k * 6), (vw - u * 20) * s.sign * (k ? 0.6 : 1), u * 3, u); ctx.fill(); }
    } else if (i === 1) {
      const rows = 4 - 2.6 * s.sign;
      for (let k = 0; k < 4; k++) { ctx.globalAlpha = Math.max(0, Math.min(1, rows - k)); ctx.strokeStyle = k > 1 ? "#ff6b4a" : "#9aa0ab"; ctx.lineWidth = u * 0.5; ctx.beginPath(); ctx.roundRect(vx + u * 3, vy + u * (2.4 + k * 4.4) + u * 4 * s.sign, vw - u * 6, u * 3 + u * 2 * s.sign, u); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else {
      for (let k = 0; k < 3; k++) { const best = k === 1, r = (vw / 9) * (1 + (best ? 0.35 : -0.25) * s.sign); ctx.globalAlpha = best ? 1 : 1 - 0.55 * s.sign; ctx.fillStyle = ["#ff8fb8", "#ffd23f", "#2f86ea"][k]; ctx.beginPath(); ctx.arc(vx + (vw * (k + 0.5)) / 3, vy + vh / 2, r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    for (let f = 0; f < s.flowers; f++) drawFlower(ctx, left - u * 4 - f * u * 3.4, ground + u * (3 + (f % 3) * 3), u * 6, 1, Math.sin(t * 1.4 + f) * 0.4, PETALS[(f + i) % PETALS.length]);

    // Le client : aller, hesitation, retour, encore un aller, puis il part ou il entre
    const size = u * 31, look = LOOKS[(s.look + i) % 4], y = ground + u * 3;
    const near = door - u * 11, path: [number, number][] = tested ? [[0, -size * 0.4], [2.4, door], [4.2, door]] : i === 2 ? [[0, -size * 0.4], [1.6, near], [2.4, near - w * 0.16], [3.2, near], [4, near - w * 0.16], [6.4, -size * 0.6]] : [[0, -size * 0.4], [2, near], [3.4, near], [6.4, -size * 0.6]];
    let k = 0; while (k < path.length - 2 && s.t > path[k + 1][0]) k++;
    const [t0, x0] = path[k], [t1, x1] = path[k + 1], p = Math.min(1, (s.t - t0) / (t1 - t0)), still = x0 === x1;
    const gone = tested && s.t > 2.4 ? Math.max(0, 1 - (s.t - 2.4) * 3) : 1;
    ctx.globalAlpha = gone;
    if (gone > 0) drawPerson(ctx, x0 + (x1 - x0) * p, y - (1 - gone) * u * 4, size * (0.9 + 0.1 * gone), look, still ? { ...STAND, arms: [[0.4, -2], [-0.1, -0.1]] } : walk(s.t * 9), x1 < x0 ? -1 : 1);
    ctx.globalAlpha = 1;
  });

  return (
    <article className="flex flex-col">
      <canvas ref={canvas} aria-hidden className="block h-[270px] w-full rounded-[20px] bg-gradient-to-b from-[#dcebff] to-white md:h-[300px]" />
      <h3 className="mt-6 text-[1.6rem] leading-none tracking-[-0.03em]">{item.k}</h3>
      <p key={String(tested)} role="status" className="t-body mt-3 min-h-[3em] animate-fade-up leading-snug text-paper/75">{tested ? item.t : item.s}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={onRun} aria-label={`${tested ? copy.again : copy.run}: ${item.k}`} className="btn-solid">{tested ? copy.again : copy.run}</button>
        <span className="t-meta text-paper/65">{copy.measure} {item.m}</span>
      </div>
    </article>
  );
}

export default function Street({ copy, lang }: { copy: SignalsCopy["street"]; lang: string }) {
  const [open, setOpen] = useState<{ i: number; run: number } | null>(null);
  const [tested, setTested] = useState([false, false, false]);
  const grid = useRef<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={grid} className="grid scroll-mt-24 gap-12 md:grid-cols-3 md:gap-6">
        {copy.items.map((item, i) => <Shop key={item.k} copy={copy} item={item} i={i} tested={tested[i]} onRun={() => setOpen({ i, run: (open?.run ?? 0) + 1 })} />)}
      </div>
      {open && (
        <ShopTest
          key={open.run}
          copy={copy}
          i={open.i}
          lang={lang}
          onDone={(ok) => setTested(tested.map((v, k) => (k === open.i ? ok : v)))}
          onClose={() => { setOpen(null); grid.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
        />
      )}
    </>
  );
}
