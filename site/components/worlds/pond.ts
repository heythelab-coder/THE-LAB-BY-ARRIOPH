import { createRings, HEAD, type World } from "./types";

/** Contact : un bassin vu du dessus. On approche, les carpes viennent. */
const FRAGMENT = `${HEAD}
float web(vec2 p){
  p+=.5*vec2(fbm(p*1.3+uTime*.16),fbm(p*1.3-uTime*.13+7.));
  return pow(1.-abs(noise(p*4.)-noise(p*4.6+5.+uTime*.12)),14.);
}
void main(){
  vec2 p=place();
  float deep=fbm(p*1.5+uTime*.025);
  vec3 c=mix(mix(vec3(.02,.4,.42),vec3(.16,.72,.64),deep),mix(vec3(.01,.06,.14),vec3(.03,.2,.28),deep),uNight);
  float peb=noise(p*34.)*noise(p*19.+4.);
  c*=.9+.25*peb;
  c+=web(p*2.)*mix(vec3(.3,.42,.34),vec3(.08,.18,.3),uNight)*.5;
  vec2 d=p-uPtr.xy;
  c+=uPtr.z*.1*exp(-dot(d,d)*16.);
  gl_FragColor=vec4(grain(c),1.);
}`;

const JOINTS = 18;
const COATS = [
  ["#ff5a1f", "#fff4e6"],
  ["#fff4e6", "#ff3b1f"],
  ["#ffb52e", "#fff4e6"],
  ["#ff5a1f", "#26181c"],
  ["#fff4e6", "#26181c"],
  ["#ff7a2f", "#ffd9b0"],
];

