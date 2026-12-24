import Reveal from "./Reveal";
import RevealText from "./RevealText";
import LivingCta from "./LivingCta";
import NextAvailability from "./NextAvailability";
import WorldView from "./WorldView";
import { CONTACT } from "@/content/site";
import type { Dictionary, Locale } from "@/content/dictionary";

export default function ClosingCta({
  dict,
  locale,
  plain = false,
}: {
  dict: Dictionary;
  locale: Locale;
  /** Sans tableau : les pages internes ont deja leur propre monde. */
  plain?: boolean;
}) {
  const content = (
    <div
      className={`container-lab relative z-10 flex flex-col ${
        plain ? "items-center text-center" : "pointer-events-none items-start"
      }`}
    >
      <RevealText
        key={dict.cta.title}
        as="h2"
        text={dict.cta.title}
        className={`t-h1 ${plain ? "max-w-[18ch]" : "max-w-[11ch]"}`}
        stagger={55}
      />
      <Reveal delay={200}>
        <p className={`t-lead mt-6 ${plain ? "max-w-[50ch] text-paper/65" : "max-w-[38ch]"}`}>{dict.cta.body}</p>
      </Reveal>
      <Reveal
        delay={300}
        className={`pointer-events-auto mt-8 flex flex-col gap-5 ${plain ? "items-center" : "items-start"}`}
      >
        <LivingCta href={`/${locale}/contact`} label={dict.cta.button} lighter={dict.cta.lighter} last />
        <a
          href={`mailto:${CONTACT.email}`}
          className={`group t-body hover:text-paper ${plain ? "text-paper/65" : ""}`}
        >
          <span className="link-sweep">{CONTACT.email}</span>
        </a>
        <NextAvailability label={dict.cta.availability} locale={locale} />
      </Reveal>
    </div>
  );

  if (plain) {
    return (
      <section id="contact" data-chapter={dict.chapters.contact} className="relative overflow-hidden py-24 md:py-32">
        {content}
      </section>
    );
  }

  return (
    <section id="contact" data-chapter={dict.chapters.contact} className="p-2 md:p-3">
      {/* Texte blanc sur bleu : `data-theme` inverse les couleurs du bloc. Le
          papillon occupe la place laissee libre, a droite ou sous le texte. */}
      <div
        data-theme="dark"
        className="relative flex overflow-hidden rounded-[24px] pb-[290px] pt-14 text-paper md:min-h-[clamp(520px,74svh,680px)] md:items-center md:py-16"
      >
        <WorldView name="butterfly" className="absolute inset-0" />
        {content}
      </div>
    </section>
  );
}
