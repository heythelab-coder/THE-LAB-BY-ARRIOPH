"use client";

import { useState } from "react";
import type { PagesCopy } from "@/content/pages";
import { useVisit } from "@/lib/visit";

/**
 * Sur la page contact, la visite devient un premier brouillon : le visiteur ne
 * part pas de zero. Rien n'est ajoute sans son clic, rien n'est envoye sans lui.
 */
export default function VisitNote({ copy, problems }: { copy: PagesCopy["visitNote"]; problems: Record<string, string> }) {
  const focus = useVisit((s) => s.focus);
  const pages = useVisit((s) => s.pages);
  const [added, setAdded] = useState(false);

  const names = (kind: string) => pages.filter((p) => p.kind === kind).map((p) => p.label);
  const lines = [
    focus && problems[focus] && copy.problem.replace("{x}", problems[focus]),
    names("service").length && copy.services.replace("{x}", names("service").join(", ")),
    names("work").length && copy.work.replace("{x}", names("work").join(", ")),
    names("article").length && copy.article.replace("{x}", names("article").at(-1)!),
  ].filter(Boolean) as string[];
  if (!lines.length) return null;

  const add = () => {
    const field = document.getElementById("message") as HTMLTextAreaElement | null;
    if (!field) return;
    field.value = [field.value.trim(), lines.join("\n")].filter(Boolean).join("\n\n") + "\n\n";
    field.focus();
    setAdded(true);
  };

  return (
    <div className="animate-fade-up rounded-[16px] border border-line bg-surface p-5">
      <p className="t-body font-medium">{copy.title}</p>
      <ul className="t-body mt-3 space-y-1.5 text-paper/75">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {added ? (
          <p role="status" className="t-meta text-paper/75">{copy.added}</p>
        ) : (
          <button type="button" onClick={add} className="btn-ghost">{copy.add}</button>
        )}
        <p className="t-meta text-paper/60">{copy.privacy}</p>
      </div>
    </div>
  );
}
