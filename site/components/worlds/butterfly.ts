import { HEAD, type World } from "./types";

/**
 * Fin de l'accueil : un papillon de lumiere entre un ciel bleu et un sol de
 * grains creme. Il suit le visiteur de loin, et chaque battement d'ailes
 * souleve du grain : un petit mouvement, un effet plus loin.
 */
const FRAGMENT = `${HEAD}
void main(){
  vec2 p=place(); float asp=uRes.x/uRes.y; float x=p.x/asp;
  // Bleu plus profond sous le texte (a gauche), bleu clair du cote du papillon.
  vec3 blue=mix(vec3(.13,.41,.83),vec3(.29,.59,.97),smoothstep(.2,.75,x+p.y*.12));
  vec3 cream=mix(vec3(.98,.9,.71),vec3(.98,.86,.62),p.y);
  float d=p.y-mix(1.02,.74,x)+(fbm(vec2(p.x*1.6+uTime*.03,p.y*1.6))-.5)*.22;
  vec2 q=p-uPtr.xy;
  d+=uPtr.z*.07*exp(-dot(q,q)*9.);
  // Moitie fondu, moitie mouchetis : le grain de l'image d'origine.
  vec2 cell=floor(gl_FragCoord.xy/1.6);
  float speck=step(hash(cell),smoothstep(-.2,.2,d)*.9);
  float soft=smoothstep(-.1,.26,d);
  vec3 c=mix(blue,cream,clamp(soft*.8+speck*.3*(1.-soft)+soft*soft*.2,0.,1.));
  gl_FragColor=vec4(grain(c),1.);
}`;

/* Ailes decrites a plat, charniere sur x = 0, tete en haut. */
const FORE = "M0 0C18-25 45-42 60-50C100-70 160-85 200-66C222-52 200-10 188 5C175 30 165 45 142 57C100 68 50 50 8 30Z";
const HIND = "M6 25C60 42 118 44 142 62C165 85 150 125 128 145C108 168 85 172 70 166C45 155 22 120 8 92Z";
const VEINS = "M12 10C70-18 130-40 182-42M14 18C70 8 130 0 176-2M14 26C60 34 110 38 146 36M14 44C60 60 104 78 132 104M14 60C44 88 76 118 92 146";

const SPRITE = { w: 270, h: 320, x: 34, y: 112 };

/**
 * Une aile peinte une seule fois. Le bord flou vient de ombres portees et
 * non d'un filtre : Safari n'a pas `ctx.filter`.
 */
function paintWing(inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE.w * 2;
  canvas.height = SPRITE.h * 2;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  c.scale(2, 2);
  c.translate(SPRITE.x, SPRITE.y);
  c.lineJoin = "round";
  const shapes = [new Path2D(HIND), new Path2D(FORE)];

  // Formes dessinees hors cadre : seule leur ombre floue tombe dans l'image.
  c.shadowOffsetX = 4000;
  c.shadowColor = outer;
  for (const [blur, alpha] of [[70, 0.5], [34, 0.5], [13, 1], [13, 1]]) {
    c.shadowBlur = blur;
    c.globalAlpha = alpha;
    c.save();
    c.translate(-2000, 0);
    for (const shape of shapes) c.fill(shape);
    c.restore();
  }
  c.shadowColor = "transparent";
  c.globalAlpha = 1;

  c.globalCompositeOperation = "source-atop";
  const fill = c.createLinearGradient(0, 40, 200, -20);
  fill.addColorStop(0, inner);
  fill.addColorStop(1, outer);
  c.fillStyle = fill;
  c.fillRect(-SPRITE.x, -SPRITE.y, SPRITE.w, SPRITE.h);

  c.strokeStyle = "#fff";
  c.lineCap = "round";
  for (const [w, a] of [[16, 0.1], [9, 0.14], [3, 0.22]]) {
    c.lineWidth = w;
    c.globalAlpha = a;
    c.stroke(new Path2D(VEINS));
  }
  for (let i = 0; i < 2600; i++) {
    c.globalAlpha = Math.random() * 0.22;
    c.fillStyle = i % 2 ? "#fff" : "#e9b95a";
    c.fillRect(Math.random() * 240 - 20, Math.random() * 270 - 90, 0.8, 0.8);
  }
  return canvas;
}

type Grain = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number };

