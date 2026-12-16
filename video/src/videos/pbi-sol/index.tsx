// Entrada propia del reel del sol: así un video que otra sesión está cambiando no los frena
import { Composition, registerRoot } from "remotion";
import { DURACION } from "./comun";
import { ReelSol } from "./ReelSol";

const comun = { durationInFrames: DURACION, fps: 30, width: 1080, height: 1920, defaultProps: { guias: false } };
registerRoot(() => <><Composition id="sol" component={ReelSol} {...comun} /></>);
