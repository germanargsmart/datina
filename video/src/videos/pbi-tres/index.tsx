// Entrada propia del reel de los tres soles: así un video que otra sesión está cambiando no lo frena
import { Composition, registerRoot } from "remotion";
import { DURACION } from "./comun";
import { ReelTres } from "./ReelTres";

registerRoot(() => <Composition id="tres" component={ReelTres} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
