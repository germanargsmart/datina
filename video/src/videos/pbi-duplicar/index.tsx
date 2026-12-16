// Entrada propia: así un video que otra sesión está cambiando no lo frena
import { Composition, registerRoot } from "remotion";
import { DURACION, ReelDuplicar } from "./ReelDuplicar";

registerRoot(() => <Composition id="ReelDuplicar" component={ReelDuplicar} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
