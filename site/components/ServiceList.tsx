import Link from "next/link";
import Reveal from "./Reveal";
import { SERVICES, serviceCopy, servicePath } from "@/content/services";
import type { Locale } from "@/content/dictionary";

/**
 * Les sept expertises : la question du dirigeant, ce qu'on fait, ce que ca
 * couvre, et ce qui relie chacune aux autres.
 */
export default function ServiceList({
  locale,
  deliverablesLabel,
}: {
  locale: Locale;
  deliverablesLabel: string;
}) {
  return (
    <ol>
      {SERVICES.map((service) => {
        const copy = serviceCopy(service, locale);

        return (
          <Reveal as="li" key={service.id}>
            <div
              id={service.id}
              className="group grid scroll-mt-20 gap-6 border-t border-line py-10 transition-colors duration-500 hover:border-paper/30 md:grid-cols-12 md:gap-8 md:py-14"
            >
              <div className="flex items-baseline gap-5 md:col-span-5 md:gap-7">
                <span className="nums font-serif text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none tracking-tightest text-paper/25 transition-colors duration-500 group-hover:text-accent">
                  {service.n}
                </span>
                <div>
                  <h2 className="t-h3 max-w-[16ch] md:text-[clamp(1.5rem,2.2vw,1.875rem)]">
                    <Link href={servicePath(locale, service.id)}>
                      <span className="link-sweep">{copy.title}</span> <span aria-hidden>→</span>
                    </Link>
                  </h2>
                  <p className="t-body mt-3 max-w-[30ch] text-paper/60">{copy.need}</p>
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="t-prose max-w-[46ch] text-paper/70">{copy.summary}</p>
                <p className="t-prose mt-4 max-w-[46ch] font-medium">{copy.link}</p>
              </div>

              <div className="md:col-span-3">
                <p className="t-meta text-paper/55">{deliverablesLabel}</p>
                <ul className="mt-3 space-y-1.5">
                  {copy.deliverables.map((item) => (
                    <li key={item} className="t-meta text-paper/80">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        );
      })}
      <li className="border-t border-line" aria-hidden />
    </ol>
  );
}
