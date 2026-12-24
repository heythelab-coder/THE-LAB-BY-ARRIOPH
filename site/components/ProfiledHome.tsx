"use client";

import { useEffect, useMemo, useState } from "react";
import Hero from "./Hero";
import Approach from "./Approach";
import Clients from "./Clients";
import LiveTest from "./LiveTest";
import Needs from "./Needs";
import Partnerships from "./Partnerships";
import Work from "./Work";
import Quote from "./Quote";
import ClosingCta from "./ClosingCta";
import StepAccordion from "./StepAccordion";
import { PROFILE_COPY, PROFILE_UI, type Profile } from "@/content/profiles";
import { useProfile } from "@/lib/profile";
import { useVisit } from "@/lib/visit";
import type { Dictionary, Locale } from "@/content/dictionary";

/**
 * L'accueil, raconte au profil choisi. Le texte general est rendu cote serveur
 * (c'est lui que Google lit) ; le profil, connu seulement dans le navigateur,
 * reecrit ensuite les titres, l'ordre des problemes et le partenariat mis en avant.
 */
function forProfile(dict: Dictionary, profile: Profile | null): Dictionary {
  if (!profile) return dict;
  const h = PROFILE_COPY[profile].home;
  const rank = (id: string) => h.needs.order.indexOf(id);
  const models = [...dict.partnerships.models];
  models.unshift(...models.splice(h.partnerships.recommended, 1));
  return {
    ...dict,
    approach: { ...dict.approach, ...h.approach },
    test: { ...dict.test, ...h.test },
    needs: { ...dict.needs, title: h.needs.title, items: [...dict.needs.items].sort((a, b) => rank(a.id) - rank(b.id)) },
    partnerships: { ...dict.partnerships, title: h.partnerships.title, models },
    cta: { ...dict.cta, ...h.cta },
  };
}

export default function ProfiledHome({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [profile] = useProfile();
  // Le profil affiche suit le profil choisi apres un court fondu, pour que le
  // changement se lise comme un changement de decor et non comme un saut.
  const [shown, setShown] = useState<Profile | null>(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (profile === shown) return;
    setFading(true);
    const t = window.setTimeout(() => {
      setShown(profile);
      setFading(false);
    }, 280);
    return () => window.clearTimeout(t);
  }, [profile, shown]);

  // La fin de page suit le probleme qui a retenu le visiteur : elle passe avant le profil.
  const focus = useVisit((s) => s.focus);
  const d = useMemo(() => {
    const base = forProfile(dict, shown);
    const title = focus && dict.cta.focus[focus];
    return title ? { ...base, cta: { ...base.cta, title, body: dict.cta.focusBody } } : base;
  }, [dict, shown, focus]);

  return (
    <>
      <Hero dict={dict} locale={locale} />
      <div className={`transition-opacity duration-300 ease-out ${fading ? "opacity-0" : "opacity-100"}`}>
        <Clients dict={d} lang={locale} />
        <Approach dict={d} />
        <LiveTest dict={d} />
        <Needs dict={d} locale={locale} />
        <StepAccordion dict={d} />
        <Partnerships dict={d} locale={locale} badge={shown ? PROFILE_UI.recommended : undefined} />
        <Work dict={d} locale={locale} />
        <Quote dict={d} />
        <ClosingCta dict={d} locale={locale} />
      </div>
    </>
  );
}
