"use client";

import { useEffect, useRef, useState } from "react";
import { createPlanet } from "@/lib/tower/planet";
import { smooth } from "@/lib/tower/ink";
import { PLANET } from "@/content/planet";

export type PlanetStop = { group?: string; title: string; body: string; exampleLabel?: string; example?: string };

// L'ancre d'un arret : son texte arrive au milieu de l'ecran (sous la scene, sur telephone).
const ANCHOR = "absolute top-[calc(50%-73svh+var(--nav-offset))] md:top-[calc(50%-50svh+var(--nav-offset))]";

/**
 * La page Approche : une planete dont on fait le tour avec sa boutique. Le
 * dessin (lib/tower/planet.ts) suit le defilement ; les textes et les boutons
 * restent du HTML ordinaire.
 */
export default function Planet({ title, intro, stops }: { title: string; intro: string; stops: PlanetStop[] }) {
  const root = useRef<HTMLDivElement | null>(null);
  const view = useRef<HTMLCanvasElement | null>(null);
  const world = useRef<ReturnType<typeof createPlanet> | null>(null);
  const [done, setDone] = useState<boolean[]>(() => stops.map(() => false));
  const [version, setVersion] = useState(1);
  const [here, setHere] = useState(0);

  useEffect(() => {
    const host = root.current, el = view.current;
    if (!host || !el) return;
    const w = (world.current = createPlanet(el));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const marks = [...host.querySelectorAll<HTMLElement>("[data-mark]")];
    const ptr = { x: 0, y: 0, on: false };
    let ratio = Math.min(window.devicePixelRatio || 1, 2), id = 0, last = 0, slow = 0, known = "", size = "", shown = 1, spot = 0, tint = "";

    const measure = () => {
      const W = el.clientWidth, H = el.clientHeight, phone = window.innerWidth < 768;
      const next = [W, H, ratio].join();
      if (!W || next === size) return;
      size = next;
      w.layout(
        phone
          ? { near: { x: W / 2, y: H * 0.8, s: Math.min(W / 640, H / 440) }, wide: { x: W / 2, y: H * 0.88, r: H * 0.38, shop: Math.min(W / 330, H / 560) } }
          : { near: { x: W * 0.665, y: H * 0.72, s: Math.min(W / 1130, H / 640) }, wide: { x: W * 0.7, y: H * 0.8, r: Math.min(H * 0.34, W * 0.2), shop: Math.min(H / 640, W / 940) } },
        ratio,
      );
    };

    /** 0 au depart, 1 a 8 aux arrets, 9 au retour. La planete marque une pause a chaque arret. */
    const progress = () => {
      const phone = window.innerWidth < 768, line = window.innerHeight * (phone ? 0.73 : 0.5);
      const at = marks.map((m) => { const r = m.getBoundingClientRect(); return r.top + r.height / 2; });
      if (window.scrollY < 4 || at[0] >= line) return 0;
      for (let i = 0; i < at.length - 1; i++) if (at[i + 1] > line) return i + smooth(((line - at[i]) / (at[i + 1] - at[i]) - 0.22) / 0.56);
      return at.length - 1;
    };

    const tick = (now: number) => {
      const raw = last ? now - last : 16;
      last = now;
      const u = progress();
      w.frame(u, Math.min(0.05, raw / 1000), reduced.matches, ptr);
      const color = w.color(u);
      if (color !== tint) host.style.backgroundColor = tint = color;
      slow = raw > 26 && raw < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.5); slow = 0; measure(); }
      const state = w.plays.map((p) => p.done);
      if (state.join() !== known) { known = state.join(); setDone(state); }
      if (w.version() !== shown) setVersion((shown = w.version()));
      if (Math.round(u) !== spot) setHere((spot = Math.round(u)));
      id = requestAnimationFrame(tick);
    };

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      last = 0;
      if (entry.isIntersecting) id = requestAnimationFrame(tick);
    });
    sight.observe(host);
    let warm = window.setTimeout(function next() { if (w.warm()) warm = window.setTimeout(next, 120); }, 500);

    const place = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      return ptr.y >= 0 && ptr.y <= r.height;
    };
    const free = (e: Event) => !(e.target as HTMLElement).closest("a, button");
    const move = (e: PointerEvent) => {
      const inside = place(e);
      ptr.on = inside && (e.pointerType === "mouse" || e.buttons > 0);
      if (e.pointerType === "mouse") host.style.cursor = inside && free(e) && w.hit(ptr.x, ptr.y) ? "pointer" : "";
    };
    const leave = () => { ptr.on = false; };
    const click = (e: MouseEvent) => { if (free(e) && place(e)) w.tap(ptr.x, ptr.y); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(warm);
      sizes.disconnect();
      sight.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("click", click);
    };
  }, []);

  const count = <><span className="font-normal">{PLANET.version}</span> <span className="nums">{version}</span></>;

  return (
    <div ref={root} className="relative bg-[#ffc93d]">
      <header data-mark className="relative z-[1]">
        <div className="container-lab grid items-center pb-6 pt-28 md:min-h-[100svh] md:grid-cols-12 md:gap-8 md:py-24">
          <div className="md:col-span-5">
            <h1 className="t-h1 whitespace-pre-line">{title}</h1>
            <p className="t-lead mt-6 max-w-[44ch] text-paper/85">{intro}</p>
            <p className="t-body mt-6 max-w-[40ch] font-medium">{PLANET.hint}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn-solid" onClick={() => world.current?.shuffle()}>{PLANET.shuffle}</button>
              <a href="#stop-1" className="btn-ghost border-paper/40">{PLANET.start} <span aria-hidden>↓</span></a>
            </div>
          </div>
        </div>
      </header>

      <div className="top-0 z-[2] h-[46svh] max-md:sticky md:absolute md:inset-0 md:z-0 md:h-auto">
        <canvas ref={view} aria-hidden className="block h-full w-full md:sticky md:top-0 md:h-[100svh]" />
        <p className="t-body absolute bottom-3 left-4 rounded-full border-2 border-[#1b1033] bg-[#fff3df] px-3 py-1 font-semibold md:hidden">{count}</p>
      </div>

      <ol className="relative z-[1]">
        {stops.map((stop, i) => (
          <li key={stop.title} data-mark className="container-lab relative flex items-center py-[13svh] md:min-h-[125svh] md:py-0">
            <span id={`stop-${i + 1}`} aria-hidden className={ANCHOR} />
            <div className="md:w-[40%]">
              {stop.group && <h2 className="t-h2 mb-5 whitespace-pre-line md:mb-8">{stop.group}</h2>}
              <h3 className="t-display max-w-[14ch]">{stop.title}</h3>
              <p className="t-prose mt-5 max-w-[46ch]">{stop.body}</p>
              {stop.example && (
                <p className="t-prose mt-4 max-w-[46ch]"><span className="font-semibold">{stop.exampleLabel}:</span> {stop.example}</p>
              )}
              <div className="mt-6 min-h-[84px]" aria-live="polite">
                {done[i]
                  ? <p className="tower-after t-lead max-w-[36ch] font-medium">{PLANET.stops[i].after}</p>
                  : <button type="button" className="btn-solid" onClick={() => world.current?.act(i)}>{PLANET.stops[i].ask}</button>}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div data-mark className="container-lab relative z-[1] flex items-center py-[12svh] md:min-h-[100svh] md:py-0">
        <div className="md:w-[40%]">
          <h2 className="t-display">{PLANET.end}</h2>
          <p className="t-lead mt-6 max-w-[40ch]">{PLANET.endBody}</p>
          <p className="t-h2 mt-6 font-medium">{count}</p>
          <a href="#stop-1" className="btn-solid mt-6">{PLANET.again} <span aria-hidden>↺</span></a>
        </div>
      </div>

      {/* Le tour en huit points, avec la version de la marque. */}
      <div className="pointer-events-none sticky bottom-3 z-[3] hidden justify-center md:flex">
        <div className="pointer-events-auto flex items-center gap-4 rounded-full border-2 border-[#1b1033] bg-[#fff3df] px-4 py-2">
          <p className="t-body font-semibold">{count}</p>
          <ol className="flex">
            {stops.map((stop, i) => (
              <li key={stop.title}>
                <a href={`#stop-${i + 1}`} title={stop.title} aria-label={stop.title} aria-current={here === i + 1 ? "step" : undefined} className="grid h-7 w-6 place-items-center">
                  <span className={`block h-3.5 w-3.5 rounded-full border-2 border-[#1b1033] transition-[transform,background-color] duration-500 ease-expo ${here === i + 1 ? "scale-150" : ""}`} style={{ background: done[i] ? "#ff5d8f" : "#fff3df" }} />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
