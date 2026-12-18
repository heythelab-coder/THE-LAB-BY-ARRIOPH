"use client";

import { useEffect, useRef } from "react";
import { createPainter, loopInView } from "@/lib/gl";
import { drawFlower, drawRider, LOOKS, PETALS } from "@/lib/rider";

/**
 * Le paysage vivant : collines, cyclistes et fleurs, entierement calcules.
 *
 * C'est le positionnement de l'agence rendu visible. Le relief se souleve sous
 * le pointeur, une fleur pousse la ou le visiteur est passe, un clic fait
 * entrer un cycliste : chaque interaction change le paysage.
 *
 * Deux calques. Les collines sont peintes par un shader ; les cyclistes et les
 * fleurs sur un canvas 2D par-dessus. `crest()` en JS et dans le shader
 * lisent les MEMES parametres : c'est ce qui garde les roues au sol.
 */

const N = 9;

export type Scene = {
  /** Hauteur de la premiere et de la derniere crete, 0 = haut, 1 = bas. */
  top: number;
  bottom: number;
  amp: number;
  /** Negatif : paysage bleu et brumeux. Positif : vert et lumineux. */
  hue: number;
  riders: number;
  flowers: number;
};

export const MEADOW: Scene = { top: 0.3, bottom: 1.02, amp: 1, hue: 0, riders: 6, flowers: 26 };

const FRAGMENT = `
precision highp float;
uniform vec2 uRes; uniform float uS, uGrain, uTime, uNight, uWarm; uniform vec3 uPtr;
uniform vec4 uA[${N}]; uniform vec4 uB[${N}];
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float puff(float v){ return sqrt(v*v+.05); }
float crest(vec4 a, vec4 b, float x){
  float h=.5*puff(sin(a.z*x+b.x))+.3*puff(sin(a.w*x+b.y))+.07*sin(a.z*2.7*x+b.z)+.62*sin(a.z*.42*x+b.z);
  float dx=(x-uPtr.x)/.24, dy=(a.x-uPtr.y)/.2;
  return a.x-a.y*h-.075*uPtr.z*exp(-dx*dx-dy*dy);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  float x=px.x/uS, y=px.y/uRes.y, aa=1.6/uRes.y;
  vec3 mist=mix(mix(vec3(.87,.94,1.),vec3(1.,.87,.77),uWarm),vec3(.07,.13,.3),uNight);
  vec3 sky=mix(mix(vec3(.62,.82,1.),vec3(1.,.74,.6),uWarm),vec3(.02,.05,.15),uNight);
  vec3 col=mix(sky,mist,smoothstep(0.,.34,y));
  float st=hash(floor(px/2.));
  col+=uNight*step(.9975,st)*(.5+.5*sin(uTime*2.+st*9000.))*smoothstep(.4,0.,y);
  for(int i=0;i<${N};i++){
    vec4 a=uA[i], b=uB[i];
    float d=y-crest(a,b,x);
    if(d<-aa) continue;
    float h=b.w+.22*sin(x*2.1+b.y)+.1*sin(x*5.+b.x);
    float g=smoothstep(.3,.46,h), l=smoothstep(.52,.95,h);
    vec3 body=mix(mix(vec3(0.,.33,.78),vec3(0.,.6,.31),g),vec3(.6,.8,.16),l);
    vec3 rim=mix(mix(vec3(.45,.7,.99),vec3(.5,.79,.28),g),vec3(.9,.97,.56),l);
    vec3 nb=mix(mix(vec3(.04,.12,.42),vec3(.01,.27,.27),g),vec3(.1,.42,.3),l);
    vec3 nr=mix(vec3(.25,.45,.95),vec3(.35,.85,.65),g);
    body=mix(body,nb,uNight); rim=mix(rim,nr,uNight*.85);
    body=mix(body,body*vec3(1.12,.94,.8),uWarm);
    float band=a.y*.8+.03;
    vec3 c=mix(rim,body,smoothstep(0.,band*.75,d));
    float m=.5+.5*sin(x*3.1+b.z+uTime*.12);
    c=mix(c,mist,smoothstep(band*(.6+.6*m),band*(1.5+1.1*m),d)*.96);
    c=mix(c,mist,.22*(1.-float(i)/8.)*(1.-uNight*.4));
    c+=step(.988,hash(floor(px/uGrain)+float(i)))*.17*(1.-uNight*.5);
    col=mix(col,c,smoothstep(-aa,aa,d));
  }
  col+=(hash(px+3.)-.5)*.055;
  gl_FragColor=vec4(col,1.);
}`;

