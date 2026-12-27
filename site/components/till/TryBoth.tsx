"use client";

import { useState } from "react";
import { till } from "@/content/till";

const T = till.play;

/** Les memes produits que dans le batiment (world.ts), en SVG. */
const ART = [
  <g key="0"><rect x="12" y="4" width="26" height="10" rx="3" fill="#14131a" /><rect x="8" y="13" width="34" height="37" rx="7" fill="#ff6b4a" /><path d="M8 25h34v14H8z" fill="#fff" /></g>,
  <g key="1"><rect x="19" y="0" width="12" height="12" rx="2" fill="#14131a" /><rect x="10" y="9" width="30" height="41" rx="9" fill="#0c9a50" /><rect x="16" y="25" width="18" height="14" rx="3" fill="#a6dc63" /></g>,
  <g key="2"><rect x="7" y="0" width="36" height="50" rx="3" fill="#ffc220" /><circle cx="25" cy="28" r="11" fill="#ff6b4a" /></g>,
  <g key="3"><rect x="17" y="40" width="16" height="10" rx="2" fill="#14131a" /><path d="M11 0h28v32a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9z" fill="#8fc1ff" /><path d="M11 14h28v8H11z" fill="#fff" /></g>,
  <g key="4"><circle cx="25" cy="29" r="20" fill="#ff8fb8" /><path d="M8 38q20-2 20-28" fill="none" stroke="#fff" strokeWidth="4" /></g>,
];
const Art = ({ i, className }: { i: number; className: string }) => <svg viewBox="0 0 50 50" aria-hidden className={className}>{ART[i]}</svg>;

function Parcel({ items }: { items: number[] }) {
  return (
    <div className="relative animate-fade-up">
      <div className="flex justify-center -space-x-1 px-2">{items.map((i) => <Art key={i} i={i} className="relative top-2 h-9 w-9 animate-fade-up md:h-12 md:w-12" />)}</div>
      <div className="relative h-12 min-w-[64px] rounded-[5px] bg-[#e0a35a] md:h-16 md:min-w-[88px]">
        <span className="absolute inset-x-0 top-0 h-3 rounded-t-[5px] bg-[#c98a43]" />
        <span className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#fff0d2]" />
      </div>
    </div>
  );
}

export default function TryBoth() {
  const [bag, setBag] = useState<number[]>([]);
  const full = bag.length === T.items.length;
  const sides = [
    { name: T.old, n: bag.length, parcels: bag.map((i) => [i]), tone: "bg-[#ffd9cc]" },
    { name: T.now, n: Math.min(1, bag.length), parcels: bag.length ? [bag] : [], tone: "bg-[#cfe2ff]" },
  ];
  return (
    <section className="container-lab py-20 md:py-28">
      <div className="grid items-end gap-5 md:grid-cols-12">
        <h2 className="t-h1 md:col-span-7">{T.title}</h2>
        <p className="t-lead text-paper/70 md:col-span-5">{T.body}</p>
      </div>
      <div className="mt-10 flex flex-wrap gap-2">
        {T.items.map((name, i) => (
          <button key={name} type="button" disabled={bag.includes(i)} onClick={() => setBag([...bag, i])} className="flex min-h-[56px] items-center gap-3 rounded-full border border-line py-2 pl-3 pr-5 transition-[transform,background-color,opacity] duration-200 hover:bg-surface active:scale-95 disabled:opacity-35">
            <Art i={i} className="h-9 w-9" />{name}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {sides.map((side) => (
          <div key={side.name} className={`flex min-h-[340px] flex-col rounded-[24px] p-6 text-[#14131a] md:min-h-[420px] md:p-8 ${side.tone}`}>
            <h3 className="t-h2 font-medium">{side.name}</h3>
            <div className="flex flex-1 flex-wrap content-end items-end justify-center gap-x-2 gap-y-4 py-6">{side.parcels.map((items) => <Parcel key={items[0]} items={items} />)}</div>
            <dl className="grid grid-cols-2 border-t border-[#14131a]/20 pt-4">
              {[T.payments, T.boxes].map((label) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="t-meta">{label}</dt>
                  <dd key={side.n} className="t-h1 animate-fade-up">{side.n}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <div className="mt-5 flex min-h-[48px] flex-wrap items-center justify-between gap-4">
        <p role="status" className="t-lead">{full ? T.end : bag.length > 1 ? T.during : T.start}</p>
        {bag.length > 0 && <button type="button" onClick={() => setBag([])} className="btn-ghost">{T.again}</button>}
      </div>
      <p className="t-meta mt-3 text-paper/65">{T.note}</p>
    </section>
  );
}
