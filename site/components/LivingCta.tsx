"use client";

import { useEffect, useRef } from "react";
import ActionLink from "./ActionLink";
import { hesitated, useVisit } from "@/lib/visit";
import { RULES } from "@/lib/rules";

/**
 * Le bouton principal, qui sent l'hesitation. Un survol prolonge sans clic (ou,
 * en fin de page, plusieurs secondes sans agir) et il propose un pas plus leger :
 * ecrire une question a un fondateur au lieu de reserver un appel.
 */
export default function LivingCta({ href, label, lighter, last = false }: { href: string; label: string; lighter: string; last?: boolean }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const since = useRef(0);
  const changed = useVisit((s) => s.button);

  useEffect(() => {
    const node = ref.current;
    if (!node || !last || changed) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(t);
        if (e.isIntersecting) t = window.setTimeout(() => {
          // Le pied de page peut recouvrir le bouton sans qu'il quitte l'ecran.
          const r = node.getBoundingClientRect();
          const seen = node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
          if (!document.hidden && seen) hesitated();
        }, RULES.facing * 1000);
      },
      { threshold: 1 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [last, changed]);

  return (
    <span
      ref={ref}
      className="inline-block"
      onPointerEnter={(e) => (since.current = e.pointerType === "mouse" ? Date.now() : 0)}
      onPointerLeave={() => {
        if (since.current && Date.now() - since.current > RULES.hover * 1000) hesitated();
        since.current = 0;
      }}
      onClick={() => (since.current = 0)}
    >
      <ActionLink key={String(changed)} href={changed ? "#founders" : href} label={changed ? lighter : label} withArrow className={changed ? "animate-fade-up" : ""} />
    </span>
  );
}
