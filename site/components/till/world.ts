import { drawPerson, STAND } from "@/lib/people";
import { LOOKS } from "@/lib/rider";
import { till } from "@/content/till";

/**
 * Le batiment en coupe : ChatGPT a l'etage, Walmart en bas. `p` est la position
 * dans le recit (0 a 7, une unite par etape), `t` le temps en secondes. Le
 * defilement fait avancer l'histoire, le temps fait vivre chaque etape.
 */
type C = CanvasRenderingContext2D;
export type Logos = Record<"chatgpt" | "white" | "spark", HTMLImageElement>;

const L = till.labels;
const INK = "#14131a", BLUE = "#0053e2", YELLOW = "#ffc220", CORAL = "#ff6b4a";
const FLOOR = 360, CEIL = 388, GROUND = 760, SHAFT = 520;
const TAU = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Avancement entre deux moments du recit. */
const span = (p: number, from: number, to: number) => smooth((p - from) / (to - from));

const box = (c: C, x: number, y: number, w: number, h: number, r: number | number[], fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const text = (c: C, s: string, x: number, y: number, size: number, fill: string, font: string, align: CanvasTextAlign = "center") => {
  c.font = `500 ${size}px ${font}`;
  c.fillStyle = fill;
  c.textAlign = align;
  c.fillText(s, x, y);
};
const logo = (c: C, img: HTMLImageElement, x: number, y: number, h: number) => {
  if (!img.naturalWidth) return 0;
  const w = (h * img.naturalWidth) / img.naturalHeight;
  c.drawImage(img, x, y - h / 2, w, h);
  return w;
};
const walmart = (c: C, l: Logos, x: number, y: number, h: number) => { const w = logo(c, l.white, x, y, h); logo(c, l.spark, x + w + h * 0.2, y, h * 1.4); };

/** Cinq produits, poses sur leur base en (x, y). */
function product(c: C, i: number, x: number, y: number, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (i === 0) { box(c, -13, -44, 26, 10, 3, INK); box(c, -17, -36, 34, 36, 7, CORAL); box(c, -17, -25, 34, 14, 0, "#fff"); }
  else if (i === 1) { box(c, -6, -52, 12, 12, 2, INK); box(c, -15, -42, 30, 42, [12, 12, 5, 5], "#0c9a50"); box(c, -9, -26, 18, 14, 3, "#a6dc63"); }
  else if (i === 2) { box(c, -18, -50, 36, 50, 3, YELLOW); c.fillStyle = CORAL; c.beginPath(); c.arc(0, -22, 11, 0, TAU); c.fill(); }
  else if (i === 3) { box(c, -8, -10, 16, 10, 2, INK); box(c, -14, -50, 28, 42, [3, 3, 9, 9], "#8fc1ff"); box(c, -14, -36, 28, 8, 0, "#fff"); }
  else { c.fillStyle = "#ff8fb8"; c.beginPath(); c.arc(0, -20, 20, 0, TAU); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(-16, -36, 24, 0.2, 1.4); c.stroke(); }
  c.restore();
}
function parcel(c: C, x: number, y: number, s = 1, r = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s, s);
  box(c, -40, -48, 80, 48, 5, "#e0a35a");
  box(c, -40, -48, 80, 12, [5, 5, 0, 0], "#c98a43");
  box(c, -8, -48, 16, 48, 0, "#fff0d2");
  c.restore();
}
function drawTill(c: C, x: number, y: number, label: string, on: number, font: string) {
  c.save();
  c.translate(x, y);
  box(c, -56, -46, 112, 46, 8, CORAL);
  box(c, -46, -16, 92, 5, 2, "#c93f22");
  c.fillStyle = CORAL;
  c.beginPath(); c.moveTo(-44, -44); c.lineTo(-32, -84); c.lineTo(36, -84); c.lineTo(48, -44); c.fill();
  for (let i = 0; i < 6; i++) box(c, -26 + (i % 3) * 20, -76 + Math.floor(i / 3) * 14, 13, 9, 2, "#ffe3d8");
  box(c, -4, -100, 8, 18, 0, INK);
  box(c, -38, -134, 76, 38, 7, INK);
  text(c, label, 0, -107, 22, on ? "#a6dc63" : YELLOW, font);
  c.restore();
}
function bubble(c: C, x: number, y: number, w: number, h: number, k: number, fill: string) {
  if (k <= 0) return false;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  box(c, 0, -h, w, h, h / 2.4, fill);
  c.beginPath(); c.moveTo(18, -14); c.lineTo(-10, 20); c.lineTo(52, -4); c.fill();
  c.restore();
  return k > 0.9;
}

