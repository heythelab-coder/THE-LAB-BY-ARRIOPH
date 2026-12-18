import Reveal from "./Reveal";
import RevealText from "./RevealText";
import ActionLink from "./ActionLink";
import type { Dictionary, Locale } from "@/content/dictionary";

/**
 * Les deux partenariats, cote a cote. L'accueil montre qui execute ; la page
 * Expertises (`detailed`) ajoute ce que chacun comprend.
 */
export default function Partnerships({
  dict,
  locale,
  detailed = false,
}: {
  dict: Dictionary;
  locale: Locale;
  detailed?: boolean;
}) {
  const copy = dict.partnerships;

  return (
    <section
      id="partnerships"
      data-chapter={dict.chapters.partnerships}
      className="section container-lab max-w-[1200px] scroll-mt-20"
    >
      <RevealText as="h2" text={copy.title} className="t-display max-w-[16ch]" stagger={40} />
      <Reveal delay={150}>
        <p className="t-lead mt-6 max-w-[56ch] text-paper/60">{copy.body}</p>
      </Reveal>

      <ul className="mt-14 grid gap-5 md:grid-cols-2">
        {copy.models.map((model, i) => (
          <Reveal as="li" key={model.name} delay={i * 110} className="h-full">
            <div className="flex h-full flex-col rounded-[20px] border border-line bg-surface p-6 md:p-9">
              <h3 className="t-h2">{model.name}</h3>
              <p className="t-body mt-4 max-w-[36ch] text-paper/65">{model.forWho}</p>

              {detailed && (
                <div className="mt-8 border-t border-line pt-5">
                  <p className="t-meta text-paper/55">{copy.includes}</p>
                  <ul className="mt-4 space-y-2.5">
                    {model.items.map((item) => (
                      <li key={item} className="t-body text-paper/80">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-auto pt-10">
                <p className="t-h3 max-w-[22ch]">{model.split}</p>
                {detailed && (
                  <div className="mt-6">
                    <ActionLink href={`/${locale}/contact`} label={model.cta} variant={i === 0 ? "ghost" : undefined} withArrow />
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </ul>

      {!detailed && (
        <Reveal className="mt-10">
          <ActionLink href={`/${locale}/services#partnerships`} label={copy.compare} variant="ghost" withArrow />
        </Reveal>
      )}
    </section>
  );
}
