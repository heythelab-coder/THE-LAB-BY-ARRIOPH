import Reveal from "./Reveal";
import RevealText from "./RevealText";
import ActionLink from "./ActionLink";
import Scene from "./tower/Scene";
import type { Dictionary, Locale } from "@/content/dictionary";

/**
 * Les deux partenariats, cote a cote. L'accueil montre qui execute ; la page
 * Expertises (`detailed`) ajoute ce que chacun comprend.
 */
export default function Partnerships({
  dict,
  locale,
  detailed = false,
  badge,
}: {
  dict: Dictionary;
  locale: Locale;
  detailed?: boolean;
  /** Pose un badge sur le premier modele : celui que l'on recommande au profil du visiteur. */
  badge?: string;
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
            <div
              className={`relative flex h-full flex-col overflow-hidden rounded-[20px] border bg-surface p-6 transition-colors duration-700 md:p-9 ${
                badge && i === 0 ? "border-paper/40" : "border-line"
              }`}
            >
              {detailed && (
                <div className="relative -mx-6 -mt-6 mb-8 h-[220px] md:-mx-9 md:-mt-9 md:h-[280px]">
                  <Scene name={i ? "managed" : "advisory"} />
                </div>
              )}
              {badge && i === 0 && (
                <p className="t-meta mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-paper px-3 py-1 text-ink">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#2fd27a]" />
                  {badge}
                </p>
              )}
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
