// El reel por tramos, para cuando la computadora está cargada: si se corta, se vuelve a correr y sigue desde el que falta. Desde video/:
//   node scripts/vida-arbol/tramos.mjs reel-cien [cuadros por tramo] [pestañas]     (los tramos ya hechos no se rehacen: para empezar de cero, borrar out/vida-arbol/<id>/tramos)
// Al final los une y les pone la voz en su lugar (plan.mjs), en out/vida-arbol/<id>.mp4
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
const raiz = path.resolve(import.meta.dirname, "../.."), sal = path.join(raiz, "out/vida-arbol"), [id, largo = "120", pest = "2"] = process.argv.slice(2), dir = path.join(sal, id, "tramos"), n = +largo;
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/videos/vida-arbol/entrada.tsx"), publicDir: path.join(sal, "pinturas") }), inputProps = { mostrarGuias: false, quieta: false };
const composition = await selectComposition({ serveUrl, id, inputProps }), total = composition.durationInFrames, hechos = [];
for (let a = 0; a < total; a += n) {
  const b = Math.min(total, a + n) - 1, f = path.join(dir, `t${String(a).padStart(4, "0")}-${b}.mp4`), t = Date.now(); hechos.push(f);
  if (existsSync(f)) continue;
  for (let vez = 1; ; vez++) {
    const nav = await openBrowser("chrome");
    try { await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 18, x264Preset: "medium", imageFormat: "jpeg", jpegQuality: 98, muted: true, concurrency: +pest, frameRange: [a, b], puppeteerInstance: nav, timeoutInMilliseconds: 120000, outputLocation: f.replace(".mp4", "-va.mp4") }); break; }
    catch (e) { console.log("falló", a, String(e).slice(0, 120)); if (vez === 3) throw e; } finally { await nav.close({ silent: true }).catch(() => {}); }
  }
  renameSync(f.replace(".mp4", "-va.mp4"), f); console.log(`${b + 1} de ${total}, ${Math.round((Date.now() - t) / 1000)} s`);
}
const lista = path.join(dir, "lista.txt"); writeFileSync(lista, hechos.map((f) => `file '${path.basename(f)}'`).join("\n"));
const voz = JSON.parse(execFileSync("node", ["scripts/vida-arbol/plan.mjs", "json"], { cwd: raiz, encoding: "utf8" })), ent = voz.flatMap(([f]) => ["-i", path.join(sal, "pinturas", f)]);
const filtro = voz.map(([, en], k) => `[${k + 1}:a]adelay=${Math.round((en * 1000) / 30)}:all=1,volume=0.7[v${k}]`).join(";") + ";" + voz.map((_, k) => `[v${k}]`).join("") + `amix=inputs=${voz.length}:normalize=0:duration=longest,apad,atrim=0:${total / 30}[a]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, ...ent, "-filter_complex", filtro, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", path.join(sal, `${id}.mp4`)], { cwd: raiz });
console.log("listo", total);
