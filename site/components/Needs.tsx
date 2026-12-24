import Link from "next/link";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import { servicePath } from "@/content/services";
import type { Dictionary, Locale } from "@/content/dictionary";

/** Les problemes d'abord, dans les mots du client ; chacun mene a l'expertise qui y repond. */
export default function Needs({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const copy = dict.needs;

  return (
    <section id="needs" data-chapter={dict.chapters.needs} className="section container-lab max-w-[1200px]">
      <RevealText as="h2" text={copy.title} className="t-display max-w-[18ch]" stagger={40} />
      <Reveal delay={150}>
        <p className="t-lead mt-6 max-w-[52ch] text-paper/60">{copy.body}</p>
      </Reveal>

      <ul className="mt-14 border-b border-line">
        {copy.items.map((item, i) => (
          <Reveal as="li" key={item.id} delay={i * 60}>
            <Link
              href={servicePath(locale, item.id)}
              data-need={item.id}
              className="group grid gap-4 border-t border-line py-8 transition-colors duration-500 hover:border-paper/40 md:grid-cols-12 md:gap-8"
            >
              <h3 className="t-h3 max-w-[24ch] md:col-span-6">{item.q}</h3>
              <div className="md:col-span-6">
                <p className="t-prose max-w-[52ch] text-paper/65">{item.a}</p>
                <p className="t-meta mt-4 font-medium text-paper">
                  <span className="link-sweep">{item.link}</span>
                  <span aria-hidden className="ml-2 inline-block transition-transform duration-500 ease-expo group-hover:translate-x-1">
                    →
                  </span>
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
