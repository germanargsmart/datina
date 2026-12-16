// Las láminas del carrusel de la deuda de Cuba, en out/carrusel-cuba/. Uso, desde video/: node scripts/laminas-carrusel-cuba.mjs [Lamina3 ...]
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { cpSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
const dir = resolve("out/carrusel-cuba/.armado");
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${dir}/publico/${d}`, { recursive: true });
for (const f of readdirSync("public/imagenes").filter((n) => n.startsWith("cuba-"))) cpSync(`public/imagenes/${f}`, `${dir}/publico/imagenes/${f}`);
const serveUrl = await bundle({ entryPoint: "src/videos/carrusel-cuba/entrada.tsx", rspack: true, outDir: `${dir}/sitio`, publicDir: `${dir}/publico` });
const comun = { serveUrl, puppeteerInstance: await openBrowser("chrome"), logLevel: "error" };
const pedidas = process.argv.slice(2);
const ids = pedidas.length ? pedidas : (await getCompositions(serveUrl, comun)).map((c) => c.id);
const cola = [...ids]; // de a cuatro, para tardar menos
await Promise.all(Array.from({ length: 4 }, async () => { for (let id; (id = cola.shift()); ) await renderStill({ ...comun, composition: await selectComposition({ ...comun, id }), output: `out/carrusel-cuba/${id.replace("Lamina", "lamina-")}.png` }); }));
console.log("listo", ids.join(" "));
process.exit(0);
