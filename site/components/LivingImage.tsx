"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { createPainter, loopInView } from "@/lib/gl";

const FRAGMENT = `
precision highp float;
uniform sampler2D uImg; uniform vec2 uRes, uFit; uniform float uTime; uniform vec3 uPtr;
void main(){
  vec2 uv=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes;
  float ar=uRes.x/uRes.y;
  vec2 d=(uv-uPtr.xy)*vec2(ar,1.);
  float r=length(d);
  float ring=sin(r*34.-uTime*5.)*exp(-r*5.)*uPtr.z;
  vec2 w=vec2(sin(uv.y*5.+uTime*.6),cos(uv.x*4.+uTime*.5))*.0035;
  w+=normalize(d+1e-4)*ring*.011;
  float zoom=.955+.02*sin(uTime*.22);
  vec2 q=(uv-.5)*uFit*zoom+.5+w+(uPtr.xy-.5)*uPtr.z*.018;
  vec3 c=texture2D(uImg,q).rgb+ring*.05;
  gl_FragColor=vec4(c,1.);
}`;

/**
 * Une photo qui respire : houle lente en continu, onde qui part du pointeur au
 * survol. L'image Next reste dessous, donc rien ne change pour le
 * referencement, le chargement ou un navigateur sans WebGL.
 */
export default function LivingImage(props: ImageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const img = host?.querySelector("img");
    if (!host || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let painter: ReturnType<typeof createPainter> = null;
    let canvas: HTMLCanvasElement | null = null;
    let failed = false;
    let time = 0;
    const ptr = { x: 0.5, y: 0.5, z: 0, tx: 0.5, ty: 0.5, tz: 0 };

    const start = () => {
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      painter = createPainter(canvas, FRAGMENT);
      if (!painter) {
        failed = true;
        return;
      }
      const { gl } = painter;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [key, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      host.appendChild(canvas);
    };

    const stop = loopInView(host, (_, dt) => {
      if (failed || !img.complete || !img.naturalWidth) return;
      if (!painter) start();
      if (!painter || !canvas) return;

      time += dt;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(host.clientWidth * dpr);
      const h = Math.round(host.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const k = 1 - Math.exp(-dt * 6);
      ptr.x += (ptr.tx - ptr.x) * k;
      ptr.y += (ptr.ty - ptr.y) * k;
      ptr.z += (ptr.tz - ptr.z) * k * 0.5;

      // Equivalent de object-fit: cover.
      const box = w / h;
      const pic = img.naturalWidth / img.naturalHeight;
      const { gl, at } = painter;
      gl.uniform2f(at("uRes"), w, h);
      gl.uniform2f(at("uFit"), Math.min(1, box / pic), Math.min(1, pic / box));
      gl.uniform1f(at("uTime"), time);
      gl.uniform3f(at("uPtr"), ptr.x, ptr.y, ptr.z);
      painter.draw();
    });

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      ptr.tx = (e.clientX - rect.left) / rect.width;
      ptr.ty = (e.clientY - rect.top) / rect.height;
      ptr.tz = 1;
    };
    const onLeave = () => (ptr.tz = 0);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      painter?.dispose();
      canvas?.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className="absolute inset-0">
      <Image {...props} />
    </div>
  );
}
