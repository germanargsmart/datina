// Entrada propia: así el video de los hijos, o uno que otra sesión está cambiando, no lo frena
import { Composition, registerRoot } from "remotion";
import { DURACION_SEPARADOS, ReelSeparados } from "./ReelSeparados";

registerRoot(() => <Composition id="Reel" component={ReelSeparados} durationInFrames={DURACION_SEPARADOS} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
