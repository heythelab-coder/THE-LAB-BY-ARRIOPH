/**
 * La boite a dessin de la tour (page Services) : trait d'encre, aplats, une
 * ombre franche. Tout est trace en code, dans un repere local ou une histoire
 * mesure environ 600 unites de large.
 */
export type C = CanvasRenderingContext2D;
export const INK = "#1b1033";
export const TAU = Math.PI * 2;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** Un hasard qui ne change pas d'une image a l'autre. */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a), y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * clamp(t)).toString(16).padStart(2, "0")).join("")}`;
};

export const path = (draw: (p: Path2D) => void) => {
  const p = new Path2D();
  draw(p);
  return p;
};
export const box = (x: number, y: number, w: number, h: number, r: number | number[] = 0) => path((p) => p.roundRect(x, y, w, h, r));
export const oval = (x: number, y: number, rx: number, ry = rx, turn = 0) => path((p) => p.ellipse(x, y, rx, ry, turn, 0, TAU));
export const poly = (...pts: number[]) =>
  path((p) => {
    for (let i = 0; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
    p.closePath();
  });

/** Un aplat cerne, avec son ombre franche decalee vers le bas a droite. */
export function ink(c: C, p: Path2D, fill: string, shade?: string, { dx = 9, dy = 7, lw = 2.4 } = {}) {
  c.fillStyle = fill;
  c.fill(p);
  if (shade) {
    const hole = new Path2D();
    hole.rect(-2000, -2000, 4000, 4000);
    hole.addPath(p, new DOMMatrix().translate(-dx, -dy));
    c.save();
    c.clip(p);
    c.fillStyle = shade;
    c.fill(hole, "evenodd");
    c.restore();
  }
  if (lw) {
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.lineJoin = "round";
    c.stroke(p);
  }
}

export function line(c: C, color: string, lw: number, ...pts: number[]) {
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
}

/** Un trait plein cerne d'encre : poteaux, cordes epaisses, echelles. */
export function bar(c: C, color: string, lw: number, ...pts: number[]) {
  line(c, INK, lw + 4, ...pts);
  line(c, color, lw, ...pts);
}

export type Leaves = [base: string, shade: string, light: string];

/** Un bouquet de feuillage : une masse dentelee, trois tons, des touffes cernees. */
export function foliage(c: C, x: number, y: number, w: number, h: number, [base, shade, light]: Leaves, seed = 1) {
  /** Un nuage de feuilles : le bord est fait de petites pointes, comme au pinceau. */
  const tuft = (tx: number, ty: number, tw: number, th: number, k: number) =>
    path((p) => {
      const n = Math.max(9, Math.round((tw + th) / 11));
      const edge = (i: number, out: number) => {
        const a = (i / n) * TAU, wob = 0.84 + 0.16 * Math.sin(a * 3 + seed + k * 2) + (rnd(Math.floor(i) % n + seed + k * 9) - 0.5) * 0.14;
        return [tx + Math.cos(a) * tw * 0.5 * wob * out, ty + Math.sin(a) * th * 0.5 * wob * out] as const;
      };
      p.moveTo(...edge(0, 1));
      for (let i = 0; i < n; i++) p.bezierCurveTo(...edge(i + 0.2, 1.17), ...edge(i + 0.72, 1.2), ...(i === n - 1 ? edge(0, 1) : edge(i + 1, 1)));
      p.closePath();
    });
  const deep = mix(shade, INK, 0.3);
  ink(c, tuft(x, y + h * 0.05, w, h * 0.9, 0), shade, deep, { dx: w * 0.05, dy: h * 0.12, lw: 2.6 });
  const tufts = [[-0.27, 0.04, 0.44, 0.5], [0.26, 0.06, 0.46, 0.5], [-0.02, -0.02, 0.5, 0.52], [-0.17, -0.2, 0.42, 0.44], [0.15, -0.23, 0.44, 0.44]];
  tufts.forEach(([a, b, tw, th], i) => ink(c, tuft(x + a * w, y + b * h, w * tw, h * th, i + 1), i > 2 ? mix(base, light, 0.28) : base, shade, { dx: w * 0.025, dy: h * 0.1, lw: 1.7 }));
  // Les feuilles : claires sur le dessus des touffes, sombres dessous.
  for (let i = 0; i < w / 2.6; i++) {
    const [a, b, tw, th] = tufts[i % 5], q = rnd(seed + i * 3.1) * TAU, d = Math.sqrt(rnd(seed + i * 7.7)) * 0.42;
    const lx = x + a * w + Math.cos(q) * d * w * tw, ly = y + b * h + Math.sin(q) * d * h * th;
    c.fillStyle = Math.sin(q) < 0.1 ? light : deep;
    c.beginPath();
    c.ellipse(lx, ly, 4.6, 2, -0.7 + rnd(i) * 1.4, 0, TAU);
    c.fill();
  }
}

/** Un nuage de dessin anime : des bosses au-dessus, une trainee plate dessous. */
export function cloud(c: C, x: number, y: number, w: number, color: string | CanvasGradient, line = false) {
  const h = w * 0.12;
  const p = path((q) => {
    q.moveTo(x - w * 0.5, y + h * 0.1);
    q.quadraticCurveTo(x - w * 0.4, y - h * 0.5, x - w * 0.3, y - h * 0.3);
    q.bezierCurveTo(x - w * 0.29, y - h * 1.5, x - w * 0.12, y - h * 1.7, x - w * 0.08, y - h * 1.05);
    q.bezierCurveTo(x - w * 0.02, y - h * 2.5, x + w * 0.2, y - h * 2, x + w * 0.18, y - h * 0.8);
    q.bezierCurveTo(x + w * 0.27, y - h * 1.35, x + w * 0.34, y - h * 0.7, x + w * 0.32, y - h * 0.3);
    q.quadraticCurveTo(x + w * 0.42, y - h * 0.4, x + w * 0.5, y + h * 0.05);
    q.quadraticCurveTo(x + w * 0.3, y + h * 0.42, x + w * 0.12, y + h * 0.3);
    q.quadraticCurveTo(x - w * 0.1, y + h * 0.7, x - w * 0.24, y + h * 0.34);
    q.quadraticCurveTo(x - w * 0.4, y + h * 0.4, x - w * 0.5, y + h * 0.1);
  });
  if (line) ink(c, p, color as string, "#dcd3f5", { dx: w * 0.02, dy: h * 0.55 });
  else {
    c.fillStyle = color;
    c.fill(p);
  }
}

/** L'arc en fer a cheval : portes et fenetres de la tour. (x, y) = milieu du seuil. */
export const arch = (x: number, y: number, w: number, h: number) =>
  path((p) => {
    const r = w * 0.58, cy = y - h + r;
    const a = Math.asin((w * 0.5) / r);
    p.moveTo(x - w / 2, y);
    p.lineTo(x - w / 2, cy + Math.cos(a) * r);
    p.arc(x, cy, r, Math.PI / 2 + a, Math.PI / 2 - a + TAU);
    p.lineTo(x + w / 2, y);
    p.closePath();
  });

export function window_(c: C, x: number, y: number, w: number, h: number, frame: string, glow: string) {
  ink(c, arch(x, y + 4, w + 12, h + 12), frame);
  ink(c, arch(x, y, w, h), glow, undefined, { lw: 2 });
  line(c, INK, 1.8, x, y - h + 2, x, y);
  line(c, INK, 1.8, x - w * 0.5, y - h * 0.42, x + w * 0.5, y - h * 0.42);
  ink(c, box(x - w * 0.8, y + 2, w * 1.6, 7, 3), frame, undefined, { lw: 2 });
}

/** Une frise de zellige : des losanges alternes. */
export function zellige(c: C, x: number, y: number, w: number, h: number, colors: string[]) {
  ink(c, box(x, y, w, h), colors[0]);
  c.save();
  c.clip(box(x, y, w, h));
  const n = Math.max(3, Math.round(w / h));
  const s = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x + s * (i + 0.5), cy = y + h / 2;
    c.fillStyle = colors[1 + (i % (colors.length - 1))];
    c.fill(poly(cx - s * 0.46, cy, cx, cy - h * 0.46, cx + s * 0.46, cy, cx, cy + h * 0.46));
    c.fillStyle = colors[0];
    c.fill(oval(cx, cy, h * 0.12));
  }
  c.restore();
}

/** Un tronc de tour : flancs bombes, crenaux en option. */
export function drum(c: C, x: number, y0: number, y1: number, w: number, wall: string, shade: string, crown = false) {
  const h = w / 2, b = w * 0.03;
  if (crown) {
    const n = 7, s = (w + 16) / n;
    for (let i = 0; i < n; i++)
      ink(c, poly(x - h - 8 + i * s + 3, y0 + 4, x - h - 8 + i * s + 3, y0 - 12, x - h - 8 + (i + 0.5) * s, y0 - 24, x - h - 8 + (i + 1) * s - 3, y0 - 12, x - h - 8 + (i + 1) * s - 3, y0 + 4), wall, shade, { dx: 5, dy: 0 });
    ink(c, box(x - h - 10, y0, w + 20, 14, 4), wall, shade, { dx: 16, dy: 4 });
  }
  const p = path((q) => {
    q.moveTo(x - h, y0);
    q.quadraticCurveTo(x - h - b, (y0 + y1) / 2, x - h, y1);
    q.quadraticCurveTo(x, y1 + w * 0.05, x + h, y1);
    q.quadraticCurveTo(x + h + b, (y0 + y1) / 2, x + h, y0);
    q.closePath();
  });
  ink(c, p, wall, shade, { dx: w * 0.24, dy: 0 });
  // Quelques briques, posees sans regle.
  for (let i = 0; i < 14; i++) {
    const bx = x - h * 0.86 + rnd(i + y0) * w * 0.8, by = y0 + 22 + rnd(i * 3 + w) * (y1 - y0 - 40);
    line(c, mix(shade, INK, 0.25), 1.8, bx, by, bx + 12, by + 1);
    if (i % 2) line(c, mix(shade, INK, 0.25), 1.8, bx + 5, by + 1, bx + 5, by + 8);
  }
}

/** Une terrasse de bois qui fait le tour, ses jambes de force, sa rambarde. */
export function deck(c: C, x: number, y: number, w: number, wood: string, shade: string, rail = true) {
  for (const s of [-1, 1]) {
    bar(c, shade, 7, x + s * w * 0.42, y + 8, x + s * w * 0.2, y + 62);
    bar(c, shade, 6, x + s * w * 0.28, y + 8, x + s * w * 0.18, y + 44);
  }
  if (rail)
    for (let i = 0; i <= 12; i++) {
      const px = x - w * 0.48 + (i / 12) * w * 0.96;
      if (Math.abs(px - x) > w * 0.23) bar(c, wood, 3, px, y, px, y - 22);
    }
  if (rail)
    for (const s of [-1, 1]) bar(c, wood, 4, x + s * w * 0.49, y - 23, x + s * w * 0.24, y - 23);
  ink(c, box(x - w / 2, y, w, 15, 6), wood, shade, { dx: 0, dy: 7 });
  for (let i = 1; i < w / 34; i++) line(c, INK, 1.6, x - w / 2 + i * 34 + rnd(i) * 9, y + 2, x - w / 2 + i * 34 + rnd(i) * 9, y + 12);
}

/** Un toit conique en ecailles ; `neck` laisse passer la tour en son milieu. */
export function roof(c: C, x: number, y: number, w: number, h: number, base: string, shade: string, light: string, neck = 0) {
  const p = path((q) => {
    q.moveTo(x + neck / 2, y - h);
    q.quadraticCurveTo(x + Math.max(w * 0.16, neck * 0.62), y - h * 0.4, x + w / 2, y);
    const n = 8;
    for (let i = 0; i < n; i++) q.arc(x + w / 2 - (i + 0.5) * (w / n), y, w / n / 2, 0, Math.PI);
    q.quadraticCurveTo(x - Math.max(w * 0.16, neck * 0.62), y - h * 0.4, x - neck / 2, y - h);
    q.closePath();
  });
  ink(c, p, base, shade, { dx: w * 0.2, dy: 0 });
  c.save();
  c.clip(p);
  for (let r = 1; r < h / 17; r++)
    for (let i = 0; i < 12; i++) {
      const sx = x - w / 2 + (i + (r % 2) * 0.5) * (w / 11);
      c.strokeStyle = i < 5 ? light : mix(shade, INK, 0.3);
      c.lineWidth = 2;
      c.beginPath();
      c.arc(sx, y - r * 17, w / 24, 0.15, Math.PI - 0.15);
      c.stroke();
    }
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 2.4;
  c.stroke(p);
}

const FLAGS = ["#ff5d8f", "#ffd23f", "#43d6c5", "#fff3df", "#ff8a3d"];
/** Une guirlande de fanions qui ondule. */
export function bunting(c: C, x0: number, y0: number, x1: number, y1: number, sag: number, t: number) {
  const at = (u: number) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag];
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 24));
  line(c, INK, 2, ...Array.from({ length: 17 }, (_, i) => at(i / 16)).flat());
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at((i + 0.18) / n), [bx, by] = at((i + 0.82) / n);
    const sway = Math.sin(t * 2.2 + i * 0.8 + x0) * 4;
    ink(c, poly(ax, ay, bx, by, (ax + bx) / 2 + sway, (ay + by) / 2 + 17), FLAGS[i % FLAGS.length], undefined, { lw: 1.8 });
  }
}

/** Une lanterne marocaine au bout de sa corde. `on` : 0 eteinte, 1 allumee. */
export function lantern(c: C, x: number, y: number, len: number, t: number, color = "#ffb93d", on = 1, s = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 1.3 + x * 0.7) * 0.09);
  line(c, INK, 2, 0, 0, 0, len);
  c.translate(0, len);
  c.scale(s, s);
  if (on > 0.02) {
    c.globalAlpha = 0.2 * on;
    c.fillStyle = color;
    c.fill(oval(0, 17, 34));
    c.globalAlpha = 1;
  }
  ink(c, poly(-5, 6, 0, -3, 5, 6), "#8a4a2f", undefined, { lw: 2 });
  ink(c, path((p) => { p.moveTo(-6, 6); p.quadraticCurveTo(-16, 17, -6, 29); p.lineTo(6, 29); p.quadraticCurveTo(16, 17, 6, 6); p.closePath(); }), mix("#5a4a78", color, on), mix("#43365f", mix(color, "#e0522e", 0.55), on), { dx: 6, dy: 2, lw: 2 });
  line(c, INK, 1.4, 0, 7, 0, 28);
  ink(c, box(-7, 28, 14, 5, 2), "#8a4a2f", undefined, { lw: 2 });
  c.restore();
}

/** De la fumee en volutes, plate et cernee. */
export function smoke(c: C, x: number, y: number, t: number, color: string) {
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.16 + i / 5) % 1;
    const r = 5 + u * 17;
    c.globalAlpha = 1 - smooth((u - 0.6) / 0.4);
    ink(c, oval(x + Math.sin(u * 5 + i) * 14 + u * 26, y - u * 130, r * 1.3, r), color, undefined, { lw: 2 });
  }
  c.globalAlpha = 1;
}

export type Robe = [cloth: string, shade: string, stripe: string, skin?: string];
export const ROBES: Robe[] = [
  ["#ff6b4a", "#c93a3a", "#ffd9b8", "#e0a878"],
  ["#ffd23f", "#e59a1e", "#fff6d6", "#a86a44"],
  ["#43d6c5", "#1d938f", "#dffcf4", "#d79a6c"],
  ["#8fd95c", "#3f9a4e", "#f1ffd8", "#efc09a"],
  ["#ff8fc4", "#d14f9b", "#ffe5f2", "#c98a5e"],
  ["#6f8cff", "#3e50c9", "#dfe6ff", "#8a5638"],
];
export type Moves = { step?: number; dir?: number; arm?: number; carry?: string; sit?: boolean; happy?: number };

/** Un habitant : djellaba a capuche pointue, babouches jaunes. (x, y) = ses pieds, h = sa taille. */
export function folk(c: C, x: number, y: number, h: number, [cloth, shade, stripe, skin = "#c98a5e"]: Robe, { step, dir = 1, arm = 0, carry, sit = false, happy = 0 }: Moves = {}) {
  c.save();
  const k = h / 50;
  c.translate(x, y - Math.abs(Math.sin(happy)) * 9 * k);
  c.scale(k * dir, k);
  const s = step === undefined ? 0 : Math.sin(step);
  if (step !== undefined) c.translate(0, -Math.abs(s) * 2.4);
  const lw = 2.1 / Math.max(0.85, k);
  if (sit) {
    ink(c, oval(15, -4, 7, 4), "#ffd23f", undefined, { lw });
    ink(c, path((p) => { p.moveTo(-10, -26); p.quadraticCurveTo(-15, 0, -10, 0); p.lineTo(14, 0); p.quadraticCurveTo(17, -11, 8, -14); p.lineTo(8, -27); p.closePath(); }), cloth, shade, { dx: 5, dy: 3, lw });
  } else {
    ink(c, oval(-5 + s * 5, -2 - Math.max(0, s) * 3, 6, 3.4), "#ffd23f", undefined, { lw });
    ink(c, oval(6 - s * 5, -2 - Math.max(0, -s) * 3, 6, 3.4), "#ffd23f", undefined, { lw });
    ink(c, path((p) => { p.moveTo(-8, -29); p.quadraticCurveTo(-13, -13, -13, -4); p.quadraticCurveTo(0, 0, 13, -4); p.quadraticCurveTo(12, -15, 8, -29); p.closePath(); }), cloth, shade, { dx: 6, dy: 1, lw });
    line(c, stripe, 1.6, -7, -8, -5, -24);
    line(c, stripe, 1.6, 1, -7, 1, -24);
  }
  // La capuche, et sa pointe qui retombe derriere.
  ink(c, path((p) => { p.moveTo(-11, -28); p.bezierCurveTo(-14, -42, -10, -49, -15 - s * 2, -56); p.bezierCurveTo(-2, -53, 12, -46, 11, -31); p.quadraticCurveTo(2, -24, -11, -28); }), cloth, shade, { dx: 5, dy: 1, lw });
  ink(c, oval(3.5, -36, 6.6, 7.2), skin, undefined, { lw: lw * 0.85 });
  c.fillStyle = INK;
  c.fill(oval(3, -36.5, 1.15, 1.7));
  c.fill(oval(7.4, -36.5, 1.05, 1.6));
  line(c, INK, 1.1, 3.6, -32.6, 5.4, -31.8, 7.2, -32.8);
  if (carry) {
    ink(c, box(3, -27, 17, 14, 2), carry, mix(carry, INK, 0.28), { dx: 4, dy: 3, lw });
    line(c, INK, 1.2, 11.5, -27, 11.5, -13);
    line(c, INK, 5.8, -2, -24, 6, -19);
    line(c, cloth, 3.6, -2, -24, 6, -19);
  } else {
    const a = 0.5 + arm;
    const hx = -1 + Math.sin(a) * 13, hy = -24 + Math.cos(a) * 13;
    line(c, INK, 6.6, -1, -24, hx, hy);
    line(c, cloth, 4.2, -1, -24, hx, hy);
    ink(c, oval(hx + 1, hy, 2.6), skin, undefined, { lw: lw * 0.7 });
  }
  c.restore();
}

export function balloon(c: C, x: number, y: number, s: number, a: string, b: string, t: number, crew: number[]) {
  c.save();
  c.translate(x, y + Math.sin(t * 0.9 + x * 0.01) * 5);
  c.scale(s, s);
  c.rotate(Math.sin(t * 0.7 + a.length + x * 0.02) * 0.035);
  const skin = path((p) => { p.moveTo(-14, 62); p.bezierCurveTo(-28, 40, -66, 22, -66, -14); p.bezierCurveTo(-66, -88, 66, -88, 66, -14); p.bezierCurveTo(66, 22, 28, 40, 14, 62); p.closePath(); });
  for (const k of [-1, 1]) line(c, INK, 1.8, k * 13, 60, k * 13, 88);
  crew.forEach((r, i) => folk(c, -((crew.length - 1) * 7) + i * 14, 102, 30, ROBES[r], { dir: i % 2 ? -1 : 1, arm: 1.7 + Math.sin(t * 5 + i) * 0.4 }));
  ink(c, path((p) => { p.moveTo(-20, 86); p.lineTo(-15, 112); p.quadraticCurveTo(0, 118, 15, 112); p.lineTo(20, 86); p.closePath(); }), "#c97a3d", "#8a4a2f", { dx: 9, dy: 2 });
  line(c, INK, 1.4, -18, 95, 18, 95);
  line(c, INK, 1.4, -16, 104, 16, 104);
  ink(c, skin, a, mix(a, "#5a1f7a", 0.42), { dx: 20, dy: 8 });
  c.save();
  c.clip(skin);
  c.fillStyle = b;
  // Une bande festonnee, puis des points.
  c.beginPath();
  c.moveTo(-70, -30);
  for (let i = 0; i < 7; i++) c.arc(-60 + i * 20, -22, 10, Math.PI, 0, true);
  c.lineTo(70, -90);
  c.lineTo(-70, -90);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = b;
  for (let i = 0; i < 6; i++) c.fill(oval(-46 + i * 18, 12 + (i % 2) * 14, 4.5));
  c.globalAlpha = 0.2;
  c.fillStyle = "#3b0f66";
  c.fill(path((p) => { p.moveTo(30, -90); p.quadraticCurveTo(54, -10, 6, 66); p.lineTo(90, 60); p.lineTo(90, -90); p.closePath(); }));
  c.globalAlpha = 0.75;
  line(c, "#ffffff", 5, -48, -36, -40, -50, -31, -58);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 2.6;
  c.stroke(skin);
  c.restore();
}

/** Une roue de moulin a pales colorees. */
export function mill(c: C, x: number, y: number, r: number, turn: number, a: string, b: string) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 0; i < 10; i++) {
    c.rotate(TAU / 10);
    ink(c, poly(4, -8, r * 0.17, -r, -r * 0.17, -r * 0.96, -3, -8), i % 2 ? a : b, mix(i % 2 ? a : b, "#5a1f7a", 0.35), { dx: 5, dy: 0, lw: 2 });
  }
  ink(c, oval(0, 0, r * 0.15), "#ffd23f", "#e59a1e", { dx: 3, dy: 3 });
  c.restore();
}

export function gear(c: C, x: number, y: number, r: number, turn: number, fill: string, shade: string) {
  const n = Math.round(r / 5.5);
  const p = path((q) => {
    for (let i = 0; i < n * 4; i++) {
      const a = turn + (i / (n * 4)) * TAU, d = i % 4 < 2 ? r : r * 0.82;
      q.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    q.closePath();
  });
  ink(c, p, fill, shade, { dx: r * 0.16, dy: r * 0.13 });
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * TAU;
    ink(c, oval(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48, r * 0.15), shade, undefined, { lw: 2 });
  }
  ink(c, oval(x, y, r * 0.2), "#fff3df", undefined, { lw: 2 });
}

export function star(c: C, x: number, y: number, r: number, color: string, turn = 0, points = 4) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i / (points * 2)) * TAU - Math.PI / 2, d = i % 2 ? r * 0.34 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fill();
}
