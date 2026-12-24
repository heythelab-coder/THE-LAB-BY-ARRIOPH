"use client";

import { useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { RULES } from "@/lib/rules";
import { ease, useScene } from "./useScene";

const FULL = 7; // secondes pour une plante adulte
const HEADS = ["#ffd23f", "#ff6b4a", "#ff8fb8", "#0a5fd0", "#f28a2e"];

/** Cinq especes : meme tige, des tetes differentes. `g` va de 0 (graine) a 1. */
function plant(ctx: CanvasRenderingContext2D, kind: number, x: number, y: number, max: number, g: number, sway: number, open: number) {
  const hgt = max * (0.1 + 0.9 * g), tx = x + sway * hgt * 0.13, ty = y - hgt, u = max * 0.085;
  const at = (k: number) => ({ x: x + (tx - x) * k * k, y: y - hgt * k });
  ctx.lineCap = "round";
  ctx.strokeStyle = "#0b7a45";
  ctx.lineWidth = u * (0.2 + 0.14 * g);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - hgt * 0.6, tx, ty); ctx.stroke();
  const leaves = 2 + Math.floor(g * 6);
  for (let i = 0; i < leaves; i++) {
    const p = at(0.14 + (i / leaves) * 0.72), side = i % 2 ? 1 : -1, len = u * (1.1 + g * (kind === 3 ? 1.1 : 2)) * (1 - i / leaves / 2);
    ctx.fillStyle = i % 3 ? "#0c9a50" : "#8cc92f";
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + side * len * 0.5, p.y - len * 0.85, p.x + side * len, p.y - len * 0.35 + sway * 3);
    ctx.quadraticCurveTo(p.x + side * len * 0.55, p.y + len * 0.12, p.x, p.y); ctx.fill();
  }
  const r = u * (0.35 + 1.5 * open * (0.5 + 0.5 * g)), petal = HEADS[kind];
  ctx.fillStyle = petal;
  if (open < 0.05) { ctx.fillStyle = "#8cc92f"; ctx.beginPath(); ctx.ellipse(tx, ty, u * 0.42, u * 0.6, sway * 0.2, 0, 7); ctx.fill(); return; }
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(sway * 0.25);
  if (kind === 1) { // tulipe
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(s * r * 1.5, r * 0.8, s * r * 1.2, -r, s * r * 0.85, -r * 1.35); ctx.bezierCurveTo(s * r * 0.4, -r * 0.7, 0, -r * 0.6, 0, r); ctx.fill(); }
    ctx.fillStyle = "#ff8a68"; ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(r, 0, r * 0.5, -r, 0, -r * 1.55); ctx.bezierCurveTo(-r * 0.5, -r, -r, 0, 0, r); ctx.fill();
  } else if (kind === 3) { // delphinium : un epi de clochettes
    for (let i = 0; i < 13; i++) { const k = i / 12, s = i % 2 ? 1 : -1; ctx.fillStyle = i % 3 ? petal : "#8fc1ff"; ctx.beginPath(); ctx.arc(s * r * 0.5 * (1 - k * 0.65), r * 1.5 - k * r * 3.5, r * 0.46 * (1 - k * 0.5), 0, 7); ctx.fill(); }
  } else {
    const n = [16, 0, 5, 0, 9][kind];
    for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate((i / n) * 6.283); ctx.beginPath(); ctx.ellipse(r * 0.95, 0, r * (kind === 2 ? 0.75 : 0.72), r * (kind === 2 ? 0.6 : kind === 0 ? 0.24 : 0.36), 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = ["#7a3d12", "", "#ffd23f", "", "#1b1620"][kind]; ctx.beginPath(); ctx.arc(0, 0, r * (kind === 0 ? 0.62 : 0.4), 0, 7); ctx.fill();
  }
  ctx.restore();
}

