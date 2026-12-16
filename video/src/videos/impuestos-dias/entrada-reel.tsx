import { Composition, registerRoot } from "remotion";
import { conGuias } from "../../estilo/zonas";
import { DURACION, marcas, Reel } from "./reel";

registerRoot(() => <Composition id="ImpuestosDias" component={conGuias(Reel)} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ marcas }} />);