export const pond: World = {
  fragment: FRAGMENT,
  create() {
    const rings = createRings(1);
    let bait: { x: number; y: number; left: number } | null = null;
    let fish: { body: { x: number; y: number }[]; a: number; s: number; coat: string[]; t: number }[] = [];
    const pads = Array.from({ length: 9 }, (_, i) => ({
      x: [0.93, 0.16, 0.78, 0.97, 0.82, 0.08, 0.95, 0.2, 0.03][i],
      y: [0.42, 0.02, 0.06, 0.24, 0.03, 0.88, 0.86, 0.97, 0.3][i],
      r: [0.1, 0.06, 0.09, 0.07, 0.05, 0.12, 0.1, 0.06, 0.05][i],
      cut: i * 1.3,
      bloom: i === 0 || i === 6,
    }));
    return {
      tap(x, y) {
        rings.add(x, y);
        bait = { x, y, left: 3.5 };
      },
      draw(stage) {
        const { ctx, W, H, time, dt, ptr } = stage;
        const unit = Math.min(W, H);
        if (!fish.length) {
          fish = COATS.map((coat, i) => {
            const x = W * (0.2 + 0.12 * i);
            const y = H * (0.3 + 0.09 * i);
            return { coat, a: i * 1.1, s: 0.8 + (i % 3) * 0.22, t: i * 7, body: Array.from({ length: JOINTS }, () => ({ x, y })) };
          });
        }
        if (bait && (bait.left -= dt) <= 0) bait = null;

        fish.forEach((f, i) => {
          const head = f.body[0];
          const len = unit * 0.019 * f.s;
          // Cible : l'appat, sinon le pointeur, sinon une ronde paresseuse.
          const round = time * 0.12 + i * 1.05;
          let tx = W * (0.5 + 0.34 * Math.cos(round));
          let ty = H * (0.5 + 0.36 * Math.sin(round * 1.3 + i));
          const goal = bait ?? (ptr.on > 0.3 ? ptr : null);
          if (goal) {
            tx = goal.x + Math.cos(round * 4) * len * 5;
            ty = goal.y + Math.sin(round * 4) * len * 5;
          }
          const want = Math.atan2(ty - head.y, tx - head.x);
          const turn = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a));
          const far = Math.hypot(tx - head.x, ty - head.y);
          const speed = unit * (0.07 + Math.min(0.16, far / unit / 3) * (bait ? 2.4 : 1.1));
          f.a += Math.max(-1, Math.min(1, turn)) * dt * (bait ? 3.4 : 1.7);
          f.t += dt * (3 + (speed / unit) * 26);
          const sway = f.a + Math.sin(f.t) * 0.3;
          head.x += Math.cos(sway) * speed * dt;
          head.y += Math.sin(sway) * speed * dt;
          for (let j = 1; j < JOINTS; j++) {
            const lead = f.body[j - 1];
            const b = f.body[j];
            const a = Math.atan2(b.y - lead.y, b.x - lead.x || 0.001);
            b.x = lead.x + Math.cos(a) * len;
            b.y = lead.y + Math.sin(a) * len;
          }

          const width = (k: number) => len * 1.95 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.84)), 0.75);
          const side = (j: number, dir: number, w: number) => {
            const a = f.body[Math.max(0, j - 1)];
            const b = f.body[Math.min(JOINTS - 1, j + 1)];
            const n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
            return [f.body[j].x + Math.cos(n) * w * dir, f.body[j].y + Math.sin(n) * w * dir] as const;
          };
          const outline = () => {
            ctx.beginPath();
            for (let j = 0; j < JOINTS; j++) ctx.lineTo(...side(j, 1, width(j / (JOINTS - 1))));
            for (let j = JOINTS - 1; j >= 0; j--) ctx.lineTo(...side(j, -1, width(j / (JOINTS - 1))));
            // Museau arrondi devant la premiere vertebre.
            const nose = Math.atan2(f.body[0].y - f.body[1].y, f.body[0].x - f.body[1].x);
            const tip = (w: number) => [
              f.body[0].x + Math.cos(nose) * len * 1.9 - Math.sin(nose) * w,
              f.body[0].y + Math.sin(nose) * len * 1.9 + Math.cos(nose) * w,
            ] as const;
            const [l, r] = [side(0, -1, width(0)), side(0, 1, width(0))];
            // Le cote gauche du trace depend du sens du corps : on relie au plus proche.
            const flip = Math.hypot(l[0] - tip(1)[0], l[1] - tip(1)[1]) < Math.hypot(l[0] - tip(-1)[0], l[1] - tip(-1)[1]) ? 1 : -1;
            ctx.bezierCurveTo(...tip(flip * len * 0.9), ...tip(-flip * len * 0.9), ...r);
            ctx.closePath();
          };

          ctx.save();
          ctx.translate(len * 1.4, len * 2.2);
          ctx.fillStyle = "rgba(0,30,40,.24)";
          outline();
          ctx.fill();
          ctx.restore();

          // Nageoires, sous le corps.
          ctx.fillStyle = f.coat[0];
          ctx.globalAlpha = 0.55;
          for (const [j, reach] of [[4, 4.6], [11, 2.8]]) {
            for (const dir of [1, -1]) {
              const root = side(j, dir, width(j / (JOINTS - 1)) * 0.7);
              const tip = side(Math.min(JOINTS - 1, j + 2), dir, len * (reach + Math.sin(f.t + dir) * 0.5));
              ctx.beginPath();
              ctx.moveTo(...root);
              ctx.quadraticCurveTo(...side(j, dir, len * reach), ...tip);
              ctx.lineTo(...side(Math.min(JOINTS - 1, j + 2), dir, len * 0.8));
              ctx.fill();
            }
          }
          const tail = f.body[JOINTS - 1];
          const before = f.body[JOINTS - 2];
          const ta = Math.atan2(tail.y - before.y, tail.x - before.x);
          ctx.beginPath();
          for (const dir of [1, -1]) {
            const ua = ta + dir * 0.42 + Math.sin(f.t - 1) * 0.25;
            ctx.moveTo(before.x, before.y);
            ctx.quadraticCurveTo(tail.x + Math.cos(ua) * len * 2.5, tail.y + Math.sin(ua) * len * 2.5, tail.x + Math.cos(ua) * len * 4.8, tail.y + Math.sin(ua) * len * 4.8);
            ctx.lineTo(tail.x + Math.cos(ta) * len * 1.8, tail.y + Math.sin(ta) * len * 1.8);
          }
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.save();
          outline();
          ctx.lineJoin = "round";
          ctx.fillStyle = f.coat[0];
          ctx.fill();
          ctx.clip();
          ctx.fillStyle = f.coat[1];
          for (const [j, r, o] of [[2, 1.5, 0.9], [6, 1.9, -1], [10, 1.6, 0.8], [14, 1.1, -0.5]]) {
            ctx.beginPath();
            ctx.arc(...side(j, 1, len * o), len * r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = "#1a1216";
          for (const dir of [1, -1]) {
            ctx.beginPath();
            ctx.arc(...side(1, dir, width(1 / (JOINTS - 1)) * 0.78), len * 0.24, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        rings.draw(stage);

        for (const p of pads) {
          const r = p.r * unit * 1.25;
          const x = p.x * W + Math.sin(time * 0.3 + p.cut) * 5;
          const y = p.y * H + Math.cos(time * 0.26 + p.cut) * 5;
          const cut = p.cut + Math.sin(time * 0.15 + p.cut) * 0.12;
          ctx.fillStyle = "rgba(0,30,40,.22)";
          ctx.beginPath();
          ctx.arc(x + 6, y + 10, r, 0, Math.PI * 2);
          ctx.fill();
          const leaf = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
          leaf.addColorStop(0, "#a8d94e");
          leaf.addColorStop(1, "#1f8f4d");
          ctx.fillStyle = leaf;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.arc(x, y, r, cut + 0.2, cut + Math.PI * 2 - 0.2);
          ctx.fill();
          if (p.bloom) {
            for (let ring = 0; ring < 2; ring++) {
              ctx.fillStyle = ring ? "#ffd0df" : "#ff8fb8";
              for (let k = 0; k < 8; k++) {
                const a = (k / 8) * Math.PI * 2 + ring * 0.4 + Math.sin(time * 0.4) * 0.05;
                const l = r * (ring ? 0.3 : 0.46);
                ctx.beginPath();
                ctx.ellipse(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, l * 0.55, l * 0.24, a, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.fillStyle = "#ffc21f";
            ctx.beginPath();
            ctx.arc(x, y, r * 0.11, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    };
  },
};
