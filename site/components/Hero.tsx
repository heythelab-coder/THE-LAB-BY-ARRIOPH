"use client";

import { useState } from "react";
import ActionLink from "./ActionLink";
import LivingCta from "./LivingCta";
import Landscape, { MEADOW } from "./Landscape";
import RevealText from "./RevealText";
import Reveal from "./Reveal";
import type { Dictionary, Locale } from "@/content/dictionary";
import { PROFILES, PROFILE_COPY, PROFILE_UI } from "@/content/profiles";
import { useProfile } from "@/lib/profile";
import { useVisit } from "@/lib/visit";

export default function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [learned, setLearned] = useState(0);
  const [profile, setProfile] = useProfile();
  const returning = useVisit((s) => s.returning);
  // Sans profil (et toujours cote serveur) : l'accroche generale, celle que Google indexe.
  const copy = profile ? PROFILE_COPY[profile].hero : dict.hero;

  return (
    <section
      id="top"
      data-chapter={dict.chapters.opening}
      className="relative flex min-h-[max(100svh,680px)] flex-col justify-end overflow-hidden"
    >
      {/* Le paysage se fond dans la page par un masque, pas par un voile : il
          suit donc les deux themes sans condition. */}
      <Landscape
        scene={profile ? PROFILE_COPY[profile].scene : MEADOW}
        interactive
        onLearn={setLearned}
        className="landscape-fade absolute inset-x-0 top-0 h-[76svh] min-h-[500px]"
      />

      <div className="container-lab relative z-10 flex flex-col items-center pb-14 text-center md:pb-16">
        <RevealText key={profile ?? "all"} as="h1" text={copy.title} className="t-h1" stagger={55} delay={120} />

        <Reveal delay={500} className="mt-5">
          <p className="t-lead mx-auto max-w-[54ch] text-paper/70">{copy.subtitle}</p>
        </Reveal>

        <div role="group" aria-label={PROFILE_UI.chooser} className="t-meta mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-paper/60">{PROFILE_UI.chooser}</span>
          {PROFILES.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={profile === p}
              onClick={() => setProfile(profile === p ? null : p)}
              className={`rounded-full border px-3 py-1.5 transition-colors ${
                profile === p ? "border-paper bg-paper text-ink" : "border-line hover:border-paper/50"
              }`}
            >
              {PROFILE_COPY[p].label}
            </button>
          ))}
        </div>

        <Reveal delay={620} className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <LivingCta href={`/${locale}/contact`} label={dict.hero.primary} lighter={dict.cta.lighter} />
          <ActionLink href="#method" label={dict.hero.secondary} variant="ghost" />
        </Reveal>

        {/* Le compteur dit la verite : c'est le nombre de fleurs que les gestes
            du visiteur ont fait pousser. */}
        <p className="t-meta nums mt-6 text-paper/60">
          {learned === 0 && returning ? (
            <>
              {dict.hero.back.replace("{section}", returning.label)}{" "}
              <a href={`#${returning.id}`} className="font-medium text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-paper">
                {dict.hero.backLink}
              </a>
            </>
          ) : learned === 0
            ? dict.hero.learnIdle
            : (learned === 1 ? dict.hero.learnOne : dict.hero.learnMany).replace("{n}", String(learned))}
        </p>
      </div>
    </section>
  );
}
