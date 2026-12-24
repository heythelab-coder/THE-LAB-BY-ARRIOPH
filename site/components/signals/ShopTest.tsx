"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SignalsCopy } from "@/content/signals";
import { drawPerson, STAND, walk } from "@/lib/people";
import { drawFlower, LOOKS, PETALS } from "@/lib/rider";
import { Catalog, Quote, Store } from "./ShopPages";
import { useScene } from "./useScene";

type Copy = SignalsCopy["street"];
/** Un passage reel dans une version : duree, instant de chaque clic, issue. */
type Run = { ms: number; clicks: number[]; ok: boolean; note: string };

const sec = (ms: number) => (ms / 1000).toFixed(1);

function verdict(c: Copy["result"], a: Run, b: Run) {
  if (!a.ok && !b.ok) return c.both;
  if (!a.ok) return c.lostA;
  if (!b.ok) return c.lostB;
  const gap = a.ms - b.ms;
  if (Math.abs(gap) < 500) return c.same;
  return (gap > 0 ? c.fasterB : c.fasterA).replace("{s}", sec(Math.abs(gap)));
}

/** Les deux passages rejoues cote a cote : meme echelle de temps, une fleur par clic. */
function Replay({ runs, look }: { runs: Run[]; look: number }) {
  const longest = Math.max(...runs.map((r) => r.ms), 1);
  const canvas = useScene(({ ctx, w, h, t }) => {
    const span = 5, now = t % (span + 2.5), lane = h / 2, size = lane * 0.6;
    runs.forEach((r, i) => {
      const ground = lane * (i + 1) - lane * 0.16, from = size * 0.3, door = w - size * 0.45, own = (r.ms / longest) * span;
      ctx.fillStyle = i ? "#a6dc63" : "#ffb38a"; ctx.fillRect(0, ground, w, lane * 0.16);
      ctx.fillStyle = "#14131a"; ctx.beginPath(); ctx.roundRect(door - size * 0.24, ground - size * 1.08, size * 0.48, size * 1.08, [size * 0.24, size * 0.24, 0, 0]); ctx.fill();
      const stop = r.ok ? door : from + (door - from) * 0.72, p = Math.min(1, now / own);
      for (const [k, at] of r.clicks.entries()) {
        const q = Math.min(0.92, at / r.ms); // le dernier clic resterait cache par la porte
        if (q <= p) drawFlower(ctx, from + (stop - from) * q, ground + 3, size * 0.3, Math.min(1, (p - q) * 14 + 0.2), Math.sin(t * 1.5 + k) * 0.3, PETALS[(k + 1) % PETALS.length]);
      }
      const after = now - own;
      if (after < 0) drawPerson(ctx, from + (stop - from) * p, ground + 4, size, LOOKS[look % 4], walk(now * 9));
      else if (r.ok) { if (after < 0.35) { ctx.globalAlpha = 1 - after / 0.35; drawPerson(ctx, door, ground + 2, size, LOOKS[look % 4], STAND); ctx.globalAlpha = 1; } }
      else drawPerson(ctx, stop - after * w * 0.12, ground + 4, size, LOOKS[look % 4], walk(now * 7), -1);
    });
  });
  return (
    <div aria-hidden className="relative">
      <canvas ref={canvas} className="block h-[240px] w-full rounded-[18px] bg-gradient-to-b from-[#dcebff] to-white md:h-[300px]" />
      {["A", "B"].map((v, i) => <span key={v} className="t-body absolute left-4 font-medium" style={{ top: `calc(${i * 50}% + 14px)` }}>{v}</span>)}
    </div>
  );
}

