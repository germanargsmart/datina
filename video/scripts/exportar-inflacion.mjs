// Exporta el video entero de la inflación (InflacionCeros) con sonido a out/inflacion-ceros/inflacion-ceros.mp4.
// Uso, desde video/: node scripts/exportar-inflacion.mjs. Arma una sola vez con Rspack, como maquetas-inflacion.mjs.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true, outDir: "out/inflacion-ceros/.armado" });
// Para comparar comienzos: node scripts/exportar-inflacion.mjs --apertura=ceros --hasta=209 deja
// out/inflacion-ceros/apertura-ceros.mp4 con esos cuadros y no toca el video entero.
const opcion = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const apertura = opcion("apertura");
const hasta = opcion("hasta");
const inputProps = apertura ? { apertura } : {};
const composition = await selectComposition({ serveUrl, id: "InflacionCeros", inputProps });
const outputLocation = apertura || hasta ? `out/inflacion-ceros/apertura-${apertura ?? "lluvia"}.mp4` : "out/inflacion-ceros/inflacion-ceros.mp4";
let ultimo = -1;
await renderMedia({
  serveUrl,
  composition,
  outputLocation,
  codec: "h264",
  inputProps,
  frameRange: hasta ? [0, Number(hasta)] : null,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== ultimo) console.log(`${p * 10}%`), (ultimo = p);
  },
});
console.log(outputLocation);
