import Scene from "./Scene";

const CLOTHS = ["#ffd23f", "#ff8fc4", "#43d6c5", "#ffb070", "#8fd95c"];

/** Les engagements, etendus sur une corde a linge. Ils se balancent quand on passe dessus. */
export default function Commitments({ title, intro, points }: { title: string; intro: string; points: string[] }) {
  return (
    <section data-theme="dark" className="relative mx-2 overflow-hidden rounded-[24px] py-16 text-paper md:mx-3 md:py-24">
      <Scene name="evening" />
      <div className="container-lab relative">
        <h2 className="t-display max-w-[16ch]">{title}</h2>
        <p className="t-lead mt-5 max-w-[48ch] text-paper/90">{intro}</p>
        <div className="relative mt-14 md:mt-20">
          <svg aria-hidden viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute -inset-x-10 -top-3 hidden h-14 w-[calc(100%+5rem)] md:block">
            <path d="M0 1Q50 12 100 1" fill="none" stroke="#1b1033" strokeWidth="4" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="grid gap-4 md:grid-cols-5 md:gap-4">
            {points.map((point, i) => (
              <li key={point} className="tower-cloth relative" style={{ "--d": `${-i * 0.9}s`, marginTop: `var(--sag, 0)` } as React.CSSProperties} data-sag={i === 2 ? 2 : i % 2}>
                <span aria-hidden className="absolute -top-3 left-[18%] z-10 h-6 w-2 rounded-sm border-2 border-[#1b1033] bg-[#c9693f] max-md:hidden" />
                <span aria-hidden className="absolute -top-3 right-[18%] z-10 h-6 w-2 rounded-sm border-2 border-[#1b1033] bg-[#c9693f] max-md:hidden" />
                <p className="t-lead flex min-h-[92px] items-center rounded-[6px_6px_18px_18px] border-[2.5px] border-[#1b1033] p-5 font-medium text-[#1b1033] md:min-h-[230px] md:items-end" style={{ background: CLOTHS[i % CLOTHS.length] }}>
                  {point}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
