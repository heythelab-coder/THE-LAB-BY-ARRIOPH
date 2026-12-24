import { useEffect, useRef } from "react";
import { loopInView } from "@/lib/gl";

export type Frame = { ctx: CanvasRenderingContext2D; w: number; h: number; t: number; dt: number };

/** Un canvas 2D net, a la taille de son parent, qui ne tourne que lorsqu'il est a l'ecran. */
export function useScene(draw: (f: Frame) => void) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let w = 1, h = 1, t = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    const stop = loopInView(el, (_, dt) => {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      latest.current({ ctx, w, h, t, dt });
    });
    return () => {
      stop();
      sizes.disconnect();
    };
  }, []);
  return canvas;
}

export const ease = (from: number, to: number, dt: number, speed = 4) => from + (to - from) * (1 - Math.exp(-dt * speed));
