import type { Metadata } from "next";
import RevealText from "@/components/RevealText";
import ContactForm from "@/components/ContactForm";
import VisitNote from "@/components/VisitNote";
import WorldView from "@/components/WorldView";
import Reveal from "@/components/Reveal";
import { getDictionary, locales, resolveLocale } from "@/content/dictionary";
import { getPages } from "@/content/pages";
import { pageMeta } from "@/lib/seo";
import { CONTACT, SOCIALS } from "@/content/site";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const copy = getPages(locale).contact;

  return pageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/${locale}/contact`,
  });
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const pages = getPages(locale);

  return (
    <>
      {/* Page en deux moities : le bassin occupe la gauche et reste en vue
          pendant qu'on remplit le formulaire a droite. */}
      <div className="grid gap-x-12 md:grid-cols-2">
        <div className="p-2 md:p-3 md:pr-0">
          <div className="relative flex h-[62svh] min-h-[420px] items-end overflow-hidden rounded-[24px] md:sticky md:top-3 md:h-[calc(100svh-24px)]">
            <WorldView name="pond" className="absolute inset-0" />
            <RevealText
              as="h1"
              text={pages.contact.title}
              className="t-h1 pointer-events-none relative max-w-[9ch] p-6 text-white [text-shadow:0_2px_24px_rgba(0,50,60,.45)] md:p-10"
              stagger={45}
            />
          </div>
        </div>

        <div className="px-5 pb-24 pt-10 md:pr-8 md:pt-[136px]">
          <Reveal>
            <p className="t-lead max-w-[52ch] text-paper/75">{pages.contact.intro}</p>
          </Reveal>

          <Reveal delay={100} className="mt-10 border-t border-line pt-4">
            <p className="eyebrow text-paper/40">{pages.contact.nextLabel}</p>
            <ol className="mt-4 space-y-3">
              {pages.contact.next.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="t-body nums text-paper/40">{i + 1}</span>
                  <span className="t-prose max-w-[52ch] text-paper/75">{step}</span>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={150} className="mt-10">
            <div className="space-y-7 border-t border-line pt-4">
              <ContactLine label={pages.contact.directLabel}>
                <a href={`mailto:${CONTACT.email}`} className="group t-body hover:text-paper">
                  <span className="link-sweep">{CONTACT.email}</span>
                </a>
              </ContactLine>

              {/* Un numero par ligne, chacun avec son pays : une liste sans
                  repere oblige a dechiffrer l'indicatif. Quand le numero est
                  nominatif, le nom passe sous le numero, aligne sur lui. */}
              <ContactLine label={pages.contact.phoneLabel}>
                <ul className="space-y-2">
                  {CONTACT.phones.map((phone) => (
                    <li key={phone.href} className="flex items-baseline gap-3">
                      <span className="eyebrow w-[52px] shrink-0 text-paper/35">{phone.label}</span>
                      <div>
                        <a href={`tel:${phone.href}`} className="group t-body nums hover:text-paper">
                          <span className="link-sweep">{phone.display}</span>
                        </a>
                        {phone.name && <p className="t-meta text-paper/50">{phone.name}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </ContactLine>

              <ContactLine label={pages.contact.responseLabel}>
                <span className="t-body text-paper/80">{pages.contact.responseValue}</span>
              </ContactLine>

              <div className="border-t border-line pt-6">
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {SOCIALS.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group t-meta text-paper/55 hover:text-paper"
                      >
                        <span className="link-sweep">{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          <div className="mt-14 space-y-10">
            <VisitNote copy={pages.visitNote} problems={Object.fromEntries(getDictionary(locale).needs.items.map((n) => [n.id, n.q]))} />
            <ContactForm copy={pages.form} booking={pages.booking} locale={locale} />
          </div>
        </div>
      </div>
    </>
  );
}

function ContactLine({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow text-paper/40">{label}</p>
      <div className="mt-2 text-paper/80">{children}</div>
    </div>
  );
}
