"use client";

import Image from "next/image";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { joinNewsletter } from "@/app/actions/community";
import { CONTACT } from "@/content/site";
import type { Dictionary, Locale } from "@/content/dictionary";
import { useProfile } from "@/lib/profile";
import { clock, closeNote, holdNote, longestStop, observe, readCount, REPORTED, setQuiet, useVisit } from "@/lib/visit";
import { RULES } from "@/lib/rules";

const SEEN = "4lab-concierge";


/**
 * Portrait rond. Les photos sont detourees : sans fond, le cercle n'a pas de
 * bord et la tete flotte. Un fond clair et un cadrage sur le visage le referment.
 */
function Face({ src, size, alt = "", className = "" }: { src: string; size: number; alt?: string; className?: string }) {
  return (
    <span
      className={`relative block overflow-hidden rounded-full bg-gradient-to-b from-[#dfe9fb] to-[#c9d8f2] ${className}`}
      style={{ width: size, height: size }}
    >
      <Image src={src} alt={alt} fill sizes={`${size * 2}px`} className="scale-[1.35] object-cover object-[50%_18%]" style={{ transformOrigin: "50% 22%" }} />
    </span>
  );
}

/**
 * Les deux fondateurs, a portee de clic, comme une fenetre de discussion.
 *
 * Apres quelques sections lues, la bulle montre au visiteur les mesures de sa
 * propre visite et le test que nous en tirerions : la methode, sur lui, en direct.
 *
 * Trois secondes apres l'arrivee, une bulle les presente ; une fois fermee, il
 * ne reste qu'un petit bouton rond. Ouvert, le panneau propose de joindre
 * directement la personne qui correspond au besoin (la marque ou le business),
 * ou, pour qui ne veut pas encore parler, la newsletter.
 */
