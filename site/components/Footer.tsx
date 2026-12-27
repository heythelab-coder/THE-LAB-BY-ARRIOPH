import Link from "next/link";
import LabMark from "./LabMark";
import CityClock from "./CityClock";
import Wordmark from "./Wordmark";
import { CONTACT, SOCIALS } from "@/content/site";
import type { Dictionary, Locale } from "@/content/dictionary";

const link = "group t-body text-paper/65 hover:text-paper";

/**
 * Une feuille blanche qui glisse par-dessus la derniere scene de la page.
 *
 * Le layout laisse un ecran vide a la fin de `main` et cette feuille remonte
 * d'autant (`-mt-[100svh]`) : la scene de ClosingCta, collante, reste en place
 * pendant qu'elle la recouvre. La hauteur minimale d'un ecran garantit que le
 * vide n'apparait jamais. Les pages sans scene n'y voient rien.
 */
export default function Footer({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const copy = dict.footer;
  return (
    <footer className="relative z-10 -mt-[100svh] flex min-h-[100svh] flex-col overflow-hidden rounded-t-[24px] bg-ink md:rounded-t-[32px]">
      <div className="container-lab grid w-full gap-x-8 gap-y-12 pb-10 pt-14 md:grid-cols-12 md:pb-6 md:pt-16">
        <div className="md:col-span-5">
          <p className="t-h2 max-w-[18ch]">
            <LabMark className="mr-3 inline-block h-[0.95em] w-[0.95em] align-[-0.12em]" />
            {copy.tagline}
          </p>
          <p className="t-prose mt-5 max-w-[34ch] text-paper/65">{copy.blurb}</p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:col-span-7 md:grid-cols-7">
          <div className="col-span-2 grid grid-cols-2 gap-x-8 md:col-span-7 md:grid-cols-7">
            {copy.clocks.map((clock, i) => (
              <div key={clock.zone} className={i ? "md:col-span-4" : "md:col-span-3"}><CityClock {...clock} /></div>
            ))}
          </div>

          <nav aria-label={copy.pagesLabel} className="md:col-span-3">
            <p className="t-body font-medium">{copy.pagesLabel}</p>
            <ul className="mt-4 space-y-2.5 md:columns-2 md:gap-8">
              {copy.pages.map((page) => (
                <li key={page.label}>
                  <Link href={`/${lang}${page.href}`} className={link}><span className="link-sweep">{page.label}</span></Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={copy.socialsLabel} className="md:col-span-2">
            <p className="t-body font-medium">{copy.socialsLabel}</p>
            <ul className="mt-4 space-y-2.5">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer noopener" className={link}><span className="link-sweep">{social.label}</span></a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-2">
            <p className="t-body font-medium">{copy.contactLabel}</p>
            <ul className="mt-4 space-y-2.5">
              {CONTACT.people.map((person) => (
                <li key={person.email}>
                  <a href={`mailto:${person.email}`} className={link}><span className="link-sweep">{person.email}</span></a>
                  <p className="t-meta text-paper/65">{person.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* La derniere ligne laisse la droite libre : la bulle des fondateurs y vit. */}
      <div className="container-lab mt-auto w-full pb-24 md:pb-7">
        <Wordmark />
        <div className="mt-6 flex items-center justify-between gap-6 md:justify-start">
          <p className="t-meta nums text-paper/65">© {new Date().getFullYear()} 4Lab. {copy.rights}</p>
          <a href="#main" className="group t-meta text-paper/65 hover:text-paper"><span className="link-sweep">{copy.backToTop}</span></a>
        </div>
      </div>
    </footer>
  );
}
