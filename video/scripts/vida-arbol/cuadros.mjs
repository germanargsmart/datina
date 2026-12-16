// Las letras encima de las pinturas. Desde video/: node scripts/vida-arbol/cuadros.mjs [filtro]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, getCompositions } from "@remotion/renderer";
import path from "node:path";
const raiz = path.resolve(import.meta.dirname, "../.."), sal = path.join(raiz, "out/vida-arbol"), filtro = process.argv[2] ?? "";
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/videos/vida-arbol/entrada.tsx"), publicDir: path.join(sal, "pinturas") });
const b = await openBrowser("chrome"), cs = (await getCompositions(serveUrl, { puppeteerInstance: b })).filter((c) => new RegExp(filtro).test(c.id));
await Promise.all([0, 1, 2, 3].map(async (k) => { for (let i = k; i < cs.length; i += 4) await renderStill({ serveUrl, composition: cs[i], output: path.join(sal, `${cs[i].id}.png`), puppeteerInstance: b }); }));
await b.close({ silent: true }); console.log(cs.length, "cuadros");
