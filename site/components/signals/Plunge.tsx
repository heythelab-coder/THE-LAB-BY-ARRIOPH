"use client";

import { useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { blend, drawPerson, STAND, walk, type Pose } from "@/lib/people";
import { LOOKS } from "@/lib/rider";
import { RULES } from "@/lib/rules";
import { ease, useScene } from "./useScene";

const DIVE: Pose = { legs: [[0, 0], [0.04, 0]], arms: [[3.05, 0], [3.2, 0]] };
const CROUCH: Pose = { legs: [[0.9, 1.7], [0.8, 1.6]], arms: [[-0.7, -0.2], [-0.5, -0.2]], lean: 0.5 };
const FLIGHT = 1.15;

/**
 * L'hesitation, en plongeoir. Rester sur le bouton amene le plongeur au bord ;
 * passe le seuil, la planche descend et le bouton propose un pas plus petit.
 * C'est exactement ce que fait le vrai bouton du site, avec le meme seuil.
 */
export default function Plunge({ copy }: { copy: SignalsCopy["plunge"] }) {
  const [held, setHeld] = useState(0);
  const [low, setLow] = useState(false);
  const sim = useRef({ on: false, touch: false, held: 0, low: false, board: 0, walk: 0, bend: 0, dive: -1, from: 0, splash: 9, sx: 0, look: 0, back: 1 });

  const canvas = useScene(({ ctx, w, h, t, dt }) => {
    const s = sim.current;
    if (s.on && !s.low) {
      s.held = Math.min(RULES.hover, s.held + dt);
      setHeld(s.held);
      if (s.held >= RULES.hover && s.touch) lower();
    }
    const small = w < 720;
    const size = small ? 96 : Math.min(128, h * 0.17);
    const water = h * 0.8;
    s.board = ease(s.board, s.low ? 1 : 0, dt, 2.2);
    const top = h * (small ? 0.62 : 0.3) + (water - size * 0.75 - h * (small ? 0.62 : 0.3)) * s.board;
    const root = small ? w * 0.98 : w * 0.93, tip = root - Math.min(w * (small ? 0.62 : 0.3), 430);
    const nerve = s.held / RULES.hover;
    s.walk = ease(s.walk, s.on || s.low ? 1 : 0, dt, 1.8);
    s.bend = ease(s.bend, s.dive >= 0 ? -0.4 : 0.35 + s.walk * 0.65, dt, 7);

    // Echelle et mat
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0a3f9e";
    ctx.lineWidth = size * 0.07;
    for (const x of [root - 8, root - size * 0.42]) {
      ctx.beginPath(); ctx.moveTo(x, h * (small ? 0.55 : 0.24)); ctx.lineTo(x, water + 20); ctx.stroke();
    }
    ctx.lineWidth = size * 0.035;
    for (let y = h * (small ? 0.57 : 0.27); y < water; y += size * 0.24) { ctx.beginPath(); ctx.moveTo(root - 8, y); ctx.lineTo(root - size * 0.42, y); ctx.stroke(); }

    // Planche : plus on hesite, plus elle plie et tremble
    const sag = size * 0.16 * s.bend + Math.sin(t * 17) * nerve * (s.low ? 0 : 2.4);
    const boardY = (x: number) => top + sag * ((root - x) / (root - tip)) ** 2;
    ctx.strokeStyle = s.low ? "#a6dc63" : "#ffd23f";
    ctx.lineWidth = size * 0.1;
    ctx.beginPath();
    for (let n = 0; n <= 20; n++) { const x = root + (tip - root) * (n / 20); ctx.lineTo(x, boardY(x)); }
    ctx.stroke();

    const look = LOOKS[[2, 1, 3, 0][s.look % 4]];
    const px = root - size * 0.9 + (tip + size * 0.14 - root + size * 0.9) * s.walk;
    if (s.dive >= 0) {
      s.dive += dt / FLIGHT;
      const p = s.dive, x0 = s.from, reach = Math.min(size * 1.7, x0 - size * 0.6), y0 = boardY(Math.max(tip, x0)) - size * 0.05;
      const drop = water + size * 0.7 - y0, x = x0 - reach * p, y = y0 - size * 1.5 * 4 * p * (1 - p) * (1 - s.board * 0.55) + drop * p * p;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, water); ctx.clip();
      drawPerson(ctx, x, y, size, look, blend(CROUCH, DIVE, Math.min(1, p * 3)), -1, Math.min(1, p * 1.25) * 2.75);
      ctx.restore();
      if (p >= 0.86 && s.splash > 1.5) { s.splash = 0; s.sx = x; }
      if (p >= 1) { s.dive = -1; s.look++; s.walk = 0; s.back = 0; }
    } else {
      s.back = ease(s.back, 1, dt, 2.5);
      ctx.globalAlpha = s.back;
      const moving = Math.abs((s.on || s.low ? 1 : 0) - s.walk) > 0.06;
      const nervous: Pose = { ...STAND, arms: [[0.5 + Math.sin(t * 13) * 0.12 * nerve, -1.6 * nerve], [0.3, -1.4 * nerve]], lean: 0.2 * nerve };
      drawPerson(ctx, px, boardY(px) - size * 0.05, size, look, moving ? walk(t * 8) : nervous, s.on || s.low || !moving ? -1 : 1);
      ctx.globalAlpha = 1;
    }

    // Eau : trois nappes, un rond la ou l'on tombe
    s.splash += dt;
    for (const [i, color] of ["#7fc0ff", "#2f86ea", "#0a5fd0"].entries()) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 12; x += 12) {
        const d = Math.abs(x - s.sx), ring = s.splash < 3 ? Math.sin(d * 0.055 - s.splash * 9) * 13 * Math.exp(-s.splash * 1.3 - Math.abs(d - s.splash * 190) * 0.011) : 0;
        ctx.lineTo(x, water + i * h * 0.05 + Math.sin(x * (0.011 - i * 0.002) + t * (1.1 - i * 0.25) + i * 2) * (6 + i * 2) + ring);
      }
      ctx.lineTo(w, h);
      ctx.fill();
    }
    if (s.splash < 1.2) {
      ctx.fillStyle = "#ffffff";
      for (let n = 0; n < 22; n++) {
        const a = -Math.PI / 2 + ((n / 21) * 2 - 1) * 0.75, v = size * (2.1 + ((n * 7) % 5) * 0.5), p = s.splash;
        ctx.globalAlpha = Math.max(0, 1 - p / 1.1);
        ctx.beginPath(); ctx.arc(s.sx + Math.cos(a) * v * p, water + Math.sin(a) * v * p + 5.2 * size * p * p, size * (0.028 + (n % 3) * 0.014), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  });

  const lower = () => {
    sim.current.low = true;
    setLow(true);
  };
  const enter = (touch: boolean) => Object.assign(sim.current, { on: true, touch });
  const leave = () => {
    const s = sim.current;
    s.on = false;
    // Comme sur le site : le bouton change au moment ou on le quitte.
    if (s.held >= RULES.hover) lower();
    else if (!s.low) { s.held = 0; setHeld(0); }
  };
  const jump = () => {
    const s = sim.current;
    if (s.dive >= 0) return;
    const c = canvas.current!, small = c.clientWidth < 720;
    s.from = (small ? c.clientWidth * 0.98 : c.clientWidth * 0.93) - Math.min(c.clientWidth * (small ? 0.62 : 0.3), 430) + 10;
    s.dive = 0;
  };
  const reset = () => {
    Object.assign(sim.current, { low: false, held: 0, on: false });
    setLow(false);
    setHeld(0);
  };

  return (
    <section id="try" className="relative h-[760px] overflow-hidden rounded-[24px] bg-gradient-to-b from-[#bfe0ff] to-[#eef7ff] md:h-[720px]">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="relative max-w-[600px] p-6 md:p-12">
        <h2 className="t-display whitespace-pre-line">{low ? copy.after : copy.title}</h2>
        <p className="t-lead mt-4 max-w-[36ch] text-paper/75">{low ? copy.afterBody : copy.body}</p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onPointerEnter={(e) => e.pointerType === "mouse" && enter(false)}
            onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && enter(true)}
            onClick={(e) => ((e.nativeEvent as PointerEvent).pointerType !== "mouse" && !low && !sim.current.on ? enter(true) : jump())}
            className="btn-solid relative overflow-hidden px-7 py-4"
          >
            <span aria-hidden className="absolute inset-0 origin-left bg-accent" style={{ transform: `scaleX(${low ? 0 : held / RULES.hover})` }} />
            <span key={String(low)} className="relative animate-fade-up">{low ? copy.lighter : copy.button}</span>
          </button>
          {low ? (
            <button type="button" onClick={reset} className="t-body font-medium underline underline-offset-4">{copy.reset}</button>
          ) : (
            <span className="t-body tabular-nums text-paper/75">{held.toFixed(1)} / {RULES.hover} s</span>
          )}
        </div>
      </div>
    </section>
  );
}
