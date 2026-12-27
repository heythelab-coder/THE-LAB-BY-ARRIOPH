"use client";

import { useSyncExternalStore } from "react";
import { RULES } from "./rules";

/**
 * L'attention du site. Un seul observateur suit la visite d'une page a l'autre,
 * releve des gestes precis (un retour en arriere, une hesitation, une phrase
 * selectionnee) et en tire deux choses : une remarque, ou un changement reel de
 * la page. Tout reste dans le navigateur ; aucune remarque n'est inventee.
 */

export type NoteId = "focus" | "button" | "test" | "back" | "skim" | "select" | "away" | "services" | "article";
type Note = { id: NoteId; vars: Record<string, string> };
type Place = { id: string; label: string };
type Page = { kind: string; label: string; path: string };

type State = {
  /** Secondes actives : onglet visible, et un geste dans les 30 dernieres secondes. */
  seconds: number;
  sections: Record<string, number>;
  labels: Record<string, string>;
  total: number;
  /** Secondes passees sur chaque probleme de l'accueil. */
  needs: Record<string, number>;
  /** Probleme qui a le plus retenu le visiteur : la fin de page est reecrite autour de lui. */
  focus: string | null;
  /** Le visiteur a hesite sur le bouton principal : il a change. */
  button: boolean;
  pages: Page[];
  said: NoteId[];
  /** Ou s'etait arretee la visite precedente. */
  returning: Place | null;
  note: Note | null;
};

const EMPTY: State = {
  seconds: 0, sections: {}, labels: {}, total: 0, needs: {}, focus: null,
  button: false, pages: [], said: [], returning: null, note: null,
};

const SESSION = "4lab-visit";
const LAST = "4lab-last-place";

let state = EMPTY;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

/** Le selecteur doit rendre une valeur stable (primitive ou reference du store). */
export function useVisit<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
    () => select(EMPTY),
  );
}

let quiet = false; // une bulle ou le panneau est deja ouvert
let held = false; // le visiteur survole la remarque
let silence = RULES.gap;
let shownFor = 0;
let pending: Note[] = [];

export const setQuiet = (v: boolean) => void (quiet = v);
export const holdNote = (v: boolean) => void (held = v);
export const closeNote = () => {
  held = false;
  silence = 0;
  set({ note: null });
};

const say = (note: Note) => {
  shownFor = 0;
  set({ note, said: [...state.said, note.id] });
};

/** Souligne dans la page ce qui vient d'etre remarque. */
const mark = (el?: Element | null) => {
  if (!el) return;
  el.setAttribute("data-noticed", "");
  window.setTimeout(() => el.removeAttribute("data-noticed"), 3200);
};

/** Une remarque par type et par visite. Celles qui accompagnent un changement attendent leur tour, les autres passent. */
export function notice(id: NoteId, vars: Record<string, string> = {}, { wait = false, el }: { wait?: boolean; el?: Element | null } = {}) {
  if (state.said.includes(id) || pending.some((n) => n.id === id)) return;
  const free = !quiet && !state.note && silence >= RULES.gap;
  if (free) {
    say({ id, vars });
    mark(el);
  } else if (wait) pending.push({ id, vars });
}

export const hesitated = () => {
  if (state.button) return;
  set({ button: true });
  notice("button", {}, { wait: true });
};

