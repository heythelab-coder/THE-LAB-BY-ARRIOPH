"use client";

import { useState } from "react";
import ActionLink from "./ActionLink";
import Landscape from "./Landscape";
import RevealText from "./RevealText";
import Reveal from "./Reveal";
import type { Dictionary, Locale } from "@/content/dictionary";

export default function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [learned, setLearned] = useState(0);

  return (
    <section
      id="top"
      data-chapter={dict.chapters.opening}
      className="relative flex min-h-[max(100svh,680px)] flex-col justify-end overflow-hidden"
    >
      {/* Le paysage se fond dans la page par un masque, pas par un voile : il
          suit donc les deux themes sans condition. */}
      <Landscape
        interactive
        onLearn={setLearned}
        className="landscape-fade absolute inset-x-0 top-0 h-[76svh] min-h-[500px]"
      />

      <div className="container-lab relative z-10 flex flex-col items-center pb-14 text-center md:pb-16">
        <RevealText as="h1" text={dict.hero.title} className="t-h1" stagger={55} delay={120} />

        <Reveal delay={500} className="mt-5">
          <p className="t-lead mx-auto max-w-[54ch] text-paper/70">{dict.hero.subtitle}</p>
        </Reveal>

        <Reveal delay={620} className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ActionLink href={`/${locale}/contact`} label={dict.hero.primary} withArrow />
          <ActionLink href="#method" label={dict.hero.secondary} variant="ghost" />
        </Reveal>

        {/* Le compteur dit la verite : c'est le nombre de fleurs que les gestes
            du visiteur ont fait pousser. */}
        <p className="t-meta nums mt-6 text-paper/60">
          {learned === 0
            ? dict.hero.learnIdle
            : (learned === 1 ? dict.hero.learnOne : dict.hero.learnMany).replace("{n}", String(learned))}
        </p>
      </div>
    </section>
  );
}
