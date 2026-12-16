// Exporta el reel del petróleo (PetroleoReel) con sonido a out/petroleo-reel/, y la portada con cada pregunta pensada.
// Uso, desde video/: node scripts/exportar-petroleo-reel.mjs [--solo-portadas]. Arma una sola vez con Rspack.
import { bundle } from "@remotion/bundler";
import {
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const ID = "PetroleoReel";
const CARPETA = "out/petroleo-reel";
const soloPortadas = process.argv.includes("--solo-portadas");
const serveUrl = await bundle({
  entryPoint: "src/index.ts",
  rspack: true,
  outDir: `${CARPETA}/.armado`,
});

// La portada, con la pregunta elegida y con las otras dos, para comparar
for (const portada of ["adonde", "quien", "exportamos"]) {
  const inputProps = { portada };
  const composition = await selectComposition({ serveUrl, id: ID, inputProps });
  const output = `${CARPETA}/portada-${portada}.png`;
  await renderStill({
    serveUrl,
    composition,
    inputProps,
    frame: portada === "quien" ? 100 : 54,
    output,
  });
  console.log(output);
}
if (!soloPortadas) {
  const composition = await selectComposition({ serveUrl, id: ID });
  const outputLocation = `${CARPETA}/petroleo-reel-borrador.mp4`;
  let ultimo = -1;
  await renderMedia({
    serveUrl,
    composition,
    outputLocation,
    codec: "h264",
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 4);
      if (p !== ultimo) (console.log(`${ID} ${p * 25}%`), (ultimo = p));
    },
  });
  console.log(
    outputLocation,
    `${(composition.durationInFrames / composition.fps).toFixed(1)} s`,
  );
}
