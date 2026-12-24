"use client";

import { useEffect, useRef } from "react";
import ActionLink from "../ActionLink";
import Reveal from "../Reveal";
import { createPainter, loopInView } from "@/lib/gl";
import type { SignalsCopy } from "@/content/signals";

/** De l'espace a la mer de nuages. Le pointeur ecarte les nuages et deplace la lumiere. */
const FRAGMENT = `
precision highp float;
uniform vec2 uRes; uniform float uTime, uPx; uniform vec3 uPtr;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<6;i++){ v+=a*noise(p); p=mat2(1.62,1.18,-1.18,1.62)*p+7.3; a*=.5; } return v; }
float soft(vec2 p){ return .55*noise(p)+.3*noise(p*2.1+4.)+.15*noise(p*4.3+9.); }
vec3 stars(vec2 p, float cell, float dens, float size){
  vec2 id=floor(p/cell); if(hash(id+cell)>dens) return vec3(0.);
  float d=length(fract(p/cell)-.2-.6*vec2(hash(id+3.1),hash(id+7.7)))*cell, s=size*(.6+.8*hash(id+19.));
  float tw=.55+.45*sin(uTime*(.6+2.*hash(id+11.))+hash(id)*60.);
  return vec3(.86,.92,1.)*tw*(smoothstep(s,s*.2,d)+.16*exp(-d*d/(s*s*16.)));
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), css=px/uPx;
  float y=px.y/uRes.y, wide=uRes.x/uRes.y; vec2 p=vec2((px.x-.5*uRes.x)/uRes.y,y);
  vec2 ptr=uPtr.xy; float t=uTime;
  vec3 c=vec3(.004,.004,.012);
  c=mix(c,vec3(.0,.012,.26),smoothstep(.30,.50,y)); c=mix(c,vec3(.0,.20,.60),smoothstep(.45,.64,y));
  c=mix(c,vec3(.27,.55,.87),smoothstep(.58,.80,y)); c=mix(c,vec3(.62,.82,.97),smoothstep(.76,1.,y));
  float night=smoothstep(.62,.30,y); vec2 sp=css-ptr*vec2(9.,5.);
  c+=(stars(sp,46.,.16,1.0)*.7+stars(sp+31.,120.,.3,1.5))*night;
  float sh=(mod(t,9.)-2.)/.9;
  if(sh>0.&&sh<1.){ float k=floor(t/9.); vec2 h=vec2((hash(vec2(k,3.))-.2)*wide*.7-.5*sh,.06+.12*hash(vec2(k,8.))+.2*sh), v=normalize(vec2(-.5,.2)), r=p-h; float al=dot(r,-v), ac=abs(dot(r,vec2(v.y,-v.x)));
    c+=vec3(.9,.96,1.)*smoothstep(.0022,0.,ac)*step(0.,al)*exp(-al*11.)*sin(sh*3.14)*night; }
  vec2 to=p-ptr; float near=uPtr.z*exp(-dot(to,to)/.022);
  for(int i=0;i<5;i++){
    float k=float(i), s=k*13.7, z=.55+k*.17;
    vec2 q=vec2(p.x+t*.006*z+ptr.x*.02*z,p.y)-to*near*.35*z;
    float top=.545+k*.062-.21*(soft(vec2(q.x*1.55+s,k))-.42)-.05*(soft(vec2(q.x*5.+s,2.))-.5);
    vec2 w=q*vec2(2.5,4.1)/z+s; w+=.55*vec2(soft(w*.9+t*.02),soft(w*.9+5.-t*.015));
    float n=fbm(w), up=fbm(w+vec2(.10,-.20));
    float cover=smoothstep(top-.055,top+.085,y);
    float a=smoothstep(mix(.94,.30,cover),mix(1.12,.66,cover),n)*(1.-.82*smoothstep(top+.10,top+.34,y));
    float lit=clamp(.66+(n-up)*2.3-.5*smoothstep(top,top+.24,y)+near*.5,0.,1.);
    vec3 body=mix(mix(vec3(.20,.30,.60),vec3(.38,.62,.90),smoothstep(.5,.85,y)),vec3(.985,.99,1.),lit);
    c=mix(c,body,clamp(a*1.12,0.,1.)*(1.-near*.35));
  }
  c+=vec3(.55,.75,1.)*near*.10;
  c+=(hash(px+fract(t)*50.)-.5)*.018;
  c=mix(c,vec3(1.),smoothstep(.90,1.,y));
  gl_FragColor=vec4(c,1.);
}`;

