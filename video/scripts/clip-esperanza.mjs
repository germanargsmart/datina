// El fragmento de prueba de "Toda una vida", con la voz vigente. Uso, desde video/: node scripts/clip-esperanza.mjs [caminata | cobertura]
// Los momentos salen de las palabras de la voz: la caminata llega a los 79 años cuando se dicen, y la diferencia aparece después del 72.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
const base = "out/esperanza-vida", tmp = `${base}/.armado-clip-${process.argv[2] ?? "caminata"}`;
const limpia = (w) => w.texto.trim(), ini = (w) => (w.inicioMs) / 1000;
const palabras = JSON.parse(readFileSync("src/datos/esperanza-vida-40s-grave-palabras-final.json", "utf8")).palabras;
const donde = (t, n = 0) => { const h = palabras.filter((w) => limpia(w).startsWith(t))[n]; if (!h) throw new Error(`No está "${t}" en la voz`); return ini(h); };
const id = process.argv[2] ?? "caminata";
const armar = {
  caminata: () => { const desde = donde("Si") - 0.35; return { desde, llega: donde("79") - desde + 0.1, resta: donde("72") - desde + 0.75 }; },
  cobertura: () => { const desde = donde("cobertura") - 0.5, d = (t) => t - desde; return { desde, ch: [d(donde("Chaco", 1)), d(donde("52")) + 0.6], ca: [d(donde("Ciudad", 1)), d(donde("16")) + 0.35], fin: d(donde("Dos")) }; },
};
const inputProps = armar[id]();
if (!Object.values(inputProps).flat().every(Number.isFinite)) throw new Error("Faltan los tiempos de la voz");
console.log(inputProps);
mkdirSync(tmp, { recursive: true });
for (const d of ["texturas", "fuentes"]) cpSync(`public/${d}`, `${tmp}/publico/${d}`, { recursive: true });
cpSync("public/voz/esperanza-vida-40s-grave-final.wav", `${tmp}/publico/voz/esperanza-vida-40s-grave-final.wav`);
const serveUrl = await bundle({ entryPoint: "src/videos/esperanza-vida/index.tsx", rspack: true, outDir: `${process.cwd()}/${tmp}/sitio`, publicDir: `${process.cwd()}/${tmp}/publico` });
const composition = await selectComposition({ serveUrl, id, inputProps });
let v = 0;
await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 19, concurrency: 6, imageFormat: "jpeg", jpegQuality: 92, outputLocation: `${base}/${id}.mp4`, onProgress: ({ progress }) => { if (progress - v > 0.24) { v = progress; console.log(`${Math.round(progress * 100)}%`); } } });
rmSync(tmp, { recursive: true, force: true });
console.log("listo");
process.exit(0);
