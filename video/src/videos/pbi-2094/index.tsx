import { Composition, registerRoot } from "remotion";
import { Cuadros } from "./cuadros";

registerRoot(() => <Composition id="cuadros" component={Cuadros} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ n: 0, guias: false, soles: false }} />);
