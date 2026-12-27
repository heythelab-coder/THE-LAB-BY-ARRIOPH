import {
  arch, balloon, bar, box, bunting, clamp, deck, drum, folk, foliage, gear, ink, INK, lantern, line, mill, mix, oval, path, poly,
  rnd, roof, ROBES, smoke, smooth, star, TAU, window_, zellige, type C, type Leaves,
} from "./ink";

/** Le pointeur dans le repere de l'etage. `on` : vrai si la souris ou le doigt est la. */
export type Ptr = { x: number; y: number; on: boolean };
/** Ce que l'etage retient : `go` (le geste est lance), `k` (son avancee animee), `done`. */
export type Play = { go: boolean; k: number; done: boolean; n: number[]; spin: number };
export const newPlay = (): Play => ({ go: false, k: 0, done: false, n: [], spin: 0 });

export type Floor = {
  sky: string;
  haze: string;
  far: string;
  trunk: [string, string];
  leaves: Leaves;
  /** Le decor fixe, dessine une fois puis garde en image. */
  still: (c: C) => void;
  /** Ce qui bouge, redessine a chaque image. */
  live: (c: C, s: Play, t: number, dt: number, p: Ptr) => void;
  /** Peut-on cliquer ici ? */
  hit?: (x: number, y: number, s: Play) => boolean;
  tap?: (x: number, y: number, s: Play) => void;
  /** Le geste entier, lance depuis le bouton du texte. */
  act?: (s: Play) => void;
  /** L'etage est dans le noir : seuls ces cercles sont eclaires. */
  lights?: (s: Play, t: number, p: Ptr) => [x: number, y: number, r: number][];
};

const WOOD: [string, string] = ["#c9693f", "#8c3b3a"];
const near = (x: number, y: number, a: number, b: number, r: number) => Math.hypot(x - a, y - b) < r;

function hut(c: C, x: number, y: number, w: number, h: number, wall: string, shade: string, r: [string, string, string], glow = "#ffd977") {
  ink(c, path((p) => { p.moveTo(x - w * 0.44, y - h); p.quadraticCurveTo(x - w * 0.56, y - h * 0.4, x - w * 0.47, y); p.lineTo(x + w * 0.47, y); p.quadraticCurveTo(x + w * 0.56, y - h * 0.4, x + w * 0.44, y - h); p.closePath(); }), wall, shade, { dx: w * 0.24, dy: 0 });
  window_(c, x, y - h * 0.24, w * 0.24, h * 0.44, r[0], glow);
  roof(c, x, y - h + 3, w * 1.36, h * 0.92, r[0], r[1], r[2]);
  bar(c, r[1], 3, x, y - h * 1.9, x, y - h * 2.12);
  ink(c, oval(x, y - h * 2.16, 4.5), "#ffd23f", undefined, { lw: 2 });
}
const pot = (c: C, x: number, y: number, s: number, fill: string, leaves: Leaves, seed: number) => {
  foliage(c, x, y - 34 * s, 46 * s, 36 * s, leaves, seed);
  ink(c, path((p) => { p.moveTo(x - 13 * s, y - 20 * s); p.lineTo(x - 9 * s, y); p.lineTo(x + 9 * s, y); p.lineTo(x + 13 * s, y - 20 * s); p.closePath(); }), fill, mix(fill, INK, 0.3), { dx: 5 * s, dy: 0, lw: 2 });
};
const vine = (c: C, x: number, y: number, len: number, [b, , l]: Leaves) => {
  line(c, INK, 2, x, y, x + 3, y + len);
  for (let i = 0; i < len / 9; i++) ink(c, oval(x + (i % 2 ? 6 : -5), y + 6 + i * 9, 6, 3.4, i % 2 ? 0.5 : -0.5), i % 3 ? b : l, undefined, { lw: 1.5 });
};

const NIGHT: Leaves = ["#2f7fd1", "#2341a0", "#6fc3f2"];
const VIOLET: Leaves = ["#a653e8", "#5a2bb0", "#d99bff"];
const ROSE: Leaves = ["#e83fa0", "#9a1f8f", "#ff8fcb"];
const RUST: Leaves = ["#ff6f3c", "#b92f45", "#ffb066"];
const JUNGLE: Leaves = ["#2fae7c", "#0f6a63", "#8fe88b"];
const MINT: Leaves = ["#3cc48f", "#157a78", "#b9f29a"];
const GRASS: Leaves = ["#57c95a", "#1f8a5b", "#c8f071"];

