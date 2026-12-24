// Fabrique les images de la video verticale (1080x1920, 12 s, boucle parfaite) avec le meme shader que la page.
// node film.cjs <dossier de sortie> [ips] ; puis swift encode.swift <dossier> <sortie.mp4> <ips>
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core"), fs = require("fs"), path = require("path"), http = require("http");
const root = path.join(__dirname, "../.."), out = process.argv[2], FPS = Number(process.argv[3] || 30), N = 12 * FPS;
const shader = fs.readFileSync(path.join(root, "lib/night.ts"), "utf8").match(/NIGHT = `([\s\S]*?)`;/)[1];
const font = process.env.FONT_URL;
const html = `<!doctype html><meta charset=utf-8><style>@font-face{font-family:I;src:url(${font});font-weight:400 700}
*{margin:0}body{width:1080px;height:1920px;background:#03213a;overflow:hidden;font-family:I;color:#fff;text-align:center;letter-spacing:-.03em}canvas{position:absolute;inset:0}
.s{position:absolute;inset:250px 70px auto;opacity:0}h1{font:500 124px/1 I;letter-spacing:-.05em}h1 i{font-style:normal;opacity:.68}p{font:400 46px/1.32 I;margin-top:40px;opacity:.92}
b{display:inline-block;margin-top:46px;background:#fff;color:#0e121c;border-radius:99px;padding:28px 46px;font:500 42px/1 I}</style>
<canvas id=c width=1080 height=1920></canvas>
<div class=s><h1>Build in<br><i>good company.</i></h1><p>An open community<br>for CEOs and directors.</p></div>
<div class=s><h1>You don't have to<br><i>decide alone.</i></h1></div>
<div class=s><h1>Come and<br><i>join us.</i></h1><p>The 4Lab community opens<br>January 13, 2027</p><b>4lab.arrioph.com</b></div>
<script>const S=${JSON.stringify(shader)},g=c.getContext("webgl",{preserveDrawingBuffer:true,antialias:false}),P=g.createProgram();
for(const [t,s] of [[g.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],[g.FRAGMENT_SHADER,S]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(P,h)}
g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
const U=n=>g.getUniformLocation(P,n),E=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
window.ready=Promise.all(["Back","People","Front"].map(async(n,i)=>{const m=new Image;m.src="/"+n.toLowerCase()+".webp";await m.decode();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);for(const s of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,s,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.uniform1i(U("u"+n),i)}).concat(document.fonts.load("500 40px I")));
window.show=t=>{const move=E(3.6,5.8,t),back=E(10.9,12,t),f=1230+(1950-1230)*(move-back),k=1920*(.56+.24*(move-back))/1200;
g.uniform2f(U("uRes"),1080,1920);g.uniform3f(U("uStrip"),540-f*k,1920-1200*k,k);g.uniform1f(U("uTime"),t);g.uniform1f(U("uSeat"),E(6.9,7.7,t)-E(10.9,11.7,t));g.uniform3f(U("uPtr"),1280,700,0);g.drawArrays(g.TRIANGLES,0,3);
[[-1,.01,3.5,4],[4.3,4.9,6.6,7],[7.2,7.8,10.8,11.3]].forEach(([a,b,x,y],i)=>{const e=document.querySelectorAll(".s")[i];let o=E(a,b,t)*(1-E(x,y,t)),d=(1-E(a,b,t))*36;if(i===0&&t>11.2){o=E(11.3,11.9,t);d=(1-o)*36}e.style.opacity=o;e.style.transform="translateY("+d+"px)"})}</script>`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end(html); } const f = path.join(root, "public/community", path.basename(q.url)); fs.existsSync(f) ? r.end(fs.readFileSync(f)) : (r.statusCode = 404, r.end()); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--enable-gpu"] }), only = process.argv[4]?.split(",").map(Number);
  const list = only || Array.from({ length: N }, (_, i) => i);
  await Promise.all([0, 1, 2].map(async (w) => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", (e) => console.error(e.message)); await p.goto(`http://localhost:${srv.address().port}/`); await p.evaluate(() => window.ready.then(() => 1));
    for (let j = w; j < list.length; j += 3) { const i = list[j]; await p.evaluate((t) => window.show(t), i / FPS); await p.screenshot({ path: path.join(out, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 94 }); } }));
  await b.close(); srv.close();
})();
