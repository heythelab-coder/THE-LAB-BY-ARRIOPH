// Regenere public/community/*.png a partir de paint.html. PLAYWRIGHT = chemin d'un playwright-core.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core"), fs = require("fs"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.error(e.message));
  await p.goto("file://" + path.join(__dirname, "paint.html")); const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  (await p.evaluate(() => window.paint())).forEach((u, i) => fs.writeFileSync(path.join(out, ["back", "people", "front"][i] + ".png"), Buffer.from(u.split(",")[1], "base64"))); await b.close(); })();