/* ---------- Le sommet ---------- */
const crown: Floor = {
  sky: "#17125e", haze: "#2b2590", far: "#221b7a", trunk: ["#7a3fa8", "#46217c"], leaves: NIGHT,
  still(c) {
    drum(c, 0, 60, 345, 176, "#5a6fe8", "#3336a8");
    zellige(c, -88, 118, 176, 22, ["#fff3df", "#ff5d8f", "#43d6c5"]);
    window_(c, -36, 222, 30, 48, "#ff8fc4", "#ffd977");
    window_(c, 38, 262, 30, 48, "#ff8fc4", "#ffd977");
    // Le mat du moulin, derriere les maisons.
    for (const s of [-1, 1]) bar(c, "#8a3f9e", 7, 62 + s * 34, 50, 62 + s * 7, -196);
    for (let i = 0; i < 6; i++) { const y = 20 - i * 38, w = 31 - i * 4.4; line(c, INK, 3, 62 - w, y, 62 + w - 4, y - 34); line(c, INK, 3, 62 + w, y, 62 - w + 4, y - 34); }
    foliage(c, -226, 28, 150, 92, NIGHT, 4);
    foliage(c, 232, 34, 130, 86, VIOLET, 9);
    deck(c, 0, 60, 500, ...WOOD);
    hut(c, 152, 60, 104, 74, "#ff8fc4", "#b84cae", ["#43d6c5", "#17838f", "#b6fff0"]);
    // La grande maison ronde et sa cheminee.
    bar(c, "#ff8a3d", 15, -38, -96, -38, -142);
    ink(c, box(-50, -152, 24, 11, 4), "#ff8a3d", "#c24a3a", { dx: 5, dy: 3 });
    ink(c, path((p) => { p.moveTo(-172, 60); p.bezierCurveTo(-198, -60, -150, -104, -82, -104); p.bezierCurveTo(-14, -104, 32, -60, 8, 60); p.closePath(); }), "#ff7fb6", "#a93fb0", { dx: 48, dy: 6 });
    roof(c, -82, -72, 226, 84, "#3fc7b8", "#14748a", "#b6fff0", 26);
    ink(c, oval(-82, -160, 15), "#ffd23f", "#e59a1e", { dx: 5, dy: 4 });
    zellige(c, -176, 26, 188, 18, ["#fff3df", "#6f8cff", "#ffd23f"]);
    ink(c, arch(-82, 60, 58, 88), "#43d6c5", "#1d938f");
    ink(c, arch(-82, 60, 42, 74), "#ffd977", undefined);
    window_(c, -138, 14, 26, 42, "#43d6c5", "#ffd977");
    window_(c, -28, 14, 26, 42, "#43d6c5", "#ffd977");
    pot(c, -198, 60, 0.9, "#ff8a3d", ROSE, 3);
    pot(c, 226, 60, 0.9, "#43d6c5", ROSE, 6);
    vine(c, -226, 76, 74, NIGHT);
    vine(c, 214, 76, 52, NIGHT);
  },
  live(c, s, t, dt, p) {
    s.spin += dt * (0.7 + (p.on ? 1.1 : 0));
    mill(c, 62, -204, 92, s.spin, "#ff5d9e", "#ffa3d1");
    smoke(c, -38, -160, t, "#cfd8ff");
    bunting(c, -170, -46, -240, -4, 14, t);
    bunting(c, 62, -108, 206, -84, 30, t);
    lantern(c, -150, 75, 22, t, "#ff8fc4");
    lantern(c, 120, 75, 40, t, "#ffb93d");
    lantern(c, 168, 75, 16, t, "#43d6c5");
    const wave = p.on && Math.hypot(p.x, p.y) < 420 ? 2.3 : 0.1;
    folk(c, 40, 60, 52, ROBES[1], { dir: -1, arm: wave + Math.sin(t * 7) * (wave > 1 ? 0.4 : 0.05) });
    folk(c, -82, 60, 54, ROBES[2], { arm: 0.2 });
    folk(c, 86 + Math.sin(t * 0.4) * 12, 60, 46, ROBES[3], { step: t * 4, dir: Math.cos(t * 0.4) > 0 ? 1 : -1 });
    folk(c, 212, 76, 44, ROBES[0], { sit: true, arm: 0.6 });
  },
};