export default function ShopTest({ copy, i, lang, onDone, onClose }: { copy: Copy; i: number; lang: string; onDone: (ok: boolean) => void; onClose: () => void }) {
  const [runs, setRuns] = useState<Run[]>([]);
  const [going, setGoing] = useState(false);
  const [now, setNow] = useState(0);
  const [taps, setTaps] = useState(0);
  const root = useRef<HTMLElement | null>(null);
  const start = useRef(0);
  const clicks = useRef<number[]>([]);
  const place = useRef("");
  const c = copy.stage, item = copy.items[i], b = runs.length === 1, done = runs.length === 2;

  useEffect(() => {
    root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    root.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!going) return;
    const id = window.setInterval(() => setNow(performance.now() - start.current), 100);
    return () => window.clearInterval(id);
  }, [going]);

  const begin = () => {
    clicks.current = []; place.current = ""; start.current = performance.now();
    setNow(0); setTaps(0); setGoing(true);
  };
  const end = (ok: boolean, note: string) => {
    if (!going) return;
    setGoing(false);
    setRuns([...runs, { ms: performance.now() - start.current, clicks: clicks.current, ok, note }]);
    if (b) onDone(ok);
    root.current?.focus({ preventScroll: true });
  };
  const quit = () => end(false, place.current ? c.leftAt.replace("{place}", place.current) : c.leftEarly);
  const page = { b, at: (p: string) => { place.current = p; }, end };

  return (
    <section ref={root} tabIndex={-1} aria-label={`${copy.run}: ${item.k}`} className="mt-12 scroll-mt-24 rounded-[24px] bg-[#eef4fb] p-4 text-[#0e121c] outline-none md:mt-16 md:p-8">
      {done ? (
        <div className="animate-fade-up">
          <h3 role="status" className="t-display max-w-[16em] px-1">{verdict(copy.result, runs[0], runs[1])}</h3>
          <div className="mt-8"><Replay runs={runs} look={i} /></div>
          <p className="t-meta mt-3 px-1 text-[#0e121c]/75">{copy.result.legend}</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {runs.map((r, k) => (
              <div key={k} className="rounded-[18px] bg-white p-5 md:p-6">
                <p className="t-body font-medium">{c.version} {k ? "B" : "A"}: {k ? item.b : item.a}</p>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-6 text-[2.4rem] leading-none tracking-[-0.04em] tabular-nums">
                  <span>{sec(r.ms)} s</span><span className="text-[1.25rem] tracking-[-0.02em]">{r.clicks.length} {r.clicks.length === 1 ? c.click : c.clicks}</span>
                </p>
                <div aria-hidden className="mt-4 h-2.5 rounded-full bg-[#0e121c]/10"><div className="h-full rounded-full" style={{ width: `${(r.ms / Math.max(runs[0].ms, runs[1].ms)) * 100}%`, background: k ? "#0c9a50" : "#ff6b4a" }} /></div>
                <p className="t-body mt-4 leading-snug text-[#0e121c]/80">{r.note}</p>
              </div>
            ))}
          </div>
          <p className="t-body mt-6 max-w-[68ch] px-1 leading-relaxed text-[#0e121c]/80">{copy.result.caveat.replace("{measure}", item.m)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/${lang}/contact`} className="btn-solid">{copy.result.cta}</Link>
            <button type="button" className="btn-ghost" onClick={() => setRuns([])}>{copy.again}</button>
            <button type="button" className="btn-ghost" onClick={onClose}>{copy.result.close}</button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-[4fr_7fr] md:gap-8">
          <div className="flex flex-col justify-between gap-5 px-1 md:py-3">
            <div>
              <p className="t-body font-medium">{item.k}, {c.version.toLowerCase()} {b ? "B" : "A"}</p>
              <h3 className="mt-3 text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.15] tracking-[-0.03em]">{b ? item.missionB : item.mission}</h3>
              {!going && <p className="t-body mt-4 leading-snug text-[#0e121c]/75">{b ? c.between.replace("{s}", sec(runs[0].ms)).replace("{note}", runs[0].note) : c.intro}</p>}
            </div>
            {going ? (
              <div className="flex items-end justify-between gap-4 md:flex-col md:items-start">
                <p className="text-[2.6rem] leading-none tracking-[-0.04em] tabular-nums md:text-[3.6rem]">{sec(now)} s <span className="text-[1.1rem] tracking-[-0.02em]">{taps} {taps === 1 ? c.click : c.clicks}</span></p>
                <button type="button" className="btn-ghost shrink-0" onClick={quit}>{c.quit}</button>
              </div>
            ) : (
              <button type="button" className="btn-solid self-start" onClick={begin}>{b ? c.startB : c.startA}</button>
            )}
          </div>
          <div
            inert={!going}
            onClickCapture={(e) => {
              // Un vrai clic utile : bouton ou champ. Le libelle renvoie un second clic a son champ, on ne compte que celui-la.
              if (!(e.target as Element).closest("button,input,select")) return;
              clicks.current = [...clicks.current, performance.now() - start.current];
              setTaps(clicks.current.length);
            }}
            className={`min-h-[440px] rounded-[18px] bg-white shadow-[0_24px_60px_-30px_rgba(14,18,28,0.45)] transition-[filter,opacity] duration-500 md:min-h-[500px] ${going ? "" : "select-none opacity-60 blur-[7px]"}`}
          >
            <div key={`${runs.length}-${going}`} className="h-full">
              {i === 0 ? <Store c={copy.pages.store} {...page} /> : i === 1 ? <Quote c={copy.pages.quote} {...page} /> : <Catalog c={copy.pages.catalog} {...page} />}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
