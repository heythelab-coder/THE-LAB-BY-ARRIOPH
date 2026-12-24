"use client";

import { useEffect, useState } from "react";
import { isProfile, type Profile } from "@/content/profiles";

const KEY = "4lab-profile";
const EVENT = "4lab-profile";

/**
 * Profil du visiteur. Un lien de campagne `?for=ceo` l'emporte et est retenu ;
 * sinon on reprend le choix fait lors d'une visite precedente. Les composants
 * qui l'utilisent sont synchronises par un evenement de fenetre.
 */
export function useProfile(): [Profile | null, (p: Profile | null) => void] {
  const [profile, setState] = useState<Profile | null>(null);

  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("for");
    if (isProfile(fromUrl)) localStorage.setItem(KEY, fromUrl);
    const stored = localStorage.getItem(KEY);
    setState(isProfile(stored) ? stored : null);

    const sync = (e: Event) => setState((e as CustomEvent<Profile | null>).detail);
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const set = (p: Profile | null) => {
    if (p) localStorage.setItem(KEY, p);
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new CustomEvent(EVENT, { detail: p }));
  };

  return [profile, set];
}
