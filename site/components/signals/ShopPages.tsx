"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { SignalsCopy } from "@/content/signals";

type Pages = SignalsCopy["street"]["pages"];
/** `at` : ou en est le visiteur, pour dire ou il a abandonne. `end` : il a termine, et bien ou mal. */
export type PageProps = { b: boolean; at: (place: string) => void; end: (ok: boolean, note: string) => void };

const act = "rounded-full bg-[#0e121c] px-5 py-3 text-[15px] font-medium leading-none text-white transition-opacity hover:opacity-85";
const chip = "rounded-full border border-[#0e121c]/30 px-4 py-3 text-[15px] leading-none transition-colors hover:border-[#0e121c]";
const field = "mt-1 w-full rounded-[10px] border border-[#0e121c]/30 bg-white px-3 py-2 text-[16px] outline-none focus:border-[#0a5fd0] focus:ring-2 focus:ring-[#0a5fd0]/25";

function Frame({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <p className="border-b border-[#0e121c]/10 px-5 py-3.5 text-[15px] font-semibold tracking-[-0.02em] md:px-7">{name}</p>
      <div className="flex-1 p-5 md:p-7">{children}</div>
    </div>
  );
}

const Lamp = () => (
  <svg viewBox="0 0 200 200" aria-hidden className="w-full rounded-[14px] bg-[#dcebff]">
    <path d="M100 92v72" stroke="#14131a" strokeWidth="7" /><rect x="62" y="160" width="76" height="12" rx="6" fill="#14131a" />
    <path d="M72 34h56l24 62H48z" fill="#ffd23f" /><path d="M48 96h104l10 40H38z" fill="#ffd23f" opacity=".25" />
  </svg>
);
const Clock = () => (
  <svg viewBox="0 0 200 200" aria-hidden className="w-full rounded-[14px] bg-[#ffe3d8]">
    <circle cx="100" cy="100" r="62" fill="#ff6b4a" /><circle cx="100" cy="100" r="49" fill="#fff" />
    <path d="M100 66v34l23 14" fill="none" stroke="#14131a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Chair = ({ color, back }: { color: string; back: number }) => (
  <svg viewBox="0 0 200 150" aria-hidden className="w-full rounded-[12px] bg-[#eef4e4]">
    <path d="M70 84l-8 50M130 84l8 50" stroke="#14131a" strokeWidth="6" strokeLinecap="round" />
    <rect x="66" y={back} width="68" height={78 - back} rx="12" fill={color} opacity=".75" /><rect x="58" y="76" width="84" height="14" rx="7" fill={color} />
  </svg>
);