/* ---------- 1. Strategie : l'observatoire ---------- */
const STARS = [[-250, -250], [-176, -166], [-262, -92], [-210, 12], [-118, -270], [120, -286], [214, -236], [262, -140], [176, -150], [236, -30], [-285, -180], [150, -48]];
const ODD = 6;
const observatory: Floor = {
  sky: "#2b1d97", haze: "#4130b8", far: "#3626a6", trunk: ["#5a4fd6", "#33289a"], leaves: VIOLET,
  still(c) {
    foliage(c, -205, 118, 140, 90, VIOLET, 12);
    drum(c, 0, -130, 160, 228, "#7d8cff", "#4a45c4");
    zellige(c, -115, 92, 230, 26, ["#fff3df", "#ff8a3d", "#6a3fd0"]);
    roof(c, 0, -122, 330, 84, "#ff8a3d", "#b63c5a", "#ffd08a", 146);
    ink(c, arch(0, 86, 112, 156), "#ffd23f", "#e07a2e", { dx: 10, dy: 0 });
    ink(c, arch(0, 86, 90, 138), "#1d1357");
    deck(c, 0, 158, 470, ...WOOD);
    pot(c, 206, 158, 1, "#ff5d8f", ROSE, 21);
    // Des cartes roulees et un globe.
    bar(c, "#fff3df", 9, 150, 152, 158, 112);
    bar(c, "#ffd08a", 9, 166, 152, 164, 120);
    ink(c, oval(-168, 130, 20), "#43d6c5", "#17838f", { dx: 7, dy: 5 });
    ink(c, path((p) => { p.ellipse(-172, 126, 9, 6, 0.4, 0, TAU); }), "#ffd23f", undefined, { lw: 1.6 });
    bar(c, "#8a4a2f", 4, -182, 154, -168, 150, -154, 154);
    vine(c, -214, 174, 60, VIOLET);
  },
  live(c, s, t, dt, p) {
    s.k = clamp(s.k + (s.go ? dt * 0.8 : 0));
    const [ox, oy] = STARS[ODD];
    const aim = s.go ? [ox, oy] : p.on ? [p.x, p.y] : [Math.cos(t * 0.35) * 230, -190 + Math.sin(t * 0.5) * 60];
    const want = Math.atan2(Math.min(aim[1], 60) - 30, aim[0]);
    s.spin += Math.atan2(Math.sin(want - s.spin), Math.cos(want - s.spin)) * (1 - Math.exp(-dt * 6));
    const a = s.spin;
    // Le faisceau : ce que la lunette regarde.
    c.fillStyle = "rgba(255,226,140,.2)";
    c.fill(poly(Math.cos(a) * 130, 30 + Math.sin(a) * 130, Math.cos(a - 0.13) * 430, 30 + Math.sin(a - 0.13) * 430, Math.cos(a + 0.13) * 430, 30 + Math.sin(a + 0.13) * 430));
    STARS.forEach(([x, y], i) => {
      const d = Math.abs(Math.atan2(Math.sin(Math.atan2(y - 30, x) - a), Math.cos(Math.atan2(y - 30, x) - a)));
      const seen = smooth(1 - d / 0.17);
      if (i === ODD) {
        for (let j = 0; j < STARS.length; j++) if (j !== i && s.k > 0) {
          const u = smooth(s.k * 1.6 - j * 0.05);
          c.globalAlpha = 0.5;
          line(c, "#ffe28c", 1.6, x, y, x + (STARS[j][0] - x) * u, y + (STARS[j][1] - y) * u);
          c.globalAlpha = 1;
        }
        const big = Math.max(seen * 0.45, s.k);
        if (s.k) star(c, x, y, 58 * smooth(s.k) + Math.sin(t * 3) * 5, "rgba(255,210,63,.35)", t * 0.2, 8);
        star(c, x, y, 12 + big * 22, mix("#dfe3ff", "#ffd23f", big * 1.8), Math.sin(t) * 0.1);
      } else star(c, x, y, 11 + seen * 6 + Math.sin(t * 2 + i) * 1.4, "#dfe3ff", 0);
    });
    c.save();
    c.translate(0, 30);
    c.rotate(a);
    ink(c, box(-46, -13, 80, 26, 5), "#ff5d8f", "#a92c78", { dx: 0, dy: 9 });
    ink(c, box(30, -17, 62, 34, 5), "#ffd23f", "#e07a2e", { dx: 0, dy: 12 });
    ink(c, box(88, -23, 42, 46, 6), "#ff5d8f", "#a92c78", { dx: 0, dy: 16 });
    ink(c, oval(130, 0, 6, 22), "#c9f4ff", "#7fb9ff", { dx: 2, dy: 6 });
    c.restore();
    ink(c, oval(0, 34, 13), "#fff3df", "#c9a9c9", { dx: 4, dy: 4 });
    folk(c, 0, 158, 62, ROBES[1], { dir: Math.cos(a) > 0 ? 1 : -1, arm: 1.9, happy: s.go ? t * 5 : 0 });
    folk(c, 110, 158, 50, ROBES[4], { dir: 1, arm: s.go ? 2.4 : 0.3, happy: s.go ? t * 5 + 1 : 0 });
    lantern(c, -118, -110, 28, t, "#ffd23f");
    lantern(c, 122, -110, 44, t, "#ff8fc4");
  },
  hit: (x, y, s) => !s.go && STARS.some(([a, b]) => near(x, y, a, b, 30)),
  tap: (x, y, s) => { if (near(x, y, STARS[ODD][0], STARS[ODD][1], 38)) s.go = s.done = true; },
  act: (s) => { s.go = s.done = true; },
};

/* ---------- 2. Experiences : la boutique ---------- */
const shop: Floor = {
  sky: "#6326a8", haze: "#7d3cc4", far: "#7030b6", trunk: ["#8a3fc0", "#54218c"], leaves: ROSE,
  still(c) {
    foliage(c, 222, 112, 150, 104, ROSE, 31);
    foliage(c, -236, 128, 110, 74, VIOLET, 33);
    drum(c, 0, -140, 160, 262, "#ffb25c", "#d3553f", true);
    zellige(c, -131, -112, 262, 26, ["#fff3df", "#2b8fd6", "#ff5d8f", "#43d6c5"]);
    window_(c, -82, -34, 32, 50, "#43d6c5", "#fff0b0");
    window_(c, 82, -34, 32, 50, "#43d6c5", "#fff0b0");
    deck(c, 0, 158, 540, ...WOOD, false);
    // L'etal : jarres, tapis roules, paniers.
    for (const [x, col, h] of [[176, "#43d6c5", 42], [204, "#ff5d8f", 32], [230, "#ffd23f", 38]] as const)
      ink(c, path((p) => { p.moveTo(x - 7, 158 - h); p.bezierCurveTo(x - 20, 158 - h * 0.6, x - 13, 158, x - 8, 158); p.lineTo(x + 8, 158); p.bezierCurveTo(x + 13, 158, x + 20, 158 - h * 0.6, x + 7, 158 - h); p.closePath(); }), col, mix(col, INK, 0.35), { dx: 7, dy: 0 });
    vine(c, 250, 174, 66, ROSE);
    vine(c, -250, 174, 44, ROSE);
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 1.4 : 0));
    const k = smooth(s.k);
    const w = 34 + k * 74, h = 58 + k * 74;
    ink(c, arch(0, 158, w + 22, h + 18), "#43d6c5", "#17838f", { dx: 9, dy: 0 });
    ink(c, arch(0, 158, w, h), mix("#3a1650", "#ffd977", k));
    if (k < 0.5) { ink(c, arch(0, 158, w, h), "#7a3a55", "#54234a", { dx: 10, dy: 0 }); ink(c, oval(8, 130, 3), "#ffd23f", undefined, { lw: 1.6 }); }
    // Le store se deroule avec la porte.
    const aw = 90 + k * 84, ay = 158 - h - 22, drop = 12 + k * 34;
    for (let i = 0; i < 8; i++) {
      const x0 = -aw / 2 + (i * aw) / 8, x1 = x0 + aw / 8;
      ink(c, path((p) => { p.moveTo(x0 * 0.86, ay); p.lineTo(x1 * 0.86, ay); p.lineTo(x1, ay + drop); p.arc((x0 + x1) / 2, ay + drop, aw / 16, 0, Math.PI); p.closePath(); }), i % 2 ? "#fff3df" : "#ff3f7f", i % 2 ? "#e3b9cf" : "#b01f6d", { dx: 0, dy: 9, lw: 2 });
    }
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.085 + i / 6) % 1;
      if (!s.go || k < 0.4) {
        // Ils viennent, hesitent devant la porte, puis repartent.
        const go = u < 0.38 ? u / 0.38 : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
        const wait = u >= 0.38 && u < 0.6;
        folk(c, -258 + go * (212 - (i % 3) * 22), 158, 54, ROBES[i], { step: wait ? undefined : t * 7 + i, dir: u < 0.6 ? 1 : -1, arm: wait ? 1.6 + Math.sin(t * 8) * 0.2 : 0 });
      } else if (u < 0.45) folk(c, -258 + (u / 0.45) * 252, 158, 54, ROBES[i], { step: t * 8 + i });
      else if (u > 0.55) folk(c, 6 + ((u - 0.55) / 0.45) * 252, 158, 54, ROBES[i], { step: t * 8 + i, carry: ["#ff5d8f", "#ffd23f", "#43d6c5"][i % 3], happy: t * 4 });
    }
    lantern(c, -108, -84, 66, t, "#ffb93d", 0.25 + k * 0.75);
    lantern(c, 108, -84, 66, t, "#ffb93d", 0.25 + k * 0.75);
    bunting(c, -131, -118, -262, 40, 26, t);
    bunting(c, 131, -118, 262, 40, 26, t);
  },
  hit: (x, y, s) => !s.go && Math.abs(x) < 62 && y > 40 && y < 170,
  tap(x, y, s) { if (shop.hit!(x, y, s)) s.go = s.done = true; },
  act: (s) => { s.go = s.done = true; },
};

