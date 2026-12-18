export type RiderLook = { top: string; legs: string; ink: string };

export const LOOKS: RiderLook[] = [
  { top: "#1b1620", legs: "#f28a2e", ink: "#14131a" },
  { top: "#f2ea6b", legs: "#1b1620", ink: "#14131a" },
  { top: "#ff6b4a", legs: "#123f9c", ink: "#14131a" },
  { top: "#ffffff", legs: "#0b7a45", ink: "#14131a" },
];

const THIGH = 0.33;
const SHIN = 0.33;

/**
 * Dessine un cycliste, roues posees en (x, y), de taille `s` en pixels.
 * `spin` est l'angle du pedalier : il suit la distance parcourue, donc les
 * jambes ralentissent vraiment dans les montees.
 */
export function drawRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  angle: number,
  spin: number,
  look: RiderLook,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const line = (color: string, width: number, ...pts: number[]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  };

  const ink = look.ink;
  const R = 0.25;

  for (const wheel of [-0.38, 0.38]) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.arc(wheel, -R, R, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = spin * 1.8 + (k * Math.PI) / 3;
      const dx = Math.cos(a) * R;
      const dy = Math.sin(a) * R;
      line(ink, 0.01, wheel - dx, -R - dy, wheel + dx, -R + dy);
    }
  }

  const hip = [-0.14, -0.78];
  const crank = [-0.02, -0.27];
  const leg = (phase: number, color: string) => {
    const fx = crank[0] + Math.cos(spin + phase) * 0.1;
    const fy = crank[1] + Math.sin(spin + phase) * 0.1;
    const dx = fx - hip[0];
    const dy = fy - hip[1];
    const d = Math.min(Math.hypot(dx, dy), THIGH + SHIN - 0.001);
    const bend = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
    const a = Math.atan2(dy, dx) - bend;
    line(color, 0.1, hip[0], hip[1], hip[0] + Math.cos(a) * THIGH, hip[1] + Math.sin(a) * THIGH, fx, fy);
  };

  leg(Math.PI, look.legs);
  line(ink, 0.04, -0.38, -R, -0.12, -0.66, 0.28, -0.62, -0.02, -0.27, -0.38, -R);
  line(ink, 0.04, -0.12, -0.66, -0.02, -0.27);
  line(ink, 0.04, 0.38, -R, 0.26, -0.74, 0.36, -0.76);
  leg(0, look.legs);

  line(look.top, 0.2, hip[0], hip[1] - 0.03, 0.08, -1.12);
  line(look.top, 0.075, 0.08, -1.1, 0.16, -0.86, 0.33, -0.77);

  ctx.fillStyle = "#c98a5e";
  ctx.beginPath();
  ctx.arc(0.2, -1.3, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.ink;
  ctx.beginPath();
  ctx.arc(0.185, -1.33, 0.11, Math.PI * 0.85, Math.PI * 1.95);
  ctx.fill();
  ctx.restore();
}

export const PETALS = ["#ffffff", "#ffd23f", "#ff8fb8", "#ff6b4a", "#bcd7ff"];

/** Une fleur plantee en (x, y). `grow` va de 0 (graine) a 1 (ouverte). */
export function drawFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  grow: number,
  sway: number,
  color: string,
) {
  if (grow <= 0.01) return;
  const h = s * 1.5 * grow;
  const tx = x + sway * h * 0.35;
  const ty = y - h;
  ctx.strokeStyle = "rgba(6,84,48,.85)";
  ctx.lineWidth = Math.max(0.8, s * 0.11);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x, y - h * 0.6, tx, ty);
  ctx.stroke();

  const r = s * 0.3 * grow;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + sway;
    const px = tx + Math.cos(a) * r;
    const py = ty + Math.sin(a) * r;
    ctx.moveTo(px + r * 0.72, py);
    ctx.arc(px, py, r * 0.72, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = color === "#ffd23f" ? "#e8632c" : "#ffc21f";
  ctx.beginPath();
  ctx.arc(tx, ty, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
}
