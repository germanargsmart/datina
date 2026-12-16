// Una entrada con este reel solo: scripts/exportar-aymar.mjs arma con ella, así un video que otra sesión está cambiando no lo frena.
// Los valores son los de src/Root.tsx
import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import { DURACION_REEL_AYMAR, marcasReelAymar, ReelAymar } from "./ReelAymar";

const Reel = conGuiasReel(ReelAymar);
registerRoot(() => (
  <Composition id="AymarReel" component={Reel} durationInFrames={DURACION_REEL_AYMAR} fps={30} width={1080} height={1920} defaultProps={{ musica: "tangoDeManzana" as const, marcas: marcasReelAymar }} />
));