type Planted = { layer: number; x: number; off: number; born: number; color: string; size: number };
type Rider = { layer: number; x: number; speed: number; spin: number; look: number; rank: number };

/** Hasard reproductible : le meme paysage a chaque visite. */
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export default function Landscape({
  scene = MEADOW,
  seed = 1,
  interactive = false,
  onLearn,
  className = "",
}: {
  scene?: Scene;
  seed?: number;
  /** Ecoute la section parente : le contenu pose par-dessus reste cliquable. */
  interactive?: boolean;
  /** Nombre de gestes que le paysage a retenus. */
  onLearn?: (count: number) => void;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const learnRef = useRef(onLearn);
  learnRef.current = onLearn;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Canvas crees ici et non en JSX : un contexte rendu au navigateur ne se
    // recupere pas, or StrictMode monte deux fois.
    const hills = document.createElement("canvas");
    const life = document.createElement("canvas");
    for (const c of [hills, life]) {
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      host.appendChild(c);
    }
    const painter = createPainter(hills, FRAGMENT);
    const ctx = life.getContext("2d");
    if (!painter || !ctx) {
      hills.remove();
      life.remove();
      return;
    }

    const { gl, at } = painter;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hour = new Date().getHours() + new Date().getMinutes() / 60;
    // L'heure du visiteur : lumiere chaude au lever et au coucher du soleil.
    const warm = Math.max(0, 1 - Math.abs(hour - 7) / 2, 1 - Math.abs(hour - 19) / 2) * 0.8;

    const now = { ...sceneRef.current };
    const ptr = { x: 0, y: 0.6, z: 0, tx: 0, ty: 0.6, tz: 0 };
    const A = new Float32Array(N * 4);
    const B = new Float32Array(N * 4);
    let W = 1, H = 1, S = 1, dpr = 1;
    let quality = 1, slow = 0, frames = 0;
    let time = seed * 40;

    const resize = () => {
      W = host.clientWidth || 1;
      H = host.clientHeight || 1;
      S = Math.max(H, W * 0.5);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      life.width = W * dpr;
      life.height = H * dpr;
      const q = Math.min(dpr, 1.5) * quality;
      hills.width = Math.max(1, Math.round(W * q));
      hills.height = Math.max(1, Math.round(H * q));
      if (reduced) frame(0, 0);
    };

    const shape = () => {
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        const r = rand(seed * 10 + i);
        const dir = i % 2 ? 1 : -1;
        A[i * 4] = now.top + (now.bottom - now.top) * Math.pow(k, 1.15);
        A[i * 4 + 1] = (0.085 + 0.085 * k) * now.amp;
        A[i * 4 + 2] = 3.6 - 1.5 * k + r;
        A[i * 4 + 3] = 6.4 - 2.4 * k + r * 2;
        B[i * 4] = r * 20 + time * 0.035 * dir;
        B[i * 4 + 1] = r * 47 - time * 0.05 * dir;
        B[i * 4 + 2] = r * 91 + time * 0.07;
        B[i * 4 + 3] = [0.6, 0.8, 0.3, 0.72, 0.22, 0.85, 0.28, 0.66, 0.5][(i + seed * 2) % N] + now.hue;
      }
    };

    const crest = (i: number, x: number) => {
      const a = i * 4;
      const puff = (v: number) => Math.sqrt(v * v + 0.05);
      const h =
        0.5 * puff(Math.sin(A[a + 2] * x + B[a])) +
        0.3 * puff(Math.sin(A[a + 3] * x + B[a + 1])) +
        0.07 * Math.sin(A[a + 2] * 2.7 * x + B[a + 2]) +
        0.62 * Math.sin(A[a + 2] * 0.42 * x + B[a + 2]);
      const dx = (x - ptr.x) / 0.24;
      const dy = (A[a] - ptr.y) / 0.2;
      return A[a] - A[a + 1] * h - 0.075 * ptr.z * Math.exp(-dx * dx - dy * dy);
    };

    const riders: Rider[] = Array.from({ length: 10 }, (_, i) => ({
      // Les plans du fond et du milieu : devant, ils passeraient sous le titre.
      layer: 1 + ((i * 3 + seed) % 4),
      x: rand(i + seed * 3) * 2,
      speed: 0.022 + rand(i + 50) * 0.018,
      spin: rand(i) * 6,
      look: i % LOOKS.length,
      rank: i,
    }));
    const wild: Planted[] = Array.from({ length: 70 }, (_, i) => ({
      layer: 3 + Math.floor(rand(i + seed * 7) * (N - 3)),
      x: rand(i * 3 + seed) * 2.2,
      off: 0.01 + rand(i * 5) * 0.07,
      born: 0,
      color: PETALS[i % PETALS.length],
      size: 0.6 + rand(i * 9) * 0.6,
    }));
    const planted: Planted[] = [];
    let learned = 0;

    /** Plante au point vise, sur la colline visible a cet endroit. */
    const plant = (x: number, y: number) => {
      let layer = -1;
      for (let i = 0; i < N; i++) if (crest(i, x) < y) layer = i;
      if (layer < 0) return -1;
      planted.push({
        layer,
        x,
        off: y - crest(layer, x),
        born: time,
        color: PETALS[Math.floor(Math.random() * PETALS.length)],
        size: 0.9 + Math.random() * 0.6,
      });
      if (planted.length > 90) planted.shift();
      learnRef.current?.(++learned);
      return layer;
    };

    const root = interactive ? host.parentElement : null;
    let travelled = 0;
    let lastX = 0, lastY = 0;
    const locate = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / S, y: (e.clientY - rect.top) / H };
    };
    const onMove = (e: PointerEvent) => {
      const p = locate(e);
      ptr.tx = p.x;
      ptr.ty = p.y;
      ptr.tz = p.y < 1 ? 1 : 0;
      travelled += Math.min(60, Math.hypot(e.clientX - lastX, e.clientY - lastY));
      lastX = e.clientX;
      lastY = e.clientY;
      if (travelled > 170 && p.y < 0.82) {
        travelled = 0;
        plant(p.x, p.y);
      }
    };
    const onLeave = () => (ptr.tz = 0);
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      const p = locate(e);
      if (p.y > 0.9) return;
      const layer = plant(p.x, p.y);
      if (layer < 0) return;
      riders.push({ layer, x: p.x, speed: 0.05, spin: 0, look: riders.length % LOOKS.length, rank: -1 });
      if (riders.length > 22) riders.splice(10, 1);
    };
    if (root && !reduced) {
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("pointerdown", onDown);
    }

    function frame(_: number, dt: number) {
      if (!ctx) return;
      time += dt;
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 2.2);
      const target = sceneRef.current;
      for (const key of Object.keys(now) as (keyof Scene)[]) now[key] += (target[key] - now[key]) * ease;
      const follow = 1 - Math.exp(-dt * 5);
      ptr.x += (ptr.tx - ptr.x) * follow;
      ptr.y += (ptr.ty - ptr.y) * follow;
      ptr.z += (ptr.tz - ptr.z) * follow;
      shape();

      gl.uniform2f(at("uRes"), hills.width, hills.height);
      gl.uniform1f(at("uS"), (S * hills.width) / W);
      gl.uniform1f(at("uGrain"), Math.max(1, hills.width / W));
      gl.uniform1f(at("uTime"), time);
      gl.uniform1f(at("uNight"), 0);
      gl.uniform1f(at("uWarm"), warm);
      gl.uniform3f(at("uPtr"), ptr.x, ptr.y, ptr.z);
      gl.uniform4fv(at("uA"), A);
      gl.uniform4fv(at("uB"), B);
      painter!.draw();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const span = W / S + 0.2;
      // Petit ecran, grand paysage : une unite commune pour tout ce qui vit.
      const unit = Math.min(H, 900) * 0.05;

      for (let i = 0; i < N; i++) {
        // Du fond vers l'avant : chaque colline efface ce qu'elle cache.
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let px = 0; px <= W + 12; px += 12) ctx.lineTo(px, crest(i, px / S) * H);
        ctx.lineTo(W + 12, H);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";

        const size = unit * (0.5 + (0.75 * i) / (N - 1));

        for (const list of [wild, planted]) {
          for (let f = 0; f < list.length; f++) {
            const p = list[f];
            if (p.layer !== i) continue;
            const grow =
              list === wild
                ? Math.max(0, Math.min(1, now.flowers - f))
                : 1 - Math.exp(-(time - p.born) * 2.6) * Math.cos((time - p.born) * 7);
            drawFlower(ctx, p.x * S, (crest(i, p.x) + p.off) * H, size * 0.36 * p.size, grow, Math.sin(time * 1.3 + p.x * 9) * 0.5, p.color);
          }
        }

        for (const r of riders) {
          if (r.layer !== i) continue;
          const alpha = r.rank < 0 ? 1 : Math.max(0, Math.min(1, now.riders - r.rank));
          if (alpha <= 0) continue;
          const y = crest(i, r.x) * H;
          const slope = Math.atan2((crest(i, r.x + 0.012) - crest(i, r.x - 0.012)) * H, 0.024 * S);
          // Plus lent en montee, plus vif en descente et pres du pointeur.
          const v = r.speed * (1 + Math.sin(slope) * 1.1) * (1 + ptr.z * 0.6) * dt;
          r.x += v;
          r.spin += (v * S) / (size * 0.3);
          if (r.x > span) r.x = -0.1;
          ctx.globalAlpha = alpha;
          drawRider(ctx, r.x * S, y + 1, size, slope, r.spin, LOOKS[r.look]);
          ctx.globalAlpha = 1;
        }
      }

      // Trois oiseaux planent au-dessus des cretes.
      ctx.strokeStyle = "rgba(20,25,40,.65)";
      ctx.lineWidth = 1.5;
      for (let b = 0; b < 3; b++) {
        const bx = (((time * 0.018 + b * 0.07 + seed * 0.3) % (span + 0.2)) - 0.1) * S;
        const by = H * (now.top * 0.42 + b * 0.022 + Math.sin(time * 0.5 + b) * 0.01);
        const flap = Math.sin(time * 5 + b * 2) * 3;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by - 3 - flap);
        ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by - 3 - flap);
        ctx.stroke();
      }

      // Machine lente : on baisse la finesse des collines plutot que la fluidite.
      frames++;
      if (dt > 0.03) slow++;
      if (frames === 60) {
        if (slow > 25 && quality > 0.4) {
          quality *= 0.7;
          resize();
        }
        frames = slow = 0;
      }
    }

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const stop = loopInView(host, frame);

    return () => {
      stop();
      sizes.disconnect();
      root?.removeEventListener("pointermove", onMove);
      root?.removeEventListener("pointerleave", onLeave);
      root?.removeEventListener("pointerdown", onDown);
      painter.dispose();
      hills.remove();
      life.remove();
    };
  }, [seed, interactive]);

  return <div ref={hostRef} aria-hidden className={`landscape overflow-hidden ${className}`} />;
}
