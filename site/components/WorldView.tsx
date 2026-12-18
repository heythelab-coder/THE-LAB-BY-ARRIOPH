"use client";

import { useEffect, useRef } from "react";
import { createPainter, loopInView } from "@/lib/gl";
import { butterfly } from "./worlds/butterfly";
import { flock } from "./worlds/flock";
import { pond } from "./worlds/pond";
import { sea } from "./worlds/sea";
import { sky } from "./worlds/sky";

const WORLDS = { sea, sky, flock, pond, butterfly };
export type WorldName = keyof typeof WORLDS;

/**
 * Le monde d'une page, ou d'une fin de page : un fond peint par shader, ses habitants sur un
 * canvas 2D. Chaque page a le sien ; l'accueil s'ouvre sur
 * son paysage et se ferme sur le papillon.
 * Ecoute la section parente, pour que le texte pose dessus ne bloque rien.
 */
export default function WorldView({ name, className = "" }: { name: WorldName; className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const root = host?.parentElement;
    if (!host || !root) return;

    const back = document.createElement("canvas");
    const front = document.createElement("canvas");
    for (const c of [back, front]) {
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      host.appendChild(c);
    }
    const ctx = front.getContext("2d");
    const painter = createPainter(back, WORLDS[name].fragment);
    const life = WORLDS[name].create();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 1, H = 1, dpr = 1, quality = 1, frames = 0, slow = 0;
    let time = 20;
    const ptr = { x: 0, y: 0, on: 0, vx: 0 };
    const aim = { x: 0, y: 0, on: 0 };

    const frame = (_: number, dt: number) => {
      if (!ctx) return;
      time += dt;
      const k = 1 - Math.exp(-dt * 6);
      const before = ptr.x;
      ptr.x += (aim.x - ptr.x) * k;
      ptr.y += (aim.y - ptr.y) * k;
      ptr.on += (aim.on - ptr.on) * k * 0.5;
      ptr.vx = dt ? (ptr.x - before) / dt : 0;

      if (painter) {
        const { gl, at } = painter;
        gl.uniform2f(at("uRes"), back.width, back.height);
        gl.uniform1f(at("uTime"), time);
        gl.uniform1f(at("uNight"), 0);
        gl.uniform3f(at("uPtr"), ptr.x / H, ptr.y / H, ptr.on);
        painter.draw();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      life.draw({ ctx, W, H, time, dt, ptr });

      frames++;
      if (dt > 0.03) slow++;
      if (frames === 60) {
        if (slow > 25 && quality > 0.4) {
          quality *= 0.7;
          resize();
        }
        frames = slow = 0;
      }
    };

    const resize = () => {
      W = host.clientWidth || 1;
      H = host.clientHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      front.width = W * dpr;
      front.height = H * dpr;
      const q = Math.min(dpr, 1.5) * quality;
      back.width = Math.max(1, Math.round(W * q));
      back.height = Math.max(1, Math.round(H * q));
      if (reduced) frame(0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      aim.x = e.clientX - rect.left;
      aim.y = e.clientY - rect.top;
      // Premiere entree : pas de trajet depuis le coin de l'ecran.
      if (ptr.on < 0.01) {
        ptr.x = aim.x;
        ptr.y = aim.y;
      }
      aim.on = aim.x >= 0 && aim.x <= W && aim.y >= 0 && aim.y <= H ? 1 : 0;
    };
    const onLeave = () => (aim.on = 0);
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      const rect = host.getBoundingClientRect();
      life.tap?.(e.clientX - rect.left, e.clientY - rect.top);
    };
    if (!reduced) {
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("pointerdown", onDown);
    }

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const stop = loopInView(host, frame);

    return () => {
      stop();
      sizes.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      painter?.dispose();
      back.remove();
      front.remove();
    };
  }, [name]);

  return <div ref={hostRef} aria-hidden className={`world-${name} overflow-hidden ${className}`} />;
}
