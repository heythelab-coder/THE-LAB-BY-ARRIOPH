/**
 * La nuit de la page /community. Trois plans peints (public/community, fabriques
 * par scripts/community/paint.html) sont animes ici : vent, etoiles, ecrans,
 * lucioles. Tout est periodique sur LOOP secondes, donc la video boucle aussi.
 */
export const LOOP = 12;
export const STRIP = { w: 2560, h: 1200 };
export const NIGHT = `
precision highp float;
uniform vec2 uRes; uniform vec3 uStrip; uniform float uTime, uSeat; uniform vec3 uPtr;
uniform sampler2D uBack, uPeople, uFront;
const float W=.5235988;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec3 stars(vec2 p, float cell, float dens, float size){
  vec2 id=floor(p/cell); float r=hash(id+cell);
  if(r>dens) return vec3(0.);
  vec2 o=.2+.6*vec2(hash(id+3.1),hash(id+7.7)); float d=length(fract(p/cell)-o)*cell;
  float n=1.+floor(hash(id+11.)*5.), tw=.62+.38*sin(uTime*W*n*2.+r*900.);
  float s=size*(.6+.8*hash(id+19.));
  return mix(vec3(.72,.88,1.),vec3(1.,.93,.78),step(.8,hash(id+5.)))*tw*(smoothstep(s,s*.25,d)+.22*exp(-d*d/(s*s*14.)));
}
vec4 layer(sampler2D m, vec2 s){ vec2 uv=s/vec2(2560.,1200.); if(uv.y<0.||uv.y>1.) return vec4(0.); uv.x=clamp(uv.x,.001,.999); vec4 c=texture2D(m,uv); return c; }
vec2 wind(vec2 s, float top, float amp){
  float w=smoothstep(1190.,top,s.y), t=uTime*W;
  float a=sin(s.x*.0055-t*3.)+.5*sin(s.x*.016+s.y*.006-t*5.)+.28*sin(s.x*.05+s.y*.03-t*8.);
  vec2 d=s-uPtr.xy; float push=uPtr.z*exp(-dot(d,d)/16000.);
  return s-vec2(a*amp*w+push*w*sign(d.x)*min(34.,abs(d.x)*.6), push*w*-10.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 s=(px-uStrip.xy)/uStrip.z; float y=px.y/uRes.y, t=uTime*W;
  float par=(uPtr.x-1280.)*.006*uPtr.z;
  // Ciel, brosse a larges coups
  float br=noise(vec2(s.x*.004+s.y*.0012,s.y*.028))*.6+noise(vec2(s.x*.012,s.y*.09))*.4;
  vec3 c=mix(vec3(.012,.130,.225),vec3(.020,.262,.410),smoothstep(0.,.75,y+br*.12-.06));
  c=mix(c,vec3(.10,.40,.52),smoothstep(420.,960.,s.y)*.55);
  c+=(br-.5)*.028;
  float fade=smoothstep(900.,480.,s.y);
  vec2 q=s+vec2(par*.4,0.);
  float band=exp(-pow((q.y+q.x*.28-560.)/300.,2.));
  c+=band*vec3(.03,.06,.08)*(.5+.8*noise(q*.006))*fade;
  c+=(stars(q,26.,.13+.12*band,1.25)*.55+stars(q+71.,62.,.24,2.)*.85+stars(q+19.,190.,.24,3.3))*fade;
  // Une etoile filante par boucle
  float sh=(uTime-floor(uTime/12.)*12.-3.2)/1.1;
  if(sh>0.&&sh<1.){ vec2 h=vec2(1750.-sh*760.,-60.+sh*330.), dir=normalize(vec2(-760.,330.)), r=s-h; float al=dot(r,-dir), ac=abs(dot(r,vec2(dir.y,-dir.x)));
    c+=vec3(.9,.97,1.)*smoothstep(3.2,0.,ac)*step(0.,al)*exp(-al/110.)*sin(sh*3.14); }
  float fl=.93+.05*sin(t*7.)+.02*sin(t*19.);
  vec4 b=layer(uBack,wind(s+vec2(par*.7,0.),830.,7.)); c=mix(c,b.rgb,b.a);
  // Les gens respirent, a leur propre rythme
  vec2 h=s+vec2(par,0.);
  float me=smoothstep(330.,120.,abs(h.x-1060.)), le=smoothstep(200.,80.,abs(h.x-410.)), ri=smoothstep(200.,80.,abs(h.x-2400.)), up=smoothstep(1010.,640.,h.y);
  h.y+=up*(me*3.6*sin(t*3.)+le*2.6*sin(t*3.+1.6)+ri*2.6*sin(t*4.+3.));
  h.x+=smoothstep(700.,480.,h.y)*me*3.*sin(t*2.+.6);
  vec4 p=layer(uPeople,h);
  // L'ecran de la place libre s'allume a l'inscription
  vec2 z=h-vec2(1978.,851.); z.y+=z.x*.034;
  float scr=smoothstep(90.,82.,abs(z.x))*smoothstep(64.,56.,abs(z.y))*smoothstep(-.02,.05,p.b-p.r);
  p.rgb=mix(p.rgb,mix(vec3(1.,.95,.72),vec3(.98,.76,.25),clamp(.5+z.x/190.+z.y/190.,0.,1.)),scr*uSeat);
  // Une veilleuse clignote sur l'ordinateur eteint
  p.rgb+=vec3(1.,.72,.3)*(1.-uSeat)*exp(-dot(z-vec2(70.,49.),z-vec2(70.,49.))/22.)*(.5+.5*sin(t*4.));
  float on=smoothstep(.80,.95,p.r)*smoothstep(.55,.75,p.g); p.rgb*=1.+on*(fl-1.)*1.4;
  c=mix(c,p.rgb,p.a);
  vec4 f=layer(uFront,wind(s+vec2(par*1.7,0.),900.,11.)); 
  vec2 l=s-uPtr.xy; f.rgb*=1.+.7*uPtr.z*exp(-dot(l,l)/52000.);
  c=mix(c,f.rgb,f.a);
  // Halos des ecrans
  vec3 gold=vec3(1.,.72,.28);
  c+=gold*fl*(.30*exp(-length((s-vec2(1492.,775.))*vec2(1.,1.25))/230.)+.22*exp(-length((s-vec2(630.,800.))*vec2(1.,1.2))/130.)+.20*exp(-length((s-vec2(2204.,798.))*vec2(1.,1.2))/125.)+uSeat*.34*exp(-length((s-vec2(1978.,851.))*vec2(1.,1.2))/165.));
  // Lucioles et pollen
  for(int i=0;i<22;i++){ float k=float(i), r1=hash(vec2(k,2.)), r2=hash(vec2(k,9.)), n=1.+floor(r2*2.);
    vec2 o=vec2(r1*2560.+70.*sin(t*n+k), 620.+r2*440.+46.*sin(t*(n+1.)+k*2.1)), d=s-o; float e=dot(d,d), r=3.+4.*hash(vec2(k,4.));
    c+=vec3(1.,.82,.42)*(.35+.65*pow(.5+.5*sin(t*(2.+n)+k*1.7),2.))*(exp(-e/(r*r))+.16*exp(-e/(r*r*22.))); }
  c*=1.-.35*smoothstep(1000.,1200.,s.y);
  c+=(hash(px+floor(uTime*12.))-.5)*.035;
  gl_FragColor=vec4(c,1.);
}`;
export const LAYERS = ["Back", "People", "Front"] as const;

/** Place la bande peinte en bas du cadre. `focus` (en unites de bande) est centre quand le cadre est etroit. */
export function place(w: number, h: number, focus: number, tall = 0.62) {
  const k = Math.max(w / (STRIP.w - 60), (h * tall) / STRIP.h);
  const x = Math.min(-30 * k, Math.max(w - (STRIP.w - 30) * k, w / 2 - focus * k));
  return [x, h - STRIP.h * k * (w > h ? 0.85 : 1), k] as const;
}
