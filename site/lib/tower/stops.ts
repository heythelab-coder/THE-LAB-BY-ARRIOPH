import { arch, bar, box, clamp, drum, folk, foliage, ink, INK, line, oval, path, poly, rnd, roof, ROBES, smooth, star, TAU, window_, zellige, type C, type Leaves } from "./ink";
import { type Play, type Ptr } from "./floors";

/** Rayon de la planete, en unites locales. Un arret occupe un huitieme de tour. */
export const R = 780;

export type Stop = {
  sky: string;
  haze: string;
  grass: string;
  /** Decor fixe. L'origine est au sol, sous la boutique ; elle occupe -130..130. */
  still: (c: C) => void;
  live: (c: C, s: Play, t: number, dt: number, p: Ptr) => void;
  hit: (x: number, y: number, s: Play) => boolean;
  tap: (x: number, y: number, s: Play) => void;
  act: (s: Play) => void;
};

/** Pose un dessin sur l'arrondi, a x unites de l'arret. */
export const on = (c: C, x: number, draw: () => void) => {
  c.save();
  c.translate(0, R);
  c.rotate(x / R);
  c.translate(0, -R);
  draw();
  c.restore();
};
const word = (c: C, text: string, x: number, y: number, size: number, color = INK) => {
  c.fillStyle = color;
  c.font = `600 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  c.textAlign = "center";
  text.split("\n").forEach((l, i) => c.fillText(l, x, y + i * size * 1.05));
};
const finish = (s: Play) => { s.go = s.done = true; };

const SPRING: Leaves = ["#ff8fc4", "#c23f94", "#ffd0e6"];
const SUMMER: Leaves = ["#3cc45e", "#14785a", "#c8f071"];
const AUTUMN: Leaves = ["#ff7a3c", "#b9313f", "#ffc24d"];
const BLUE: Leaves = ["#43b8d6", "#21689f", "#b0f0ff"];
const PLUM: Leaves = ["#9a6bf0", "#4f2fae", "#d6bdff"];

function tree(c: C, x: number, h: number, w: number, leaves: Leaves, seed: number) {
  on(c, x, () => {
    ink(c, path((p) => { p.moveTo(-w * 0.09, 4); p.quadraticCurveTo(-w * 0.03, -h * 0.4, -w * 0.05, -h); p.lineTo(w * 0.05, -h); p.quadraticCurveTo(w * 0.03, -h * 0.4, w * 0.11, 4); p.closePath(); }), "#c9774a", "#7d3a45", { dx: w * 0.05, dy: 0 });
    foliage(c, 0, -h - w * 0.2, w, w * 0.68, leaves, seed);
  });
}
const tuft = (c: C, x: number, color: string) => on(c, x, () => { for (const d of [-5, 0, 5]) line(c, color, 2.6, d, 2, d * 1.8, -10 - (d ? 0 : 4)); });
const bloom = (c: C, x: number, color: string, h = 20) => on(c, x, () => { line(c, "#1f8a5b", 2.6, 0, 2, 0, -h); for (let i = 0; i < 5; i++) ink(c, oval(Math.cos((i / 5) * TAU) * 5, -h + Math.sin((i / 5) * TAU) * 5, 4.4), color, undefined, { lw: 1.6 }); c.fillStyle = "#ffd23f"; c.fill(oval(0, -h, 3.4)); });

/* 1. Un brief est une hypothese : la pancarte se retourne. */
const brief: Stop = {
  sky: "#ffc24d", haze: "#ffd680", grass: "#8bd957",
  still(c) {
    tree(c, -286, 96, 120, SPRING, 3);
    tree(c, 296, 70, 92, SPRING, 8);
    for (const [x, k] of [[-238, "#ff5d8f"], [-150, "#ffffff"], [140, "#ffffff"], [270, "#ff5d8f"]] as const) bloom(c, x, k);
    for (const x of [-200, -110, 118, 238]) tuft(c, x, "#1f8a5b");
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 1.3 : 0));
    on(c, 206, () => {
      for (const x of [-40, 40]) bar(c, "#8a4a2f", 8, x, 2, x, -92);
      const turn = Math.cos(smooth(s.k) * Math.PI), back = turn < 0;
      c.save();
      c.translate(0, -142);
      c.rotate(Math.sin(t * 1.2) * 0.02);
      c.scale(Math.max(0.04, Math.abs(turn)), 1);
      ink(c, box(-78, -56, 156, 112, 7), back ? "#43d6c5" : "#fff3df", back ? "#1d938f" : "#e6c9b5", { dx: 8, dy: 8 });
      word(c, back ? "A better\noffer" : "A new\nwebsite", 0, -6, 31);
      if (!back) { for (const y of [-38, 38]) line(c, "#cda58f", 3, -50, y, 50, y); }
      else star(c, 60, -42, 13, "#ffd23f", t);
      ink(c, oval(0, -50, 6), "#ff3f5f", undefined, { lw: 2 });
      c.restore();
    });
    on(c, -196, () => folk(c, 0, 2, 70, ROBES[5], { arm: s.go ? 2.3 : 1.3 + Math.sin(t * 3) * 0.2, happy: s.go ? t * 5 : 0 }));
    on(c, 118, () => folk(c, 0, 2, 58, ROBES[4], { dir: 1, arm: 1.6 + Math.sin(t * 2.5) * 0.3 }));
  },
  hit: (x, y, s) => !s.go && Math.abs(x - 206) < 92 && y < -70 && y > -215,
  tap(x, y, s) { if (brief.hit(x, y, s)) finish(s); },
  act: finish,
};

/* 2. Le succes merite d'etre examine : planter le suivant pendant que le premier donne. */
const orchard: Stop = {
  sky: "#ff9f6b", haze: "#ffb98c", grass: "#6fcf5a",
  still(c) {
    tree(c, -188, 140, 164, SUMMER, 21);
    for (const x of [-150, 126, 282]) tuft(c, x, "#14785a");
    bloom(c, 296, "#ffffff"); bloom(c, -120, "#ff5d8f");
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 0.42 : 0));
    on(c, -188, () => { for (let i = 0; i < 11; i++) ink(c, oval(-58 + rnd(i) * 116, -208 + rnd(i * 5) * 70 + Math.sin(t * 2 + i) * 1.6, 11), "#ffd23f", "#e07a2e", { dx: 4, dy: 4, lw: 2 }); });
    on(c, -262, () => folk(c, 0, 2, 62, ROBES[4], { arm: 2.7 + Math.sin(t * 3) * 0.2 }));
    const g = smooth(s.k);
    on(c, 216, () => {
      ink(c, oval(0, 2, 42, 11), "#a8603f", "#7d3a45", { dx: 0, dy: 4 });
      if (g > 0.03) {
        const h = 128 * g;
        bar(c, "#c9774a", 5 + 7 * g, 0, 0, Math.sin(t) * 3, -h);
        c.save(); c.translate(Math.sin(t) * 3, -h - 26 * g); c.scale(g, g); foliage(c, 0, 0, 150, 104, AUTUMN, 9);
        for (let i = 0; i < 6; i++) if (s.k > 0.9) ink(c, oval(-50 + rnd(i * 3) * 100, -28 + rnd(i * 9) * 56, 9), "#ff5d8f", "#a92c78", { dx: 3, dy: 3, lw: 2 });
        c.restore();
      } else { const y = -26 - Math.abs(Math.sin(t * 3)) * 12; ink(c, path((p) => { p.moveTo(0, y - 16); p.quadraticCurveTo(16, y, 0, y + 14); p.quadraticCurveTo(-16, y, 0, y - 16); }), "#ffd23f", "#e07a2e", { dx: 4, dy: 3 }); }
    });
    on(c, 146, () => {
      folk(c, 0, 2, 66, ROBES[2], { arm: 1.2 });
      c.save(); c.translate(26, -30); c.rotate(s.go && s.k < 0.6 ? 0.55 : 0); bar(c, "#ff5d8f", 4, 8, 4, 24, -9); ink(c, box(-13, -10, 24, 21, 4), "#ff5d8f", "#a92c78", { dx: 6, dy: 3 }); c.restore();
      if (s.go && s.k < 0.6) for (let d = 0; d < 6; d++) { const u = (t * 1.8 + d / 6) % 1; ink(c, oval(50 + u * 20, -34 + u * u * 34, 3, 4.4), "#c9f4ff", undefined, { lw: 1.6 }); }
    });
  },
  hit: (x, y, s) => !s.go && Math.abs(x - 200) < 90 && y > -110,
  tap(x, y, s) { if (orchard.hit(x, y, s)) finish(s); },
  act: finish,
};

/* 3. La preuve avant l'avis : la porte ornee contre la porte simple. */
const CHOICE = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1];
const doors: Stop = {
  sky: "#ff9ccf", haze: "#ffbade", grass: "#b98cf5",
  still(c) {
    tree(c, -304, 84, 104, PLUM, 31);
    on(c, 172, () => {
      // La belle.
      ink(c, box(-46, -132, 92, 136, 6), "#ffd23f", "#dd7a2a", { dx: 14, dy: 0 });
      roof(c, 0, -128, 128, 54, "#ff5d8f", "#a92c78", "#ffb0cf");
      zellige(c, -46, -118, 92, 15, ["#fff3df", "#2b8fd6", "#ff5d8f"]);
      ink(c, arch(0, 3, 52, 88), "#43d6c5", "#17838f", { dx: 7, dy: 0 });
      ink(c, arch(0, 3, 38, 74), "#6a45d8");
    });
    on(c, 286, () => {
      ink(c, box(-38, -104, 76, 108, 4), "#fff3df", "#d8bfd0", { dx: 12, dy: 0 });
      ink(c, box(-46, -112, 92, 14, 4), "#c9693f", "#8c3b3a", { dx: 0, dy: 6 });
      ink(c, arch(0, 3, 40, 74), "#ff8a3d");
    });
  },
  live(c, s, t, dt) {
    s.k += s.go ? dt * 0.55 : 0;
    const count = [0, 0];
    CHOICE.forEach((door, i) => {
      const u = clamp((s.k - i * 0.16) * 1.5);
      if (u >= 1) count[door]++;
      const from = -330, to = door ? 286 : 172;
      if (u < 1 && (s.go ? u > 0 : false)) on(c, from + (to - from) * u, () => folk(c, 0, 6, 54, ROBES[i % 6], { step: t * 10 + i }));
    });
    if (s.go && !s.done && count[0] + count[1] === 10) s.done = true;
    [172, 286].forEach((x, d) => on(c, x, () => {
      const y = d ? -140 : -196;
      if (!s.go) return;
      for (let i = 0; i < count[d]; i++) ink(c, box(-27 + (i % 4) * 14, y - Math.floor(i / 4) * 14, 11, 11, 3), d ? "#43d6c5" : "#ff8a3d", undefined, { lw: 1.8 });
      if (s.done && d) star(c, 0, y - 42, 22 + Math.sin(t * 4) * 3, "#ffd23f", Math.sin(t) * 0.2, 5);
    }));
    // Deux avis qui se disputent.
    for (const [x, r, dir] of [[-238, 0, 1], [-172, 5, -1]]) on(c, x, () => {
      folk(c, 0, 2, 72, ROBES[r], { dir, arm: s.go ? 0.2 : 1.6 + Math.sin(t * 6 + x) * 0.5 });
      if (!s.go && Math.sin(t * 1.7) * dir > 0) { ink(c, box(-30, -128, 60, 40, 12), "#fff3df"); word(c, dir > 0 ? "A !" : "B !", 0, -100, 24); }
    });
  },
  hit: (x, y, s) => !s.go && x > 120 && x < 330 && y > -190,
  tap(x, y, s) { if (doors.hit(x, y, s)) s.go = true; },
  act: (s) => { s.go = true; },
};

/* 4. Tout est lie : boucher une fuite la deplace. n[0] = etape (0..3), 3 = la vanne. */
const LEAKS = [166, 226, 288], VALVE = -214;
const pipes: Stop = {
  sky: "#a5b4ff", haze: "#c1ccff", grass: "#5fcfae",
  still(c) {
    for (const x of [-160, 130, 254]) tuft(c, x, "#14785a");
    // Le chateau d'eau.
    on(c, VALVE, () => {
      for (const x of [-30, 30]) bar(c, "#8a4a2f", 7, x, 2, x * 0.8, -104);
      line(c, INK, 3, -28, -30, 26, -84); line(c, INK, 3, 28, -30, -26, -84);
      drum(c, 0, -176, -100, 96, "#ff8a3d", "#c24a3a");
      roof(c, 0, -172, 128, 44, "#43d6c5", "#17838f", "#b6fff0");
    });
  },
  live(c, s, t, dt) {
    const step = s.n[0] || 0;
    s.k += dt;
    // Lancee au bouton, la scene se joue toute seule.
    if (s.go && !s.done && s.k > 0.9) { s.n[0] = step + 1; s.k = 0; if (s.n[0] > 3) { s.n[0] = 4; s.done = true; } }
    for (let x = VALVE; x < 320; x += 20) on(c, x, () => { line(c, INK, 20, 0, -11, 21, -11); });
    for (let x = VALVE; x < 320; x += 20) on(c, x, () => { line(c, "#8a6bf0", 14, 0, -11, 21, -11); line(c, "#c9b6ff", 3, 0, -15, 21, -15); });
    for (const x of [-120, 0, 110, 196, 258]) on(c, x, () => ink(c, box(-6, -23, 12, 24, 3), "#ffd23f", "#dd7a2a", { dx: 4, dy: 0, lw: 2 }));
    on(c, VALVE, () => {
      bar(c, "#8a6bf0", 13, 0, -100, 0, -14);
      const a = s.done ? Math.min(s.k, 1.2) * 5 : Math.sin(t * 4) * (step >= 3 ? 0.35 : 0.05);
      c.save(); c.translate(0, -50); c.rotate(a);
      for (let i = 0; i < 3; i++) { bar(c, "#ff3f5f", 5, -22, 0, 22, 0); c.rotate(TAU / 6); }
      ink(c, oval(0, 0, 8), "#ffd23f"); c.restore();
      c.strokeStyle = INK; c.lineWidth = 9; c.stroke(oval(0, -50, 24)); c.strokeStyle = "#ff3f5f"; c.lineWidth = 5; c.stroke(oval(0, -50, 24));
    });
    LEAKS.forEach((x, i) => on(c, x, () => {
      if (i < step || s.done) { ink(c, box(-13, -26, 26, 19, 4), "#fff3df", "#d8bfd0", { dx: 4, dy: 4, lw: 2 }); line(c, INK, 2, -6, -21, 6, -12); line(c, INK, 2, 6, -21, -6, -12); }
      if (i === step && !s.done) for (let d = 0; d < 16; d++) {
        const u = (t * 1.3 + d / 16) % 1, side = d % 2 ? 1 : -1, w = 12 + (d % 5) * 9;
        ink(c, oval(side * w * u, -20 - Math.sin(u * Math.PI) * (76 + (d % 3) * 22), 5, 7), "#2b8fd6", undefined, { lw: 1.6 });
      }
    }));
    on(c, step < 3 ? LEAKS[step] - 40 : -164, () => folk(c, 0, 2, 64, ROBES[1], { dir: step < 3 ? 1 : -1, arm: s.done ? 2.4 : 1.8 + Math.sin(t * 9) * 0.3, happy: s.done ? t * 5 : 0 }));
    for (const x of [160, 240, 306]) if (s.done) bloom(c, x, "#ff5d8f", 30 + Math.sin(t + x) * 2);
  },
  hit(x, y, s) { const k = s.n[0] || 0; return !s.go && !s.done && (k < 3 ? Math.abs(x - LEAKS[k]) < 42 && y > -130 : Math.abs(x - VALVE) < 60 && y > -120); },
  tap(x, y, s) { if (!pipes.hit(x, y, s)) return; const k = s.n[0] || 0; s.n[0] = k + 1; s.k = 0; if (k === 3) s.done = true; },
  act: (s) => { s.go = true; s.k = 1; },
};

/* 5. Decouvrir : les paniers abandonnes devant la livraison. */
const BASKETS = [128, 170, 212, -170, -218];
const truck = (c: C, x: number, y: number, s = 1) => {
  c.save(); c.translate(x, y); c.scale(s, s);
  ink(c, box(-16, -13, 19, 15, 2), "#ff5d8f", undefined, { lw: 2 }); ink(c, path((p) => { p.moveTo(3, -8); p.lineTo(10, -8); p.lineTo(15, -2); p.lineTo(15, 2); p.lineTo(3, 2); p.closePath(); }), "#ffd23f", undefined, { lw: 2 });
  for (const k of [-9, 9]) ink(c, oval(k, 3, 3.6), "#fff3df", undefined, { lw: 2 });
  c.restore();
};
const basket = (c: C, x: number, y: number, full = true) => {
  if (full) { ink(c, box(x - 9, y - 27, 10, 13, 2), "#43d6c5", undefined, { lw: 1.8 }); ink(c, oval(x + 6, y - 20, 6), "#ff5d8f", undefined, { lw: 1.8 }); }
  ink(c, path((p) => { p.moveTo(x - 17, y - 18); p.lineTo(x - 12, y); p.lineTo(x + 12, y); p.lineTo(x + 17, y - 18); p.closePath(); }), "#ffd23f", "#dd7a2a", { dx: 6, dy: 0, lw: 2.2 });
  line(c, INK, 1.8, x - 15, y - 11, x + 15, y - 11);
};
const market: Stop = {
  sky: "#7fd6ff", haze: "#aee6ff", grass: "#ffd15c",
  still(c) {
    tree(c, -312, 90, 100, SUMMER, 51);
    on(c, 288, () => {
      // Le guichet de livraison.
      ink(c, box(-46, -86, 92, 90, 6), "#8a6bf0", "#4a2fae", { dx: 14, dy: 0 });
      ink(c, box(-32, -68, 64, 36, 4), "#2a1650");
      ink(c, box(-52, -34, 104, 11, 4), "#c9693f", "#8c3b3a", { dx: 0, dy: 5 });
      ink(c, box(-40, -146, 80, 46, 8), "#fff3df", "#e6c9b5", { dx: 5, dy: 5 });
      truck(c, 2, -117, 1.7);
      bar(c, "#8a4a2f", 5, -20, -100, -20, -88); bar(c, "#8a4a2f", 5, 20, -100, 20, -88);
    });
    for (const x of [-140, 246]) tuft(c, x, "#dd7a2a");
  },
  live(c, s, t, dt) {
    BASKETS.forEach((x, i) => {
      if (s.go && t > 0) s.n[i] ||= 0.001;
      if (s.n[i]) s.n[i] = Math.min(1, s.n[i] + dt * 2);
      const k = smooth(s.n[i] || 0);
      on(c, x, () => {
        basket(c, 0, 3 - (k ? 0 : Math.max(0, Math.sin(t * 3 - i)) * 5));
        if (k > 0) { const y = -34 - 38 * k; ink(c, box(-23 * k, y - 18 * k, 46 * k, 36 * k, 5), "#fff3df", "#e6c9b5", { dx: 3, dy: 3 }); if (k > 0.5) truck(c, 0, y + 4, k); }
      });
    });
    if (!s.done && BASKETS.every((_, i) => s.n[i] >= 1)) s.done = true;
    for (let i = 0; i < 2; i++) {
      const u = (t * 0.11 + i * 0.5) % 1, go = u < 0.5;
      on(c, go ? -120 + u * 2 * 360 : 240 - (u - 0.5) * 2 * 360, () => folk(c, 0, 8, 58, ROBES[i * 2 + 2], { step: t * 8 + i, dir: go ? 1 : -1, carry: go ? "#ffd23f" : undefined }));
    }
  },
  hit: (x, y, s) => y > -70 && BASKETS.some((b, i) => !s.n[i] && Math.abs(x - b) < 24),
  tap: (x, y, s) => { if (y > -80) BASKETS.forEach((b, i) => { if (Math.abs(x - b) < 26) s.n[i] ||= 0.001; }); },
  act: (s) => { s.go = true; },
};

/* 6. Experimenter : la moitie des visiteurs voit le cout plus tot. */
const split: Stop = {
  sky: "#c9a8ff", haze: "#dcc6ff", grass: "#ff9d6e",
  still(c) {
    [[-206, "#43d6c5", "#17838f"], [206, "#ff8fc4", "#b84cae"]].forEach(([x, a, b]) => on(c, x as number, () => {
      ink(c, box(-44, -44, 88, 48, 5), a as string, b as string, { dx: 13, dy: 0 });
      ink(c, box(-52, -52, 104, 12, 4), "#fff3df", "#d8bfd0", { dx: 0, dy: 5 });
      ink(c, path((p) => { p.moveTo(-14, -52); p.bezierCurveTo(-36, -84, -12, -92, -10, -112); p.lineTo(10, -112); p.bezierCurveTo(12, -92, 36, -84, 14, -52); p.closePath(); }), "#ffd23f", "#dd7a2a", { dx: 9, dy: 0 });
    }));
    for (const x of [-136, 140, 290]) tuft(c, x, "#b9313f");
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 0.9 : 0));
    if (s.go && s.k >= 1) s.done = true;
    const k = smooth(s.k);
    [-206, 206].forEach((x, i) => on(c, x, () => {
      ink(c, oval(0, -148, 19), "#fff3df"); word(c, i ? "B" : "A", 0, -139, 25);
      if (i && k > 0) { ink(c, box(28, -108 - 6 * k, 58 * k, 40 * k, 6), "#fff3df", "#e6c9b5", { dx: 4, dy: 4 }); if (k > 0.6) truck(c, 56, -90, 1.25 * k); }
      if (i && !s.go) { const y = -96 + Math.sin(t * 3) * 5; c.setLineDash([5, 5]); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(box(30, y - 18, 54, 38, 6)); c.setLineDash([]); word(c, "?", 57, y + 10, 26); }
    }));
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.1 + i / 6) % 1, side = i % 2 ? 1 : -1;
      // B garde son panier, A le pose apres coup.
      const keep = side > 0 && s.go;
      on(c, side * (132 + u * 190), () => folk(c, 0, 10, 54, ROBES[i], { step: t * 8 + i, dir: side, carry: keep || u < 0.45 ? "#ffd23f" : undefined }));
    }
  },
  hit: (x, y, s) => !s.go && x > 140 && x < 300 && y > -180,
  tap(x, y, s) { if (split.hit(x, y, s)) s.go = true; },
  act: (s) => { s.go = true; },
};

/* 7. Construire : un etage par clic. */
const TINT = [["#ff7f6b", "#b8365f"], ["#ffd23f", "#dd7a2a"], ["#43b8d6", "#21689f"]];
const site: Stop = {
  sky: "#ffb27a", haze: "#ffc9a0", grass: "#a1d65c",
  still(c) {
    tree(c, -262, 84, 110, AUTUMN, 71);
    on(c, -196, () => { for (const [x, y, k] of [[-34, 0, 0], [0, 0, 1], [34, 0, 2], [-17, -26, 1], [17, -26, 0], [0, -52, 2]]) ink(c, box(x - 16, y - 24, 32, 26, 3), TINT[k][0], TINT[k][1], { dx: 6, dy: 0 }); });
    on(c, 214, () => ink(c, box(-66, -14, 132, 18, 4), "#fff3df", "#d8bfd0", { dx: 0, dy: 7 }));
    for (const x of [136, 296]) tuft(c, x, "#14785a");
  },
  live(c, s, t, dt) {
    s.k += dt;
    if (s.go && !s.done && s.k > 0.55) { s.n.push(0); s.k = 0; }
    s.n.forEach((v, i) => { s.n[i] = Math.min(1, v + dt * 2.2); });
    if (!s.done && s.n.length === 4 && s.n[3] >= 1) s.done = true;
    on(c, 214, () => {
      s.n.forEach((v, i) => {
        const e = 1 - (1 - v) * (1 - v), y = -14 - i * 50 - (1 - e) * 170, sq = 1 + Math.sin(Math.min(1, v * 1.4) * Math.PI * 2) * 0.05 * (v > 0.6 ? 1 : 0);
        c.save(); c.translate(0, y); c.scale(2 - sq, sq);
        if (i < 3) { ink(c, box(-52, -50, 104, 52, 4), TINT[i][0], TINT[i][1], { dx: 17, dy: 0 }); if (i) window_(c, -22, -11, 18, 28, "#fff3df", "#fff0b0"); else ink(c, arch(-20, 1, 24, 40), "#6a45d8"); window_(c, 22, -11, 18, 28, "#fff3df", "#fff0b0"); }
        else { roof(c, 0, 0, 148, 60, "#6a45d8", "#3c239a", "#b99bff"); bar(c, "#8a4a2f", 3, 0, -60, 0, -88); ink(c, poly(0, -88, 26 + Math.sin(t * 5) * 3, -80, 0, -72), "#ff3f7f", undefined, { lw: 2 }); }
        c.restore();
      });
      if (!s.done && !s.go) { const y = -52 - s.n.length * 50 + Math.sin(t * 3) * 5; c.setLineDash([7, 6]); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(s.n.length < 3 ? box(-52, y - 14, 104, 48, 4) : poly(-70, y + 36, 0, y - 22, 70, y + 36)); c.setLineDash([]); }
    });
    on(c, 140, () => folk(c, 0, 2, 64, ROBES[1], { arm: 1.7 + Math.sin(t * 6) * 0.5, happy: s.done ? t * 5 : 0 }));
    on(c, -140, () => folk(c, 0, 2, 60, ROBES[4], { dir: -1, arm: 1.1 }));
  },
  hit: (x, y, s) => !s.go && s.n.length < 4 && Math.abs(x - 214) < 90 && y < 10,
  tap(x, y, s) { if (site.hit(x, y, s)) { s.n.push(0); s.k = 0; } },
  act: (s) => { s.n.push(0); s.k = 0; },
};

/* 8. Evoluer : on hisse la question suivante. */
const lookout: Stop = {
  sky: "#8fe3cf", haze: "#b5f0e2", grass: "#6d8cf2",
  still(c) {
    tree(c, -246, 88, 112, BLUE, 81);
    on(c, 218, () => { for (const [w, y] of [[130, 0], [96, -18], [62, -36]]) ink(c, box(-w / 2, y - 18, w, 21, 5), "#fff3df", "#d8bfd0", { dx: 9, dy: 5 }); });
    for (const x of [-140, 134]) bloom(c, x, "#ffffff");
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 0.7 : 0));
    if (s.k >= 1) s.done = true;
    const k = smooth(s.k);
    on(c, 218, () => {
      bar(c, "#8a4a2f", 6, 0, -54, 0, -198);
      ink(c, oval(0, -204, 7), "#ffd23f");
      const y = -84 - 62 * k, w = Math.sin(t * 3) * 6;
      ink(c, path((p) => { p.moveTo(3, y - 44); p.bezierCurveTo(36, y - 58 + w, 62, y - 30 - w, 98, y - 44); p.lineTo(98, y + 18); p.bezierCurveTo(62, y + 32 - w, 36, y + 4 + w, 3, y + 18); p.closePath(); }), "#ff5d8f", "#a92c78", { dx: 0, dy: 9 });
      word(c, "?", 50, y + 4, 44, "#fff3df");
      folk(c, -34, -36, 58, ROBES[2], { arm: 2.4 + (s.go && !s.done ? Math.sin(t * 12) * 0.5 : 0) });
    });
    // Les clients reviennent, et pas seuls.
    for (let i = 0; i < 4; i++) { const u = (t * 0.07 + i * 0.25) % 1; if (i < 2 || s.done) on(c, -330 + u * 210, () => folk(c, 0, 6, 56, ROBES[(i + 3) % 6], { step: t * 7 + i, carry: i % 2 ? "#ffd23f" : undefined, happy: s.done ? t * 4 : 0 })); }
  },
  hit: (x, y, s) => !s.go && Math.abs(x - 240) < 90 && y < 0,
  tap(x, y, s) { if (lookout.hit(x, y, s)) s.go = true; },
  act: (s) => { s.go = true; },
};

export const STOPS: Stop[] = [brief, orchard, doors, pipes, market, split, site, lookout];
