import type { RiderLook } from "./rider";

/** Une articulation : angle du membre (0 = vers le bas, positif = vers l'avant), puis flexion. */
type Limb = [angle: number, bend: number];
export type Pose = { legs: [Limb, Limb]; arms: [Limb, Limb]; lean?: number };

export const walk = (phase: number): Pose => ({
  legs: [
    [Math.sin(phase) * 0.55, Math.max(0, -Math.cos(phase)) * 0.75],
    [-Math.sin(phase) * 0.55, Math.max(0, Math.cos(phase)) * 0.75],
  ],
  arms: [[-Math.sin(phase) * 0.6, -0.35], [Math.sin(phase) * 0.6, -0.35]],
  lean: 0.06,
});
export const STAND: Pose = { legs: [[0.05, 0], [-0.05, 0]], arms: [[0.12, -0.15], [-0.12, -0.15]] };
export const SIT: Pose = { legs: [[1.5, 1.25], [1.25, 1.1]], arms: [[0.9, -0.5], [0.7, -0.4]], lean: 0.12 };

export const blend = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const limb = (x: Limb, y: Limb): Limb => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    legs: [limb(a.legs[0], b.legs[0]), limb(a.legs[1], b.legs[1])],
    arms: [limb(a.arms[0], b.arms[0]), limb(a.arms[1], b.arms[1])],
    lean: m(a.lean ?? 0, b.lean ?? 0),
  };
};

/**
 * Un personnage a pied, de la meme famille que les cyclistes : pieds en (x, y),
 * `s` pixels de haut. `dir` vaut 1 vers la droite, -1 vers la gauche.
 */
export function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, look: RiderLook, pose: Pose, dir = 1, turn = 0) {
  ctx.save();
  ctx.translate(x, y - s * 0.5);
  ctx.rotate(turn * dir);
  ctx.scale(s * dir, s);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const limb = (color: string, w: number, px: number, py: number, len: number, [a, bend]: Limb) => {
    const kx = px + Math.sin(a) * len, ky = py + Math.cos(a) * len;
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(kx, ky);
    ctx.lineTo(kx + Math.sin(a - bend) * len, ky + Math.cos(a - bend) * len);
    ctx.stroke();
  };
  const lean = pose.lean ?? 0;
  const neck = [Math.sin(lean) * 0.3, -Math.cos(lean) * 0.3];
  limb(look.top, 0.07, neck[0], neck[1] + 0.05, 0.16, pose.arms[1]);
  limb(look.legs, 0.105, 0, 0.02, 0.23, pose.legs[1]);
  limb(look.legs, 0.105, 0, 0.02, 0.23, pose.legs[0]);
  ctx.strokeStyle = look.top;
  ctx.lineWidth = 0.2;
  ctx.beginPath();
  ctx.moveTo(0, -0.03);
  ctx.lineTo(neck[0], neck[1] + 0.07);
  ctx.stroke();
  limb(look.top, 0.07, neck[0], neck[1] + 0.05, 0.16, pose.arms[0]);
  const hx = neck[0] + 0.02, hy = neck[1] - 0.12;
  ctx.fillStyle = "#c98a5e";
  ctx.beginPath();
  ctx.arc(hx, hy, 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.ink;
  ctx.beginPath();
  ctx.arc(hx - 0.014, hy - 0.02, 0.092, Math.PI * 0.8, Math.PI * 1.95);
  ctx.fill();
  ctx.restore();
}
