"use client";

import { useEffect, useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { RULES } from "@/lib/rules";
import { useScene } from "./useScene";

/** Une phrase selectionnee part en banderole derriere un avion : un titre a tester. */
export default function Banner({ copy }: { copy: SignalsCopy["banner"] }) {
  const text = useRef<HTMLParagraphElement | null>(null);
  const [line, setLine] = useState("");
  const sim = useRef({ x: 0.42, line: copy.start, next: "" });

  useEffect(() => {
    let timer = 0;
    const read = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const sel = window.getSelection();
        const raw = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
        if (raw.length < RULES.selection || !sel?.anchorNode || !text.current?.contains(sel.anchorNode)) return;
        // Une selection au doigt coupe souvent un mot : on l'elargit aux mots entiers.
        const full = copy.text;
        let from = full.indexOf(raw), to = from + raw.length;
        while (from > 0 && /\S/.test(full[from - 1])) from--;
        while (to < full.length && /\S/.test(full[to])) to++;
        const words = (from >= 0 ? full.slice(from, to) : raw).replace(/[,.]$/, "");
        const cut = words.length > 62 ? `${words.slice(0, 60).trimEnd()}…` : words;
        const next = cut[0].toUpperCase() + cut.slice(1);
        setLine(next);
        sim.current.next = next;
      }, 350);
    };
    document.addEventListener("selectionchange", read);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("selectionchange", read);
    };
  }, [copy.text]);

  const canvas = useScene(({ ctx, w, h, t, dt }) => {
    const s = sim.current;
    const u = Math.max(17, Math.min(34, w * 0.026));
    if (s.next) { s.line = s.next; s.next = ""; s.x = -0.04; }
    ctx.font = `500 ${u}px ${getComputedStyle(ctx.canvas).fontFamily}`;
    const len = ctx.measureText(s.line).width + u * 1.6;
    s.x += (dt * (w < 720 ? 62 : 95)) / w;
    if (s.x * w - len - u * 7 > w) s.x = -0.04;
    const nose = s.x * w, base = h * 0.5;
    const y = (x: number) => base + Math.sin(x * 0.006 + t * 0.7) * h * 0.06;

    // Nuages, deux profondeurs
    for (let i = 0; i < 5; i++) {
      const cx = (((i * 0.27 + t * (0.006 + (i % 2) * 0.005)) % 1.3) - 0.15) * w, cy = h * (0.16 + ((i * 7) % 5) * 0.16), r = u * (1.1 + (i % 3) * 0.5);
      ctx.fillStyle = `rgba(255,255,255,${i % 2 ? 0.55 : 0.32})`;
      ctx.beginPath();
      for (const [a, b, k] of [[-1.3, 0.2, 0.6], [-0.4, -0.15, 0.95], [0.6, 0, 0.8], [1.4, 0.25, 0.5]]) { ctx.moveTo(cx + a * r + k * r, cy + b * r); ctx.arc(cx + a * r, cy + b * r, k * r, 0, 7); }
      ctx.fill();
    }

    // Toile de la banderole : elle ondule de plus en plus vers la queue
    const start = nose - u * 5.2, end = start - len, tall = u * 1.75;
    const wave = (x: number) => { const k = (start - x) / len; return y(x) + Math.sin(k * 11 - t * 5.5) * u * 0.32 * (0.25 + k); };
    ctx.strokeStyle = "#0e121c"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(nose - u * 2.4, y(nose)); ctx.lineTo(start, wave(start) - tall / 2); ctx.moveTo(nose - u * 2.4, y(nose)); ctx.lineTo(start, wave(start) + tall / 2); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    for (let n = 0; n <= 40; n++) { const x = start - (len * n) / 40; ctx.lineTo(x, wave(x) - tall / 2); }
    ctx.lineTo(end - u * 0.9, wave(end) - tall / 2 - 2); ctx.lineTo(end - u * 0.3, wave(end)); ctx.lineTo(end - u * 0.9, wave(end) + tall / 2 + 2);
    for (let n = 40; n >= 0; n--) { const x = start - (len * n) / 40; ctx.lineTo(x, wave(x) + tall / 2); }
    ctx.fill();
    ctx.fillStyle = "#0e121c"; ctx.textBaseline = "middle";
    let x = end + u * 0.8;
    for (const ch of s.line) {
      const cw = ctx.measureText(ch).width;
      ctx.save(); ctx.translate(x, wave(x + cw / 2)); ctx.rotate(Math.atan2(wave(x + cw) - wave(x), cw || 1)); ctx.fillText(ch, 0, u * 0.05); ctx.restore();
      x += cw;
    }

    // Avion
    ctx.save(); ctx.translate(nose, y(nose)); ctx.rotate(Math.atan2(y(nose + 20) - y(nose), 20)); ctx.scale(u, u); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.fillStyle = "#ff6b4a"; ctx.beginPath(); ctx.moveTo(1.5, -0.1); ctx.bezierCurveTo(1.4, -0.75, 0.6, -0.8, -0.2, -0.7); ctx.lineTo(-2.4, -0.25); ctx.lineTo(-2.4, 0.05); ctx.bezierCurveTo(-1, 0.7, 1.2, 0.75, 1.5, -0.1); ctx.fill();
    ctx.fillStyle = "#123f9c"; ctx.beginPath(); ctx.moveTo(-2.45, -0.1); ctx.lineTo(-2.85, -1.15); ctx.lineTo(-2.3, -1.15); ctx.lineTo(-1.7, -0.3); ctx.fill();
    ctx.fillStyle = "#c98a5e"; ctx.beginPath(); ctx.arc(-0.1, -0.95, 0.24, 0, 7); ctx.fill();
    ctx.fillStyle = "#14131a"; ctx.beginPath(); ctx.arc(-0.13, -1.0, 0.26, Math.PI * 0.85, Math.PI * 1.95); ctx.fill();
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.moveTo(-0.4, -0.95); ctx.quadraticCurveTo(-1.0, -1.0 + Math.sin(t * 14) * 0.12, -1.5, -1.05 + Math.sin(t * 14 + 1) * 0.16); ctx.stroke();
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 0.24; ctx.beginPath(); ctx.moveTo(-0.55, 0.12); ctx.lineTo(0.75, 0.2); ctx.stroke();
    ctx.strokeStyle = "#14131a"; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(0.2, 0.55); ctx.lineTo(0.35, 0.95); ctx.stroke();
    ctx.fillStyle = "#14131a"; ctx.beginPath(); ctx.arc(0.38, 1.02, 0.22, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(1.62, -0.1, 0.07, 0.95 * Math.abs(Math.sin(t * 40)) + 0.15, 0, 0, 7); ctx.fill();
    ctx.restore();
  });

  return (
    <section className="overflow-hidden rounded-[24px] bg-gradient-to-b from-[#2f86ea] via-[#9cccff] to-[#ffe2b8]">
      <canvas ref={canvas} aria-hidden className="block h-[260px] w-full font-sans md:h-[330px]" />
      <div className="px-6 pb-10 md:px-12 md:pb-14">
        <p ref={text} className="t-quote max-w-[26em] cursor-text">{copy.text}</p>
        <p role="status" className="t-lead mt-7 text-paper/80">{line ? copy.after : copy.body}</p>
      </div>
    </section>
  );
}
