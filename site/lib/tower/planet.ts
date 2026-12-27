import { balloon, cloud, ink, INK, line, mix, oval, path, poly, rnd, ROBES, folk, smooth, star, TAU, clamp } from "./ink";
import { newPlay, type Ptr } from "./floors";
import { drawShop, partAt, VARIANTS, type Look } from "./shop";
import { R, STOPS } from "./stops";

const STEP = TAU / STOPS.length;
const DAWN = "#ffc93d", DAWN_HAZE = "#ffdc78";
// Le cadre d'une image d'arret.
const X = 400, TOP = 340, LOW = 120;

/** `near` : la boutique au sol, de pres. `wide` : la planete entiere, au depart et a l'arrivee. */
export type View = { near: { x: number; y: number; s: number }; wide: { x: number; y: number; r: number; shop: number } };

/** Une petite planete dont on fait le tour. `u` va de 0 (depart) a 9 (retour), un entier par arret. */
export function createPlanet(el: HTMLCanvasElement) {
  const c = el.getContext("2d")!;
  const plays = STOPS.map(newPlay);
  const look: Look = [0, 0, 0, 0, 0];
  const pop = [0, 0, 0, 0, 0];
  let view: View | null = null, W = 1, H = 1, dpr = 1;
  let t = 0, idle = 0, roll = 0, before = 0, changes = 0, touched = false, nudge = 1.5;
  let sprites: (HTMLCanvasElement | undefined)[] = [];
  let now = { x: 0, crest: 0, s: 1, k: 1, turn: 0, q: 0 };

  const layout = (next: View, ratio: number) => {
    view = next;
    dpr = ratio;
    W = el.clientWidth || 1;
    H = el.clientHeight || 1;
    el.width = W * dpr;
    el.height = H * dpr;
    sprites = [];
  };
  const sprite = (i: number) => {
    if (sprites[i]) return sprites[i]!;
    const k = view!.near.s * dpr, art = document.createElement("canvas");
    art.width = Math.ceil(X * 2 * k);
    art.height = Math.ceil((TOP + LOW) * k);
    const a = art.getContext("2d")!;
    a.setTransform(k, 0, 0, k, X * k, TOP * k);
    STOPS[i].still(a);
    return (sprites[i] = art);
  };

  const sky = (u: number, key: "sky" | "haze" | "grass") => {
    const at = (n: number) => (n < 1 || n > 8 ? (key === "haze" ? DAWN_HAZE : DAWN) : STOPS[n - 1][key]);
    const i = Math.floor(u);
    return mix(at(i), at(Math.min(9, i + 1)), smooth(u - i));
  };

  function globe(s: number, ptr: Ptr) {
    const band = (r: number, wave: number, n: number, fill: string, shade: string, lw = 3) => {
      const p = path((q) => { for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * TAU, d = r + Math.sin(a * n) * wave; q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); });
      ink(c, p, fill, shade, { dx: 34, dy: 20, lw: lw / Math.max(0.35, s) });
    };
    const grass = c.createConicGradient(-Math.PI / 2 - STEP / 2, 0, 0);
    STOPS.forEach((stop, i) => { grass.addColorStop((i + 0.12) / 8, stop.grass); grass.addColorStop((i + 0.88) / 8, stop.grass); });
    const seam = mix(STOPS[7].grass, STOPS[0].grass, 0.5);
    grass.addColorStop(0, seam);
    grass.addColorStop(1, seam);
    c.fillStyle = grass;
    c.fill(oval(0, 0, R));
    c.strokeStyle = INK;
    c.lineWidth = 3 / Math.max(0.35, s);
    c.stroke(oval(0, 0, R));
    band(R - 42, 11, 34, "#d9824f", "#a84f4c");
    band(R - 150, 9, 26, "#b8506a", "#83305f");
    band(R - 290, 8, 18, "#7a3a9a", "#4b1f78");
    // Ce qui est enfoui : pierres, gemmes, vieilles jarres.
    for (let i = 0; i < 54; i++) {
      const a = (i / 54) * TAU + rnd(i) * 0.08, d = R - 78 - rnd(i * 3) * 190;
      c.save();
      c.rotate(a);
      c.translate(0, -d);
      if (i % 4 === 0) ink(c, poly(0, -13, 12, -3, 7, 12, -7, 12, -12, -3), ["#43d6c5", "#ff8fc4", "#ffd23f"][i % 3], INK, { dx: 5, dy: 3, lw: 2.4 });
      else if (i % 9 === 1) ink(c, path((p) => { p.moveTo(-6, -15); p.quadraticCurveTo(-20, 0, -8, 14); p.lineTo(8, 14); p.quadraticCurveTo(20, 0, 6, -15); p.closePath(); }), "#ffb066", "#c9693f", { dx: 6, dy: 0, lw: 2.4 });
      else { c.globalAlpha = 0.35; c.fillStyle = INK; c.fill(oval(0, 0, 8 + rnd(i) * 11, 6 + rnd(i * 2) * 5, rnd(i))); c.globalAlpha = 1; }
      c.restore();
    }
    // Le coeur, qui dort au loin et regarde le visiteur au depart.
    ink(c, oval(0, 0, R * 0.4), "#ff7a3c", "#d8433f", { dx: 26, dy: 20, lw: 3 / Math.max(0.35, s) });
    ink(c, oval(0, 0, R * 0.27), "#ffd23f", "#ffa62e", { dx: 20, dy: 16, lw: 3 / Math.max(0.35, s) });
    c.save();
    c.rotate(now.turn);
    const blink = Math.sin(t * 0.9) > 0.985;
    const a = ptr.on ? Math.atan2(ptr.y, ptr.x) : Math.sin(t * 0.4) * 2;
    for (const e of [-1, 1]) {
      if (blink) line(c, INK, 12, e * 66 - 26, -14, e * 66 + 26, -14);
      else { ink(c, oval(e * 66, -18, 34, 40), "#ffffff", undefined, { lw: 9 }); c.fillStyle = INK; c.fill(oval(e * 66 + Math.cos(a) * 12, -18 + Math.sin(a) * 16, 17, 20)); }
    }
    c.strokeStyle = INK;
    c.lineWidth = 11;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, 38, 50, 0.35, Math.PI - 0.35);
    c.stroke();
    c.restore();
  }

  /** Une scene grandit quand on y arrive et se retire ensuite, pour laisser la place au texte. */
  const size = (i: number) => {
    const a = i * STEP - now.turn;
    return 1 - 0.42 * now.q * smooth(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / STEP);
  };

  /** Le pointeur, en unites le long du sol (x) et en hauteur (y), vu de l'arret i. */
  const local = (i: number, x: number, y: number) => {
    const dx = (x - now.x) / now.s, dy = (y - now.crest) / now.s - R;
    let a = Math.atan2(dx, -dy) - (i * STEP - now.turn);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const k = size(i);
    return { x: (a * R) / k, y: (R - Math.hypot(dx, dy)) / k };
  };
  const inShop = (x: number, y: number) => partAt((x - now.x) / now.k, (y - now.crest) / now.k);
  const change = (part: number) => { look[part] = (look[part] + 1) % VARIANTS[part]; pop[part] = 1; changes++; touched = true; };

  function frame(u: number, dt: number, still: boolean, ptr: Ptr) {
    if (!view) return;
    if (!still) t += dt;
    const { near, wide } = view;
    const q = smooth(u < 1 ? u : u > 8 ? 9 - u : 1);
    // Au depart la planete tourne seule ; elle finit son tour quand on demarre.
    if (!still) idle += dt * 0.1 * (1 - q);
    const rest = Math.round(idle / TAU) * TAU;
    const turn = (u - 1) * STEP + idle + (rest - idle) * smooth(q * 1.6);
    const move = Math.abs(turn - before) < 1 ? turn - before : 0;
    before = turn;
    const s = Math.exp(Math.log(wide.r / R) * (1 - q) + Math.log(near.s) * q);
    const x = wide.x + (near.x - wide.x) * q, crest = wide.y - wide.r + (near.y - wide.y + wide.r) * q;
    const k = Math.exp(Math.log(wide.shop) * (1 - q) + Math.log(near.s) * q);
    roll += (move * R * s) / (24 * k);
    now = { x, crest, s, k, turn, q };

    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = sky(u, "sky");
    c.fillRect(0, 0, W, H);
    const cy = crest + R * s;
    if (q < 1) {
      // Les disques du soleil levant : la signature de cette page.
      c.globalAlpha = 1 - q;
      [["#ffb52e", 2.5], ["#ff9f2e", 1.95], ["#ff8430", 1.45]].forEach(([color, r]) => { c.fillStyle = color as string; c.fill(oval(x, cy, R * s * (r as number) + Math.sin(t * 0.8 + (r as number) * 3) * 7)); });
      c.globalAlpha = 1;
    }
    const haze = sky(u, "haze");
    for (let i = 0; i < 6; i++) {
      const w = (190 + rnd(i) * 240) * near.s, span = W + w * 2;
      const cx = (((rnd(i * 5) * span - turn * 260 * (0.5 + rnd(i)) + t * 7) % span) + span) % span - w;
      if (q > 0.02) { c.globalAlpha = q; cloud(c, cx, near.y * (0.16 + (i / 6) * 0.78), w, haze); c.globalAlpha = 1; }
    }
    if (q < 0.98) {
      // En orbite : une montgolfiere, une lune, une fusee de papier.
      c.globalAlpha = 1 - q;
      const o = wide.r * 1.62, a = t * 0.13;
      balloon(c, x + Math.cos(a + 2.6) * o, cy + Math.sin(a + 2.6) * o * 0.72, wide.r / 300, "#ff5d8f", "#ffd23f", t, [2, 0]);
      balloon(c, x + Math.cos(a + 5.4) * o, cy + Math.sin(a + 5.4) * o * 0.72, wide.r / 420, "#6a45d8", "#43d6c5", t + 3, [1]);
      const mx = x + Math.cos(-a * 1.6 + 1) * o * 0.92, my = cy + Math.sin(-a * 1.6 + 1) * o * 0.8;
      ink(c, oval(mx, my, wide.r * 0.13), "#fff3df", "#e6c9b5", { dx: 9, dy: 6 });
      ink(c, oval(mx - wide.r * 0.03, my - wide.r * 0.03, wide.r * 0.03), "#e6c9b5", undefined, { lw: 1.6 });
      c.globalAlpha = 1;
    }

    c.save();
    c.translate(x, cy);
    c.scale(s, s);
    c.rotate(-turn);
    globe(s, { x: ptr.x - x, y: ptr.y - cy, on: ptr.on });
    STOPS.forEach((stop, i) => {
      const a = Math.atan2(Math.sin(i * STEP - turn), Math.cos(i * STEP - turn));
      if (Math.abs(a) * R * s > W * 0.9 + 420 * s && s > 0.5) return;
      const p = { ...local(i, ptr.x, ptr.y), on: ptr.on };
      c.save();
      c.rotate(i * STEP);
      c.translate(0, -R);
      c.scale(size(i), size(i));
      c.drawImage(sprite(i), -X, -TOP, X * 2, TOP + LOW);
      stop.live(c, plays[i], t, dt, p);
      c.restore();
    });
    // Entre deux arrets, des marcheurs font aussi le tour.
    for (let i = 0; i < 8; i++) {
      const a = i * STEP + STEP / 2 + Math.sin(t * 0.12 + i) * 0.05;
      c.save();
      c.rotate(a);
      folk(c, 0, -R + 6, 54, ROBES[i % 6], { step: t * 6 + i, dir: Math.cos(t * 0.12 + i) > 0 ? 1 : -1 });
      c.restore();
    }
    c.restore();

    // Tant que personne n'a touche la boutique, une piece fremit : c'est la qu'il faut cliquer.
    nudge -= dt;
    if (!touched && !still && nudge < 0 && q < 0.2) { pop[Math.floor(rnd(t) * 5)] = 0.75; nudge = 1.7; }
    for (let i = 0; i < 5; i++) pop[i] = Math.max(0, pop[i] - dt * 1.7);
    c.save();
    c.translate(x, crest + 3 * s);
    c.scale(k, k);
    drawShop(c, look, pop, roll, t, plays.map((p) => p.done), clamp(Math.abs(move) * 90));
    const done = u > 8.5 && plays.every((p) => p.done);
    if (done) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.4; star(c, Math.cos(a) * 170, -110 + Math.sin(a) * 150, 9 + Math.sin(t * 4 + i) * 4, "#ffffff", t); }
    c.restore();
  }

  return {
    plays, layout, frame, change,
    color: (u: number) => sky(u, "sky"),
    /** Une version de plus a chaque piece changee et a chaque arret franchi. */
    version: () => 1 + changes + plays.filter((p) => p.done).length,
    shuffle: () => { let part = Math.floor(Math.random() * 5); if (pop[part] > 0) part = (part + 1) % 5; change(part); },
    act: (i: number) => { if (!plays[i].done) STOPS[i].act(plays[i]); },
    warm: () => { const i = view ? STOPS.findIndex((_, n) => !sprites[n]) : -1; if (i >= 0) sprite(i); return i >= 0; },
    hit: (x: number, y: number) => inShop(x, y) >= 0 || (now.q > 0.8 && STOPS.some((s, i) => { const p = local(i, x, y); return Math.abs(p.x) < 340 && s.hit(p.x, p.y, plays[i]); })),
    tap(x: number, y: number) {
      const part = inShop(x, y);
      if (part >= 0) return change(part);
      if (now.q > 0.8) STOPS.forEach((s, i) => { const p = local(i, x, y); if (Math.abs(p.x) < 340) s.tap(p.x, p.y, plays[i]); });
    },
  };
}
