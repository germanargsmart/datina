import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import { marcas, Reel } from "./Reel";
import { DURACION } from "./tiempos";

registerRoot(() => <Composition id="EsperanzaVida" component={conGuiasReel(Reel)} durationInFrames={DURACION} fps={30} width={1080} height={1920} defaultProps={{ marcas }} />);
