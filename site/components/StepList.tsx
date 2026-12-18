import Reveal from "./Reveal";
import RevealText from "./RevealText";
import type { Dictionary } from "@/content/dictionary";

/** La methode en quatre colonnes, avec un meme exemple suivi d'etape en etape. */
export default function StepList({ dict }: { dict: Dictionary }) {
  const { title, exampleLabel, steps } = dict.process;

  return (
    <section id="method" data-chapter={dict.chapters.method} className="section container-lab">
      <RevealText as="h2" text={title} className="t-display max-w-[22ch]" stagger={40} />
      <ol className="mt-12 grid gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        {steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 90} className="flex flex-col border-t-2 border-paper pt-5">
            <h3 className="t-h3">{step.title}</h3>
            <p className="t-prose mt-3 max-w-[46ch] text-paper/65">{step.body}</p>
            <div className="mt-auto pt-6">
              <p className="t-meta text-paper/55">{exampleLabel}</p>
              <p className="t-prose mt-1 max-w-[42ch] text-paper/85">{step.example}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
