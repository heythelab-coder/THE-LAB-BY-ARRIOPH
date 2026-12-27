"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import { till } from "@/content/till";
import { loopInView } from "@/lib/gl";
import { drawWorld, type Logos } from "./world";
import TryBoth from "./TryBoth";

const load = (name: string) => Object.assign(new Image(), { src: `/insights/logos/${name}.svg` });
/** Chaque etape tient un moment avant de laisser place a la suivante. */
const hold = (v: number) => { const i = Math.floor(v), f = Math.min(1, Math.max(0, (v - i - 0.22) / 0.56)); return i + f * f * (3 - 2 * f); };

export default function TillStory() {
  const root = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d"), wrap = root.current;
    if (!el || !ctx || !wrap) return;
    const steps = [...wrap.querySelectorAll<HTMLElement>("[data-step]")];
    const logos: Logos = { chatgpt: load("chatgpt"), white: load("walmart-white"), spark: load("walmart-spark") };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const font = getComputedStyle(el).fontFamily;
    let w = 1, h = 1, p = -1, t = 0;

    const target = () => {
      const middle = window.innerHeight / 2, at = steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - middle; });
      const next = at.findIndex((y) => y > 0);
      if (next === 0) return 0;
      if (next < 0) return steps.length - 1;
      return next - 1 + at[next - 1] / (at[next - 1] - at[next]);
    };
    // Mouvement reduit : une image fixe par etape, sans camera qui glisse.
    const still = () => drawWorld(ctx, w, h, Math.round(target()), 7.4, logos, font);
    const onStill = () => { if (reduced.matches) still(); };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      onStill();
    };
    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    Object.values(logos).forEach((img) => img.addEventListener("load", onStill));
    window.addEventListener("scroll", onStill, { passive: true });
    const stop = loopInView(el, (_, dt) => {
      if (reduced.matches) return still();
      t += dt;
      const to = hold(target());
      p = p < 0 ? to : p + (to - p) * (1 - Math.exp(-dt * 7));
      drawWorld(ctx, w, h, p, t, logos, font);
    });
    return () => {
      stop();
      sizes.disconnect();
      window.removeEventListener("scroll", onStill);
    };
  }, []);

  return (
    <>
      <p className="container-lab t-lead pb-10"><span className="block max-w-[46ch] text-paper/70">{till.lead}</span></p>

      <div ref={root} data-story className="relative p-2 md:p-3">
        <div className="sticky top-2 h-[calc(100svh-16px)] overflow-hidden rounded-[24px] bg-[#ffe3d3] md:top-3 md:h-[calc(100svh-24px)]">
          <canvas ref={canvas} aria-hidden className="block h-full w-full" />
        </div>
        <ol className="pointer-events-none relative -mt-[70svh] px-3 pb-[22svh] md:px-8">
          {till.steps.map((step) => (
            <li key={step.t} data-step data-theme="light" className="flex min-h-[125svh] items-end pb-[25svh] text-paper md:items-center md:pb-0">
              <div className="pointer-events-auto w-full rounded-[20px] bg-white p-6 md:w-[34%] md:max-w-[430px] md:p-8">
                <p className="t-meta font-medium text-paper/65">{step.k}</p>
                <h2 className="t-display mt-3">{step.t}</h2>
                <p className="t-lead mt-4 text-paper/75">{step.b}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <TryBoth />

      <section>
        <h2 className="t-h1 container-lab pb-10 pt-8">{till.split.title}</h2>
        <div className="grid gap-2 px-2 md:grid-cols-2 md:gap-3 md:px-3">
          {[till.split.chat, till.split.shop].map((side, i) => (
            <Reveal key={side.t} delay={i * 150}>
              <div className={`flex h-full min-h-[440px] flex-col rounded-[24px] p-7 md:p-10 ${i ? "bg-[#0053e2] text-white" : "bg-[#f1f1ee] text-[#14131a]"}`}>
                {/* eslint-disable @next/next/no-img-element */}
                <div className="flex h-14 items-center gap-2">
                  <img src={`/insights/logos/${i ? "walmart-white" : "chatgpt"}.svg`} alt={i ? "Walmart" : "ChatGPT"} className={`w-auto ${i ? "h-9" : "h-14"}`} />
                  {i > 0 && <img src="/insights/logos/walmart-spark.svg" alt="" className="h-12 w-auto" />}
                </div>
                <h3 className="t-display mt-auto max-w-[14ch] pt-16">{side.t}</h3>
                <ul className="t-lead mt-6">
                  {side.list.map((line) => <li key={line} className="border-t border-current/20 py-3">{line}</li>)}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-lab pt-20">
        <h2 className="t-h1 max-w-[14ch]">{till.copy.title}</h2>
        <p className="t-prose mt-4 text-paper/65">{till.copy.note}</p>
        <ol className="mt-12 border-t border-line">
          {till.copy.items.map((item, i) => (
            <Reveal key={item.t} as="li" delay={i * 80}>
              <div className="grid gap-3 border-b border-line py-8 md:grid-cols-12 md:items-baseline">
                <h3 className="t-display md:col-span-7">{item.t}</h3>
                <p className="t-lead text-paper/70 md:col-span-5">{item.b}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <div className="mx-auto mt-16 max-w-[680px]">
          <h2 className="t-h2 font-medium">{till.limits.t}</h2>
          <p className="t-lead mt-4 text-paper/70">{till.limits.b}</p>
        </div>
      </section>
    </>
  );
}