/* ---------- 3. Creation : le mur a peindre ---------- */
const COLS = 9, ROWS = 9, CELL = 30;
const cell = (i: number) => [-135 + (i % COLS) * CELL, -140 + Math.floor(i / COLS) * CELL];
const TILE = ["#ff5d8f", "#2b8fd6", "#ffd23f", "#43d6c5", "#7a45d8", "#ff8a3d"];
const paint = (s: Play, x: number, y: number, r: number) => {
  for (let i = 0; i < COLS * ROWS; i++) {
    const [cx, cy] = cell(i);
    if (!s.n[i] && near(x, y, cx + CELL / 2, cy + CELL / 2, r)) s.n[i] = 0.01;
  }
  if (!s.done && s.n.filter(Boolean).length > COLS * ROWS * 0.6) s.done = s.go = true;
};
const studio: Floor = {
  sky: "#ff9ccf", haze: "#ffb9dd", far: "#ff86c0", trunk: ["#c4579f", "#8a2f86"], leaves: ROSE,
  still(c) {
    foliage(c, -228, 116, 140, 96, RUST, 41);
    foliage(c, 236, 126, 120, 80, ROSE, 43);
    drum(c, 0, -156, 160, 290, "#fff3df", "#e2bcd4");
    roof(c, 0, -150, 380, 74, "#6a45d8", "#3c239a", "#b99bff", 176);
    deck(c, 0, 158, 540, ...WOOD);
    for (const [x, col] of [[176, "#ff5d8f"], [202, "#ffd23f"], [228, "#2b8fd6"], [189, "#43d6c5"]] as const) {
      const y = x === 189 ? 134 : 158;
      ink(c, box(x - 12, y - 24, 24, 24, 3), "#dfe3ff", "#9aa0d8", { dx: 7, dy: 0, lw: 2 });
      ink(c, path((p) => { p.moveTo(x - 13, y - 25); p.lineTo(x + 13, y - 25); p.lineTo(x + 12, y - 15); p.lineTo(x + 5, y - 18); p.lineTo(x + 2, y - 8); p.lineTo(x - 4, y - 18); p.lineTo(x - 12, y - 14); p.closePath(); }), col, undefined, { lw: 2 });
    }
    // Le chevalet.
    bar(c, "#c9693f", 5, -214, 156, -190, 76, -166, 156);
    ink(c, box(-220, 86, 60, 44, 3), "#fff3df");
    ink(c, oval(-196, 108, 13), "#ff8a3d", undefined, { lw: 2 });
    ink(c, poly(-216, 126, -190, 100, -164, 126), "#2b8fd6", undefined, { lw: 2 });
  },
  live(c, s, t, dt, p) {
    if (p.on && !s.go) paint(s, p.x, p.y, 34);
    if (s.go) { s.k = clamp(s.k + dt * 0.9); paint(s, s.spin, 0, s.k * 330); }
    else s.spin = clamp(p.on ? p.x : 0, -110, 110);
    for (let i = 0; i < COLS * ROWS; i++) {
      const [x, y] = cell(i), col = i % COLS, row = Math.floor(i / COLS);
      if (s.n[i]) s.n[i] = Math.min(1, s.n[i] + dt * 3.4);
      const v = smooth(s.n[i] ?? 0), m = Math.min(col, COLS - 1 - col) + Math.min(row, ROWS - 1 - row);
      const a = TILE[m % TILE.length], b = TILE[(m + 2) % TILE.length];
      c.fillStyle = mix("#fff3df", a, v);
      c.fillRect(x, y, CELL, CELL);
      c.strokeStyle = v ? INK : "#cda5c0";
      c.lineWidth = v ? 1.8 : 1.2;
      c.strokeRect(x, y, CELL, CELL);
      if (v) {
        const r = CELL * 0.44 * v * (1 + Math.sin(v * Math.PI) * 0.5);
        const mx = x + CELL / 2, my = y + CELL / 2;
        ink(c, poly(mx - r, my, mx, my - r, mx + r, my, mx, my + r), b, undefined, { lw: 1.6 });
        c.fillStyle = "#fff3df";
        c.fill(oval(mx, my, r * 0.34));
      }
    }
    // Le peintre suit le pinceau, assis sur sa planche.
    const px = s.go ? s.spin : clamp(p.on ? p.x : Math.sin(t * 0.6) * 90, -110, 110);
    const py = s.go ? 60 : clamp(p.on ? p.y + 46 : 40 + Math.sin(t * 0.8) * 30, -60, 128);
    line(c, INK, 3, px - 24, -150, px - 24, py);
    line(c, INK, 3, px + 24, -150, px + 24, py);
    ink(c, box(px - 34, py, 68, 9, 3), WOOD[0], WOOD[1], { dx: 0, dy: 4 });
    folk(c, px - 4, py, 54, ROBES[2], { sit: true, arm: 2 + Math.sin(t * 6) * 0.3 });
    bar(c, "#8a4a2f", 3, px + 8, py - 38, px + 18, py - 56);
    ink(c, oval(px + 20, py - 60, 5, 8, 0.4), "#ff5d8f", undefined, { lw: 2 });
    folk(c, -120, 158, 54, ROBES[5], { dir: -1, arm: 1.5, happy: s.done ? t * 5 : 0 });
    folk(c, 128, 158, 50, ROBES[1], { dir: -1, arm: s.done ? 2.5 : 0.1, happy: s.done ? t * 5 + 2 : 0 });
    lantern(c, -166, -140, 34, t, "#ff8a3d");
    lantern(c, 168, -140, 52, t, "#ffd23f");
  },
  hit: (x, y, s) => !s.done && Math.abs(x) < 140 && y > -140 && y < 130,
  tap: (x, y, s) => paint(s, x, y, 74),
  act: (s) => { s.go = s.done = true; },
};

