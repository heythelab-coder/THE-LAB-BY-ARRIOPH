import { bar, balloon, bunting, clamp, cloud, folk, foliage, ink, INK, lantern, line, mix, oval, path, rnd, ROBES, smooth, star, TAU } from "./ink";
import { FLOORS, newPlay, type Play, type Ptr } from "./floors";

/** La place d'un etage dans la page : son centre et son echelle, en pixels. */
export type Spot = { x: number; y: number; s: number };
type Sprite = { art: HTMLCanvasElement; dark?: HTMLCanvasElement };
// Le cadre d'une image d'etage, en unites locales.
const X = 345, Y = 355;
// Le cadre d'un buisson.
const BW = 330, BH = 230;

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = Math.ceil(w);
  el.height = Math.ceil(h);
  return el;
}

/**
 * Toute la page Services tient dans ce monde : une tour qui serpente d'un etage
 * a l'autre, un ciel par etage. Seule la partie visible est dessinee.
 */
export function createWorld(el: HTMLCanvasElement) {
  const c = el.getContext("2d")!;
  const plays: Play[] = FLOORS.map(newPlay);
  let spots: Spot[] = [], ground = 0, end = 0;
  let W = 1, H = 1, dpr = 1, t = 0, party = 0;
  let sprites: (Sprite | undefined)[] = [], bushes: (HTMLCanvasElement | undefined)[] = [];

  const layout = (next: Spot[], groundY: number, endY: number, ratio: number) => {
    spots = next;
    ground = groundY;
    end = endY;
    dpr = ratio;
    W = el.clientWidth || 1;
    H = el.clientHeight || 1;
    el.width = W * dpr;
    el.height = H * dpr;
    sprites = [];
    bushes = [];
  };

  const sprite = (i: number) => {
    if (sprites[i]) return sprites[i]!;
    const k = spots[i].s * dpr;
    const art = canvas(X * 2 * k, Y * 2 * k), a = art.getContext("2d")!;
    a.setTransform(k, 0, 0, k, X * k, Y * k);
    FLOORS[i].still(a);
    let dark: HTMLCanvasElement | undefined;
    if (FLOORS[i].lights) {
      dark = canvas(art.width, art.height);
      const d = dark.getContext("2d")!;
      d.drawImage(art, 0, 0);
      d.globalCompositeOperation = "source-atop";
      d.fillStyle = "rgba(4,28,42,.88)";
      d.fillRect(0, 0, dark.width, dark.height);
    }
    return (sprites[i] = { art, dark });
  };
  const bush = (i: number) => {
    if (bushes[i]) return bushes[i]!;
    const k = spots[i].s * dpr, b = canvas(BW * k, BH * k), g = b.getContext("2d")!;
    g.setTransform(k, 0, 0, k, (BW / 2) * k, (BH / 2) * k);
    foliage(g, 0, 0, 220, 140, FLOORS[i].leaves, 80 + i * 7);
    return (bushes[i] = b);
  };

  /** Ou en est-on entre deux etages, a la hauteur y ? */
  const blend = (y: number) => {
    let i = 0;
    while (i < spots.length - 1 && spots[i + 1].y < y) i++;
    if (i === spots.length - 1) return { i, u: 0 };
    const mid = (spots[i].y + spots[i + 1].y) / 2, half = (spots[i + 1].y - spots[i].y) * 0.13;
    return { i, u: clamp((y - mid + half) / (2 * half)) };
  };
  const bark = (y: number, k: 0 | 1) => {
    const { i, u } = blend(y);
    return mix(FLOORS[i].trunk[k], FLOORS[Math.min(i + 1, FLOORS.length - 1)].trunk[k], u);
  };
  /** L'axe de la tour a la hauteur y. */
  const axis = (y: number) => {
    let i = 0;
    while (i < spots.length - 1 && spots[i + 1].y < y) i++;
    const a = spots[i], b = spots[Math.min(i + 1, spots.length - 1)];
    const from = a.y + (i ? 190 : 345) * a.s, to = b.y - 200 * b.s;
    return a.x + (b.x - a.x) * smooth((y - from) / Math.max(1, to - from));
  };

  function sky(cam: number) {
    const g = c.createLinearGradient(0, 0, 0, H);
    for (let k = 0; k <= 24; k++) {
      const { i, u } = blend(cam + (k / 24) * H);
      g.addColorStop(k / 24, mix(FLOORS[i].sky, FLOORS[Math.min(i + 1, FLOORS.length - 1)].sky, smooth(u)));
    }
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  /** Le lointain : aplats sans contour, qui glissent moins vite que la page. */
  function far(cam: number) {
    FLOORS.forEach((f, i) => {
      const s = spots[i].s, mid = H / 2;
      const off = spots[i].y - cam - mid;
      if (Math.abs(off) > H * 1.5) return;
      const y = mid + off * 0.62;
      // Le decor d'un etage s'efface la ou commence le ciel du suivant.
      const veil = (color: string) => {
        const g = c.createLinearGradient(0, 0, 0, H), edge = (k: number) => {
          const a = spots[k], b = spots[k + 1];
          return a && b ? [(a.y + b.y) / 2 - cam, (b.y - a.y) * 0.1] : null;
        };
        const over = edge(i - 1), under = edge(i);
        for (let k = 0; k <= 24; k++) {
          const at = (k / 24) * H;
          const a = (over ? smooth((at - over[0]) / over[1]) : 1) * (under ? smooth((under[0] - at) / under[1]) : 1);
          g.addColorStop(k / 24, color + Math.round(a * 255).toString(16).padStart(2, "0"));
        }
        return g;
      };
      const haze = veil(f.haze), dim = veil(f.far);
      c.globalAlpha = smooth((H * 1.05 - Math.abs(off)) / (H * 0.4));
      if (i < 3) for (let k = 0; k < 46; k++) {
        const r = 1 + rnd(k + i * 50) * 1.6;
        c.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * Math.abs(Math.sin(t * 0.8 + k))})`;
        c.fillRect(rnd(k * 3 + i) * W, y + (rnd(k * 7 + i) - 0.5) * H * 1.2, r, r);
      }
      if (i === 0 || i === 4) {
        // La lune, puis le soleil du soir.
        const r = (i ? 118 : 74) * s, mx = i ? W * 0.62 : W * 0.93, my = y - (i ? 40 : 250) * s;
        c.fillStyle = i ? "#ffd9a0" : "#ffe9b8";
        c.fill(oval(mx, my, r));
        if (!i) { c.fillStyle = "#f2c98c"; for (const [a, b, q] of [[-0.3, -0.2, 0.2], [0.3, 0.25, 0.27], [-0.2, 0.5, 0.13]]) c.fill(oval(mx + a * r, my + b * r, q * r)); }
      }
      if (i === 1) { c.fillStyle = "#ff9f6e"; c.fill(oval(W * 0.12, y - 270 * s, 24 * s)); }
      for (let k = 0; k < 4; k++) {
        const w = (260 + rnd(k + i) * 300) * s;
        cloud(c, ((rnd(k * 5 + i) * W + t * (5 + k * 2)) % (W + w)) - w / 2, y + (k / 4 - 0.42) * H + 30, w, haze);
      }
      c.fillStyle = dim;
      if (i === 4 || i === 7) {
        // Une medina en silhouette.
        for (let k = 0; k < W / (54 * s); k++) {
          const w = 64 * s, h = (50 + rnd(k + i) * 130) * s, x = k * 54 * s, base = y + 330 * s;
          c.fillRect(x, base - h, w, h + H * 0.6);
          if (k % 3 === 0) c.fill(path((p) => p.arc(x + w / 2, base - h, w * 0.34, Math.PI, 0)));
        }
      } else for (let k = 0; k < 7; k++) {
        // Des arbres-parasols, hauts comme des tours.
        const x = ((k + rnd(k * 9 + i) * 0.7) / 7) * W, top = y + (rnd(k * 2 + i) * 0.55 - 0.32) * H, w = (120 + rnd(k + i * 3) * 110) * s;
        c.fillRect(x - 5 * s, top, 10 * s, H * 0.75);
        c.fill(path((p) => {
          for (const [a, b, rx, ry] of [[0, 0, 0.5, 0.15], [-0.14, -0.1, 0.32, 0.15], [0.12, -0.17, 0.26, 0.13], [0.22, 0.27, 0.24, 0.08], [-0.2, 0.46, 0.18, 0.06]]) {
            p.moveTo(x + (a + rx) * w, top + b * w);
            p.ellipse(x + a * w, top + b * w, rx * w, ry * w, 0, 0, TAU);
          }
        }));
      }
      c.globalAlpha = 1;
    });
  }

  function trunk(cam: number) {
    const s = spots[0].s, half = 70 * s, last = spots[spots.length - 1];
    const y0 = Math.max(cam - 40, spots[0].y + 200 * s), y1 = Math.min(cam + H + 40, last.y - 120 * s);
    if (y1 <= y0) return;
    const ys: number[] = [];
    for (let y = y0; y < y1; y += 14) ys.push(y);
    ys.push(y1);
    const edge = (y: number, side: number) => axis(y) + side * (half + Math.sin(y * 0.021 + side) * 4 * s);
    const body = path((p) => {
      ys.forEach((y) => p.lineTo(edge(y, -1), y - cam));
      for (let k = ys.length - 1; k >= 0; k--) p.lineTo(edge(ys[k], 1), ys[k] - cam);
      p.closePath();
    });
    const paint = (k: 0 | 1) => {
      const g = c.createLinearGradient(0, y0 - cam, 0, y1 - cam);
      for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, bark(y0 + (q / 8) * (y1 - y0), k));
      return g;
    };
    c.fillStyle = paint(0);
    c.fill(body);
    c.fillStyle = paint(1);
    c.fill(path((p) => {
      ys.forEach((y) => p.lineTo(axis(y) + half * (0.3 + Math.sin(y * 0.05) * 0.07), y - cam));
      for (let k = ys.length - 1; k >= 0; k--) p.lineTo(edge(ys[k], 1), ys[k] - cam);
      p.closePath();
    }));
    c.strokeStyle = INK;
    c.lineWidth = 2.6 * Math.max(0.8, s);
    c.stroke(body);
    // Le lierre suit la tour, un brin de chaque cote.
    for (let n = Math.floor(y0 / (13 * s)); n * 13 * s < y1; n++) {
      const y = n * 13 * s, side = n % 2 ? 1 : -1, w = Math.sin(y * 0.006 / s + side) * 0.3 + 0.72;
      if (rnd(Math.floor(n / 9) + side) < 0.42) continue;
      const { i, u } = blend(y), leaf = FLOORS[u > 0.5 ? i + 1 : i].leaves;
      ink(c, oval(axis(y) + side * half * w + Math.sin(t + n) * 1.5, y - cam, 8.5 * s, 4.6 * s, side * (0.5 + rnd(n))), n % 3 ? leaf[0] : leaf[2], undefined, { lw: 1.6 });
    }
    // L'escalier en colimacon, et ceux qui le montent.
    const gap = 25 * s, turn = 0.021 / s;
    for (let n = Math.floor(y0 / gap); n * gap < y1; n++) {
      const y = n * gap, a = y * turn;
      if (Math.sin(a) < -0.12) continue;
      const x = axis(y) + Math.cos(a) * half * 1.06;
      bar(c, "#ffb066", 6 * s, x - 17 * s, y - cam, x + 17 * s, y - cam + 2);
      if (n % 9 === 0) { const wx = axis(y) - Math.cos(a) * half * 0.4; ink(c, oval(wx, y - cam, 10 * s, 13 * s), "#ffd977", undefined, { lw: 2.4 }); line(c, INK, 1.8, wx, y - cam - 13 * s, wx, y - cam + 13 * s); }
    }
    const span = last.y - spots[0].y;
    for (let k = 0; k < 26; k++) {
      const up = k % 3 !== 0, v = (((up ? -t : t) * 17 * s + k * (span / 26)) % span + span) % span, y = spots[0].y + v;
      const a = y * turn;
      if (y < y0 || y > y1 || Math.sin(a) < -0.05) continue;
      folk(c, axis(y) + Math.cos(a) * half * 1.06, y - cam, 46 * s, ROBES[k % 6], { step: t * 6 + k, dir: Math.sin(a) * (up ? 1 : -1) > 0 ? 1 : -1, carry: k % 4 === 1 ? "#ffd23f" : undefined });
    }
  }

  /** Entre deux etages : feuillages accroches au tronc, nuages, montgolfieres. */
  function between(cam: number) {
    for (let i = 0; i < spots.length - 1; i++) {
      const a = spots[i], b = spots[i + 1], s = a.s, my = (a.y + (i ? 0 : 90 * s) + b.y) / 2;
      const at = my - cam;
      if (at < -H * 0.5 || at > H * 1.5) continue;
      const w = BW * s, h = BH * s;
      const put = (img: HTMLCanvasElement, x: number, y: number, k: number, seed: number) => {
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(t * 0.7 + seed) * 0.025);
        c.drawImage(img, (-w / 2) * k, (-h / 2) * k, w * k, h * k);
        c.restore();
      };
      const lx = axis(my - 60 * s), rx = axis(my + 70 * s);
      put(bush(i), lx - 92 * s, at - 60 * s, 0.62, i);
      put(bush(i + 1), rx + 94 * s, at + 70 * s, 0.7, i + 2);
      if (i % 2) cloud(c, axis(my) + Math.sin(t * 0.12 + i) * 60, at + 14 * s, 380 * s, "#ffffff", true);
      else {
        const far = W / 2 + (W / 2 - axis(my)) * 0.9 + (axis(my) > W / 2 ? -1 : 1) * W * 0.2;
        if (W > 700) balloon(c, far + Math.sin(t * 0.17 + i) * 50, at - 20 * s, 0.62 * s, ["#ff5d8f", "#ffd23f", "#43d6c5", "#8a6bf0"][(i / 2) % 4], ["#ffd23f", "#6a45d8", "#fff3df", "#ff8a3d"][(i / 2) % 4], t, [i % 6]);
      }
      // Le premier plan passe plus vite que la page.
      const front = H / 2 + (at - H / 2) * 1.25;
      put(bush(i), -10 * s, front, 1.5, i + 4);
      put(bush(i + 1), W + 6 * s, front + 60 * s, 1.6, i + 5);
      bunting(c, lx + 66 * s, at - 96 * s, lx + 250 * s, at - 130 * s, 26 * s, t);
      lantern(c, lx - 96 * s, at - 20 * s, 34 * s, t, "#ffb93d", 1, s);
    }
  }

  function meadow(cam: number) {
    const g = ground - cam, s = spots[0].s, e = end - cam;
    if (g > H + 80) return;
    const hill = (y: number, amp: number, k: number) => path((p) => { p.moveTo(-10, y); for (let x = 0; x <= W + 20; x += 20) p.lineTo(x, y + Math.sin(x * k + y * 0) * amp); p.lineTo(W + 20, e + 200); p.lineTo(-10, e + 200); p.closePath(); });
    ink(c, hill(g - 26 * s, 13 * s, 0.006), "#8fe06a", undefined, { lw: 2.6 });
    ink(c, hill(g + 34 * s, 9 * s, 0.009), "#57c95a", undefined, { lw: 2.6 });
    // L'etang.
    const px = W * 0.5, py = W < 768 ? e - H * 0.33 : g + (e - g) * 0.46, pw = Math.min(W * 0.42, 470 * s), ph = Math.min((e - g) * 0.17, pw * 0.34);
    ink(c, oval(px, py, pw, ph), "#43c6e8", "#218fc4", { dx: 0, dy: 9 });
    for (let k = 0; k < 6; k++) { const u = (t * 0.05 + k / 6) % 1; line(c, "rgba(255,255,255,.75)", 2.4, px - pw * 0.7 + u * pw * 1.2, py - ph * 0.5 + (k % 4) * ph * 0.28, px - pw * 0.7 + u * pw * 1.2 + 44 * s, py - ph * 0.5 + (k % 4) * ph * 0.28); }
    // Une barque, deux habitants, et des nenuphars.
    const bx = px + Math.sin(t * 0.16) * pw * 0.42, by = py + 6 * s + Math.sin(t * 1.4) * 2, way = Math.cos(t * 0.16) > 0 ? 1 : -1;
    folk(c, bx - 18 * s, by + 4 * s, 52 * s, ROBES[4], { sit: true, dir: way, arm: 1.2 + Math.sin(t * 2.4) * 0.5 });
    folk(c, bx + 20 * s, by + 4 * s, 52 * s, ROBES[1], { sit: true, dir: -way, arm: 0.6 });
    ink(c, path((p) => { p.moveTo(bx - 62 * s, by - 12 * s); p.quadraticCurveTo(bx - 40 * s, by + 20 * s, bx, by + 20 * s); p.quadraticCurveTo(bx + 40 * s, by + 20 * s, bx + 62 * s, by - 12 * s); p.quadraticCurveTo(bx, by + 6 * s, bx - 62 * s, by - 12 * s); }), "#ff6b4a", "#b92f45", { dx: 0, dy: 9 * s });
    for (const [a, b] of [[-0.62, 0.3], [-0.46, 0.52], [0.55, 0.42], [0.7, 0.12], [-0.74, -0.14]]) {
      ink(c, oval(px + a * pw, py + b * ph, 19 * s, 8 * s), "#8fe06a", "#1f8a5b", { dx: 0, dy: 4 });
      if (a < 0.6) ink(c, oval(px + a * pw, py + b * ph - 6 * s, 7 * s, 6 * s), "#ff8fc4", undefined, { lw: 1.8 });
    }
    // Des arbres cadrent la prairie.
    for (const [a, b, k, f] of [[0.03, 0.42, 1.15, 7], [0.97, 0.5, 1.3, 5], [0.12, 0.78, 0.7, 3], [0.9, 0.86, 0.66, 4]]) {
      const x = a * W, y = g + b * (e - g);
      bar(c, "#c9774a", 12 * s, x, y + 30 * s, x, y - 40 * s);
      c.drawImage(bush(f), x - (BW / 2) * k * s, y - 70 * s - (BH / 2) * k * s, BW * k * s, BH * k * s);
    }
    for (let k = 0; k < 70; k++) {
      const x = rnd(k * 3) * W, y = g + 40 * s + rnd(k * 5) * (e - g - 90 * s), dx = (x - px) / pw, dy = (y - py) / ph;
      if (dx * dx + dy * dy < 1.25) continue;
      const sway = Math.sin(t * 1.6 + k) * 3;
      line(c, "#1f8a5b", 2.4, x, y, x + sway, y - 17 * s);
      if (k % 2) ink(c, oval(x + sway, y - 20 * s, 5.5 * s), ["#ff5d8f", "#ffd23f", "#ffffff"][k % 3], undefined, { lw: 1.8 });
    }
    ink(c, path((p) => { p.moveTo(-10, e + 60); for (let x = -10; x <= W + 20; x += 16) p.lineTo(x, e - 24 + Math.sin(x * 0.011) * 13); p.lineTo(W + 20, e + 60); p.closePath(); }), "#ffffff", undefined, { lw: 2.6 });
  }

  const local = (i: number, x: number, y: number, cam: number) => ({ x: (x - spots[i].x) / spots[i].s, y: (y + cam - spots[i].y) / spots[i].s });

  function frame(cam: number, dt: number, still: boolean, ptr: Ptr) {
    if (!spots.length) return;
    if (!still) t += dt;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky(cam);
    far(cam);
    trunk(cam);
    between(cam);
    if (spots[7]) meadow(cam);
    FLOORS.forEach((f, i) => {
      const { x, y, s } = spots[i], sy = y - cam;
      if (sy < -Y * s - 40 || sy > H + Y * s + 40) return;
      const p = { ...local(i, ptr.x, ptr.y, cam), on: ptr.on };
      p.on = p.on && Math.abs(p.x) < 380 && Math.abs(p.y) < 380;
      const { art, dark } = sprite(i);
      const draw = (img: HTMLCanvasElement) => c.drawImage(img, x - X * s, sy - Y * s, X * 2 * s, Y * 2 * s);
      draw(dark ?? art);
      if (dark) {
        c.save();
        c.beginPath();
        for (const [lx, ly, r] of f.lights!(plays[i], t, p)) if (r > 0) { c.moveTo(x + (lx + r) * s, sy + ly * s); c.arc(x + lx * s, sy + ly * s, r * s, 0, 7); }
        c.clip();
        draw(art);
        c.restore();
      }
      c.save();
      c.translate(x, sy);
      c.scale(s, s);
      f.live(c, plays[i], t, dt, p);
      c.restore();
    });
    // Les sept etages sont allumes : on lache les lanternes.
    if (plays.slice(1).every((p) => p.done)) {
      party += dt;
      const show = clamp(party) * clamp((10 - party) / 3);
      if (show > 0) for (let k = 0; k < 34; k++) {
        const u = (party * (0.09 + rnd(k) * 0.05) + rnd(k * 3)) % 1;
        c.globalAlpha = show;
        lantern(c, rnd(k * 7) * W + Math.sin(party + k) * 20, H * (1.1 - u * 1.3), 1, party + k, ["#ffb93d", "#ff8fc4", "#ffd23f"][k % 3], 1, 0.8 + rnd(k * 2) * 0.8);
        if (k % 3 === 0) star(c, rnd(k * 11) * W, H * rnd(k * 13), 8 * Math.abs(Math.sin(party * 2 + k)), "#ffd23f");
      }
      c.globalAlpha = 1;
    }
  }

  return {
    plays, layout, frame,
    /** Prepare a l'avance l'image d'un etage. Vrai s'il restait du travail. */
    warm: () => { const i = spots.findIndex((_, k) => !sprites[k]); if (i >= 0) sprite(i); return i >= 0; },
    hit: (x: number, y: number, cam: number) => spots.some((_, i) => { const p = local(i, x, y, cam); return Math.abs(p.y) < Y && FLOORS[i].hit?.(p.x, p.y, plays[i]); }),
    tap: (x: number, y: number, cam: number) => spots.forEach((_, i) => { const p = local(i, x, y, cam); if (Math.abs(p.y) < Y) FLOORS[i].tap?.(p.x, p.y, plays[i]); }),
    act: (i: number) => FLOORS[i].act?.(plays[i]),
  };
}
