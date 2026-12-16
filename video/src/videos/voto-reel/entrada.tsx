// Una entrada con este reel solo: scripts/exportar-voto.mjs arma con ella, así un video que otra sesión está cambiando no lo frena.
// Los valores son los de src/Root.tsx
import React from "react";
import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import { DURACION_REEL_VOTO_AFICHES, marcasReelVotoAfiches, ReelVotoAfiches } from "./ReelVotoAfiches";

const Reel = conGuiasReel(ReelVotoAfiches);
registerRoot(() => (
  <Composition id="VotoAfichesReel" component={Reel} durationInFrames={DURACION_REEL_VOTO_AFICHES} fps={30} width={1080} height={1920} defaultProps={{ musica: "tangoDeManzana" as const, marcas: marcasReelVotoAfiches }} />
));
