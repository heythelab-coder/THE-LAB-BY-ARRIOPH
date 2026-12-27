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
