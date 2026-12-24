"use client";

import { useEffect, useRef } from "react";
import { createPainter, loopInView } from "@/lib/gl";
import { LAYERS, NIGHT, place } from "@/lib/night";

const DESK = 1230; // la personne et son ecran
const SEAT = 1950; // le bureau eteint, qui s'allume a l'inscription

/** La scene peinte, animee. `lit` allume l'ecran de le bureau eteint, qui s'allume a l'inscription. Sans WebGL, les trois plans restent affiches. */
export default function NightScene({ lit }: { lit: boolean }) {
  const host = useRef<HTMLDivElement | null>(null);
  const on = useRef(lit);
  on.current = lit;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    const painter = createPainter(canvas, NIGHT);
    if (!painter) return;
    const { gl, at } = painter;
    el.appendChild(canvas);
    let gone = false, stop = () => {}, time = 0, seat = 0, focus = DESK;
    const ptr = { x: 1280, y: 700, z: 0, tx: 1280, ty: 700, tz: 0 };
    let strip = place(1, 1, DESK);

    const resize = () => {
      const k = Math.min(window.devicePixelRatio || 1, el.clientWidth > 900 ? 1.25 : 2);
      canvas.width = Math.max(1, el.clientWidth * k);
      canvas.height = Math.max(1, el.clientHeight * k);
    };
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), k = canvas.width / b.width;
      ptr.tx = ((e.clientX - b.left) * k - strip[0]) / strip[2];
      ptr.ty = ((e.clientY - b.top) * k - strip[1]) / strip[2];
      ptr.tz = e.clientY < b.bottom ? 1 : 0;
    };

    // Les plans sont deja dans la page : on attend leur decodage, puis on les envoie au GPU.
    const images = [...el.querySelectorAll("img")];
    Promise.all(images.map((i) => i.decode())).then(() => {
      if (gone) return;
      images.forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.uniform1i(at(`u${LAYERS[i]}`), i);
      });
      stop = loopInView(el, (_, dt) => {
        time += dt;
        const k = 1 - Math.exp(-dt * 3.5);
        seat += ((on.current ? 1 : 0) - seat) * (1 - Math.exp(-dt * 1.6));
        focus += ((on.current ? SEAT : DESK) - focus) * (1 - Math.exp(-dt * 1.3));
        ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k; ptr.z += (ptr.tz - ptr.z) * k;
        strip = place(canvas.width, canvas.height, focus, canvas.width < canvas.height ? 0.5 : 0.62);
        gl.uniform2f(at("uRes"), canvas.width, canvas.height);
        gl.uniform3f(at("uStrip"), ...strip);
        gl.uniform1f(at("uTime"), time);
        gl.uniform1f(at("uSeat"), seat);
        gl.uniform3f(at("uPtr"), ptr.x, ptr.y, ptr.z);
        painter.draw();
      });
    }).catch(() => {});

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      gone = true;
      stop();
      sizes.disconnect();
      window.removeEventListener("pointermove", onMove);
      painter.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={host} aria-hidden className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#03213a] to-[#0b5273]">
      {LAYERS.map((name) => (
        // eslint-disable-next-line @next/next/no-img-element -- texture WebGL : le fichier exact, sans redimensionnement
        <img key={name} src={`/community/${name.toLowerCase()}.webp`} alt="" className="absolute bottom-0 left-1/2 h-[50%] w-auto max-w-none -translate-x-1/2 md:h-auto md:w-full" />
      ))}
    </div>
  );
}
