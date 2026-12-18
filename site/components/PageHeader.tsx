import Reveal from "./Reveal";
import RevealText from "./RevealText";
import WorldView from "./WorldView";

type Props = { title: string; intro?: string };

/** Work : la mer dans un cadre, le titre pose sur l'eau. */
export function SeaHeader({ title, intro }: Props) {
  return (
    <header className="p-2 pb-14 md:p-3 md:pb-20">
      <div className="relative flex min-h-[86svh] flex-col justify-end overflow-hidden rounded-[24px]">
        <WorldView name="sea" className="absolute inset-0" />
        <div className="pointer-events-none relative grid items-end gap-5 p-5 md:grid-cols-12 md:p-10">
          <RevealText
            as="h1"
            text={title}
            className="font-serif text-[clamp(4.5rem,17vw,15rem)] font-medium leading-[0.8] tracking-[-0.06em] md:col-span-7"
          />
          {intro && (
            <Reveal delay={200} className="md:col-span-4 md:col-start-9">
              <p className="t-lead">{intro}</p>
            </Reveal>
          )}
        </div>
      </div>
    </header>
  );
}

/** Services : plein ciel, titre centre dans les nuages. */
export function SkyHeader({ title, intro }: Props) {
  return (
    <header className="relative flex min-h-[96svh] flex-col items-center justify-end overflow-hidden pb-16 text-center md:pb-20">
      <WorldView name="sky" className="world-fade absolute inset-0" />
      <div className="container-lab pointer-events-none relative">
        <RevealText as="h1" text={title} className="t-h1" stagger={45} />
        {intro && (
          <Reveal delay={200}>
            <p className="t-lead mx-auto mt-6 max-w-[58ch] text-paper/75">{intro}</p>
          </Reveal>
        )}
      </div>
    </header>
  );
}

/** Studio : aplat de couleur bord a bord, titre a gauche, la nuee a droite. */
export function FlockHeader({ title, intro }: Props) {
  return (
    <header className="relative flex min-h-[100svh] items-end overflow-hidden md:items-center">
      <WorldView name="flock" className="absolute inset-0" />
      <div className="container-lab pointer-events-none relative pb-10 pt-[46svh] md:py-32">
        <RevealText as="h1" text={title} className="t-h1 max-w-[11ch]" stagger={45} />
        {intro && (
          <Reveal delay={200}>
            <p className="t-lead mt-6 max-w-[40ch]">{intro}</p>
          </Reveal>
        )}
      </div>
    </header>
  );
}