/** Seule difference entre A et B : ou le client apprend les frais de livraison. */
export function Store({ c, b, at, end }: PageProps & { c: Pages["store"] }) {
  const [step, setStep] = useState(0);
  const [city, setCity] = useState("");
  const p = b ? c.b : c.a;
  const total = p.price + p.fee;
  const known = b || (step === 2 && city !== "");
  const go = (n: number) => { setStep(n); at(c.steps[n]); };
  const answer = (within: boolean) => {
    const right = within === total <= c.budget;
    end(known && right, !known ? c.guessed : right ? c.found : c.wrong);
  };
  const line = (k: string, v: string, strong = false) => (
    <p className={`flex justify-between gap-4 border-b border-[#0e121c]/10 py-3 ${strong ? "font-semibold" : ""}`}><span>{k}</span><span className="tabular-nums">{v}</span></p>
  );
  return (
    <Frame name={c.name}>
      <div className="flex h-full flex-col justify-between gap-6">
        {step === 0 ? (
          <div className="grid grid-cols-[2fr_3fr] gap-5 md:gap-7">
            {b ? <Clock /> : <Lamp />}
            <div>
              <h4 className="text-[1.5rem] leading-tight tracking-[-0.03em]">{p.item}</h4>
              <p className="mt-2 text-[1.25rem] tabular-nums">{p.price} DH</p>
              {b && (
                <p className="mt-3 rounded-[10px] bg-[#e4f38f] px-3 py-2.5 text-[15px] leading-snug">
                  {c.delivery}: {p.fee} DH, {c.arrives}<br /><strong className="font-semibold">{c.total}: {total} DH</strong>
                </p>
              )}
              <button type="button" className={`${act} mt-4`} onClick={() => go(1)}>{c.add}</button>
            </div>
          </div>
        ) : (
          <div className="text-[16px]">
            <h4 className="mb-2 text-[1.5rem] leading-tight tracking-[-0.03em]">{c.steps[step]}</h4>
            {line(p.item, `${p.price} DH`)}
            {step === 2 && (
              <label className="mt-3 block text-[14px]">{c.city}
                <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="" disabled>{c.pick}</option>
                  {c.cities.map((x) => <option key={x}>{x}</option>)}
                </select>
              </label>
            )}
            {known ? <>{line(c.delivery, `${p.fee} DH`)}{line(c.total, `${total} DH`, true)}</> : <p className="py-3 text-[15px] text-[#0e121c]/70">{step === 1 ? c.later : c.needCity}</p>}
            {step === 1 && <button type="button" className={`${act} mt-2`} onClick={() => go(2)}>{c.checkout}</button>}
          </div>
        )}
        <div className="border-t border-[#0e121c]/10 pt-4">
          <p className="mb-3 text-[15px] font-medium">{c.ask}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip} onClick={() => answer(true)}>{c.yes}</button>
            <button type="button" className={chip} onClick={() => answer(false)}>{c.no}</button>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** A demande tout d'un coup ; B pose une question, puis demande un e-mail. */
export function Quote({ c, b, at, end }: PageProps & { c: Pages["quote"] }) {
  const [need, setNeed] = useState("");
  const send = (e: FormEvent) => { e.preventDefault(); end(true, c.sent); };
  const input = (f: { k: string; type: string }) => (
    <label key={f.k} className="block text-[14px]">{f.k}
      <input className={field} type={f.type} required autoComplete="off" minLength={f.type === "tel" ? 8 : 2} onFocus={() => at(f.k)} />
    </label>
  );
  return (
    <Frame name={c.name}>
      {!b ? (
        <form onSubmit={send}>
          <h4 className="mb-4 text-[1.5rem] leading-tight tracking-[-0.03em]">{c.titleA}</h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">{c.fields.map(input)}</div>
          <button className={`${act} mt-5`}>{c.send}</button>
        </form>
      ) : !need ? (
        <>
          <h4 className="mb-5 text-[1.5rem] leading-tight tracking-[-0.03em]">{c.titleB}</h4>
          <div className="flex flex-wrap gap-2.5">{c.needs.map((n) => <button key={n} type="button" className={chip} onClick={() => { setNeed(n); at(c.email); }}>{n}</button>)}</div>
        </>
      ) : (
        <form onSubmit={send} className="max-w-[340px]">
          <h4 className="mb-4 text-[1.5rem] leading-tight tracking-[-0.03em]">{need}. {c.where}</h4>
          {input({ k: c.email, type: "email" })}
          <button className={`${act} mt-5`}>{c.send}</button>
        </form>
      )}
    </Frame>
  );
}

const SHADES = ["#0a5fd0", "#ff6b4a", "#0c9a50"];
/** Memes fiches des deux cotes ; B les lit a la place du client. */
export function Catalog({ c, b, at, end }: PageProps & { c: Pages["catalog"] }) {
  const [open, setOpen] = useState(-1);
  const [use, setUse] = useState("");
  const items = b ? c.b : c.a;
  // Le conseil sort des fiches elles-memes : bon usage, empilable, livre a temps.
  const fits = (x: (typeof items)[number], where: string) => x.use === where && x.stack > 0 && x.days <= c.maxDays;
  const best = use ? items.findIndex((x) => fits(x, use)) : -1;
  const sheet = (x: (typeof items)[number]) => [[c.specs.use, x.use], [c.specs.stack, x.stack ? c.stacks.replace("{n}", String(x.stack)) : c.flat], [c.specs.days, `${x.days} ${c.days}`]];
  return (
    <Frame name={c.name}>
      {b && (
        <div className="mb-5 flex flex-wrap items-center gap-2.5">
          <p className="mr-1 text-[16px] font-medium">{c.where}</p>
          {c.uses.map((u) => <button key={u} type="button" aria-pressed={use === u} className={`${chip} aria-pressed:border-[#0e121c] aria-pressed:bg-[#0e121c] aria-pressed:text-white`} onClick={() => { setUse(u); at(c.advised); }}>{u}</button>)}
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((x, i) => {
          const shown = open === i || best === i;
          return (
            <li key={x.name} className={`grid grid-cols-[88px_1fr] content-start gap-x-4 rounded-[14px] p-2 transition-all duration-500 sm:grid-cols-1 ${best === i ? "order-first bg-[#e4f38f] sm:order-none" : best >= 0 ? "opacity-45" : ""}`}>
              <Chair color={SHADES[i]} back={[22, 34, 14][i]} />
              <div>
                <h4 className="text-[1.15rem] leading-tight tracking-[-0.02em] sm:mt-3">{x.name}</h4>
                {best === i && <p className="mt-1 text-[14px] font-semibold">{c.advised}</p>}
                {!shown && <p className="mt-1 text-[14px] leading-snug text-[#0e121c]/75">{c.blurb}</p>}
                {shown && <dl className="mt-1.5 text-[14px] leading-snug">{sheet(x).map(([k, v]) => <div key={k} className="flex justify-between gap-2 border-b border-[#0e121c]/10 py-1"><dt className="text-[#0e121c]/75">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {!shown && <button type="button" className="rounded-full border border-[#0e121c]/30 px-3 py-2.5 text-[14px] leading-none hover:border-[#0e121c]" onClick={() => { setOpen(i); at(`${c.sheet}, ${x.name}`); }}>{c.sheet}</button>}
                  <button type="button" className="rounded-full bg-[#0e121c] px-3 py-2.5 text-[14px] leading-none text-white hover:opacity-85" onClick={() => { const ok = fits(x, c.uses[1]); end(ok, ok ? c.right : c.wrong); }}>{c.choose}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}