export const butterfly: World = {
  fragment: FRAGMENT,
  create() {
    const far = paintWing("#fff3d6", "#fbe09c");
    const near = paintWing("#fffdf8", "#fff0cf");
    const grains: Grain[] = [];
    let x = 0, y = 0, vx = 0, vy = 0, beat = 0, effort = 1, shed = 0, width = 0;

    const wing = (ctx: CanvasRenderingContext2D, sprite: HTMLCanvasElement, side: number, open: number) => {
      ctx.save();
      // L'aile tourne autour du corps : plus elle se ferme, plus elle se leve et s'amincit.
      ctx.transform(side * Math.cos(open), -Math.sin(open) * 0.42, 0, 1, 0, 0);
      ctx.drawImage(sprite, -SPRITE.x, -SPRITE.y, SPRITE.w, SPRITE.h);
      ctx.restore();
    };

    return {
      tap() {
        effort = 1.6;
        vy -= 260;
      },
      draw({ ctx, W, H, time, dt, ptr }) {
        // Meme seuil que la mise en page : texte a gauche, ou texte au-dessus.
        const wide = W >= 768;
        const scale = wide ? Math.min(W / 1150, H / 560, 1.25) : Math.min(W / 600, 0.75);
        // En petit ecran il vit dans les 290 px reserves sous le texte.
        const low = 1 - 122 / H;
        const box = wide ? [0.64, 0.86, 0.3, 0.62] : [0.35, 0.65, low - 0.02, low + 0.03];
        const within = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
        const homeX = (wide ? 0.75 : 0.5) + Math.sin(time * 0.37) * 0.035;
        const homeY = (wide ? 0.46 : low) + Math.sin(time * 0.61) * (wide ? 0.035 : 0.015);
        const tx = (homeX + (within(ptr.x / W, box[0], box[1]) - homeX) * ptr.on) * W;
        const ty = (homeY + (within(ptr.y / H, box[2], box[3]) - homeY) * ptr.on) * H;

        // Premiere image ou fenetre redimensionnee : il se pose a sa place.
        if (W !== width) {
          width = W;
          vx = vy = 0;
          x = tx;
          y = ty;
        }
        const step = Math.min(dt, 0.04);
        vx += ((tx - x) * 3.2 - vx * 2.4) * step;
        vy += ((ty - y) * 3.2 - vy * 2.4) * step;
        x += vx * step;
        y += vy * step;

        // Il bat des ailes par rafales, puis plane.
        const busy = Math.min(1, Math.hypot(vx, vy) / 130) + Math.max(0, Math.sin(time * 0.8)) * 0.55;
        effort += (Math.min(1.1, busy) - effort) * Math.min(1, dt * 2.5);
        beat += dt * (2 + effort * 13);
        const flap = (Math.sin(beat) * 0.5 + 0.5) * effort;
        const lift = Math.cos(beat) * 7 * effort;

        shed += dt * (6 + effort * 46);
        for (; shed > 1; shed--) {
          if (grains.length > 220) continue;
          grains.push({
            x: x + (Math.random() - 0.4) * 260 * scale,
            y: y + (Math.random() * 130 - 10) * scale,
            vx: (Math.random() - 0.5) * 50 - vx * 0.12,
            vy: 8 + Math.random() * 20,
            age: 0,
            life: 2 + Math.random() * 2.6,
            r: 0.6 + Math.random() * 1.3,
          });
        }
        ctx.fillStyle = "#fff0c9";
        for (let i = grains.length - 1; i >= 0; i--) {
          const g = grains[i];
          g.age += dt;
          if (g.age > g.life) {
            grains.splice(i, 1);
            continue;
          }
          g.vx += Math.sin(time * 1.3 + g.y * 0.02) * 16 * dt;
          g.vy += 9 * dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          const t = g.age / g.life;
          ctx.globalAlpha = Math.min(1, t * 6) * (1 - t) * 0.9;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.translate(x, y + lift);
        ctx.rotate(-0.58 + within(vx * 0.0011, -0.3, 0.3));
        ctx.scale(scale, scale);
        ctx.translate(0, -50);

        wing(ctx, far, 1, 0.06 + flap * 1.12);

        ctx.strokeStyle = "rgba(255,250,235,.75)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.quadraticCurveTo(-6, -50, -22, -86);
        ctx.moveTo(2, -2);
        ctx.quadraticCurveTo(18, -44, 47, -74);
        ctx.stroke();

        const body = ctx.createLinearGradient(0, -8, 0, 104);
        body.addColorStop(0, "#fbe2a4");
        body.addColorStop(1, "#fff6e0");
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(0, 46, 8, 54, 0, 0, Math.PI * 2);
        ctx.ellipse(0, -4, 8, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        wing(ctx, near, -1, 0.98 - flap * 0.72);
        ctx.restore();
      },
    };
  },
};