/* ---------- 4. Acquisition : le port des montgolfieres ---------- */
// Repos, arrivee, taille, couleurs, passagers. La plus grosse n'en amene qu'un.
const FLEET = [
  { from: [-205, -196], to: [-232, 14], s: 1.2, skin: ["#ff4f8b", "#ffd23f"], crew: [5] },
  { from: [212, -226], to: [236, 32], s: 0.82, skin: ["#6a45d8", "#43d6c5"], crew: [0, 2] },
  { from: [168, -40], to: [158, 66], s: 0.56, skin: ["#ffe05a", "#ff6b4a"], crew: [1, 3, 4, 2] },
] as const;
const at = (s: Play, i: number, t: number) => {
  const { from, to } = FLEET[i], k = smooth(s.n[i] || 0);
  return [from[0] + (to[0] - from[0]) * k + (1 - k) * Math.sin(t * 0.3 + i * 2) * 14, from[1] + (to[1] - from[1]) * k];
};
const call = (s: Play, i: number) => { if (!s.n[i]) s.n[i] = 0.001; };
const port: Floor = {
  sky: "#ffb070", haze: "#ffc894", far: "#ff9a60", trunk: ["#d9683f", "#99364f"], leaves: RUST,
  still(c) {
    foliage(c, -120, 128, 130, 86, RUST, 52);
    drum(c, 0, -140, 160, 214, "#43b8d6", "#21689f", true);
    zellige(c, -107, 40, 214, 24, ["#fff3df", "#ff5d8f", "#ffd23f"]);
    window_(c, -52, 6, 30, 50, "#ffd23f", "#fff0b0");
    window_(c, 52, 6, 30, 50, "#ffd23f", "#fff0b0");
    window_(c, 0, -52, 30, 50, "#ffd23f", "#fff0b0");
    ink(c, arch(0, 158, 74, 96), "#ff8a3d", "#c24a3a", { dx: 9, dy: 0 });
    ink(c, arch(0, 158, 54, 80), "#ffd977");
    deck(c, 0, 158, 600, ...WOOD, false);
    for (const x of [-288, -190, 190, 288]) { bar(c, WOOD[0], 7, x, 158, x, 126); ink(c, oval(x, 122, 6), "#ffd23f", undefined, { lw: 2 }); }
    vine(c, -150, 174, 54, RUST);
    vine(c, 128, 174, 72, RUST);
  },
  live(c, s, t, dt) {
    let guests = 0;
    FLEET.forEach((b, i) => {
      if (s.n[i]) s.n[i] = Math.min(3, s.n[i] + dt * 0.55);
      const v = s.n[i] || 0, [x, y] = at(s, i, t);
      balloon(c, x, y, b.s, b.skin[0], b.skin[1], t, v < 1 ? [...b.crew] : []);
      if (v >= 1) b.crew.forEach((r, j) => {
        const u = clamp((v - 1) * 1.1 - j * 0.24);
        if (u < 1) folk(c, x * (1 - u), 158, 50, ROBES[r], { step: t * 9 + j, dir: x > 0 ? -1 : 1, happy: t * 4 });
        else guests++;
      });
    });
    // Une lanterne s'allume par visiteur vraiment arrive.
    for (let i = 0; i < 7; i++) lantern(c, -90 + i * 30, 66, 5 + Math.sin((i / 6) * Math.PI) * 11, t, "#ffd23f", i < guests ? 1 : 0, 0.62);
    folk(c, -52, 158, 54, ROBES[3], { dir: -1, arm: 2.2 + Math.sin(t * 4) * 0.4 });
    if (!s.done && guests === 7) s.done = true;
    // Les oiseaux passent devant.
    for (let i = 0; i < 4; i++) {
      const x = ((t * 26 + i * 170) % 700) - 350, y = -290 + i * 23 + Math.sin(t + i) * 10, f = Math.sin(t * 7 + i) * 7;
      line(c, INK, 2.6, x - 13, y - f, x - 4, y - 3, x, y, x + 4, y - 3, x + 13, y - f);
    }
  },
  hit: (x, y, s) => FLEET.some((b, i) => !s.n[i] && near(x, y, b.from[0], b.from[1], 78 * b.s + 14)),
  tap: (x, y, s) => FLEET.forEach((b, i) => { if (near(x, y, b.from[0], b.from[1], 78 * b.s + 14)) call(s, i); }),
  act: (s) => FLEET.forEach((_, i) => call(s, i)),
};

