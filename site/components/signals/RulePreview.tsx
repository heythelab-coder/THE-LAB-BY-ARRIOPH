import type { SignalsCopy } from "@/content/signals";

export type Change = { kind: "button" | "title" | "message"; before: string; after: string };

/** Ce que la regle change vraiment : l'element du site avant, puis apres, avec ses vrais textes. */
export default function RulePreview({ change, met, copy }: { change: Change; met: boolean; copy: SignalsCopy["rules"] }) {
  const show = (text: string, muted: boolean) =>
    change.kind === "button" ? <span className={muted ? "btn-ghost" : "btn-solid"}>{text}</span>
    : change.kind === "title" ? <p className="text-[1.6rem] leading-[1.1] tracking-[-0.035em] md:text-[2rem]">{text}</p>
    : muted ? <p className="t-body text-paper/70">{text}</p>
    : <p className="t-body rounded-[18px] rounded-bl-[4px] bg-white p-4 leading-snug text-[#0e121c] shadow-[0_18px_40px_-20px_rgba(14,18,28,0.45)]">{text}</p>;
  return (
    <div className="rounded-[20px] bg-gradient-to-b from-[#cfe6ff] to-[#eef6ff] p-5 text-left text-[#0e121c] md:p-7">
      <p className="t-meta mb-3 text-paper/70">{copy.before}</p>
      <div className={`transition-opacity duration-500 ${met ? "opacity-45" : ""}`}>{show(change.before, true)}</div>
      <p className="t-meta mb-3 mt-7 text-paper/70">{copy.after}</p>
      <div className="min-h-[132px]">{met ? <div className="animate-fade-up">{show(change.after, false)}</div> : <p className="t-body text-paper/70">{copy.waiting}</p>}</div>
    </div>
  );
}
