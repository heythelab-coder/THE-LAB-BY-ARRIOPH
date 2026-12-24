"use client";

import { useActionState, useEffect, useState } from "react";
import { joinCommunity, type JoinState } from "@/app/actions/community";
import { OPENING, communityEn as copy } from "@/content/community";
import { CONTACT } from "@/content/site";
import NightScene from "./NightScene";

const IDLE: JoinState = { status: "idle" };

/** Jours restants, comptes a l'heure de Casablanca. Calcule apres le montage : la page est statique. */
function useDaysLeft() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date());
    setDays(Math.round((Date.parse(OPENING) - Date.parse(today)) / 86_400_000));
  }, []);
  return days;
}

export default function Night() {
  const [state, join, pending] = useActionState(joinCommunity, IDLE);
  const days = useDaysLeft();
  const done = state.status === "success";

  return (
    <section data-theme="dark" className="relative flex min-h-[max(100svh,760px,62vw)] flex-col overflow-hidden text-white">
      <NightScene lit={done} />
      <div className="container-lab relative flex w-full flex-col items-center pt-[max(104px,12svh)] text-center">
        <p className="t-body font-medium">
          {days !== null && days <= 0 ? copy.open : copy.opens}
          {days !== null && days > 0 && <span className="text-white/75">, {copy.days(days)}</span>}
        </p>
        <h1 key={String(done)} className="t-h1 mt-4 animate-fade-up">
          {done ? copy.done : <>{copy.title[0]} <span className="text-white/65">{copy.title[1]}</span></>}
        </h1>
        <p role="status" className="t-lead mt-5 max-w-[58ch] text-balance text-white/85">{done ? copy.doneBody : copy.body}</p>

        {!done && (
          <form action={join} noValidate className="mt-7 w-full max-w-[460px]">
            <div className="flex items-center gap-2 rounded-full border border-white/35 bg-[#04233b]/60 p-1.5 backdrop-blur-md focus-within:border-white">
              <label htmlFor="community-email" className="sr-only">{copy.email}</label>
              <input id="community-email" name="email" type="email" autoComplete="email" required placeholder={copy.email} aria-invalid={state.error === "email"} aria-describedby="community-note" className="min-w-0 flex-1 bg-transparent px-4 py-2 text-[16px] text-white outline-none placeholder:text-white/70" />
              <button type="submit" disabled={pending} className="shrink-0 rounded-full bg-white px-5 py-3 text-[15px] font-medium text-[#0e121c] transition-colors hover:bg-[#ffe28a] disabled:opacity-70">
                {pending ? copy.sending : copy.submit}
              </button>
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
            <p id="community-note" role={state.error ? "alert" : undefined} className={`t-meta mt-3 ${state.error ? "font-medium text-[#ffd98a]" : "text-white/75"}`}>
              {state.error ? copy.errors[state.error] : copy.note}
              {state.error === "other" && <> <a className="underline" href={`mailto:${CONTACT.email}?subject=4Lab%20community`}>{CONTACT.email}</a></>}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
