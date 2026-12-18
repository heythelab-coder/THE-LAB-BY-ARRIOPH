import type { ReactNode } from "react";
import Landscape, { type Scene } from "./Landscape";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import { CONTACT } from "@/content/site";
import type { PagesCopy } from "@/content/pages";

const VALLEY: Scene = { top: 0.42, bottom: 1, amp: 1.35, hue: 0.05, riders: 4, flowers: 0 };
const SWELL: Scene = { top: 0.5, bottom: 1.02, amp: 0.7, hue: -0.5, riders: 0, flowers: 0 };

/* ---------- Motifs plats, dessines autour de (0,0) ---------- */

type At = { x: number; y: number; s?: number; delay?: number };

/** Place un motif ; l'animation vit sur un groupe interieur pour ne pas ecraser la position. */
function Motif({ x, y, s = 1, delay = 0, move = "sway", children }: At & { move?: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={move} style={{ animationDelay: `${-delay}s` }}>
        {children}
      </g>
    </g>
  );
}

const Pine = ({ fill = "#14523a", ...at }: At & { fill?: string }) => (
  <Motif {...at}>
    <path d="M-4 0H4V14H-4Z" fill="#5a3a22" />
    <path d="M0-74L18-44H10L26-20H15L32 4H-32L-15-20H-26L-10-44H-18Z" fill={fill} />
  </Motif>
);

