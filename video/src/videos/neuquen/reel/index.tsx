// Entrada propia: así un video que otra sesión está cambiando no lo frena
import { Composition, registerRoot } from "remotion";
import { DURACION, ReelNeuquen } from "./ReelNeuquen";

registerRoot(() => <Composition id="ReelNeuquen" component={ReelNeuquen} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
