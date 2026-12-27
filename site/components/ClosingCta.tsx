import Reveal from "./Reveal";
import RevealText from "./RevealText";
import LivingCta from "./LivingCta";
import NextAvailability from "./NextAvailability";
import WorldView from "./WorldView";
import { CONTACT } from "@/content/site";
import type { Dictionary, Locale } from "@/content/dictionary";

/**
 * La derniere scene de chaque page, en plein ecran. Elle reste collee pendant
 * que le pied de page la recouvre (voir Footer) : elle doit donc etre un enfant
 * direct de `main`, sinon elle se decolle avant l'heure.
 */
export default function ClosingCta({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <section
      id="contact"
      data-chapter={dict.chapters.contact}
      data-theme="dark"
      className="sticky top-0 flex min-h-[100svh] overflow-hidden pb-[290px] pt-28 text-paper md:items-center md:py-24"
    >
      {/* Texte blanc sur bleu : `data-theme` inverse les couleurs du bloc. Le
          papillon occupe la place laissee libre, a droite ou sous le texte. */}
      <WorldView name="butterfly" className="absolute inset-0" />
      <div className="container-lab pointer-events-none relative z-10 flex w-full flex-col items-start">
        <RevealText key={dict.cta.title} as="h2" text={dict.cta.title} className="t-h1 max-w-[11ch]" stagger={55} />
        <Reveal delay={200}>
          <p className="t-lead mt-6 max-w-[38ch]">{dict.cta.body}</p>
        </Reveal>
        <Reveal delay={300} className="pointer-events-auto mt-8 flex flex-col items-start gap-5">
          <LivingCta href={`/${locale}/contact`} label={dict.cta.button} lighter={dict.cta.lighter} last />
          <a href={`mailto:${CONTACT.email}`} className="group t-body hover:text-paper">
            <span className="link-sweep">{CONTACT.email}</span>
          </a>
          <NextAvailability label={dict.cta.availability} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}
