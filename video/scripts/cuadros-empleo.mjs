// Los cuadros fijos del reel del empleo en blanco, con y sin guías, en out/empleo-en-blanco/cuadros/. Uso, desde video/:
//   node scripts/cuadros-empleo.mjs [N01Crisis ... M06Mismos ... A1Portada ...] [--sin-guias]
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
const pedidos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const sale = resolve("out/empleo-en-blanco/cuadros"), dir = `${sale}/.armado`;
mkdirSync(sale, { recursive: true });
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${dir}/publico/${d}`, { recursive: true });
cpSync("public/imagenes/ruta-victoria-entre-rios.jpg", `${dir}/publico/imagenes/ruta-victoria-entre-rios.jpg`);
const serveUrl = await bundle({ entryPoint: "src/videos/empleo-en-blanco/entrada.tsx", rspack: true, outDir: `${dir}/sitio`, publicDir: `${dir}/publico` });
const puppeteerInstance = await openBrowser("chrome");
const comun = { serveUrl, puppeteerInstance, logLevel: "error" };
const ids = pedidos.length ? pedidos : (await getCompositions(serveUrl, comun)).map((c) => c.id);
const tareas = ids.flatMap((id) => (process.argv.includes("--sin-guias") ? [false] : [false, true]).map((g) => [id, g]));
const uno = async () => {
  for (let x; (x = tareas.shift()); ) {
    const inputProps = { mostrarGuias: x[1] };
    const composition = await selectComposition({ ...comun, id: x[0], inputProps });
    await renderStill({ ...comun, composition, frame: composition.durationInFrames - 1, output: `${sale}/${x[0]}${x[1] ? "-guias" : ""}.png`, inputProps });
  }
};
await Promise.all([uno(), uno(), uno()]);
await puppeteerInstance.close({ silent: true });
rmSync(dir, { recursive: true, force: true });
console.log("listo", ids.join(" "));
process.exit(0);
