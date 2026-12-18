import { HEAD, type World } from "./types";

/** Studio : une petite equipe qui bouge d'un seul mouvement, et forme le logo. */
const FRAGMENT = `${HEAD}
void main(){
  vec2 p=place(); float asp=uRes.x/uRes.y;
  vec3 c=mix(vec3(1.,.78,.16),vec3(.16,.05,.17),uNight);
  vec2 s=vec2(asp*.72,.5);
  float d=length(p-s)+.012*(fbm(p*3.+uTime*.05)-.5);
  for(int i=0;i<4;i++){
    float f=float(i), r=.78-.15*f+.012*sin(uTime*.5-f*.9);
    vec3 ring=mix(mix(vec3(1.,.7,.12),vec3(.98,.36,.13),f/3.),mix(vec3(.24,.07,.22),vec3(.72,.2,.2),f/3.),uNight);
    float soft=smoothstep(r+.002,r-.002,d);
    c=mix(c,ring,soft);
    c-=.07*soft*smoothstep(r-.05,r,d);
  }
  c+=step(.94,hash(floor(gl_FragCoord.xy/1.5)))*.035;
  gl_FragColor=vec4(grain(c),1.);
}`;

const COUNT = 220;
/** Geometrie du monogramme, en unites de son propre cadre. */
const DISCS = [
  [0, -1],
  [-1.06, 0],
  [1.06, 0],
  [0, 1],
];

export const flock: World = {
  fragment: FRAGMENT,
  create() {
    const birds = Array.from({ length: COUNT }, (_, i) => {
      const disc = DISCS[i % 4];
      const n = Math.floor(i / 4);
      const radius = 0.48 * Math.sqrt((n + 0.5) / (COUNT / 4));
      const turn = n * 2.39996;
      return {
        x: NaN,
        y: 0,
        vx: 0,
        vy: 0,
        gx: disc[0] + Math.cos(turn) * radius,
        gy: disc[1] + Math.sin(turn) * radius,
        a: Math.random() * Math.PI * 2,
        r: Math.sqrt(Math.random()),
        f: Math.random() * 6,
      };
    });
    return {
      draw({ ctx, W, H, time, dt, ptr }) {
        const wide = W > 700;
        const homeX = W * (wide ? 0.72 : 0.5);
        const homeY = H * (wide ? 0.5 : 0.25);
        const unit = Math.min(H * 0.25, W * 0.2);
        // Dix secondes de vol libre, six en formation.
        const phase = (time + 10) % 16;
        const form = phase > 10 ? Math.min(1, (phase - 10) / 1.2) * Math.min(1, 16 - phase) : 0;
        const cx = homeX + Math.sin(time * 0.42) * W * 0.15;
        const cy = homeY + Math.sin(time * 0.61) * H * (wide ? 0.18 : 0.04);
        const fx = cx + (ptr.x - cx) * 0.75 * ptr.on;
        const fy = cy + (ptr.y - cy) * 0.75 * ptr.on;

        ctx.strokeStyle = "#221308";
        ctx.lineWidth = 1.9;
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.beginPath();
        for (const b of birds) {
          const swirl = b.a + time * (0.5 + b.r * 0.35);
          const spread = unit * 1.5 * b.r * (1 + 0.35 * Math.sin(time * 0.7 + b.a * 2));
          const tx = (fx + Math.cos(swirl) * spread * 1.5) * (1 - form) + (homeX + b.gx * unit) * form;
          const ty = (fy + Math.sin(swirl * 1.3) * spread * 0.75) * (1 - form) + (homeY + b.gy * unit) * form;
          if (Number.isNaN(b.x)) {
            b.x = tx;
            b.y = ty;
          }
          const pull = 5 + form * 22;
          const drag = Math.exp(-dt * (2.6 + form * 5));
          b.vx = (b.vx + (tx - b.x) * pull * dt) * drag;
          b.vy = (b.vy + (ty - b.y) * pull * dt) * drag;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.f += dt * (9 + b.r * 5);

          const speed = Math.hypot(b.vx, b.vy);
          const tilt = speed > 8 ? Math.atan2(b.vy, b.vx) * 0.35 * Math.sign(b.vx || 1) : 0;
          const size = unit * 0.038 + 2.4;
          const flap = Math.sin(b.f) * size * 0.75;
          const c = Math.cos(tilt) * size;
          const s = Math.sin(tilt) * size;
          ctx.moveTo(b.x - c, b.y - s - flap);
          ctx.quadraticCurveTo(b.x - c * 0.4, b.y - s * 0.4 - size * 0.35, b.x, b.y);
          ctx.quadraticCurveTo(b.x + c * 0.4, b.y + s * 0.4 - size * 0.35, b.x + c, b.y + s - flap);
        }
        ctx.stroke();
      },
    };
  },
};
