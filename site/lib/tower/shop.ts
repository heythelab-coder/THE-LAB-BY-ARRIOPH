import { arch, bar, box, bunting, folk, foliage, gear, ink, INK, lantern, line, mill, mix, oval, path, poly, roof, ROBES, smoke, star, TAU, type C } from "./ink";

/** La boutique sur roues : cinq pieces, chacune changeable d'un clic. */
export const PARTS = ["sign", "roof", "awning", "body", "wheels"] as const;
export type Look = [sign: number, roof: number, awning: number, body: number, wheels: number];
export const VARIANTS = [5, 5, 4, 5, 3];

const BODY = [["#ff8fc4", "#b84cae"], ["#43b8d6", "#21689f"], ["#ffd23f", "#dd7a2a"], ["#8a6bf0", "#4a2fae"], ["#fff3df", "#dcb7c4"]];
const ROOF = [["#43d6c5", "#17838f", "#b6fff0"], ["#ff6b4a", "#b32f45", "#ffb59c"], ["#6a45d8", "#3c239a", "#b99bff"], ["#ffd23f", "#dd7a2a", "#fff0a8"], ["#ff5d8f", "#a92c78", "#ffb0cf"]];
const AWN = [["#ff3f7f", "#fff3df"], ["#2b8fd6", "#ffd23f"], ["#1f8a5b", "#fff3df"], ["#ff8a3d", "#6a45d8"]];

/** Quelle piece se trouve en (x, y), dans le repere de la boutique ? -1 : aucune. */
export function partAt(x: number, y: number) {
  if (Math.abs(x) < 30 && y < -186 && y > -250) return 0;
  if (Math.abs(x) < 96 && y < -120 && y > -190) return 1;
  if (x > -76 && x < 8 && y < -84 && y > -122) return 2;
  if (Math.abs(x) < 72 && y < -42 && y > -122) return 3;
  if (Math.abs(x) < 86 && y <= 4 && y > -46) return 4;
  return -1;
}

