// Entrada propia de la muestra del reel de Neuquén: scripts/muestra-neuquen.mjs
import { Composition, registerRoot } from "remotion";
import { DURACION, FPS, Muestra } from "./Muestra";

registerRoot(() => <Composition id="Muestra" component={Muestra} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} defaultProps={{ escala: 1, muestras: 1, guias: false }} />);
