// Entrada propia: scripts/reel-homicidios.mjs
import { Composition, registerRoot } from "remotion";
import { DURACION_HOMICIDIOS, ReelHomicidios } from "../ReelHomicidios";

registerRoot(() => <Composition id="ReelHomicidios" component={ReelHomicidios} durationInFrames={DURACION_HOMICIDIOS} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
