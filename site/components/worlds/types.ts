/** Ce que chaque monde recoit a chaque image. Les positions sont en pixels CSS. */
export type Stage = {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  time: number;
  dt: number;
  /** Pointeur lisse. `on` va de 0 (absent) a 1 (present), `vx` est sa vitesse. */
  ptr: { x: number; y: number; on: number; vx: number };
};

export type World = {
  fragment: string;
  create: () => { draw: (stage: Stage) => void; tap?: (x: number, y: number) => void };
};

/** En-tete commun des shaders : `p` vaut 0..1 en hauteur, 0..uAspect en largeur. */
export const HEAD = `
precision highp float;
uniform vec2 uRes; uniform float uTime, uNight; uniform vec3 uPtr;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v; }
vec2 place(){ return vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes.y; }
vec3 grain(vec3 c){ return c+(hash(gl_FragCoord.xy+3.)-.5)*.05; }
`;

/** Anneaux laisses par un clic, partages par la mer et le bassin. */
export function createRings(squash: number) {
  const rings: { x: number; y: number; age: number }[] = [];
  return {
    add: (x: number, y: number) => rings.push({ x, y, age: 0 }),
    draw({ ctx, dt }: Stage) {
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        if (r.age > 3) {
          rings.splice(i, 1);
          continue;
        }
        for (let k = 0; k < 3; k++) {
          const radius = (r.age - k * 0.28) * 70;
          if (radius <= 0) continue;
          ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - r.age / 3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, radius, radius * squash, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
  };
}