/** Ou regarde la camera a chaque etape : centre, puis largeur de batiment visible. */
const VIEWS = [[500, 385, 1090], [470, 330, 1000], [500, 390, 1060], [330, 205, 730], [440, 400, 960], [420, 230, 880], [548, 430, 990], [690, 420, 1390]];
const NARROW = [[500, 400, 1050], [500, 400, 1050], [500, 400, 1050], [275, 205, 590], [330, 350, 640], [420, 250, 850], [650, 470, 690], [850, 470, 1080]];
const SKIES = [["#ffc9b0", "#fff1e4"], ["#ff9f86", "#ffe0cf"], ["#cdd8ff", "#fff1e4"], ["#b9d8ff", "#eef6ff"], ["#b9d8ff", "#eef6ff"], ["#bfe0ff", "#fff6d8"], ["#ffd98a", "#fff6df"], ["#ffc0a0", "#fff0d8"]];

export function drawWorld(c: C, w: number, h: number, p: number, t: number, l: Logos, font: string) {
  const i = Math.min(VIEWS.length - 2, Math.floor(p)), k = p - i;
  // Ciel : deux degrades superposes, l'un s'efface dans l'autre.
  [i, i + 1].forEach((n, layer) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, SKIES[n][0]);
    g.addColorStop(1, SKIES[n][1]);
    c.globalAlpha = layer ? k : 1;
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  c.globalAlpha = 1;

  const wide = w >= 768;
  const views = wide ? VIEWS : NARROW, [cx, cy, seen] = views[i].map((v, n) => mix(v, views[i + 1][n], k));
  const left = wide ? w * 0.38 : 0, tall = wide ? h : h * 0.6;
  const s = Math.min((w - left) / seen, wide ? ((h - 110) / 820) * (1090 / seen) : 9);
  c.save();
  c.translate(left + (w - left) / 2, tall / 2 + (wide ? 34 : 26));
  c.scale(s, s);
  c.translate(-cx, -cy);

  // Le sol et le batiment
  box(c, -4000, GROUND, 9000, 3000, 0, "#a6dc63");
  box(c, -4000, GROUND, 9000, 16, 0, "#8cc94a");
  box(c, -14, -18, 1028, 40, 12, INK);
  box(c, 0, 0, 1000, FLOOR + 4, 0, "#ffffff");
  box(c, 0, CEIL - 4, 1000, GROUND - CEIL + 4, 0, BLUE);
  c.save();
  c.globalAlpha = 0.07;
  for (let x = 40; x < 1000; x += 80) box(c, x, CEIL, 40, GROUND - CEIL, 0, "#fff");
  c.restore();

  // Plancher : le puits reste ouvert, la trappe de la caisse se referme derriere elle.
  const drop = span(p, 1.25, 1.95), open = span(p, 1.02, 1.25) * (1 - span(p, 1.95, 2.25)), shaft = span(p, 2.1, 2.7);
  const tillX = 880;
  box(c, -14, FLOOR, 1028, CEIL - FLOOR, 0, INK);
  const hole = (x: number, half: number) => { if (half > 0) { box(c, x - half, FLOOR, half * 2, 14.5, 0, "#fff"); box(c, x - half, FLOOR + 14, half * 2, 14, 0, BLUE); } };
  hole(tillX, 74 * open);
  hole(SHAFT, 46 * shaft);
  // Enseignes, a leur vrai dessin
  logo(c, l.chatgpt, 40, 62, 56);
  text(c, "ChatGPT", 110, 75, 38, INK, font, "left");
  walmart(c, l, 40, 446, 42);

  // Les rayons de Walmart
  for (let r = 0; r < 2; r++) {
    const y = 610 + r * 104;
    for (let n = 0; n < 5; n++) product(c, (n + r * 2) % 5, 78 + n * 68, y, 1.05);
    box(c, 40, y, 344, 10, 3, "#fff");
  }
  box(c, 40, 530, 10, 230, 3, "#fff");
  box(c, 374, 530, 10, 230, 3, "#fff");

  // Sparky, l'assistant de Walmart
  const awake = span(p, 3.4, 4);
  box(c, SHAFT - 58, 640, 116, 120, [10, 10, 0, 0], INK);
  box(c, SHAFT - 48, 562, 96, 76, 12, "#fff");
  logo(c, l.spark, SHAFT - 20, 600, 46 + Math.sin(t * 5) * 4 * awake);
  text(c, L.sparky, SHAFT, 706, 25, "#fff", font);

  // Version 1 : chaque produit passe seul en caisse et repart dans son carton.
  const before = 1 - span(p, 1.05, 1.5);
  if (before > 0) {
    const beat = 1.25, turn = Math.floor(t / beat) % 10, q = (t % beat) / beat;
    const count = Math.min(5, turn);
    c.globalAlpha = before;
    for (let n = 0; n < count; n++) parcel(c, 520 + [0, 8, -7, 9, -4][n] + Math.sin(t * 2.4) * n * n * 0.7, FLOOR - n * 49, 1, Math.sin(t * 2.4) * n * 0.006);
    if (turn < 5) {
      if (q < 0.5) { const a = smooth(q * 2); product(c, turn, mix(330, tillX - 20, a), mix(150, 236, a) - Math.sin(a * Math.PI) * 90, 1.1); }
      else { const a = smooth(q * 2 - 1); parcel(c, mix(tillX - 60, 520, a), mix(FLOOR, FLOOR - turn * 49, a) - Math.sin(a * Math.PI) * 70, 1, (1 - a) * 0.5); }
    }
    c.globalAlpha = 1;
  }

  // La personne, a l'etage
  const upset = before * span(p, 0.4, 1);
  const say = span(p, 2.5, 3);
  drawPerson(c, 190, FLOOR + 2, 190, LOOKS[2], { ...STAND, arms: [[0.4 + upset * 0.9 + say * (0.9 + Math.sin(t * 3) * 0.15) * (1 - span(p, 3.6, 4.2)), -0.7], [-0.15, -0.2]], lean: upset * 0.07 });
  const old = bubble(c, 236, 170, 176, 62, before * smooth(t * 2), CORAL);
  if (old) text(c, "Buy", 324, 150, 32, "#fff", font);
  if (bubble(c, 236, 170, 262, 66, say * (1 - span(p, 4.1, 4.6)), CORAL)) text(c, L.ask, 367, 147, 31, "#fff", font);

  // Le trajet de la demande
  const call = span(p, 3.1, 3.95), route = span(p, 3, 3.5) * (1 - span(p, 5.6, 6));
  if (route > 0) {
    c.globalAlpha = route;
    c.strokeStyle = p < 4.4 ? CORAL : YELLOW;
    c.lineWidth = 7;
    c.lineCap = "round";
    c.setLineDash([2, 18]);
    c.lineDashOffset = (p < 4.4 ? -1 : 1) * t * 60;
    c.beginPath(); c.moveTo(SHAFT, 200); c.lineTo(SHAFT, 552); c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
  if (call > 0 && call < 1) { const y = mix(136, 556, call); box(c, SHAFT - 26, y - 20, 52, 36, 16, CORAL); for (let n = -1; n < 2; n++) { c.fillStyle = "#fff"; c.beginPath(); c.arc(SHAFT + n * 12, y - 2, 4, 0, TAU); c.fill(); } }

  // La reponse : trois produits montent dans la conversation
  const up = span(p, 4.1, 4.95), pick = span(p, 5.1, 5.9);
  if (up > 0) {
    const wide3 = 470 * smooth(up * 1.6 - 0.6);
    if (wide3 > 40) { box(c, SHAFT - wide3 / 2 + 40, 92, wide3, 222, 22, BLUE); if (wide3 > 440) walmart(c, l, 350, 124, 25); }
    for (let n = 0; n < 3; n++) {
      const a = smooth(up * 1.5 - n * 0.2), x = mix(SHAFT, 412 + n * 148, smooth(a * 2 - 1)), y = mix(580, 226, a) + Math.sin(t * 2 + n) * 3, mine = n === 1;
      if (a <= 0) continue;
      box(c, x - 60, y - 70, 120, 146, 14, "#fff");
      c.globalAlpha = mine ? 1 - 0.75 * clamp(pick * 4) : 1;
      product(c, [1, 0, 3][n], x, y + 14, 1.25);
      c.globalAlpha = 1;
      if (a > 0.95) { box(c, x - 46, y + 34, 92, 28, 14, mine ? YELLOW : "#e8f0ff"); text(c, L.stock, x, y + 54, 18, INK, font); }
    }
  }

  // Le panier : trois entrees, un seul contenu
  const cart = span(p, 5.1, 5.6), cartX = 700, rim = 640;
  if (cart > 0) {
    c.globalAlpha = cart;
    const live = span(p, 5.6, 6) * (1 - span(p, 6.2, 6.7));
    for (let n = 0; n < 5; n++) product(c, n, cartX - 62 + n * 31, rim + 52 - (n % 2) * 12, 1.05);
    if (live > 0) for (let n = 0; n < 3; n++) { const q = (t * 0.55 + n / 3) % 1; c.globalAlpha = live * (1 - smooth(q * 5 - 4)); product(c, (Math.floor(t * 0.55 + n / 3) + n * 2) % 5, cartX + (n - 1) * mix(94, 34, q), mix(CEIL + 50, rim + 26, q * q), 0.95); }
    c.globalAlpha = cart;
    [L.site, L.app, L.chat].forEach((name, n) => {
      const x = cartX + (n - 1) * 94;
      box(c, x - 41, CEIL - 6, 82, 74, [0, 0, 10, 10], ["#8fc1ff", YELLOW, "#ffffff"][n]);
      text(c, name, x, CEIL + 40, 17, INK, font);
    });
    c.strokeStyle = "#fff"; c.lineWidth = 8; c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); c.moveTo(cartX - 128, rim - 26); c.lineTo(cartX - 100, rim - 26); c.lineTo(cartX - 76, rim + 80); c.lineTo(cartX + 78, rim + 80); c.lineTo(cartX + 96, rim + 6); c.lineTo(cartX - 92, rim + 6); c.stroke();
    c.lineWidth = 4;
    for (let n = 0; n < 4; n++) { c.beginPath(); c.moveTo(cartX - 50 + n * 36, rim + 8); c.lineTo(cartX - 46 + n * 34, rim + 78); c.stroke(); }
    for (const x of [-56, 58]) { c.fillStyle = INK; c.beginPath(); c.arc(cartX + x, GROUND - 14, 14, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(cartX + x, GROUND - 14, 5, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  // Le produit choisi redescend par le puits et file au panier
  if (pick > 0 && pick < 1) { const a = clamp(pick * 1.5), b = clamp(pick * 3 - 2); product(c, 0, mix(mix(560, SHAFT, clamp(a * 4)), cartX, smooth(b)), mix(240, 520, a) - Math.sin(b * Math.PI) * 50 + b * 120, 1.25); }

  // La livraison : un seul carton, un seul camion
  const ship = span(p, 6.2, 6.9), T = 5.4, q = t % T;
  if (ship > 0) {
    c.globalAlpha = ship;
    const out = smooth(q / 1.6), go = Math.max(0, q - 2.2) ** 2.4 * 70, come = (1 - smooth(q / 0.9)) * 700;
    const vx = 1080 + go + come;
    if (q < 2) parcel(c, mix(tillX + 30, 1130, out), mix(GROUND, 700, smooth(out * 2 - 1)), 1 - 0.7 * smooth((q - 1.5) * 2));
    box(c, vx, 604, 190, 128, [14, 6, 4, 14], BLUE);
    walmart(c, l, vx + 18, 664, 21);
    box(c, vx + 186, 640, 82, 92, [4, 34, 8, 4], "#fff");
    box(c, vx + 206, 654, 44, 36, [4, 22, 4, 4], "#8fc1ff");
    for (const x of [48, 214]) { c.fillStyle = INK; c.beginPath(); c.arc(vx + x, 734, 26, 0, TAU); c.fill(); c.save(); c.translate(vx + x, 734); c.rotate((go - come) / 26); box(c, -10, -10, 20, 20, 5, "#fff"); c.restore(); }
    c.globalAlpha = 1;
  }

  // La caisse, au bout de son cable
  const ty = mix(FLOOR, GROUND, drop) - 14 * Math.sin(span(p, 1, 1.3) * Math.PI) - (drop > 0 && drop < 1 ? 6 : 0), swing = Math.sin(t * 2.2) * 5 * Math.sin(drop * Math.PI);
  const cable = span(p, 1.02, 1.2) * (1 - span(p, 2.05, 2.4));
  if (cable > 0) {
    c.globalAlpha = cable;
    c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.moveTo(tillX, 20); c.lineTo(tillX + swing, ty - 134); c.stroke();
    box(c, tillX - 34, 18, 68, 26, 6, YELLOW);
    c.globalAlpha = 1;
  }
  const paid = ship > 0.5 && q < 2.2;
  drawTill(c, tillX + swing, ty, paid ? L.paid : L.pay, paid ? 1 : 0, font);
  c.restore();
}
