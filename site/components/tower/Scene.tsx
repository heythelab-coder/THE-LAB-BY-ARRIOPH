"use client";

import { useRef } from "react";
import { useScene } from "@/components/signals/useScene";
import { bar, box, cloud, drum, folk, foliage, ink, INK, line, mill, mix, oval, path, poly, roof, ROBES, window_, zellige, type C } from "@/lib/tower/ink";

type Draw = (c: C, t: number, look: number) => void;

const WOOD = "#c9693f", DARK = "#8c3b3a";
const ground = (c: C, color: string, shade: string) => ink(c, path((p) => { p.moveTo(-460, 74); p.quadraticCurveTo(-120, 52, 120, 70); p.quadraticCurveTo(300, 82, 460, 62); p.lineTo(460, 200); p.lineTo(-460, 200); p.closePath(); }), color, shade, { dx: 0, dy: 16 });

const SCENES: Record<string, { sky: string; draw: Draw }> = {
  // Conseil : on lit la carte ensemble, et c'est l'equipe du client qui marche.
  advisory: {
    sky: "#ffb9dd",
    draw(c, t, look) {
      for (let i = 0; i < 3; i++) cloud(c, ((i * 330 + t * 9) % 1100) - 550, -92 + i * 26, 220, "#ffd6ea");
      foliage(c, -250, 34, 170, 118, ["#a653e8", "#5a2bb0", "#d99bff"], 5);
      foliage(c, 262, 40, 150, 104, ["#e83fa0", "#9a1f8f", "#ff8fcb"], 8);
      ground(c, "#8a6bf0", "#5a3cc4");
      for (const x of [-70, 70]) bar(c, DARK, 7, x, 40, x * 1.12, 92);
      ink(c, box(-108, 26, 216, 15, 5), WOOD, DARK, { dx: 0, dy: 7 });
      // La carte : le trajet se dessine, le drapeau suit le regard.
      ink(c, poly(-74, 26, -62, -8, 66, -8, 78, 26), "#fff3df", "#e6c9b5", { dx: 0, dy: 5 });
      c.setLineDash([7, 6]);
      c.lineDashOffset = -t * 14;
      line(c, "#ff3f7f", 3, -52, 17, -26, 4, 4, 14, 38, 2);
      c.setLineDash([]);
      bar(c, WOOD, 2, 40, 2, 40, -26);
      ink(c, poly(40, -28, 60 + Math.sin(t * 4) * 3, -21, 40, -14), "#ffd23f", undefined, { lw: 2 });
      folk(c, -132, 88, 84, ROBES[1], { arm: 1 + Math.max(0, look) * 0.5 + Math.sin(t * 2) * 0.1 });
      folk(c, 134, 88, 84, ROBES[2], { dir: -1, arm: 0.9 + Math.max(0, -look) * 0.5 + Math.sin(t * 2 + 1) * 0.1 });
      for (let i = 0; i < 3; i++) folk(c, ((t * 34 + i * 62) % 980) - 490, 122, 58, ROBES[(i + 3) % 6], { step: t * 7 + i, carry: i === 1 ? "#ffd23f" : undefined });
    },
  },
  // Gestion complete : 4Lab construit, fait tourner et fait evoluer.
  managed: {
    sky: "#8fe0cf",
    draw(c, t, look) {
      for (let i = 0; i < 3; i++) cloud(c, ((i * 360 + t * 8) % 1100) - 550, -96 + i * 30, 230, "#c3f3e7");
      foliage(c, -280, 40, 160, 110, ["#3cc48f", "#157a78", "#b9f29a"], 15);
      ground(c, "#57c95a", "#1f8a5b");
      drum(c, 30, -34, 86, 150, "#ff7f6b", "#b8365f");
      zellige(c, -45, 40, 150, 17, ["#fff3df", "#2b8fd6", "#ffd23f"]);
      window_(c, 4, 26, 24, 38, "#ffd23f", "#fff0b0");
      window_(c, 58, 26, 24, 38, "#ffd23f", "#fff0b0");
      roof(c, 30, -30, 210, 72, "#6a45d8", "#3c239a", "#b99bff");
      mill(c, 30, -104, 42, t * (0.8 + Math.abs(look) * 2), "#ff5d9e", "#ffa3d1");
      // La grue et sa caisse.
      bar(c, "#ffd23f", 8, -170, 88, -170, -92);
      bar(c, "#ffd23f", 8, -196, -90, -56, -90);
      const y = -44 + Math.sin(t * 0.9) * 26, x = -84 + Math.sin(t * 0.5) * 16;
      line(c, INK, 3, x, -86, x, y);
      ink(c, box(x - 17, y, 34, 30, 3), "#ff5d8f", mix("#ff5d8f", INK, 0.3), { dx: 7, dy: 4 });
      folk(c, -118, 92, 72, ROBES[5], { arm: 2.2 + Math.sin(t * 3) * 0.2 });
      const w = Math.sin(t * 0.35);
      folk(c, 210 + w * 60, 96, 72, ROBES[0], { step: t * 6, dir: Math.cos(t * 0.35) > 0 ? 1 : -1, carry: "#ffd23f" });
      folk(c, 290, 116, 66, ROBES[3], { dir: -1, arm: 1.4 + Math.sin(t * 4) * 0.3 });
    },
  },
  // Le soir : la corde a linge des engagements.
  evening: {
    sky: "#6a3fc4",
    draw(c, t) {
      c.fillStyle = "#ffd9a0";
      c.fill(oval(236, -72, 40));
      for (let i = 0; i < 4; i++) cloud(c, ((i * 300 + t * 7) % 1200) - 600, -90 + i * 34, 240, "#7d52d6");
    },
  },
};

/** Une vignette animee de la meme famille que la tour. Elle remplit son parent. */
export default function Scene({ name }: { name: keyof typeof SCENES }) {
  const look = useRef(0);
  const { sky, draw } = SCENES[name];
  const canvas = useScene(({ ctx, w, h, t }) => {
    const s = Math.max(h / 260, w / 760);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(s, s);
    draw(ctx, t, look.current);
    ctx.restore();
  });
  return (
    <div aria-hidden className="absolute inset-0" style={{ background: sky }} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); look.current = ((e.clientX - r.left) / r.width) * 2 - 1; }}>
      <canvas ref={canvas} className="h-full w-full" />
    </div>
  );
}
