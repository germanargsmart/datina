import { Composition, registerRoot } from "remotion";
import { DURACION, Reel2094 } from "./Reel2094";

registerRoot(() => <Composition id="mezcla" component={Reel2094} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ guias: false }} />);
