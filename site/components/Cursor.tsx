"use client";

import { useEffect, useRef, useState } from "react";

/**
 * La souris du visiteur reste la sienne, partout. Seule exception : sur un
 * projet (`data-cursor="view"`), une pastille « View » prend sa place.
 * Rien sur ecran tactile, ni si le visiteur a demande moins d'animations.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;
    setEnabled(true);
    // La souris n'est masquee sur les projets qu'une fois la pastille montee.
    document.documentElement.dataset.cursor = "custom";
    return () => {
      delete document.documentElement.dataset.cursor;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      if (ref.current) ref.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };
    const onOver = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-cursor="view"]');
      setLabel(el?.getAttribute("data-cursor-label") ?? "");
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100]">
      <span className={`flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white text-[14px] font-medium text-black shadow-[0_6px_24px_rgb(0_0_0/0.16)] transition-[transform,opacity] duration-200 ease-out ${label ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
        {label}
      </span>
    </div>
  );
}
