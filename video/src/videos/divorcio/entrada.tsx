// Entrada propia: así un video que otra sesión está cambiando no frena a este
import { registerRoot, Still } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import * as Cuadros from "./Cuadros";

registerRoot(() => <>{Object.entries(Cuadros).map(([id, C]) => <Still key={id} id={id} component={conGuiasReel(C)} width={1080} height={1920} />)}</>);
