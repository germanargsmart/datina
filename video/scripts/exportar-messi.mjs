// Exporta el reel de Messi a out/messi-reel/. Uso, desde video/:
//   node scripts/exportar-messi.mjs                                       con la música de src/Root.tsx
//   node scripts/exportar-messi.mjs upbeatForever peppyPepe happyAlley    un video por música: la imagen se dibuja una sola vez
// Después, node scripts/masterizar.mjs <archivo> deja el sonido en −14 LUFS.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const dir = "out/messi-reel";
const args = process.argv.slice(2);
const musicas = args.filter((a) => !a.startsWith("--"));
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: `${dir}/.armado` });
const base = await selectComposition({ serveUrl, id: "MessiReel" });

const exportar = async (outputLocation, codec, props = {}) => {
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition: { ...base, props: { ...base.props, ...props } },
    inputProps: props,
    outputLocation,
    codec,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) console.log(`${outputLocation} ${p * 25}%`), (ultimo = p);
    },
  });
  console.log(outputLocation, `${(base.durationInFrames / base.fps).toFixed(1)} s`);
};

if (!musicas.length) await exportar(`${dir}/messi.mp4`, "h264");
else {
  // --solo-sonido: usa la imagen que ya está en out/messi-reel/messi.mp4
  const imagen = `${dir}/messi.mp4`;
  if (!args.includes("--solo-sonido") || !existsSync(imagen)) await exportar(imagen, "h264");
  for (const m of musicas) {
    await exportar(`${dir}/messi-${m}.wav`, "wav", { musica: m });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", imagen, "-i", `${dir}/messi-${m}.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", `${dir}/messi-${m}.mp4`]);
  }
}