/* ---------- 5. Recherche : la foret dans le noir ---------- */
const HIDDEN = [[-196, -52], [200, 26], [0, 96]];
const forest: Floor = {
  sky: "#0b3a4a", haze: "#11505f", far: "#0f4856", trunk: ["#17575a", "#0a3843"], leaves: JUNGLE,
  still(c) {
    foliage(c, -212, -196, 190, 110, JUNGLE, 61);
    foliage(c, 214, -186, 200, 118, JUNGLE, 62);
    drum(c, 0, -160, 160, 210, "#c4583f", "#7d2c4a");
    for (let i = 0; i < 9; i++) vine(c, -98 + i * 25, -164 + rnd(i) * 16, 30 + rnd(i * 5) * 88, JUNGLE);
    // Deux branches portent les maisons cachees.
    bar(c, "#c4583f", 18, -70, 46, -150, 14, -262, 6);
    bar(c, "#c4583f", 18, 70, 122, 150, 92, 268, 86);
    foliage(c, -268, 0, 110, 66, JUNGLE, 64);
    foliage(c, 278, 84, 96, 66, JUNGLE, 65);
    hut(c, -196, 6, 88, 62, "#ffd23f", "#e07a2e", ["#ff5d8f", "#a92c78", "#ffb0cf"]);
    hut(c, 200, 84, 88, 62, "#ff8fc4", "#b84cae", ["#6a45d8", "#3c239a", "#b99bff"]);
    ink(c, arch(0, 158, 86, 120), "#43d6c5", "#17838f", { dx: 9, dy: 0 });
    ink(c, arch(0, 158, 64, 100), "#ffd977");
    deck(c, 0, 158, 420, ...WOOD);
    folk(c, -140, 14, 44, ROBES[0], { dir: -1, arm: 2.3 });
    folk(c, 146, 94, 44, ROBES[3], { arm: 2.3 });
    folk(c, 2, 158, 56, ROBES[4], { arm: 2.4 });
    foliage(c, -170, 146, 130, 64, JUNGLE, 66);
    foliage(c, 176, 158, 130, 60, JUNGLE, 67);
    for (const [x, y] of [[-240, 158], [-104, 172], [118, 178], [250, 170]]) {
      bar(c, "#fff3df", 6, x, y, x + 2, y - 20);
      ink(c, path((p) => { p.moveTo(x - 17, y - 19); p.quadraticCurveTo(x + 2, y - 50, x + 21, y - 19); p.closePath(); }), "#ff5d8f", "#a92c78", { dx: 6, dy: 3 });
    }
  },
  lights: (s, t, p) => [
    [p.on ? p.x : Math.sin(t * 0.45) * 210, p.on ? p.y : Math.sin(t * 0.72) * 90, 74],
    ...HIDDEN.map(([x, y], i): [number, number, number] => [x, y, s.k > 0 && i === 2 ? 78 + smooth(s.k) * 520 : smooth(s.n[i] || 0) * 78]),
  ],
  live(c, s, t, dt, p) {
    HIDDEN.forEach((_, i) => { if (s.n[i]) s.n[i] = Math.min(1, s.n[i] + dt * 2); });
    if (s.done) s.k = clamp(s.k + dt * 0.6);
    const lx = p.on ? p.x : Math.sin(t * 0.45) * 210, ly = p.on ? p.y : Math.sin(t * 0.72) * 90;
    if (!s.done) {
      c.fillStyle = "rgba(255,214,110,.16)";
      c.fill(oval(lx, ly, 74));
      c.strokeStyle = "#ffe28c";
      c.lineWidth = 3;
      c.stroke(oval(lx, ly, 74));
    }
    // Des yeux dans le noir, qui suivent la lampe.
    [[-120, -120], [126, -96], [-258, 92], [262, -52], [94, 190]].forEach(([x, y], i) => {
      if (near(lx, ly, x, y, 80) || Math.sin(t * 0.9 + i * 2) > 0.95) return;
      const a = Math.atan2(ly - y, lx - x);
      for (const e of [-8, 8]) { ink(c, oval(x + e, y, 6.4, 7.4), "#fff6d6", undefined, { lw: 1.8 }); c.fillStyle = INK; c.fill(oval(x + e + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 3)); }
    });
    for (let i = 0; i < 14; i++) {
      const x = Math.sin(t * 0.23 + i * 2.4) * 290, y = Math.cos(t * 0.31 + i * 1.7) * 220;
      c.fillStyle = `rgba(210,255,120,${0.35 + 0.35 * Math.sin(t * 3 + i * 2)})`;
      c.fill(oval(x, y, 3.2));
    }
  },
  hit: (x, y, s) => HIDDEN.some(([a, b], i) => !s.n[i] && near(x, y, a, b, 56)),
  tap(x, y, s) {
    HIDDEN.forEach(([a, b], i) => { if (!s.n[i] && near(x, y, a, b, 60)) s.n[i] = 0.01; });
    if (HIDDEN.every((_, i) => s.n[i])) s.done = true;
  },
  act: (s) => { HIDDEN.forEach((_, i) => (s.n[i] ||= 0.01)); s.done = true; },
};

