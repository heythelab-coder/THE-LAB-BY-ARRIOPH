"use client";

import { useEffect, useState } from "react";
import { firstBookableDate, formatDate, toDateKey } from "@/lib/booking";
import type { Locale } from "@/content/dictionary";

/**
 * Prochaine date reservable, calculee cote client.
 *
 * Volontairement pas rendue au build : les pages sont generees en statique, la
 * date serait donc figee au jour du deploiement et deviendrait fausse des le
 * lendemain. Une date d'ouverture erronee est pire que pas de date du tout.
 *
 * Rien n'est affiche avant le montage, ce qui evite aussi tout ecart
 * d'hydratation entre le HTML du serveur et celui du navigateur.
 */
export default function NextAvailability({
  label,
  locale,
}: {
  label: string;
  locale: Locale;
}) {
  const [date, setDate] = useState<string | null>(null);

  useEffect(() => {
    setDate(toDateKey(firstBookableDate()));
  }, []);

  if (!date) return null;

  return (
    <p className="eyebrow flex items-center gap-2 text-paper/60 [[data-theme=dark]_&]:text-paper/90">
      {/* La fleur du paysage : elle s'ouvre, comme le creneau. */}
      <svg aria-hidden viewBox="0 0 20 20" className="flower-open h-[17px] w-[17px] shrink-0">
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx="10" cy="5" r="3.7" fill="#ff8f5a" transform={`rotate(${a} 10 10)`} />
        ))}
        <circle cx="10" cy="10" r="3" fill="#ffd23f" />
      </svg>
      {label} <span className="capitalize text-paper/80 [[data-theme=dark]_&]:text-paper">{formatDate(date, locale)}</span>
    </p>
  );
}
