"use client";

import { useState } from "react";
import Landscape, { type Scene } from "./Landscape";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import type { Dictionary } from "@/content/dictionary";

/**
 * Un seul paysage pour les quatre etapes : il passe d'un etat a l'autre, de la
 * brume bleue du debut a la prairie en fleurs. On voit le terrain changer au
 * lieu de tourner quatre illustrations.
 */
const SCENES: Scene[] = [
  { top: 0.52, bottom: 1.02, amp: 0.65, hue: -0.5, riders: 1, flowers: 0 },
  { top: 0.28, bottom: 1.02, amp: 1.5, hue: 0.05, riders: 7, flowers: 18 },
  { top: 0.42, bottom: 1.02, amp: 1.15, hue: 0.22, riders: 9, flowers: 40 },
  { top: 0.34, bottom: 1, amp: 0.95, hue: 0.4, riders: 10, flowers: 70 },
];

/** Ouverture au survol sur pointeur fin, au clic et au clavier partout. */
export default function StepAccordion({ dict }: { dict: Dictionary }) {
  const [open, setOpen] = useState(0);
  const steps = dict.process.steps;

  return (
    <section id="method" data-chapter={dict.chapters.method} className="section container-lab max-w-[1200px]">
      <RevealText as="h2" text={dict.process.title} className="t-display mb-12 max-w-[22ch]" stagger={40} />

      <div className="grid gap-8 md:grid-cols-12 md:gap-12">
        <Reveal className="relative h-[300px] overflow-hidden rounded-[20px] md:order-2 md:col-span-7 md:h-[560px]">
          <Landscape interactive seed={4} scene={SCENES[open]} className="absolute inset-0" />
        </Reveal>

        <ol className="flex flex-col justify-center md:col-span-5">
          {steps.map((step, index) => {
            const isOpen = open === index;
            return (
              <li key={step.title} className="border-b border-line first:border-t">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(index)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(index)}
                  onFocus={() => setOpen(index)}
                  className={`t-h3 block w-full py-5 text-left transition-colors duration-300 ${
                    isOpen ? "text-paper" : "text-paper/55 hover:text-paper"
                  }`}
                >
                  {step.title}
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-expo ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="t-prose max-w-[46ch] pb-6 text-paper/65">{step.body}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