/* ---------- 6. IA et automatisation : l'atelier ---------- */
const LOOSE = [172, 128], SOCKET = [16, -78];
const works: Floor = {
  sky: "#8fe0cf", haze: "#b3eede", far: "#74cfc0", trunk: ["#c98242", "#8a4a3f"], leaves: MINT,
  still(c) {
    foliage(c, -232, 118, 140, 92, MINT, 71);
    foliage(c, 238, 112, 130, 96, GRASS, 72);
    drum(c, 0, -156, 160, 282, "#ff7f6b", "#b8365f");
    roof(c, 0, -150, 370, 76, "#ffd23f", "#dd7a2a", "#fff0a8", 176);
    ink(c, box(-122, -136, 244, 178, 26), "#ffd23f", "#dd7a2a", { dx: 8, dy: 6 });
    ink(c, box(-110, -124, 220, 154, 18), "#35205f", "#22123f", { dx: -9, dy: -7 });
    zellige(c, -141, 54, 282, 22, ["#fff3df", "#2b8fd6", "#ff5d8f"]);
    deck(c, 0, 158, 560, ...WOOD, false);
    pot(c, -258, 158, 1, "#6a45d8", ROSE, 74);
    vine(c, 246, 174, 62, MINT);
  },
  live(c, s, t, dt) {
    s.k = clamp(s.k + (s.go ? dt * 1.1 : 0));
    const on = smooth((s.k - 0.75) / 0.25);
    s.spin += dt * on * 1.5;
    const a = s.spin;
    ink(c, oval(SOCKET[0], SOCKET[1], 7), "#8a7ab8", undefined, { lw: 2 });
    gear(c, -54, -32, 54, a, "#43d6c5", "#17838f");
    gear(c, 60, -12, 46, a * 1.2 + 0.1, "#ff8fc4", "#b84cae");
    const k = smooth(s.k / 0.75), lift = Math.sin(k * Math.PI) * 90;
    const gx = LOOSE[0] + (SOCKET[0] - LOOSE[0]) * k, gy = LOOSE[1] + (SOCKET[1] - LOOSE[1]) * k - lift;
    // Tant qu'elle attend, la piece appelle : un petit saut.
    const hop = s.go ? 0 : Math.max(0, Math.sin(t * 3)) * 9;
    // Le tapis : a l'arret, puis en marche.
    ink(c, box(-236, 132, 380, 18, 9), "#6a45d8", "#3c239a", { dx: 0, dy: 7 });
    for (let i = 0; i < 9; i++) { const x = -222 + i * 44; ink(c, oval(x, 141, 6), "#fff3df", undefined, { lw: 2 }); line(c, INK, 2, x, 141, x + Math.cos(a * 4) * 5, 141 + Math.sin(a * 4) * 5); }
    if (on > 0) for (let i = 0; i < 6; i++) {
      const u = (a * 0.075 + i / 6) % 1, col = ["#ff5d8f", "#ffd23f", "#43d6c5"][i % 3];
      const e = Math.min(1, u * 9, (1 - u) * 9);
      ink(c, box(-224 + u * 350 - 13 * e, 132 - 26 * e, 26 * e, 26 * e, 3), col, mix(col, INK, 0.3), { dx: 6, dy: 4 });
      line(c, INK, 1.6, -224 + u * 350, 132 - 26 * e, -224 + u * 350, 132);
    }
    if (on < 0.5) for (let i = 0; i < 3; i++) {
      const u = (t * 0.05 + i / 3) % 1;
      folk(c, -240 + u * 390, 158, 56, ROBES[i], { step: t * 4 + i, carry: ["#ff5d8f", "#ffd23f", "#43d6c5"][i] });
    } else {
      // Le the de l'apres-midi.
      folk(c, 176, 158, 56, ROBES[0], { sit: true, dir: 1, arm: 1.2 + Math.sin(t * 1.4) * 0.25 });
      folk(c, 256, 158, 56, ROBES[1], { sit: true, dir: -1, arm: 1.1 + Math.sin(t * 1.4 + 2) * 0.25 });
      ink(c, box(200, 134, 34, 6, 3), "#ffd23f", undefined, { lw: 2 });
      bar(c, WOOD[1], 3, 206, 142, 206, 156); bar(c, WOOD[1], 3, 228, 142, 228, 156);
      ink(c, path((p) => { p.moveTo(210, 134); p.quadraticCurveTo(204, 120, 215, 114); p.quadraticCurveTo(228, 118, 224, 134); p.closePath(); }), "#dfe3ff", "#9aa0d8", { dx: 4, dy: 0, lw: 2 });
      smoke(c, 217, 110, t, "#ffffff");
    }
    gear(c, gx, gy - hop, 29, -a * 1.9 + (1 - k) * 3, "#ffd23f", "#e07a2e");
    lantern(c, -158, -140, 40, t, "#ff5d8f", 0.3 + on * 0.7);
    lantern(c, 160, -140, 40, t, "#ff5d8f", 0.3 + on * 0.7);
  },
  hit: (x, y, s) => !s.go && near(x, y, LOOSE[0], LOOSE[1], 48),
  tap(x, y, s) { if (works.hit!(x, y, s)) s.go = s.done = true; },
  act: (s) => { s.go = s.done = true; },
};

