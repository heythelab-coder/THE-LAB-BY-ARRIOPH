"use client";

import { useId, useState } from "react";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import type { Dictionary } from "@/content/dictionary";

/** FAQ en deux colonnes : titre a gauche, questions a droite. */
export default function Faq({ dict }: { dict: Dictionary }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className="section container-lab">
      <div className="grid gap-8 md:grid-cols-12">
        <RevealText as="h2" text={dict.faq.title} className="t-display md:col-span-4" stagger={40} />

        <div className="md:col-span-7 md:col-start-6">
          <Reveal delay={120}>
            {dict.faq.items.map((item, index) => {
              const isOpen = open === index;
              const panelId = `${baseId}-panel-${index}`;
              const buttonId = `${baseId}-button-${index}`;

              return (
                <div key={item.q} className="border-b border-line first:border-t">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-paper/80"
                    >
                      <span className="t-body font-medium">{item.q}</span>
                      <span
                        aria-hidden
                        className={`shrink-0 text-[20px] leading-none text-paper/60 transition-transform duration-300 ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      >
                        +
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    // `hidden` mettrait display:none et casserait l'animation.
                    // `inert` sort le panneau replie du focus et de l'arbre a11y
                    // tout en laissant la transition de hauteur se jouer.
                    inert={!isOpen}
                    className={`grid transition-all duration-500 ease-expo ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="t-prose max-w-[62ch] pb-6 text-paper/65">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
