// Entrada propia, liviana: los cuadros de muestra (scripts/muestras-region.mjs) y el reel de la región suelto, para sacar cuadros
// sin armar los demás videos (scripts/cuadros-region.mjs)
import { Composition, registerRoot, Still } from "remotion";
import { DURACION_REEL_REGION, Escena } from "../ReelRegion";
import { Muestra } from "./Muestras";

registerRoot(() => (
  <>
    <Still id="Muestra" component={Muestra} width={1080} height={1920} defaultProps={{ dir: "laminas" as const, cuadro: "portada" as const }} />
    <Composition id="Region" component={Escena} durationInFrames={DURACION_REEL_REGION} fps={30} width={1080} height={1920} />
  </>
));
