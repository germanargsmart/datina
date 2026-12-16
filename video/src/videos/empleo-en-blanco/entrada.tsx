// Entrada propia: así un video que otra sesión está cambiando no frena a este
import { Composition, registerRoot } from "remotion";
import { conGuiasReel } from "../pbi-reels/sistema";
import * as Papel from "./papel";
import { DURA_CIERRE, MEZCLA, NOCHE } from "./secuencias";

const papel = Object.fromEntries(Object.entries(Papel).filter(([k]) => /^A\d/.test(k))) as Record<string, React.FC>;
registerRoot(() => <>{Object.entries({ ...papel, ...NOCHE, ...MEZCLA }).map(([id, C]) => <Composition key={id} id={id} component={conGuiasReel(C)} width={1080} height={1920} fps={30} durationInFrames={id === "N14Cierre" ? DURA_CIERRE : 1} />)}</>);
