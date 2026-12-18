import Reveal from "./Reveal";
import RevealText from "./RevealText";
import type { Dictionary } from "@/content/dictionary";

/** Un signe anime par verbe : capter, bifurquer, pousser. */
const ICONS = [
  <svg key="learn" viewBox="0 0 64 64" fill="none" className="h-16 w-16">
    <circle cx="32" cy="32" r="6" fill="#0a5fd0" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx="32" cy="32" r="28" stroke="#0a5fd0" strokeWidth="2" className="sign-pulse" style={{ animationDelay: `${i * -1.1}s` }} />
    ))}
  </svg>,
  <svg key="adapt" viewBox="0 0 64 64" fill="none" className="h-16 w-16">
    <path d="M4 32C22 32 24 12 60 12M4 32H60M4 32C22 32 24 52 60 52" stroke="currentColor" strokeOpacity=".18" strokeWidth="2" strokeLinecap="round" />
    <path d="M4 32C22 32 24 12 60 12" stroke="#0c9a50" strokeWidth="4" strokeLinecap="round" pathLength={1} className="sign-route" />
    <path d="M4 32H60" stroke="#0c9a50" strokeWidth="4" strokeLinecap="round" pathLength={1} className="sign-route" style={{ animationDelay: "-4s" }} />
    <path d="M4 32C22 32 24 52 60 52" stroke="#0c9a50" strokeWidth="4" strokeLinecap="round" pathLength={1} className="sign-route" style={{ animationDelay: "-2s" }} />
  </svg>,
  <svg key="convert" viewBox="0 0 64 64" fill="none" className="h-16 w-16">
    <path d="M32 62C32 50 32 44 32 28" stroke="#0c9a50" strokeWidth="3" strokeLinecap="round" pathLength={1} className="sign-stem" />
    <g className="sign-bloom">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx="32" cy="13" r="8" fill="#ff8f5a" transform={`rotate(${a} 32 24)`} />
      ))}
      <circle cx="32" cy="24" r="6" fill="#ffd23f" />
    </g>
  </svg>,
];

export default function Approach({ dict }: { dict: Dictionary }) {
  return (
    <section id="studio" data-chapter={dict.chapters.studio} className="container-lab max-w-[1200px] py-20 md:py-28">
      <RevealText as="h2" text={dict.approach.title} className="t-display max-w-[18ch]" stagger={40} />
      <Reveal delay={150}>
        <p className="t-lead mt-6 max-w-[56ch] text-paper/60">{dict.approach.body}</p>
      </Reveal>

      <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
        {dict.approach.pillars.map((pillar, i) => (
          <Reveal as="li" key={pillar.label} delay={i * 110}>
            <span aria-hidden>{ICONS[i]}</span>
            <h3 className="t-h3 mt-6">{pillar.label}</h3>
            <p className="t-prose mt-2 max-w-[38ch] text-paper/60">{pillar.body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