export default function CloudHero({ copy }: { copy: SignalsCopy["hero"] }) {
  const stage = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    const painter = createPainter(canvas, FRAGMENT);
    if (!painter) return;
    host.appendChild(canvas);
    const { gl, at } = painter;
    const ptr = { x: 0, y: 0.6, z: 0 }, to = { x: 0, y: 0.6, z: 0 };
    let time = 40, quality = 1, frames = 0, slow = 0;

    const resize = () => {
      const k = Math.min(window.devicePixelRatio || 1, host.clientWidth > 900 ? 1 : 1.5) * quality;
      canvas.width = Math.max(1, host.clientWidth * k);
      canvas.height = Math.max(1, host.clientHeight * k);
    };
    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      to.x = (e.clientX - b.left - b.width / 2) / b.height;
      to.y = (e.clientY - b.top) / b.height;
      to.z = to.y < 1 ? 1 : 0;
    };
    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    window.addEventListener("pointermove", onMove, { passive: true });
    const stop = loopInView(host, (_, dt) => {
      time += dt;
      const k = 1 - Math.exp(-dt * 2.6);
      ptr.x += (to.x - ptr.x) * k;
      ptr.y += (to.y - ptr.y) * k;
      ptr.z += (to.z - ptr.z) * k;
      gl.uniform2f(at("uRes"), canvas.width, canvas.height);
      gl.uniform1f(at("uPx"), canvas.width / host.clientWidth);
      gl.uniform1f(at("uTime"), time);
      gl.uniform3f(at("uPtr"), ptr.x, ptr.y, ptr.z);
      painter.draw();
      // Machine lente : on baisse la finesse des nuages plutot que la fluidite.
      if (dt > 0.03) slow++;
      if (++frames === 60) {
        if (slow > 25 && quality > 0.45) {
          quality *= 0.7;
          resize();
        }
        frames = slow = 0;
      }
    });
    return () => {
      stop();
      sizes.disconnect();
      window.removeEventListener("pointermove", onMove);
      painter.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <header className="relative h-[100svh] min-h-[680px] overflow-hidden bg-[linear-gradient(#010103_30%,#00104a_50%,#4a90dd_78%,#fff)] text-white">
      <div ref={stage} aria-hidden className="absolute inset-0" />
      <div className="container-lab relative flex flex-col items-center pt-[max(120px,17svh)] text-center">
        <h1 className="t-h1 animate-fade-up">
          {copy.title}{" "}
          <span className="relative whitespace-nowrap text-[#b8ec6f] [text-shadow:0_0_44px_rgba(166,220,99,.6)]">
            {copy.glow}
            <svg aria-hidden viewBox="0 0 24 24" className="absolute -right-[.42em] -top-[.12em] h-[.42em] w-[.42em] animate-pulse text-white motion-reduce:animate-none">
              <path d="M12 1c.8 7 4 10.200 11 11-7 .8-10.200 4-11 11-.8-7-4-10.200-11-11 7-.8 10.200-4 11-11Z" fill="none" stroke="currentColor" strokeWidth="1.300" />
            </svg>
          </span>
        </h1>
        <Reveal delay={250}>
          <p className="t-lead mt-5 max-w-[46ch] text-balance text-white/80">{copy.body}</p>
        </Reveal>
        <Reveal delay={350} className="mt-7" >
          <div data-theme="dark" className="flex flex-wrap items-center justify-center gap-3 text-white">
            <ActionLink href="#try" label={copy.primary} />
            <ActionLink href="#rules" label={copy.secondary} variant="ghost" />
          </div>
        </Reveal>
      </div>
    </header>
  );
}