/** Un sommet : le versant a l'ombre et la neige suffisent a donner le relief. */
const Peak = ({ x, y, s = 1, fill = "#2d4a5e", shade = "#1c3344" }: At & { fill?: string; shade?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-100L86 0H-86Z" fill={fill} />
    <path d="M0-100L86 0H14L-8-40L10-62Z" fill={shade} />
    <path d="M0-100L26-70L12-60L2-70L-10-58L-26-70Z" fill="#f4f1ea" />
  </g>
);

const Boat = ({ sail, ...at }: At & { sail: string }) => (
  <Motif {...at} move="bob">
    <path d="M-3-52V2H-34C-30-22-18-42-3-52Z" fill="#fff" />
    <path d="M3-62C22-44 32-20 34 2H3Z" fill={sail} />
    <path d="M-42 8H42C38 24 28 30 18 30H-20C-32 30-40 20-42 8Z" fill="#16233f" />
  </Motif>
);

/** Une rangee de vagues rondes, un peu plus large que son cadre pour pouvoir glisser. */
const Waves = ({ y, r, fill, delay = 0 }: { y: number; r: number; fill: string; delay?: number }) => {
  const n = Math.ceil(400 / (r * 2)) + 2;
  return (
    <g className="drift" style={{ animationDelay: `${-delay}s` }}>
      <path d={`M${-r * 2} ${y}${`a${r} ${r} 0 0 1 ${r * 2} 0`.repeat(n)}V400H${-r * 2}Z`} fill={fill} />
    </g>
  );
};

/* ---------- Portraits ---------- */

/** La tete depasse du disque, le buste est coupe par lui. */
const Clip = ({ id }: { id: string }) => (
  <clipPath id={id}>
    <circle cx="200" cy="222" r="134" />
    <rect x="110" y="0" width="180" height="200" />
  </clipPath>
);

function MountainPortrait({ name }: { name: string }) {
  return (
    <svg viewBox="0 20 400 360" role="img" aria-label={name} className="w-full overflow-visible">
      <Clip id="founder-mountain" />
      <circle cx="200" cy="222" r="134" fill="#e3a33a" />
      <image href="/team/ayman.webp" x="18" y="12" width="364" height="364" clipPath="url(#founder-mountain)" />
      <Peak x={104} y={356} s={0.92} />
      <Peak x={300} y={356} s={1.12} fill="#3b5f74" shade="#24414f" />
      <path d="M22 356H392C372 374 300 382 206 382S42 374 22 356Z" fill="#14523a" />
      <Pine x={64} y={354} s={0.72} />
      <Pine x={182} y={358} s={0.56} fill="#1d6b4b" delay={2} />
      <Pine x={352} y={354} s={0.8} delay={1} />
    </svg>
  );
}

function SeaPortrait({ name }: { name: string }) {
  return (
    <svg viewBox="0 20 400 360" role="img" aria-label={name} className="w-full overflow-visible">
      <Clip id="founder-sea" />
      {/* Cadran de boussole : il tourne lentement derriere le disque. */}
      <g className="turn">
        <circle cx="200" cy="222" r="156" fill="none" stroke="#14315c" strokeOpacity=".25" strokeWidth="1.5" />
        {Array.from({ length: 32 }, (_, i) => (
          <path
            key={i}
            d={i % 8 ? "M200 66V74" : "M200 56L207 78H193Z"}
            fill="#14315c"
            stroke="#14315c"
            strokeWidth={i % 8 ? 2 : 0}
            transform={`rotate(${i * 11.25} 200 222)`}
          />
        ))}
      </g>
      <circle cx="200" cy="222" r="134" fill="#a9c8e6" />
      <image href="/team/mehdi.webp" x="12.5" y="15" width="369" height="461" clipPath="url(#founder-sea)" />
      <path d="M62 326a23 23 0 0 1 46 0a23 23 0 0 1 46 0a23 23 0 0 1 46 0a23 23 0 0 1 46 0a23 23 0 0 1 46 0a23 23 0 0 1 46 0C330 360 270 380 200 380S70 360 62 326Z" fill="#2f6fb3" />
      <path d="M86 350a19 19 0 0 1 38 0a19 19 0 0 1 38 0a19 19 0 0 1 38 0a19 19 0 0 1 38 0a19 19 0 0 1 38 0a19 19 0 0 1 38 0C290 372 250 382 200 382S108 372 86 350Z" fill="#14315c" />
      <Boat x={318} y={292} s={0.9} sail="#e3a33a" delay={1} />
    </svg>
  );
}

/* ---------- Pieds de carte : un cote dessine, l'autre en miroir ---------- */

function Footing({ height, children }: { height: string; children: ReactNode }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 bottom-0 flex justify-between ${height}`}
    >
      {["", "-scale-x-100"].map((side) => (
        <svg key={side} viewBox="0 0 240 240" preserveAspectRatio="xMinYMax meet" className={`h-full w-1/2 ${side}`}>
          {children}
        </svg>
      ))}
    </div>
  );
}

const CARDS = [
  {
    scene: <Landscape interactive seed={7} scene={VALLEY} className="absolute inset-0" />,
    portrait: MountainPortrait,
    mark: "bg-[#f0c878]",
    footing: (
      <>
        <Footing height="h-[210px]">
          <Peak x={44} y={206} s={1.35} />
          <Peak x={128} y={206} s={0.82} fill="#3b5f74" shade="#24414f" />
        </Footing>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[32px] bg-[#14523a]" />
        <Footing height="h-[210px]">
          <Pine x={22} y={206} s={0.95} />
          <Pine x={92} y={210} s={0.7} fill="#1d6b4b" delay={2} />
          <Pine x={184} y={208} s={0.6} delay={3} />
        </Footing>
      </>
    ),
  },
  {
    scene: <Landscape interactive seed={11} scene={SWELL} className="absolute inset-0" />,
    portrait: SeaPortrait,
    mark: "bg-[#b9d6f2]",
    footing: (
      <>
        <Footing height="h-[210px]">
          <Boat x={78} y={126} s={0.85} sail="#e3a33a" delay={2} />
        </Footing>
        <svg
          aria-hidden
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px] w-full"
        >
          <Waves y={34} r={20} fill="#7fa9d3" />
          <Waves y={54} r={18} fill="#2f6fb3" delay={3} />
          <Waves y={76} r={15} fill="#14315c" delay={5} />
        </svg>
      </>
    ),
  },
];

/**
 * Les deux fondateurs, chacun dans son monde : la montagne pour l'un, la mer pour
 * l'autre. Meme construction, deux dessins. Les phrases decrivent leur role ;
 * ce ne sont pas des citations.
 */
export default function Founders({ copy }: { copy: PagesCopy["studio"]["founders"] }) {
  return (
    <section id="founders" className="section px-2 md:px-3">
      <div className="container-lab">
        <RevealText as="h2" text={copy.title} className="t-display max-w-[16ch]" stagger={40} />
      </div>

      <ul className="mt-12 grid gap-2 md:gap-3 lg:grid-cols-2">
        {copy.people.map((person, i) => {
          const card = CARDS[i];
          const Portrait = card.portrait;
          const phone = CONTACT.phones.find((p) => p.name === person.name);

          return (
            <Reveal as="li" key={person.name} delay={i * 120} className="h-full">
              <div className="relative flex h-full overflow-hidden rounded-[24px] px-4 pb-24 pt-20 md:px-10 md:pb-32 md:pt-28">
                {card.scene}
                <article className="relative mx-auto flex w-full max-w-[620px] flex-col items-center overflow-hidden rounded-[20px] bg-[linear-gradient(155deg,#e4e6ea,#fff_38%,#f4f5f7)] px-6 pb-[230px] pt-10 text-center md:pt-12">
                  {card.footing}
                  <div className="relative w-[250px] md:w-[280px]">
                    <Portrait name={person.name} />
                  </div>
                  <h3 className="relative mt-6 font-serif text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-none tracking-[-0.035em]">
                    {person.headline}
                  </h3>
                  <p className="t-lead relative mt-5 max-w-[30ch]">
                    {person.before}{" "}
                    <mark className={`whitespace-nowrap rounded-[5px] px-1.5 text-inherit ${card.mark}`}>{person.mark}</mark>{" "}
                    {person.after}
                  </p>
                  <p className="t-body relative mt-6">
                    <span className="font-semibold">{person.name}</span>{" "}
                    <span className="text-paper/60">{copy.role}</span>
                  </p>
                  {phone && (
                    <a href={`tel:${phone.href}`} className="group t-meta nums relative mt-2 text-paper/65 hover:text-paper">
                      <span className="link-sweep">{phone.display}</span>
                    </a>
                  )}
                </article>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
