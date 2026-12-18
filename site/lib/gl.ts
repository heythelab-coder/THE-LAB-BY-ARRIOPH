/** Plein ecran en un triangle : tout le dessin se passe dans le fragment shader. */
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/**
 * Prepare un contexte WebGL pret a peindre `fragment`. Renvoie null si WebGL
 * manque : l'appelant garde alors son fond CSS ou son image d'origine.
 */
export function createPainter(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false });
  // Un canvas opaque est noir tant que rien n'est peint : on le cache jusqu'a la
  // premiere image, et definitivement si WebGL manque ou si le shader echoue.
  canvas.style.visibility = "hidden";
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("WebGL", gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);

  const cache = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name)!;
  };

  return {
    gl,
    at,
    draw() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.visibility = "";
    },
    // Les navigateurs plafonnent le nombre de contextes : on rend le notre.
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/**
 * Boucle d'animation qui ne tourne que lorsque `node` est a l'ecran. Sous
 * prefers-reduced-motion, une seule image est peinte a chaque passage.
 */
export function loopInView(node: Element, frame: (now: number, dt: number) => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let id = 0;
  let last = 0;

  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    frame(now / 1000, dt);
    id = reduced.matches ? 0 : requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(id);
      last = 0;
      if (entry.isIntersecting) id = requestAnimationFrame(tick);
    },
    { rootMargin: "80px" },
  );
  observer.observe(node);

  return () => {
    observer.disconnect();
    cancelAnimationFrame(id);
  };
}