export function drawShop(c: C, look: Look, pop: number[], roll: number, t: number, kept: boolean[], drive = 0) {
  const [sign, top, awning, body, wheel] = look;
  // Une piece changee rebondit autour de son attache.
  const piece = (i: number, x: number, y: number, draw: () => void) => {
    const k = 1 + Math.sin(pop[i] * Math.PI * 3) * 0.24 * pop[i];
    c.save();
    c.translate(x, y);
    c.scale(2 - k, k);
    c.translate(-x, -y);
    draw();
    c.restore();
  };
  c.save();
  c.translate(0, -Math.abs(Math.sin(roll * 2)) * 2.4 * drive);
  // Ce que chaque arret a laisse, a l'arriere d'abord.
  if (kept[0]) { bar(c, "#8a4a2f", 3, -84, -40, -92, -138); ink(c, poly(-92, -138, -132 + Math.sin(t * 4) * 4, -126, -91, -112), "#ff5d8f", "#a92c78", { dx: 0, dy: 6, lw: 2 }); }
  if (kept[6]) { ink(c, box(-108, -92, 42, 58, 5), "#ff8a3d", "#c24a3a", { dx: 9, dy: 0 }); roof(c, -87, -90, 58, 26, "#43d6c5", "#17838f", "#b6fff0"); ink(c, arch(-88, -52, 13, 22), "#ffd977", undefined, { lw: 2 }); }

  piece(3, 0, -36, () => {
    const [a, b] = BODY[body];
    const p = path((q) => { q.moveTo(-68, -36); q.quadraticCurveTo(-76, -84, -66, -122); q.lineTo(66, -122); q.quadraticCurveTo(76, -84, 68, -36); q.closePath(); });
    ink(c, p, a, b, { dx: 26, dy: 0 });
    c.save();
    c.clip(p);
    c.globalAlpha = 0.9;
    if (body === 1) for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#ffd23f" : "#fff3df"; c.fill(poly(-76 + i * 18, -44, -67 + i * 18, -54, -58 + i * 18, -44, -67 + i * 18, -34)); }
    if (body === 2) for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(255,255,255,.38)"; c.fillRect(-72 + i * 27, -124, 12, 90); }
    if (body === 3) for (let i = 0; i < 18; i++) { c.fillStyle = "#c9b6ff"; c.fill(oval(-66 + (i % 6) * 26 + (Math.floor(i / 6) % 2) * 12, -112 + Math.floor(i / 6) * 32, 4)); }
    if (body === 4) for (let i = 0; i < 40; i++) { c.fillStyle = ["#ff5d8f", "#2b8fd6", "#ffd23f", "#43d6c5"][(i + Math.floor(i / 10)) % 4]; const x = -72 + (i % 10) * 15, y = -120 + Math.floor(i / 10) * 24; c.fill(poly(x, y + 10, x + 7, y, x + 14, y + 10, x + 7, y + 20)); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(p);
    // Le comptoir, le vendeur, la porte.
    ink(c, box(-58, -100, 54, 40, 4), "#3a1650");
    folk(c, -31, -50, 46, ROBES[3], { arm: 1.8 + Math.sin(t * 4) * 0.4 });
    ink(c, box(-62, -64, 62, 9, 3), "#c9693f", "#8c3b3a", { dx: 0, dy: 4 });
    ink(c, arch(34, -37, 34, 62), "#ffd977");
    ink(c, oval(44, -62, 2.6), "#ff5d8f", undefined, { lw: 1.6 });
  });

  piece(2, -31, -118, () => {
    for (let i = 0; i < 5; i++) {
      const x = -68 + i * 15;
      ink(c, path((p) => { p.moveTo(x + 3, -119); p.lineTo(x + 16, -119); p.lineTo(x + 15, -94); p.arc(x + 7.5, -94, 7.5, 0, Math.PI); p.closePath(); }), AWN[awning][i % 2], mix(AWN[awning][i % 2], INK, 0.25), { dx: 0, dy: 7, lw: 2 });
    }
  });

  piece(1, 0, -120, () => {
    const [a, b, l] = ROOF[top];
    if (top === 0) roof(c, 0, -120, 176, 68, a, b, l, 16);
    else if (top === 1) {
      ink(c, path((p) => { p.moveTo(-78, -120); p.bezierCurveTo(-96, -168, -24, -168, 0, -190); p.bezierCurveTo(24, -168, 96, -168, 78, -120); p.closePath(); }), a, b, { dx: 34, dy: 0 });
      for (const x of [-38, 0, 38]) line(c, INK, 2, x, -121, x * 0.6, -164);
      ink(c, box(-86, -126, 172, 11, 5), "#ffd23f", "#dd7a2a", { dx: 0, dy: 5 });
    } else if (top === 2) {
      for (let i = 0; i < 6; i++) ink(c, poly(-80 + i * 27, -130, -80 + i * 27, -150, -67 + i * 27, -162, -55 + i * 27, -150, -55 + i * 27, -130), a, b, { dx: 7, dy: 0 });
      ink(c, box(-86, -136, 172, 20, 4), a, b, { dx: 26, dy: 6 });
      bar(c, "#c9693f", 5, 0, -136, 0, -192);
    } else if (top === 3) {
      ink(c, poly(-90, -118, -52, -172, 52, -172, 90, -118), a, b, { dx: 30, dy: 0 });
      for (let i = -3; i < 4; i++) line(c, INK, 2, i * 24, -119, i * 14, -171);
      bar(c, "#c9693f", 5, 0, -172, 0, -192);
    } else {
      for (const [x, y, w] of [[-50, -132, 74], [50, -132, 74], [0, -150, 92]]) foliage(c, x, y, w, 52, ["#57c95a", "#1f8a5b", "#c8f071"], x + 90);
      for (let i = 0; i < 6; i++) { const x = -62 + i * 25; ink(c, oval(x, -140 - (i % 3) * 13, 7), i % 2 ? a : l, b, { dx: 2, dy: 3, lw: 2 }); }
    }
  });

  piece(0, 0, -190, () => {
    const y = -214;
    if (sign !== 2) bar(c, "#8a4a2f", 4, 0, -188, 0, y + 10);
    if (sign === 0) { star(c, 0, y, 31, INK, Math.sin(t) * 0.12, 5); star(c, 0, y, 24, "#ffd23f", Math.sin(t) * 0.12, 5); }
    if (sign === 1) { for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + t * 0.5; ink(c, oval(Math.cos(a) * 15, y + Math.sin(a) * 15, 11, 7, a), "#ff8fc4", undefined, { lw: 2 }); } ink(c, oval(0, y, 9), "#ffd23f"); }
    if (sign === 2) { bar(c, "#8a4a2f", 5, 0, -186, 0, y); mill(c, 0, y, 34, t * 1.5 + roll, "#ff5d9e", "#ffd23f"); }
    if (sign === 3) { ink(c, path((p) => { p.moveTo(-17, y + 14); p.quadraticCurveTo(-25, y - 10, -7, y - 15); p.lineTo(7, y - 15); p.quadraticCurveTo(25, y - 10, 17, y + 14); p.closePath(); }), "#dfe3ff", "#9aa0d8", { dx: 7, dy: 3 }); bar(c, "#dfe3ff", 5, 18, y + 4, 30, y - 8); ink(c, oval(0, y - 18, 4.5), "#ffd23f", undefined, { lw: 2 }); smoke(c, 32, y - 12, t, "#ffffff"); }
    if (sign === 4) ink(c, path((p) => { p.moveTo(0, y + 18); p.bezierCurveTo(-44, y - 8, -18, y - 32, 0, y - 12); p.bezierCurveTo(18, y - 32, 44, y - 8, 0, y + 18); }), "#ff3f5f", "#a91f5a", { dx: 7, dy: 4 });
  });

  if (kept[3]) bunting(c, -84, -124, 4, -192, 10, t);
  if (kept[1]) { foliage(c, 66, -156, 38, 34, ["#57c95a", "#1f8a5b", "#ffb93d"], 3); ink(c, poly(56, -142, 59, -124, 73, -124, 76, -142), "#ff8a3d", "#c24a3a", { dx: 5, dy: 0, lw: 2 }); }
  if (kept[2]) lantern(c, 84, -118, 9, t, "#ffb93d", 1, 0.9);
  if (kept[5]) { ink(c, box(6, -114, 25, 22, 4), "#fff3df", undefined, { lw: 2 }); c.fillStyle = INK; c.font = `700 15px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = "center"; c.fillText("B", 18.5, -97); }

  // Le chassis, le conducteur, les roues.
  ink(c, box(-84, -40, 190, 13, 6), "#c9693f", "#8c3b3a", { dx: 0, dy: 6 });
  folk(c, 88, -40, 44, ROBES[0], { sit: true, arm: 1.2 });
  if (kept[4]) { ink(c, path((p) => { p.moveTo(-104, -50); p.lineTo(-99, -30); p.lineTo(-81, -30); p.lineTo(-76, -50); p.closePath(); }), "#ffd23f", "#dd7a2a", { dx: 5, dy: 0, lw: 2 }); line(c, INK, 2, -102, -43, -78, -43); }
  if (kept[7]) { bar(c, "#8a4a2f", 3, 104, -38, 112, -72); ink(c, path((p) => { p.moveTo(101, -56); p.quadraticCurveTo(103, -73, 112, -74); p.quadraticCurveTo(121, -73, 123, -56); p.closePath(); }), "#ffd23f", "#dd7a2a", { dx: 4, dy: 0, lw: 2 }); }
  c.restore();
  piece(4, 0, 0, () => {
    for (const x of [-50, 52]) {
      if (wheel === 2) gear(c, x, -22, 25, roll, "#43d6c5", "#17838f");
      else {
        ink(c, oval(x, -22, 24), wheel ? "#ff5d8f" : "#ffb066", wheel ? "#a92c78" : "#c9693f", { dx: 5, dy: 5, lw: 3.4 });
        for (let i = 0; i < (wheel ? 6 : 4); i++) {
          const a = roll + (i / (wheel ? 6 : 4)) * TAU;
          if (wheel) ink(c, oval(x + Math.cos(a) * 12, -22 + Math.sin(a) * 12, 8, 4.6, a), "#fff3df", undefined, { lw: 1.6 });
          else line(c, INK, 2.4, x + Math.cos(a) * 21, -22 + Math.sin(a) * 21, x - Math.cos(a) * 21, -22 - Math.sin(a) * 21);
        }
        ink(c, oval(x, -22, 5.5), "#ffd23f", undefined, { lw: 2 });
      }
    }
  });
}
