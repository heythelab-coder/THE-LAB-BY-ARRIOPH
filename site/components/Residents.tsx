"use client";

import { useEffect, useRef } from "react";
import { useScene } from "./signals/useScene";
import { folk, ROBES, star, TAU } from "@/lib/tower/ink";
import { drawShop, type Look } from "@/lib/tower/shop";

const LOOK: Look = [0, 0, 0, 0, 0];
const POP = [0, 0, 0, 0, 0];
const KEPT = [true, true, true, true, true, true, true, true];
// La barre du logotype est leur rue : x0..x1, a la hauteur BAR (unites du trace, 904 de large).
const BAR = 209, X0 = 40, X1 = 868;

/**
 * Les habitants des pages Services et Approche se promenent sur le logotype.
 * Ils saluent quand la souris approche et sautent quand on clique.
 */
export default function Residents() {
  const ptr = useRef({ x: -999, y: -999, jump: 0 });
  const walk = useRef(Array.from({ length: 5 }, (_, i) => ({ x: 90 + i * 165, dir: i % 2 ? -1 : 1, v: 17 + ((i * 7) % 11) })));
  const cart = useRef({ x: 330, dir: 1, roll: 0 });

  const canvas = useScene(({ ctx: c, w, h, t, dt }) => {
    const s = w / 904, top = h - 313 * s, p = ptr.current;
    // Sur telephone les lettres sont petites : les habitants le sont moins.
    const size = Math.max(50, 30 / s);
    const mx = (p.x - 0) / s, my = (p.y - top) / s;
    p.jump = Math.max(0, p.jump - dt * 1.6);
    c.save();
    c.translate(0, top);
    c.scale(s, s);

    const k = (size / 50) * 0.34, car = cart.current;
    const calm = Math.abs(mx - car.x) < 60 && my > 60 && my < 240;
    if (!calm) { car.x += car.dir * dt * 26; car.roll += (car.dir * dt * 26) / (24 * k); }
    if (car.x > X1 - 50) car.dir = -1;
    if (car.x < X0 + 50) car.dir = 1;
    c.save();
    c.translate(car.x, BAR);
    c.scale(k * car.dir, k);
    drawShop(c, LOOK, POP, car.roll * car.dir, t, KEPT, calm ? 0 : 0.5);
    c.restore();

    walk.current.forEach((f, i) => {
      const near = Math.abs(mx - f.x) < size * 0.9 && my > 60 && my < 260;
      if (!near) f.x += f.dir * f.v * dt;
      if (f.x > X1) f.dir = -1;
      if (f.x < X0) f.dir = 1;
      const hop = p.jump ? Math.abs(Math.sin(p.jump * Math.PI * 2 + i * 0.5)) * size * 0.6 * p.jump : 0;
      folk(c, f.x, BAR - hop, size, ROBES[i], near ? { dir: mx > f.x ? 1 : -1, arm: 2.4 + Math.sin(t * 9) * 0.35, happy: t * 5 } : { step: t * 7 + i, dir: f.dir, carry: i === 2 ? "#ffd23f" : undefined });
    });
    // Deux qui regardent d'en haut, assis sur le L et sur le b.
    folk(c, 259, 9, size, ROBES[5], { sit: true, dir: 1, arm: 1.6 + Math.sin(t * 2) * 0.4 });
    folk(c, 687, 2, size, ROBES[1], { sit: true, dir: -1, arm: p.jump ? 2.6 : 0.3 });
    if (p.jump) for (let i = 0; i < 8; i++) star(c, mx + Math.cos((i / 8) * TAU) * (1 - p.jump) * 70, my + Math.sin((i / 8) * TAU) * (1 - p.jump) * 70, 9 * p.jump, ["#ff5d8f", "#ffb400", "#0c9a8a", "#6a45d8"][i % 4], t);
    c.restore();
  });

  useEffect(() => {
    const host = canvas.current?.parentElement;
    if (!host) return;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      ptr.current.x = e.clientX - r.left;
      ptr.current.y = e.clientY - r.top;
    };
    const down = (e: PointerEvent) => { move(e); ptr.current.jump = 1; };
    const leave = () => { ptr.current.x = -999; };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
    };
  }, [canvas]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
