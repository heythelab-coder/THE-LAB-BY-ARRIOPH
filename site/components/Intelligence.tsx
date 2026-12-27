import Reveal from "./Reveal";
import RevealText from "./RevealText";
import Signal from "./planet/Signal";
import type { Dictionary } from "@/content/dictionary";

/**
 * Notre rapport a l'IA, pour un dirigeant qui n'y connait rien. 4Lab OS est
 * presente comme ce qu'il est : un outil interne en construction.
 */
export default function Intelligence({ dict }: { dict: Dictionary }) {
  const copy = dict.intelligence;

  return (
    <section id="ai" className="section container-lab">
      <RevealText as="h2" text={copy.title} className="t-display" stagger={40} />
      <Reveal delay={150}>
        <p className="t-lead mt-6 max-w-[58ch] text-paper/65">{copy.body}</p>
      </Reveal>

      <Reveal className="mt-10">
        <Signal />
      </Reveal>

      <ul className="mt-14 grid gap-8 md:grid-cols-3">
        {copy.points.map((point, i) => (
          <Reveal as="li" key={point.label} delay={i * 90} className="border-t border-line pt-5">
            <h3 className="t-h3">{point.label}</h3>
            <p className="t-prose mt-3 max-w-[40ch] text-paper/65">{point.body}</p>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-14 grid gap-5 rounded-[20px] border border-line bg-surface p-6 md:grid-cols-12 md:gap-8 md:p-9">
        <h3 className="t-h3 md:col-span-4">{copy.osLabel}</h3>
        <p className="t-prose max-w-[66ch] text-paper/70 md:col-span-8">{copy.osBody}</p>
      </Reveal>
    </section>
  );
}
