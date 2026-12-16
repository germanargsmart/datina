// Entrada propia: scripts/reel-homicidios-cinta.mjs
import { Composition, registerRoot } from "remotion";
import { DURACION_CINTA, ReelCinta } from "../ReelCinta";

registerRoot(() => <Composition id="ReelCinta" component={ReelCinta} durationInFrames={DURACION_CINTA} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
