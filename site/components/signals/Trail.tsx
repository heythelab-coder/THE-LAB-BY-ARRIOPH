"use client";

import { useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { blend, drawPerson, SIT, walk } from "@/lib/people";
import { drawFlower, LOOKS, PETALS } from "@/lib/rider";
import { clock, forget, longestStop, useVisit } from "@/lib/visit";
import { ease, useScene } from "./useScene";

const FLAGS = ["#ff6b4a", "#ffd23f", "#0a5fd0", "#ff8fb8", "#f28a2e"];

/**
 * La vraie visite, racontee par un marcheur. Il avance quand le compteur de
 * lib/visit avance et s'assoit quand il s'arrete ; un fanion par regle remplie.
 */
export default function Trail({ copy, problems }: { copy: SignalsCopy["trail"]; problems: Record<string, string> }) {
  const visit = useVisit((s) => s);
  const [erased, setErased] = useState(false);
  const [rest, setRest] = useState(false);
  const sim = useRef({ seconds: visit.seconds, since: 0, dist: 0, sit: 0, placed: [] as { id: string; at: number; born: number }[] });

  const canvas = useScene(({ ctx, w, h, t, dt }) => {
    const s = sim.current;
    if (visit.seconds !== s.seconds) { s.seconds = visit.seconds; s.since = 0; }
    s.since += dt;
    const idle = s.since > 1.8;
    if (idle !== rest) setRest(idle);
    s.sit = ease(s.sit, idle ? 1 : 0, dt, 5);
    const pace = w * 0.045 * (1 - s.sit);
    s.dist += pace * dt;
    const px = w * 0.62, size = Math.min(92, h * 0.21);

    // Les regles deja remplies sont derriere lui ; une nouvelle se plante a ses pieds.
    if (s.placed.length > visit.said.length) s.placed = [];
    visit.said.forEach((id, i) => {
      if (!s.placed[i]) s.placed[i] = { id, at: s.dist + px - (t < 1 ? (visit.said.length - i) * Math.max(128, w * 0.13) : 12), born: t };
    });

    const hill = (x: number, k: number, base: number, amp: number) => h * base - Math.sin(x * 0.0042 * k + k * 3) * h * amp - Math.sin(x * 0.0101 * k + k) * h * amp * 0.45;
    const layers = [
      { speed: 0.12, base: 0.5, amp: 0.1, a: "#8fc1ff", b: "#dcebff" },
      { speed: 0.3, base: 0.6, amp: 0.085, a: "#2f86ea", b: "#a9d0ff" },
      { speed: 0.55, base: 0.71, amp: 0.06, a: "#0c9a50", b: "#a6dc63" },
      { speed: 1, base: 0.84, amp: 0.05, a: "#8cc92f", b: "#e4f38f" },
    ];
    const land = (x: number) => hill(x + s.dist, 1, 0.84, 0.05);
    layers.forEach((l, i) => {
      if (i === 3) {
        for (const f of s.placed) {
          // Un fanion depasse revient plus loin : le sentier fait une boucle.
          if (f.at - s.dist < -140) f.at += w + 280;
          const x = f.at - s.dist;
          if (x > w + 20) continue;
          const up = Math.min(1, (t - f.born) * 2.5), y = land(x), tall = size * 0.95 * up, wind = Math.sin(t * 4 + x * 0.02) * 3;
          ctx.strokeStyle = "#14131a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - tall); ctx.stroke();
          ctx.font = `500 13px ${getComputedStyle(ctx.canvas).fontFamily}`;
          const label = copy.flags[f.id] ?? "", fw = ctx.measureText(label).width + 26;
          const color = FLAGS[visit.said.indexOf(f.id as never) % FLAGS.length] ?? FLAGS[0];
          ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - tall); ctx.quadraticCurveTo(x + fw / 2, y - tall + wind, x + fw, y - tall); ctx.lineTo(x + fw - 9, y - tall + 13); ctx.lineTo(x + fw, y - tall + 26); ctx.quadraticCurveTo(x + fw / 2, y - tall + 26 + wind, x, y - tall + 26); ctx.fill();
          ctx.fillStyle = color === "#0a5fd0" ? "#ffffff" : "#0e121c"; ctx.textBaseline = "middle"; ctx.fillText(label, x + 9, y - tall + 14 + wind * 0.4);
        }
        const pose = blend(walk(s.dist * 0.075), SIT, s.sit);
        drawPerson(ctx, px, land(px) + size * (0.03 + 0.26 * s.sit), size, LOOKS[2], pose);
        if (s.sit < 0.5) { ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 3; ctx.lineCap = "round"; const sx = px + size * 0.3 + Math.sin(s.dist * 0.075) * size * 0.1; ctx.beginPath(); ctx.moveTo(sx, land(sx)); ctx.lineTo(px + size * 0.22, land(px) - size * 0.56); ctx.stroke(); }
      }
      const paint = ctx.createLinearGradient(0, h * (l.base - l.amp), 0, h * (l.base + 0.3));
      paint.addColorStop(0, l.a); paint.addColorStop(1, l.b);
      ctx.fillStyle = paint; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, hill(x + s.dist * l.speed, 1 + (3 - i) * 0.16, l.base, l.amp));
      ctx.lineTo(w, h); ctx.fill();
    });
    for (let i = 0; i < 16; i++) {
      const x = ((i * 173.3 - s.dist) % (w + 120) + w + 120) % (w + 120) - 60;
      drawFlower(ctx, x, land(x) + h * (0.05 + ((i * 7) % 5) * 0.022), 17, 1, Math.sin(t * 1.3 + i) * 0.4, PETALS[i % PETALS.length]);
    }
  });

  const longest = longestStop(visit);
  const facts = [
    [copy.longest, longest && visit.labels[longest]],
    [copy.problem, visit.focus && problems[visit.focus]],
    [copy.pages, visit.pages.length ? visit.pages.map((p) => p.label).join(", ") : null],
  ] as const;

  return (
    <section id="live">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-b from-[#cfe6ff] to-white">
        <canvas ref={canvas} aria-hidden className="block h-[560px] w-full font-sans md:h-[620px]" />
        <div className="absolute inset-x-0 top-0 p-6 md:p-12">
          <h2 className="t-display max-w-[14em]">
            {copy.title} <span className="whitespace-nowrap tabular-nums text-accent">{clock(visit.seconds)}</span>
          </h2>
          <p className="t-lead mt-4 max-w-[44ch] text-paper/75">{rest ? copy.resting : copy.body}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <dl className="grid flex-1 gap-5 sm:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="t-body text-paper/65">{k}</dt>
              <dd className="t-body mt-1 font-medium leading-snug">{v ?? copy.none}</dd>
            </div>
          ))}
        </dl>
        <div className="md:max-w-[17rem] md:text-right">
          <button type="button" className="btn-ghost" onClick={() => { forget(); setErased(true); }}>{copy.forget}</button>
          <p role="status" className="t-meta mt-3 text-paper/65">{erased ? copy.forgotten : copy.privacy}</p>
        </div>
      </div>
    </section>
  );
}
