import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import { duracionFrancisco, ReelFrancisco, type Version } from "./ReelFrancisco";

const Reel = conGuiasReel(ReelFrancisco);
registerRoot(() => (
  <>
    {(["a", "b", "c", "d"] as Version[]).map((v) => <Composition key={v} id={`Francisco-${v}`} component={Reel} durationInFrames={duracionFrancisco(v)} fps={30} width={1080} height={1920} defaultProps={{ v }} />)}
  </>
));