export default function Concierge({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const c = dict.concierge;
  const [profile] = useProfile();
  const [ready, setReady] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [open, setOpen] = useState(false);
  const [news, subscribe, sending] = useActionState(joinNewsletter, { status: "idle" });
  const [report, setReport] = useState(false);
  // La plupart des visites sont courtes : le bilan arrive des vingt secondes, apres deux sections lues.
  const enough = useVisit((s) => s.seconds >= RULES.report && readCount(s) >= RULES.reportRead && !!longestStop(s));

  useEffect(observe, []);
  // Juste avant le bilan, les remarques se taisent : il ne doit pas attendre derriere elles.
  const due = useVisit((s) => s.total >= 5 && s.seconds >= 11 && s.seconds < 30);
  useEffect(() => {
    setQuiet(open || report || bubble || (due && !sessionStorage.getItem(REPORTED)));
  }, [open, report, bubble, due]);

  // Une seule fois par session : le bilan, avec les chiffres du visiteur.
  const noting = useVisit((s) => !!s.note);
  useEffect(() => {
    if (!enough || open || report || noting || sessionStorage.getItem(REPORTED)) return;
    if (document.querySelectorAll("[data-chapter][id]").length < 5) return;
    sessionStorage.setItem(REPORTED, "1");
    setBubble(false);
    setReport(true);
  }, [enough, open, report, noting]);

  // Tout lien vers #founders, ou qu'il soit dans le site, ouvre le panneau.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.('a[href="#founders"]')) return;
      e.preventDefault();
      e.stopPropagation();
      closeNote();
      setBubble(false);
      setReport(false);
      setReady(true);
      setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // L'accueil se retire de lui-meme : il laisse la place aux remarques.
  useEffect(() => {
    if (!bubble) return;
    const t = window.setTimeout(() => {
      localStorage.setItem(SEEN, "1");
      setBubble(false);
    }, 7000);
    return () => window.clearTimeout(t);
  }, [bubble]);

  useEffect(() => {
    const seen = localStorage.getItem(SEEN);
    const t = window.setTimeout(() => {
      setReady(true);
      // Un recit anime ([data-story]) se regarde sans rien par-dessus.
      if (!seen && !document.querySelector("[data-story]")) setBubble(true);
    }, 3000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const dismiss = () => {
    localStorage.setItem(SEEN, "1");
    setBubble(false);
  };
  const toggle = () => {
    dismiss();
    setReport(false);
    closeNote();
    setOpen((o) => !o);
  };

  if (!ready) return null;

  const avatars = (size: number) => (
    <span className="relative flex -space-x-3">
      {c.people.map((p) => (
        <Face key={p.name} src={p.photo} size={size} className="ring-2 ring-white" />
      ))}
      {/* En ligne : le point se pose sur la derniere photo, comme dans une messagerie. */}
      <span aria-hidden className="absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-white">
        <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#2fd27a]/60 motion-reduce:hidden" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#2fd27a]" />
      </span>
    </span>
  );

  return (
    <div className="fixed bottom-4 right-4 z-[65] flex flex-col items-end gap-3 text-[#0e121c] md:bottom-6 md:right-6">
      {open && (
        <section
          role="dialog"
          aria-label={c.title}
          className="w-[calc(100vw-32px)] max-w-[380px] origin-bottom-right animate-fade-up overflow-hidden rounded-[20px] bg-white shadow-[0_24px_70px_-18px_rgba(14,18,28,0.35)] ring-1 ring-[#0e121c]/5"
        >
          <header className="relative px-5 pb-4 pt-5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={c.close}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-[#0e121c]/45 hover:bg-[#0e121c]/5 hover:text-[#0e121c]"
            >
              ✕
            </button>
            <h2 className="pr-8 text-[1.25rem] leading-tight tracking-[-0.03em]">{c.title}</h2>
            <p className="mt-1.5 text-[14px] leading-[1.5] text-[#0e121c]/60">{c.body}</p>
          </header>

          <ul className="space-y-2.5 px-3">
            {c.people.map((p) => {
              return (
                <li key={p.name} className="rounded-[14px] bg-[#0e121c]/[0.035] p-3">
                  <div className="flex items-center gap-3">
                    <Face src={p.photo} size={52} alt={p.name} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#0e121c]/45">{p.topic}</p>
                      <p className="text-[15px] font-medium tracking-[-0.01em]">{p.name}</p>
                      <p className="text-[13px] leading-snug text-[#0e121c]/60">{p.line}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={`/${lang}/contact`}
                      className="group rounded-[12px] bg-white p-3 ring-1 ring-[#0e121c]/10 transition hover:ring-[#0e121c]/30"
                    >
                      <span className="flex items-center gap-1.5 text-[13px] font-medium">
                        <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current stroke-[1.6]">
                          <rect x="2" y="3" width="12" height="11" rx="2" />
                          <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" />
                        </svg>
                        {c.book.label}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-[#0e121c]/55">{c.book.note}</span>
                    </a>
                    <a
                      href={`mailto:${p.email}?subject=${encodeURIComponent(`Quick question for ${p.name}`)}`}
                      className="flex items-center rounded-[12px] bg-white p-3 ring-1 ring-[#0e121c]/10 transition hover:ring-[#0e121c]/30"
                    >
                      <span className="flex items-center gap-1.5 text-[13px] font-medium">
                        <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-[#1fb866]">
                          <path d="M9.2 1 3 9h4.3L6.6 15 13 6.8H8.6z" />
                        </svg>
                        {c.quick.label}
                      </span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 border-t border-[#0e121c]/[0.07] px-5 pb-5 pt-4">
            <p className="text-[14px] font-medium tracking-[-0.01em]">{c.newsTitle}</p>
            <p className="mt-1 text-[13px] leading-[1.5] text-[#0e121c]/60">{c.newsBody}</p>
            {news.status === "success" ? (
              <p role="status" className="mt-3 text-[13px] text-[#0e121c]/80">{c.newsDone}</p>
            ) : (
              <form action={subscribe} className="mt-3 flex flex-wrap gap-2">
                <label className="min-w-0 flex-1">
                  <span className="sr-only">{c.newsEmail}</span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={c.newsEmail}
                    className="w-full rounded-full bg-[#0e121c]/[0.05] px-4 py-2 text-[16px] placeholder:text-[#0e121c]/40 focus:bg-[#0e121c]/[0.08] focus:outline-none md:text-[14px]"
                  />
                </label>
                <button type="submit" disabled={sending} className="rounded-full bg-[#0e121c] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0e121c]/85 disabled:opacity-60">
                  {c.newsSubmit}
                </button>
                {news.error && (
                  <p role="alert" className="w-full text-[13px] leading-[1.5] text-[#0e121c]/80">
                    {c.newsErrors[news.error]}
                    {news.error === "other" && <> <a className="underline" href={`mailto:${CONTACT.email}?subject=The%20Second%20Look`}>{CONTACT.email}</a></>}
                  </p>
                )}
              </form>
            )}
          </div>
        </section>
      )}

      {report && !open && <VisitReport c={c} lang={lang} onClose={() => setReport(false)} onAsk={toggle} />}
      {!report && !bubble && !open && <LiveNote c={c} lang={lang} />}
      {bubble && !open && (
        <Message c={c} lang={lang} from={profile === "ceo" ? 1 : 0} onClose={dismiss}>
          <button type="button" onClick={toggle} className="text-left">
            {c.greeting[profile ?? "all"]}
          </button>
        </Message>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={c.open}
        className="flex animate-fade-up items-center gap-2 rounded-full bg-white p-1.5 pr-4 shadow-[0_14px_40px_-12px_rgba(14,18,28,0.4)] ring-1 ring-[#0e121c]/5 transition-transform hover:scale-[1.03]"
      >
        {avatars(36)}
        <span className="text-[14px] font-medium tracking-[-0.01em]">
          {open ? c.close : c.open}
        </span>
      </button>
    </div>
  );
}

type Copy = Dictionary["concierge"];

/**
 * Un message d'un des deux fondateurs, comme une notification de telephone :
 * portrait, nom, « now ». Il ecrit un instant, puis la phrase arrive. Les
 * messages sont declenches par le site : une mention discrete le dit.
 */
function Message({ c, lang, from, onClose, onHold, action, children }: { c: Copy; lang: Locale; from: number; onClose: () => void; onHold?: (v: boolean) => void; action?: ReactNode; children: ReactNode }) {
  const [typing, setTyping] = useState(true);
  const person = c.people[from];
  useEffect(() => {
    const t = window.setTimeout(() => setTyping(false), 1100);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section
      aria-label={person.name}
      onPointerEnter={() => onHold?.(true)}
      onPointerLeave={() => onHold?.(false)}
      onFocus={() => onHold?.(true)}
      onBlur={() => onHold?.(false)}
      className="message-in relative flex w-[calc(100vw-32px)] max-w-[390px] gap-3 rounded-[20px] bg-white/95 p-3.5 pr-4 shadow-[0_18px_50px_-14px_rgba(14,18,28,0.38)] ring-1 ring-[#0e121c]/5 backdrop-blur-xl"
    >
      <span className="relative h-[48px] w-[48px] shrink-0">
        <Face src={person.photo} size={48} />
        <span aria-hidden className="absolute bottom-0 right-0 h-[14px] w-[14px] rounded-full border-[2.5px] border-white bg-[#2fd27a]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="pr-7 text-[15px] font-semibold leading-tight tracking-[-0.01em]">{person.name}</p>
        <p className="mt-0.5 text-[13px] leading-tight text-[#0e121c]/75">{c.role}</p>
        <div role="status" className="mt-2 text-[15px] leading-[1.45] tracking-[-0.01em] text-[#0e121c]/85">
          {typing ? (
            <span aria-hidden className="typing flex h-[20px] items-center gap-1">
              <i /><i /><i />
            </span>
          ) : (
            <div className="message-text">
              {children}
            </div>
          )}
        </div>
        {!typing && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {action}
            <a href={`/${lang}/signals`} onClick={onClose} className="rounded-full border border-[#0e121c]/25 px-4 py-2.5 text-[14px] font-medium leading-none text-[#0e121c] transition-colors hover:border-[#0e121c]">
              {c.why}
            </a>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={c.close}
        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-[11px] text-[#0e121c]/50 hover:bg-[#0e121c]/5 hover:text-[#0e121c]"
      >
        ✕
      </button>
    </section>
  );
}

const SOLID = "rounded-full bg-[#0e121c] px-4 py-2.5 text-[14px] font-medium leading-none text-white transition-colors hover:bg-[#0e121c]/85";

/** Une remarque de l'observateur, dite par celui des deux que le sujet concerne. */
function LiveNote({ c, lang }: { c: Copy; lang: Locale }) {
  const note = useVisit((s) => s.note);
  if (!note) return null;
  const { from, text, action, href } = c.notes[note.id];

  return (
    <Message
      key={note.id}
      c={c}
      lang={lang}
      from={from}
      onClose={closeNote}
      onHold={holdNote}
      action={action && href && <a href={href} onClick={() => closeNote()} className={SOLID}>{action}</a>}
    >
      <p>{text.replace(/\{(\w+)\}/g, (_, k) => note.vars[k] ?? "")}</p>
    </Message>
  );
}

/** Le bilan de la visite. Il compte encore pendant qu'on le lit, puis se retire. */
function VisitReport({ c, lang, onClose, onAsk }: { c: Copy; lang: Locale; onClose: () => void; onAsk: () => void }) {
  const copy = c.visit;
  const visit = useVisit((s) => s);
  const [held, setHeld] = useState(false);
  const longest = longestStop(visit);

  useEffect(() => {
    if (held) return;
    const t = window.setTimeout(onClose, 16000);
    return () => window.clearTimeout(t);
    // onClose change a chaque rendu ; seul le survol doit relancer le compte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [held]);

  if (!longest) return null;
  const changes = [visit.focus && copy.changes.focus, visit.button && copy.changes.button].filter(Boolean);

  return (
    <Message c={c} lang={lang} from={1} onClose={onClose} onHold={setHeld} action={<button type="button" onClick={onAsk} className={SOLID}>{copy.cta}</button>}>
      <p>{copy.title}</p>
      <dl className="mt-2.5 flex justify-between gap-3 rounded-[12px] bg-[#0e121c]/[0.045] px-3 py-2.5 tabular-nums">
        {[
          [copy.time, clock(visit.seconds)],
          [copy.read, `${readCount(visit)} / ${visit.total}`],
          [copy.longest, visit.labels[longest]],
        ].map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="text-[13px] leading-tight text-[#0e121c]/75">{label}</dt>
            <dd className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em] text-[#0e121c]">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2.5">{copy.insight[longest]}</p>
      {changes.length > 0 && (
        <p className="mt-1.5 text-[13px] text-[#0e121c]/70">
          {copy.changed} {changes.join(", ")}.
        </p>
      )}
      <p className="mt-2 text-[13px] text-[#0e121c]/75">{copy.privacy}</p>
    </Message>
  );
}