/* ---------- 7. Experimentation : le jardin, au pied de la tour ---------- */
const POTS = [-206, 206];
function plant(c: C, x: number, y: number, g: number, t: number, tall: boolean) {
  const h = (tall ? 300 : 96) * g, n = tall ? 7 : 3;
  const px = (u: number) => x + Math.sin(u * 4 + t * 0.8) * 9 * u;
  if (h < 4) return;
  bar(c, "#2fae5c", 7, ...Array.from({ length: 14 }, (_, i) => [px(i / 13), y - (i / 13) * h]).flat());
  for (let i = 1; i <= n; i++) {
    const u = i / (n + 0.6), side = i % 2 ? 1 : -1, r = smooth((g - u * 0.7) / 0.3);
    if (r <= 0) continue;
    const lx = px(u), ly = y - u * h;
    ink(c, path((p) => { p.moveTo(lx, ly); p.quadraticCurveTo(lx + side * 26 * r, ly - 30 * r, lx + side * 54 * r, ly - 12 * r); p.quadraticCurveTo(lx + side * 30 * r, ly + 10 * r, lx, ly); }), "#57c95a", "#1f8a5b", { dx: side * 4, dy: 6 });
  }
  const bloom = smooth((g - 0.7) / 0.3) * (tall ? 1 : 0.42);
  if (bloom > 0.03) {
    const fx = px(1), fy = y - h;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + Math.sin(t * 0.7) * 0.1;
      ink(c, oval(fx + Math.cos(a) * 34 * bloom, fy + Math.sin(a) * 34 * bloom, 25 * bloom, 14 * bloom, a), i % 2 ? "#ff5d8f" : "#ff8fc4", "#b8348a", { dx: 4 * bloom, dy: 4 * bloom, lw: 2.2 });
    }
    ink(c, oval(fx, fy, 21 * bloom), "#ffd23f", "#e59a1e", { dx: 6 * bloom, dy: 5 * bloom });
  }
}
const garden: Floor = {
  sky: "#8fd3ff", haze: "#c2e9ff", far: "#74c3f2", trunk: ["#b8693f", "#7d3a45"], leaves: GRASS,
  still(c) {
    ink(c, path((p) => { p.moveTo(-118, -160); p.bezierCurveTo(-116, 60, -130, 150, -270, 236); p.quadraticCurveTo(0, 262, 270, 236); p.bezierCurveTo(130, 150, 116, 60, 118, -160); p.closePath(); }), "#c9774a", "#8a4048", { dx: 66, dy: -4 });
    for (const [x, d] of [[-70, -46], [-30, -10], [34, 14], [78, 54]]) line(c, "#7d3a45", 3, x, -120 + rnd(x) * 60, x, 60, x + d, 180, x + d * 2, 226);
    ink(c, arch(0, 236, 108, 156), "#43d6c5", "#17838f", { dx: 10, dy: 0 });
    ink(c, arch(0, 236, 84, 134), "#ffd977");
    window_(c, -46, 22, 32, 52, "#ff5d8f", "#fff0b0");
    window_(c, 50, -22, 32, 52, "#ff5d8f", "#fff0b0");
    zellige(c, -118, -108, 236, 26, ["#fff3df", "#2b8fd6", "#ffd23f", "#ff5d8f"]);
    roof(c, 0, -146, 320, 78, "#ff5d8f", "#a92c78", "#ffb0cf", 150);
  },
  live(c, s, t, dt) {
    if (s.go) POTS.forEach((_, i) => (s.n[i] ||= 0.001));
    POTS.forEach((x, i) => {
      if (s.n[i]) s.n[i] = Math.min(1, s.n[i] + dt * 0.42);
      const g = s.n[i] || 0;
      plant(c, x, 196, smooth(g), t, i === 1);
      ink(c, path((p) => { p.moveTo(x - 40, 190); p.lineTo(x - 28, 252); p.lineTo(x + 28, 252); p.lineTo(x + 40, 190); p.closePath(); }), i ? "#6a45d8" : "#ff8a3d", i ? "#3c239a" : "#c24a3a", { dx: 16, dy: 0 });
      ink(c, box(x - 46, 180, 92, 17, 5), i ? "#8a6bf0" : "#ffab66", undefined);
      c.fillStyle = "#fff3df";
      c.font = `600 32px ${getComputedStyle(document.body).fontFamily}`;
      c.textAlign = "center";
      c.fillText(i ? "B" : "A", x, 236);
      // Celui qui arrose.
      const wx = x + (i ? -74 : 74), pour = g > 0 && g < 0.75;
      folk(c, wx, 250, 58, ROBES[i ? 4 : 5], { dir: i ? 1 : -1, arm: 1.2, happy: g >= 1 && i ? t * 5 : 0 });
      c.save();
      c.translate(wx + (i ? 18 : -18), 208);
      c.scale(i ? 1 : -1, 1);
      c.rotate(pour ? 0.6 : 0);
      bar(c, "#43d6c5", 4, 8, 4, 22, -8);
      ink(c, box(-12, -10, 22, 20, 4), "#43d6c5", "#17838f", { dx: 6, dy: 3 });
      c.restore();
      if (pour) for (let d = 0; d < 7; d++) { const u = (t * 1.8 + d / 7) % 1; ink(c, oval(wx + (i ? 1 : -1) * (36 + u * 26), 208 - 14 * u + u * u * 14 - 10, 3, 4.4), "#c9f4ff", undefined, { lw: 1.6 }); }
    });
    if (s.n[0] >= 1 && s.n[1] >= 1) { s.done = true; s.k = clamp(s.k + dt); }
    // Ce que B a appris remonte vers le sommet.
    if (s.done) for (let i = 0; i < 9; i++) {
      const u = (t * 0.3 + i / 9) % 1;
      star(c, Math.sin(u * 9) * 88, 230 - u * 620, 15, "#ffd23f", t);
      star(c, Math.sin(u * 9) * 88, 230 - u * 620, 7, "#ffffff", t);
    }
  },
  hit: (x, y, s) => POTS.some((a, i) => !s.n[i] && Math.abs(x - a) < 80 && y > 120 && y < 270),
  tap: (x, y, s) => POTS.forEach((a, i) => { if (Math.abs(x - a) < 90 && y > 110 && y < 280) s.n[i] ||= 0.001; }),
  act: (s) => { s.go = true; },
};

export const FLOORS: Floor[] = [crown, observatory, shop, studio, port, forest, works, garden];
