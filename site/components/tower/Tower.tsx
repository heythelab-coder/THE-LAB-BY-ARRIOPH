"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createWorld, type Spot } from "@/lib/tower/world";
import { TOWER } from "@/content/tower";

export type TowerFloor = {
  id: string;
  href: string;
  title: string;
  need: string;
  summary: string;
  link: string;
  deliverables: string[];
};

/** Texte clair ou fonce, et couleur de la carte sur telephone : suit le ciel de chaque etage. */
const TONES: { theme: "dark" | "light"; card: string }[] = [
  { theme: "dark", card: "#2b1d97" },
  { theme: "dark", card: "#6326a8" },
  { theme: "light", card: "#ff9ccf" },
  { theme: "light", card: "#ffb070" },
  { theme: "dark", card: "#0b3a4a" },
  { theme: "light", card: "#8fe0cf" },
  { theme: "light", card: "#8fd3ff" },
];

/**
 * La page Services : une tour que l'on descend, un etage par expertise. Le
 * decor vit sur un canvas colle a l'ecran (lib/tower) ; les textes restent du
 * HTML ordinaire, et chaque geste existe aussi en bouton, donc au clavier.
 */
export default function Tower({ title, intro, deliverablesLabel, floors }: { title: string; intro: string; deliverablesLabel: string; floors: TowerFloor[] }) {
  const root = useRef<HTMLDivElement | null>(null);
  const view = useRef<HTMLCanvasElement | null>(null);
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  const [done, setDone] = useState<boolean[]>(() => floors.map(() => false));
  const [here, setHere] = useState(-1);

  useEffect(() => {
    const host = root.current, el = view.current;
    if (!host || !el) return;
    const w = (world.current = createWorld(el));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stages = [...host.querySelectorAll<HTMLElement>("[data-stage]")];
    const items = [...host.querySelectorAll<HTMLElement>("[data-floor]")];
    const ptr = { x: 0, y: 0, on: false };
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    let id = 0, last = 0, slow = 0, known = "", floor = -1, size = "";

    const measure = () => {
      const top = host.getBoundingClientRect();
      const spots: Spot[] = stages.map((stage) => {
        const r = stage.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top - top.top + r.height / 2, s: Math.min(r.width / 610, r.height / 640, 1.25) };
      });
      const next = JSON.stringify([spots, el.clientWidth, el.clientHeight, ratio]);
      if (next === size) return;
      size = next;
      const base = spots[spots.length - 1];
      w.layout(spots, base.y + 236 * base.s, top.height, ratio);
    };

    const tick = (now: number) => {
      const raw = last ? now - last : 16;
      last = now;
      const cam = el.getBoundingClientRect().top - host.getBoundingClientRect().top;
      w.frame(cam, Math.min(0.05, raw / 1000), reduced.matches, ptr);
      // Une machine qui peine recoit une image un peu moins fine.
      slow = raw > 26 && raw < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.5); slow = 0; measure(); }
      const state = w.plays.slice(1).map((p) => p.done);
      if (state.join() !== known) { known = state.join(); setDone(state); }
      const line = window.innerHeight * 0.55;
      const at = items.reduce((k, item, i) => (item.getBoundingClientRect().top < line ? i : k), -1);
      const seen = host.getBoundingClientRect().bottom > window.innerHeight * 0.8 ? at : -1;
      if (seen !== floor) { floor = seen; setHere(seen); }
      id = requestAnimationFrame(tick);
    };

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(host);
    sizes.observe(el);
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      last = 0;
      if (entry.isIntersecting) id = requestAnimationFrame(tick);
      else setHere((floor = -1));
    });
    sight.observe(host);
    // Les etages suivants se dessinent d'avance, un par un.
    let warm = window.setTimeout(function next() { if (w.warm()) warm = window.setTimeout(next, 120); }, 600);

    const cam = () => el.getBoundingClientRect().top - host.getBoundingClientRect().top;
    const place = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
    };
    const free = (e: Event) => !(e.target as HTMLElement).closest("a, button");
    const move = (e: PointerEvent) => {
      place(e);
      ptr.on = e.pointerType === "mouse" || e.buttons > 0;
      if (e.pointerType === "mouse") host.style.cursor = free(e) && w.hit(ptr.x, ptr.y, cam()) ? "pointer" : "";
    };
    const leave = () => { ptr.on = false; };
    const up = (e: PointerEvent) => { if (e.pointerType !== "mouse") ptr.on = false; };
    const click = (e: MouseEvent) => { if (free(e)) { place(e); w.tap(ptr.x, ptr.y, cam()); } };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    host.addEventListener("pointerup", up);
    host.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(warm);
      sizes.disconnect();
      sight.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("click", click);
    };
  }, []);

  const all = done.every(Boolean);

  return (
    <div ref={root} className="relative overflow-x-clip bg-[#17125e]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <canvas ref={view} className="sticky top-0 block h-[100lvh] w-full" />
      </div>

      <header data-theme="dark" className="relative text-paper">
        <div className="container-lab grid min-h-[100svh] items-center gap-2 pt-24 md:grid-cols-12 md:gap-8 md:pt-16">
          <div className="md:col-span-5">
            <h1 className="t-h1 whitespace-pre-line md:text-[clamp(2.6rem,4.5vw,4.6rem)]">{title}</h1>
            <p className="t-lead mt-6 max-w-[44ch] text-paper/85">{intro}</p>
            <a href={`#${floors[0].id}`} className="btn-solid mt-8">{TOWER.start} <span aria-hidden>↓</span></a>
            <p className="t-body mt-4 text-paper/75">{TOWER.hint}</p>
          </div>
          <div data-stage className="h-[94vw] max-h-[74svh] md:col-span-7 md:h-[80svh] md:max-h-none" />
        </div>
      </header>

      <ol>
        {floors.map((floor, i) => (
          <li
            key={floor.id}
            data-floor
            data-theme={TONES[i].theme}
            className="container-lab relative grid items-center gap-4 pb-6 pt-[24svh] text-paper md:min-h-[128svh] md:grid-cols-12 md:gap-8 md:py-[14svh]"
          >
            {/* L'ancre vise le milieu de l'etage, pas le haut de la section. */}
            <span id={floor.id} aria-hidden className="absolute top-[24svh] md:top-[calc(14svh+var(--nav-offset))]" />
            <div data-stage className={`h-[98vw] max-h-[76svh] touch-pan-y md:col-span-7 md:h-[84svh] md:max-h-none ${i % 2 ? "md:order-2" : ""}`} />
            <div
              style={{ "--card": TONES[i].card } as React.CSSProperties}
              className={`rounded-[22px] max-md:bg-[var(--card)] max-md:p-5 md:col-span-5 ${i % 2 ? "" : "md:pl-6"}`}
            >
              <h2 className="t-h3">
                <Link href={floor.href} className="group">
                  <span className="link-sweep">{floor.title}</span><span aria-hidden>{"\u00A0"}→</span>
                </Link>
              </h2>
              <p className="t-display mt-3 max-w-[15ch]">{floor.need}</p>
              <p className="t-prose mt-5 max-w-[48ch]">{floor.summary}</p>
              <p className="t-prose mt-3 max-w-[48ch] font-medium">{floor.link}</p>
              <div className="mt-6 min-h-[92px]" aria-live="polite">
                {done[i] ? (
                  <div className="tower-after max-w-[44ch]">
                    <p className="t-lead font-medium">{TOWER.floors[i].after}</p>
                    {"again" in TOWER.floors[i] && (
                      <a href={`#${floors[0].id}`} className="t-body mt-3 inline-block underline underline-offset-4">
                        {(TOWER.floors[i] as { again: string }).again} <span aria-hidden>↑</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <button type="button" className="btn-solid" onClick={() => world.current?.act(i + 1)}>{TOWER.floors[i].ask}</button>
                )}
              </div>
              <details className="tower-more mt-4 max-w-[48ch]">
                <summary className="t-body w-fit cursor-pointer font-medium underline underline-offset-4">{deliverablesLabel}</summary>
                <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {floor.deliverables.map((item) => <li key={item} className="t-body">{item}</li>)}
                </ul>
              </details>
            </div>
          </li>
        ))}
      </ol>

      <div data-theme="light" className="relative flex h-[54svh] items-end justify-center px-5 pb-[9svh] text-center text-paper md:h-[62svh]">
        {all && <p className="tower-after t-h2 max-w-[24ch] rounded-[20px] bg-ink px-6 py-4 font-medium">{TOWER.all}</p>}
      </div>

      {/* La guirlande : une lanterne par etage, allumee quand le geste est fait. */}
      <nav
        aria-label={TOWER.map}
        inert={here < 0}
        className={`fixed bottom-3 left-1/2 z-20 hidden -translate-x-1/2 transition-opacity duration-500 md:block ${here < 0 ? "opacity-0" : "opacity-100"}`}
      >
        <ul className="relative flex gap-2 rounded-full border-2 border-[#1b1033] bg-[#fff3df] px-3 py-1">
          {floors.map((floor, i) => (
            <li key={floor.id} className="relative">
              <a href={`#${floor.id}`} title={floor.title} aria-label={`${floor.title}${done[i] ? `, ${TOWER.lit}` : ""}`} aria-current={here === i ? "step" : undefined} className="block px-1 py-1.5">
                <svg viewBox="-16 -4 32 42" className={`h-8 w-6 transition-transform duration-500 ease-expo ${here === i ? "-translate-y-2 scale-[1.4]" : ""}`} stroke="#1b1033" strokeWidth="2.6" strokeLinejoin="round">
                  <path d="M-6 6Q-16 17-6 29H6Q16 17 6 6Z" className="transition-[fill] duration-700" fill={done[i] ? "#ffb93d" : "#b9aacb"} />
                  <path d="M0 7V28" strokeWidth="1.6" />
                  <path d="M-5 6 0-3 5 6ZM-7 28H7V33H-7Z" fill="#c9693f" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
