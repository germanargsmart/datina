// Las dos aperturas del reel de la esperanza de vida, en cuadros fijos, con y sin guías, y la hoja que las compara.
// Uso, desde video/: node scripts/aperturas-esperanza.mjs   Salen en out/esperanza-vida/aperturas/
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const base = resolve("out/esperanza-vida/aperturas"), temporal = `${base}/.armado-aperturas`;
mkdirSync(base, { recursive: true });
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${temporal}/publico/${d}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/aperturas/index.tsx", rspack: true, outDir: `${temporal}/sitio`, publicDir: `${temporal}/publico` });
const puppeteerInstance = await openBrowser("chrome");
await Promise.all(["a", "b"].flatMap((variante) => [false, true].map(async (guias) => {
  const comun = { serveUrl, puppeteerInstance, inputProps: { variante, guias }, logLevel: "error" };
  const composition = await selectComposition({ ...comun, id: "apertura" });
  await renderStill({ ...comun, composition, output: `${base}/apertura-${variante}${guias ? "-guias" : ""}.png` });
})));
await puppeteerInstance.close({ silent: true });
rmSync(temporal, { recursive: true, force: true }); // solo la carpeta de esta corrida
const py = `import sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]
letra = lambda n: ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", n)
for suf in ("", "-guias"):
    s = Image.new("RGB", (1500, 1400), "white"); t = ImageDraw.Draw(s)
    for i, (v, r) in enumerate((("a", "A. La frase"), ("b", "B. La cifra"))):
        x = 30 + i * 735
        t.text((x, 18), r, font=letra(40), fill="#17212b")
        s.paste(Image.open(f"{d}/apertura-{v}{suf}.png").convert("RGB").resize((705, 1253), Image.LANCZOS), (x, 90))
    s.save(f"{d}/hoja-aperturas{suf}.png")`;
const r = spawnSync("python", ["-I", "-c", py, base], { stdio: "inherit" });
console.log(r.status === 0 ? "listo" : "falló la hoja");
process.exit(r.status ?? 1);
