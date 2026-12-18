import { HEAD, type World } from "./types";

/** Services : sept montgolfieres pour sept expertises. Elles s'ecartent du pointeur. */
const FRAGMENT = `${HEAD}
void main(){
  vec2 p=place();
  vec3 c=mix(mix(vec3(.4,.66,1.),vec3(.72,.86,1.),smoothstep(0.,.8,p.y)),
             mix(vec3(.02,.03,.12),vec3(.12,.12,.36),smoothstep(0.,.9,p.y)),uNight);
  float st=hash(floor(gl_FragCoord.xy/2.));
  c+=uNight*step(.998,st)*(.5+.5*sin(uTime*2.+st*9000.));
  for(int i=0;i<3;i++){
    float f=float(i);
    vec2 q=p*vec2(1.25,2.3)*(1.+.35*f)+vec2(uTime*(.014+.012*f)+uPtr.x*.03*f,f*13.);
    float n=fbm(q), lit=fbm(q+vec2(.1,-.17));
    float cover=mix(.7,.3,smoothstep(.12,.98,p.y))-.02*f;
    float a=smoothstep(cover,cover+.17,n);
    float shade=clamp((n-lit)*2.6+.62,0.,1.);
    vec3 day=mix(vec3(.95,.76,.84),vec3(1.,.99,.96),shade);
    vec3 dark=mix(vec3(.1,.1,.27),vec3(.34,.36,.66),shade);
    c=mix(c,mix(day,dark,uNight),a*.93);
  }
  gl_FragColor=vec4(grain(c),1.);
}`;

const SKINS = [
  ["#ff4f38", "#fff1d8"],
  ["#ffc928", "#ff7a2f"],
  ["#ffffff", "#1d4fd8"],
  ["#ff8fb8", "#c2185b"],
  ["#0d8f58", "#d9ee86"],
  ["#6b4fd8", "#ffd9a8"],
  ["#12a5b8", "#fff6e0"],
];

export const sky: World = {
  fragment: FRAGMENT,
  create() {
    const balloons = SKINS.map((skin, i) => ({
      skin,
      hx: [0.1, 0.27, 0.9, 0.73, 0.5, 0.39, 0.62][i],
      hy: [0.5, 0.24, 0.42, 0.22, 0.16, 0.36, 0.34][i],
      r: [0.085, 0.05, 0.1, 0.06, 0.038, 0.032, 0.044][i],
      dx: 0,
      dy: 0,
    }));
    return {
      draw({ ctx, W, H, time, dt, ptr }) {
        for (let i = 0; i < balloons.length; i++) {
          const b = balloons[i];
          const r = Math.min(H * b.r, W * 0.11);
          const hx = b.hx * W + Math.sin(time * 0.13 + i * 2) * 26;
          const hy = b.hy * H + Math.sin(time * 0.4 + i * 1.7) * 9;
          const ax = hx + b.dx - ptr.x;
          const ay = hy + b.dy - ptr.y;
          const d = Math.hypot(ax, ay) || 1;
          const push = Math.max(0, 1 - d / 190) * ptr.on * 90;
          b.dx += ((ax / d) * push - b.dx) * Math.min(1, dt * 1.6);
          b.dy += ((ay / d) * push - b.dy) * Math.min(1, dt * 1.6);

          ctx.save();
          ctx.translate(hx + b.dx, hy + b.dy);
          ctx.rotate(b.dx * 0.003 + Math.sin(time * 0.5 + i) * 0.03);
          ctx.scale(r, r);

          const envelope = () => {
            ctx.beginPath();
            ctx.moveTo(-0.24, 1.22);
            ctx.bezierCurveTo(-0.45, 0.85, -1, 0.55, -1, -0.05);
            ctx.bezierCurveTo(-1, -0.62, -0.55, -1, 0, -1);
            ctx.bezierCurveTo(0.55, -1, 1, -0.62, 1, -0.05);
            ctx.bezierCurveTo(1, 0.55, 0.45, 0.85, 0.24, 1.22);
            ctx.closePath();
          };
          ctx.save();
          envelope();
          ctx.clip();
          // Les fuseaux tournent lentement : le ballon a un volume.
          for (let k = 0; k < 12; k++) {
            const turn = time * 0.12 + i;
            const a0 = (((k / 12) * Math.PI * 2 + turn) % (Math.PI * 2)) - Math.PI;
            const a1 = a0 + Math.PI / 6;
            if (a1 < -Math.PI / 2 || a0 > Math.PI / 2) continue;
            const x0 = Math.sin(Math.max(a0, -Math.PI / 2));
            const x1 = Math.sin(Math.min(a1, Math.PI / 2));
            ctx.fillStyle = b.skin[k % 2];
            ctx.beginPath();
            ctx.moveTo(0, -1);
            ctx.bezierCurveTo(x0 * 1.1, -0.95, x0 * 1.1, 0.5, x0 * 0.25, 1.22);
            ctx.lineTo(x1 * 0.25 + 0.01, 1.22);
            ctx.bezierCurveTo(x1 * 1.1 + 0.01, 0.5, x1 * 1.1 + 0.01, -0.95, 0, -1);
            ctx.fill();
          }
          const light = ctx.createRadialGradient(-0.4, -0.45, 0.05, 0, 0, 1.35);
          light.addColorStop(0, "rgba(255,255,255,.42)");
          light.addColorStop(0.45, "rgba(255,255,255,0)");
          light.addColorStop(1, "rgba(30,10,60,.42)");
          ctx.fillStyle = light;
          ctx.fillRect(-1.1, -1.1, 2.2, 2.5);
          ctx.restore();

          ctx.strokeStyle = "rgba(40,24,20,.8)";
          ctx.lineWidth = 0.025;
          ctx.beginPath();
          ctx.moveTo(-0.22, 1.22);
          ctx.lineTo(-0.15, 1.58);
          ctx.moveTo(0.22, 1.22);
          ctx.lineTo(0.15, 1.58);
          ctx.stroke();
          const flame = Math.max(0, Math.sin(time * 0.9 + i * 2.1)) * (0.8 + Math.random() * 0.2);
          ctx.fillStyle = "#ffb12b";
          ctx.beginPath();
          ctx.ellipse(0, 1.34, 0.05, 0.13 * flame, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#6b3f25";
          ctx.beginPath();
          ctx.roundRect(-0.17, 1.56, 0.34, 0.27, 0.05);
          ctx.fill();
          ctx.restore();
        }
      },
    };
  },
};
