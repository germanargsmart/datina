// El cuadro final de cada escena del reel , leído de voces.ts con esbuild. Sirve para comparar con los aprobados
import { build } from "esbuild"; import path from "node:path"; import { pathToFileURL } from "node:url"; import os from "node:os"; import { rmSync } from "node:fs";
const sal = path.join(os.tmpdir(), `voces-${process.pid}.mjs`);
await build({ entryPoints: ["src/videos/vida-arbol/voces.ts"], bundle: true, format: "esm", outfile: sal, loader: { ".json": "json" }, logLevel: "silent" });
const { PLANES, CAMPOS, CRECE, COPA } = await import(pathToFileURL(sal)); rmSync(sal);
const v = process.argv[3] ?? "copa", P = PLANES[v], total = P.at(-1).desde + P.at(-1).dura;
if (process.argv[2] === "tabla") {
  console.log(v, total, (total / 30).toFixed(1) + " s"); for (const e of P) console.log(e.id, `${e.desde}+${e.dura}`, "voz", e.voz.map((t) => `${t.en}-${t.en + t.dura}`).join(" "));
  if (v === "cien") console.log(CAMPOS); else console.log(CRECE, COPA);
  const vs = P.flatMap((e) => e.voz.map((t) => [e.desde + t.en, e.desde + t.en + t.dura])); console.log("silencios entre tramos, en segundos:", vs.slice(1).map((t, i) => ((t[0] - vs[i][1]) / 30).toFixed(1)).join(" "));
} else console.log(P.slice(0, -1).map((t) => t.desde + t.dura - 4).join(","));
