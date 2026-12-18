import { createRings, HEAD, type World } from "./types";

/** Work : une mer au couchant, cinq voiliers pour cinq projets. Le pointeur fait le vent. */
const FRAGMENT = `${HEAD}
const float HZ=.46;
vec3 skyAt(vec2 p, float asp){
  float y=clamp(p.y/HZ,0.,1.);
  vec3 day=mix(vec3(.99,.6,.5),vec3(1.,.87,.66),smoothstep(0.,1.,y));
  vec3 dark=mix(vec3(.05,.04,.16),vec3(.36,.2,.42),y*y);
  vec3 c=mix(day,dark,uNight);
  vec2 s=p-vec2(asp*.7,HZ-.17);
  float d=length(s);
  c+=mix(vec3(.5,.3,.12),vec3(.2,.2,.3),uNight)*exp(-d*5.);
  c=mix(c,mix(vec3(1.,.97,.84),vec3(.95,.95,1.),uNight),smoothstep(.102,.098,d));
  float cl=fbm(vec2(p.x*1.6-uTime*.012,p.y*6.));
  c=mix(c,mix(vec3(1.,.78,.76),vec3(.3,.2,.42),uNight),smoothstep(.48,.78,cl)*.75*smoothstep(.09,.2,d));
  for(int i=0;i<3;i++){
    float f=float(i);
    float m=HZ-.1+.034*f-.1*fbm(vec2(p.x*(1.5+f*.7)+f*9.,f))*(1.-.2*f)+.03;
    vec3 mc=mix(mix(vec3(.86,.56,.66),vec3(.55,.4,.66),f*.5),mix(vec3(.2,.13,.33),vec3(.09,.07,.2),f*.5),uNight);
    c=mix(c,mc,smoothstep(0.,.003,p.y-m));
  }
  return c;
}
void main(){
  vec2 p=place(); float asp=uRes.x/uRes.y;
  vec3 c;
  if(p.y<HZ) c=skyAt(p,asp);
  else {
    float k=(p.y-HZ)/(1.-HZ);
    float z=1./(k+.045);
    vec2 w=vec2(p.x*z*1.1,z*5.)+vec2(uTime*.1,uTime*.55);
    float n=noise(w*vec2(1.4,2.2))-.5+.5*(noise(w*vec2(3.1,5.)+9.)-.5);
    vec2 q=vec2(p.x+n*.05*(k+.15),HZ-(p.y-HZ)*.8+n*.07*(k+.1));
    q.y=min(q.y,HZ-.001);
    c=skyAt(q,asp);
    c=mix(c,mix(vec3(.98,.68,.66),vec3(.07,.08,.24),uNight),.2+.3*k);
    float path=exp(-pow((p.x-asp*.7)/(.07+.2*k),2.));
    c+=path*smoothstep(.12,.4,n)*vec3(.5,.42,.28);
    c+=smoothstep(.3,.5,n)*.1;
  }
  gl_FragColor=vec4(grain(c),1.);
}`;

const SAILS = ["#ffffff", "#ff5a3c", "#1d4fd8", "#ffd23f", "#0d8f58"];

export const sea: World = {
  fragment: FRAGMENT,
  create() {
    const rings = createRings(0.28);
    const boats = SAILS.map((color, i) => ({
      color,
      x: 0.12 + i * 0.19,
      y: [0.52, 0.6, 0.5, 0.71, 0.56][i],
      v: 0.006 + i * 0.0012,
      gust: 0,
    }));
    return {
      tap: rings.add,
      draw(stage) {
        const { ctx, W, H, time, dt, ptr } = stage;
        rings.draw(stage);
        for (const b of [...boats].sort((a, c) => a.y - c.y)) {
          const y = b.y * H;
          const near = Math.exp(-Math.pow((b.x * W - ptr.x) / (W * 0.25), 2));
          b.gust += (ptr.vx * near * ptr.on - b.gust) * Math.min(1, dt * 1.5);
          b.x += (b.v + b.gust * 0.00012) * dt;
          if (b.x > 1.08) b.x = -0.07;
          if (b.x < -0.08) b.x = 1.07;
          const s = H * (0.05 + (b.y - 0.46) * 0.42);
          const lean = Math.max(-0.35, Math.min(0.35, b.gust * 0.0006)) + Math.sin(time * 0.9 + b.x * 9) * 0.035;
          for (const mirror of [true, false]) {
            ctx.save();
            ctx.translate(b.x * W, y + Math.sin(time * 1.1 + b.v * 900) * 1.5);
            ctx.globalAlpha = mirror ? 0.22 : 1;
            ctx.scale(s, mirror ? -s * 0.75 : s);
            ctx.rotate(mirror ? -lean : lean);
            const fill = (color: string, path: () => void) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              path();
              ctx.fill();
            };
            fill(b.color, () => {
              ctx.moveTo(0.04, -1.5);
              ctx.quadraticCurveTo(0.62, -0.85, 0.66, -0.24);
              ctx.lineTo(0.04, -0.24);
            });
            fill("rgba(255,255,255,.88)", () => {
              ctx.moveTo(-0.03, -1.36);
              ctx.quadraticCurveTo(-0.3, -0.7, -0.5, -0.24);
              ctx.lineTo(-0.03, -0.24);
            });
            fill("#2b1a2e", () => {
              ctx.rect(-0.015, -1.58, 0.04, 1.45);
              ctx.moveTo(-0.62, -0.16);
              ctx.lineTo(0.76, -0.16);
              ctx.quadraticCurveTo(0.6, 0.04, 0.4, 0.04);
              ctx.lineTo(-0.36, 0.04);
              ctx.quadraticCurveTo(-0.54, 0.03, -0.62, -0.16);
            });
            ctx.restore();
          }
        }
      },
    };
  },
};
