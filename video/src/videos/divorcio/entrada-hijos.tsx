// Entrada propia: así el video de los separados, o uno que otra sesión está cambiando, no lo frena
import { Composition, registerRoot } from "remotion";
import { DURACION_HIJOS, ReelHijos } from "./ReelHijos";

registerRoot(() => <Composition id="Reel" component={ReelHijos} durationInFrames={DURACION_HIJOS} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
