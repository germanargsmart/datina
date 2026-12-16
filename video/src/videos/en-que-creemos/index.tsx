// Entrada propia: así un video que otra sesión está cambiando no lo frena
import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import { DURACION, ReelCreemos } from "./ReelCreemos";

const Reel = conGuiasReel(ReelCreemos);
registerRoot(() => <Composition id="ReelCreemos" component={Reel} durationInFrames={DURACION} fps={30} width={1080} height={1920} />);