export const clock = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`);

export function longestStop(s: State): string | null {
  // Tout le monde commence par l'ouverture : elle ne dit rien.
  const [top] = Object.entries(s.sections).filter(([id, t]) => id !== "top" && t >= RULES.read).sort((a, b) => b[1] - a[1]);
  return top?.[0] ?? null;
}
export const readCount = (s: State) => Object.values(s.sections).filter((t) => t >= RULES.read).length;

/** Efface tout ce que le navigateur a retenu de la visite, y compris les precedentes. */
export const REPORTED = "4lab-visit-report";
export function forget() {
  [SESSION, REPORTED].forEach((k) => sessionStorage.removeItem(k));
  localStorage.removeItem(LAST);
  pending = [];
  set(EMPTY);
}

/** Demarre l'observation ; rend de quoi l'arreter. */
export function observe(): () => void {
  try {
    const saved = sessionStorage.getItem(SESSION);
    const last = localStorage.getItem(LAST);
    if (saved) set({ ...EMPTY, ...JSON.parse(saved), note: null });
    else if (last) set({ returning: JSON.parse(last) });
  } catch {
    // Stockage bloque ou illisible : la visite commence simplement a zero.
  }

  let lastGesture = Date.now();
  let hiddenAt = 0;
  let current: string | null = null;
  let stay = 0;
  let cameBack = false;
  let fast = 0;
  let lastY = window.scrollY;
  let path = "";
  let onPage = 0;
  const leftAt = new Map<string, number>();

  const tick = () => {
    if (document.hidden) return;
    silence += 1;
    if (state.note && !held && ++shownFor >= RULES.note) closeNote();
    if (pending.length && !quiet && !state.note && silence >= RULES.gap) say(pending.shift()!);
    if (Date.now() - lastGesture > RULES.idle * 1000) return;

    const patch: Partial<State> = { seconds: state.seconds + 1 };
    if (path !== location.pathname) {
      // Un message parle de la page ou il est ne : il ne la suit pas ailleurs.
      if (path) {
        if (state.note) closeNote();
        pending = pending.filter((n) => n.id !== "focus");
      }
      path = location.pathname;
      onPage = 0;
      current = null;
      cameBack = false;
      lastY = window.scrollY;
    }
    onPage += 1;

    const line = window.innerHeight * 0.45;
    const under = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.top <= line && r.bottom > line;
    };

    // Pages interieures : chacune se declare avec data-visit.
    const page = document.querySelector<HTMLElement>("[data-visit]");
    if (page && onPage >= 2 && !state.pages.some((p) => p.path === path)) {
      patch.pages = [...state.pages, { kind: page.dataset.visit!, label: page.dataset.visitLabel ?? "", path }];
      const services = patch.pages.filter((p) => p.kind === "service");
      if (page.dataset.visit === "service" && services.length === 2) {
        notice("services", { first: services[0].label, second: services[1].label }, { wait: true });
      }
    }
    const article = document.querySelector("article");
    if (page?.dataset.visit === "article" && article && onPage >= RULES.article && !article.querySelector("[data-story]")) {
      const r = article.getBoundingClientRect();
      if (line > r.top + r.height * 0.6) notice("article", { time: clock(onPage) });
    }

    // Accueil : une page courte n'a pas de parcours a raconter.
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter][id]"));
    if (sections.length >= 5) {
      const el = sections.find(under);
      const id = el?.id ?? null;
      if (id !== current) {
        if (current) leftAt.set(current, state.seconds);
        // En quittant les problemes, on sait lequel l'a retenu.
        if (current === "needs") {
          const [top] = Object.entries(state.needs).sort((a, b) => b[1] - a[1]);
          if (top && top[1] >= RULES.need) {
            patch.focus = top[0];
            const q = document.querySelector(`[data-need="${top[0]}"] h3`)?.textContent ?? "";
            notice("focus", { problem: q }, { wait: true });
          }
        }
        cameBack = !!id && id !== "top" && (state.sections[id] ?? 0) >= RULES.known && state.seconds - (leftAt.get(id) ?? Infinity) >= RULES.left;
        current = id;
        stay = 0;
      }
      if (el && id) {
        stay += 1;
        const label = el.dataset.chapter ?? "";
        patch.sections = { ...state.sections, [id]: (state.sections[id] ?? 0) + 1 };
        patch.labels = { ...state.labels, [id]: label };
        patch.total = sections.length;
        if (cameBack && stay >= 3) notice("back", { section: label }, { el: el.querySelector("h2") });
        if (id !== "top" && patch.sections[id] >= RULES.read) localStorage.setItem(LAST, JSON.stringify({ id, label }));
      }
      const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-need]"));
      const row = rows.find((r) => r.matches(":hover")) ?? rows.find(under);
      if (row && id === "needs") {
        const need = row.dataset.need!;
        patch.needs = { ...state.needs, [need]: (state.needs[need] ?? 0) + 1 };
      }

      fast = window.scrollY - lastY > window.innerHeight * 0.9 ? fast + 1 : 0;
      if (fast >= RULES.skim) notice("skim");
    }
    lastY = window.scrollY;

    set(patch);
    try {
      sessionStorage.setItem(SESSION, JSON.stringify(state));
    } catch {
      // Sans stockage, la memoire s'arrete a la page.
    }
  };

  const gesture = () => (lastGesture = Date.now());
  const onVisibility = () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }
    gesture();
    const away = Math.round((Date.now() - hiddenAt) / 1000);
    if (hiddenAt && away >= RULES.away && current && state.labels[current]) {
      notice("away", { time: clock(away), section: state.labels[current] });
    }
  };
  const onSelect = () => {
    const sel = window.getSelection();
    const text = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
    const host = sel?.anchorNode?.parentElement;
    if (text.length < RULES.selection || !host?.closest("main") || host.closest("form")) return;
    notice("select", { text: text.length > 64 ? `${text.slice(0, 60).replace(/[\s,;:.]+\S*$/, "")}…` : text.replace(/[.,;:]$/, "") });
  };

  const events = ["scroll", "pointermove", "pointerdown", "keydown", "touchmove"] as const;
  events.forEach((e) => window.addEventListener(e, gesture, { passive: true }));
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("pointerup", onSelect);
  const timer = window.setInterval(tick, 1000);
  return () => {
    window.clearInterval(timer);
    events.forEach((e) => window.removeEventListener(e, gesture));
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("pointerup", onSelect);
  };
}
