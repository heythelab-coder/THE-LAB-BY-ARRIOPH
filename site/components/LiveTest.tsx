"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import { loopInView } from "@/lib/gl";
import { learn, pick, shares } from "@/lib/learn";
import { notice } from "@/lib/visit";
import { drawFlower, drawRider, LOOKS, PETALS } from "@/lib/rider";
import type { Dictionary } from "@/content/dictionary";

const LANES = [
  { y: 0.2, from: "#0a5fd0", to: "#8fc1ff" },
  { y: 0.5, from: "#0c9a50", to: "#a6dc63" },
  { y: 0.8, from: "#8cc92f", to: "#ecf78f" },
];
const WIN = 0.8;
const LOSE = 0.22;

type Visitor = { lane: number; p: number; spin: number; look: number };
type Bloom = { lane: number; dx: number; dy: number; born: number; color: string };

/**
 * Une vraie boucle de test, en direct. Les visiteurs prennent trois routes ;
 * celle qui convertit s'elargit. Le visiteur du site peut changer ce que
 * veulent les clients et regarder le systeme reapprendre.
 *
 * C'est une simulation, et le bloc le dit : aucun chiffre n'est un resultat.
 */
export default function LiveTest({ dict }: { dict: Dictionary }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wanted, setWanted] = useState(1);
  const [parts, setParts] = useState([33, 33, 33]);
  const wantedRef = useRef(wanted);
  wantedRef.current = wanted;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !ctx) return;

    const estimates = [0.5, 0.5, 0.5];
    const widths = [1 / 3, 1 / 3, 1 / 3];
    const visitors: Visitor[] = [];
    const blooms: Bloom[] = [];
    let W = 1, H = 1, time = 0, next = 0, shown = 0, count = 0;

    // Quelques visiteurs d'avance : la boucle a deja commence quand on arrive.
    for (let i = 0; i < 24; i++) {
      const lane = pick(shares(estimates), Math.random());
      estimates[lane] = learn(estimates[lane], Math.random() < (lane === wantedRef.current ? WIN : LOSE));
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth || 1;
      H = host.clientHeight || 1;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** Trajet commun jusqu'a la fourche, puis la route choisie. */
    const point = (lane: number, p: number) => {
      const k = Math.max(0, Math.min(1, (p - 0.14) / 0.46));
      const s = k * k * (3 - 2 * k);
      const wave = Math.sin(p * 9 + lane * 2 + time * 0.25) * 0.012 * k;
      return { x: p * W, y: (0.5 + (LANES[lane].y - 0.5) * s + wave) * H };
    };

    const ribbon = (lane: number, width: number) => {
      ctx.beginPath();
      for (let n = 0; n <= 48; n++) {
        const at = point(lane, n / 48);
        ctx.lineTo(at.x, at.y);
      }
      ctx.lineWidth = width;
      ctx.stroke();
    };

    const frame = (_: number, dt: number) => {
      time += dt;
      const target = shares(estimates);
      const size = Math.max(22, Math.min(44, H * 0.085));

      if (time > next) {
        visitors.push({ lane: pick(target, Math.random()), p: -0.06, spin: 0, look: count++ % LOOKS.length });
        next = time + 0.42;
      }
      if (time - shown > 0.4) {
        shown = time;
        setParts(target.map((s) => Math.round(s * 100)));
      }

      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      // La route la plus large passe dessous, sinon elle recouvre les autres.
      const order = [0, 1, 2].sort((a, b) => widths[b] - widths[a]);
      for (const lane of order) {
        widths[lane] += (target[lane] - widths[lane]) * (1 - Math.exp(-dt * 1.6));
        const width = H * (0.035 + widths[lane] * 0.27);
        const paint = ctx.createLinearGradient(0, 0, W, 0);
        paint.addColorStop(0, "rgba(160,205,255,0)");
        paint.addColorStop(0.16, LANES[lane].to);
        paint.addColorStop(0.62, LANES[lane].from);
        paint.addColorStop(1, LANES[lane].to);
        ctx.strokeStyle = paint;
        ctx.globalAlpha = 0.22;
        ribbon(lane, width * 1.35);
        ctx.globalAlpha = 1;
        ribbon(lane, width);
      }

      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        const age = time - b.born;
        if (age > 9) {
          blooms.splice(i, 1);
          continue;
        }
        const base = point(b.lane, 0.84 + b.dx * 0.12);
        const grow = Math.min(1, age * 2.4) * Math.min(1, 9 - age);
        drawFlower(ctx, base.x, base.y + b.dy * H * 0.06 + 8, size * 0.5, grow, Math.sin(time * 1.4 + b.dx * 8) * 0.5, b.color);
      }

      for (let i = visitors.length - 1; i >= 0; i--) {
        const v = visitors[i];
        v.p += dt * 0.13;
        v.spin += dt * 7;
        if (v.p > 0.9) {
          const converted = Math.random() < (v.lane === wantedRef.current ? WIN : LOSE);
          estimates[v.lane] = learn(estimates[v.lane], converted);
          if (converted) {
            blooms.push({ lane: v.lane, dx: Math.random(), dy: Math.random() * 2 - 1, born: time, color: PETALS[count % PETALS.length] });
          }
          visitors.splice(i, 1);
          continue;
        }
        const at = point(v.lane, v.p);
        const ahead = point(v.lane, v.p + 0.01);
        ctx.globalAlpha = Math.min(1, (0.9 - v.p) * 12);
        drawRider(ctx, at.x, at.y + size * 0.2, size, Math.atan2(ahead.y - at.y, ahead.x - at.x), v.spin, LOOKS[v.look]);
        ctx.globalAlpha = 1;
      }
    };

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const stop = loopInView(host, frame);
    return () => {
      stop();
      sizes.disconnect();
    };
  }, []);

  const copy = dict.test;

  return (
    <section className="section container-lab max-w-[1200px]">
      <div className="mx-auto max-w-[720px] text-center">
        <RevealText as="h2" text={copy.title} className="t-display" stagger={40} />
        <Reveal delay={150}>
          <p className="t-lead mx-auto mt-5 max-w-[52ch] text-paper/60">{copy.body}</p>
        </Reveal>
      </div>

      <Reveal delay={200} className="mt-12 overflow-hidden rounded-[20px] border border-line bg-surface">
        <div ref={hostRef} aria-hidden className="relative h-[320px] md:h-[460px]">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>

        <div className="border-t border-line p-5 md:p-7">
          <p className="t-body font-medium">{copy.prompt}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {copy.routes.map((route, i) => (
              <button
                key={route}
                type="button"
                aria-pressed={wanted === i}
                onClick={(e) => {
                  setWanted(i);
                  if (i !== wanted) notice("test", { choice: route }, { el: e.currentTarget });
                }}
                className={`rounded-[12px] border p-4 text-left transition-colors duration-300 ${
                  wanted === i ? "border-paper bg-ink" : "border-line hover:border-paper/40"
                }`}
              >
                <span className="t-body flex items-baseline justify-between gap-3">
                  {route}
                  <span className="nums text-paper/60">{parts[i]} %</span>
                </span>
                <span className="mt-3 block h-[6px] overflow-hidden rounded-full bg-paper/10">
                  <span
                    className="block h-full origin-left rounded-full transition-transform duration-500 ease-expo"
                    style={{
                      transform: `scaleX(${parts[i] / 100})`,
                      background: `linear-gradient(90deg, ${LANES[i].from}, ${LANES[i].to})`,
                    }}
                  />
                </span>
              </button>
            ))}
          </div>
          <p className="t-meta mt-4 text-paper/55">{copy.note}</p>
        </div>
      </Reveal>
    </section>
  );
}