/** L'attention arrose. Le probleme qu'on regarde le plus pousse, et reecrit le titre. */
export default function Garden({ copy, problems, endings }: { copy: SignalsCopy["garden"]; problems: { id: string; q: string }[]; endings: Record<string, string> }) {
  const [on, setOn] = useState(-1);
  const [winner, setWinner] = useState(-1);
  const [shown, setShown] = useState<number[]>(problems.map(() => 0));
  const sim = useRef({ time: problems.map(() => 0), open: problems.map(() => 0), cloud: 0.5, cy: -0.3, wet: 0, tick: 0 });
  const grid = useRef<HTMLDivElement | null>(null);

  const canvas = useScene(({ ctx, w, h, t, dt }) => {
    const s = sim.current;
    const n = grid.current && getComputedStyle(grid.current).gridTemplateColumns.split(" ").length || problems.length;
    const ground = h * 0.86, max = Math.min(h * 0.62, (w / n) * 1.9), cx = (i: number) => ((i + 0.5) / n) * w;
    if (on >= 0) s.time[on] += dt;
    const best = s.time.reduce((b, v, i) => (v > s.time[b] ? i : b), 0);
    const now = s.time[best] >= RULES.need ? best : -1;
    if (now !== winner) setWinner(now);
    s.tick += dt;
    if (s.tick > 0.1 && on >= 0) { s.tick = 0; setShown([...s.time]); }

    // Terre
    const soil = ctx.createLinearGradient(0, ground, 0, h);
    soil.addColorStop(0, "#8cc92f"); soil.addColorStop(1, "#0c9a50");
    ctx.fillStyle = soil;
    const relief = (x: number) => ground + Math.sin((x / w) * 9) * 5 + Math.sin((x / w) * 23) * 2;
    ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w + 10; x += 10) ctx.lineTo(x, relief(x)); ctx.lineTo(w, h); ctx.fill();

    for (let i = 0; i < n; i++) {
      const g = 1 - Math.exp(-s.time[i] / (FULL * 0.45));
      s.open[i] = ease(s.open[i], s.time[i] >= RULES.need ? 1 : 0, dt, 3);
      plant(ctx, i, cx(i), relief(cx(i)) + 3, max, g, Math.sin(t * 1.2 + i * 1.7) + (on === i ? Math.sin(t * 9) * 0.12 : 0), s.open[i]);
    }

    // Le nuage suit l'attention
    s.cloud = ease(s.cloud, on >= 0 ? cx(on) / w : s.cloud, dt, 4);
    s.cy = ease(s.cy, on >= 0 ? 0.13 : -0.3, dt, 3);
    s.wet = ease(s.wet, on >= 0 ? 1 : 0, dt, 5);
    const x = s.cloud * w, y = s.cy * h, u = Math.min(64, w * 0.09);
    ctx.strokeStyle = "#0a5fd0"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let d = 0; d < 16; d++) {
      const p = (t * 1.5 + d * 0.317) % 1, dx = x + (((d * 37) % 16) / 15 - 0.5) * u * 2;
      const yy = y + u * 0.5 + p * (ground - y - u * 0.5);
      ctx.globalAlpha = s.wet * Math.min(1, p * 6) * 0.75;
      ctx.beginPath(); ctx.moveTo(dx, yy); ctx.lineTo(dx, Math.min(ground, yy + 13)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const paint = ctx.createLinearGradient(0, y - u, 0, y + u * 0.6);
    paint.addColorStop(0, "#8fc1ff"); paint.addColorStop(1, "#2f86ea");
    ctx.fillStyle = paint;
    ctx.beginPath();
    for (const [a, b, r] of [[-0.85, 0.12, 0.42], [-0.3, -0.18, 0.6], [0.38, -0.08, 0.52], [0.9, 0.16, 0.38]]) { ctx.moveTo(x + a * u + r * u, y + b * u); ctx.arc(x + a * u, y + b * u, r * u, 0, 7); }
    ctx.rect(x - u * 0.85, y + u * 0.12, u * 1.75, u * 0.42);
    ctx.fill();
  });

  return (
    <section>
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <h2 key={winner} role="status" className="t-display animate-fade-up md:col-span-7 md:min-h-[2.1em]">{winner >= 0 ? endings[problems[winner].id] : copy.title}</h2>
        <p className="t-lead text-paper/70 md:col-span-4 md:col-start-9">{winner >= 0 ? copy.after : copy.body}</p>
      </div>
      <div className="relative mt-10" onPointerLeave={() => setOn(-1)}>
        <canvas ref={canvas} aria-hidden className="block h-[380px] w-full md:h-[480px]" />
        <div ref={grid} className="absolute inset-0 grid grid-cols-3 md:grid-cols-5">
          {problems.map((p, i) => (
            <button key={p.id} type="button" aria-label={p.q} aria-pressed={winner === i} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)} className={i > 2 ? "hidden md:block" : ""} />
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-4 grid grid-cols-3 md:grid-cols-5">
        {problems.map((p, i) => (
          <p key={p.id} className={`t-body px-2 text-center leading-snug transition-opacity duration-300 ${i > 2 ? "hidden md:block" : ""} ${on >= 0 && on !== i ? "opacity-50" : ""}`}>
            {p.q}
            <span className="mt-1 block tabular-nums text-paper/65">{shown[i].toFixed(1)} s</span>
          </p>
        ))}
      </div>
    </section>
  );
}
