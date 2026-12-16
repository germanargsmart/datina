// Entrada propia: así un video que otra sesión está cambiando no frena a este
import { registerRoot, Still } from "remotion";
import * as Laminas from "./Laminas";
import { H, W } from "./piezas";

registerRoot(() => <>{Object.entries(Laminas).map(([id, L]) => <Still key={id} id={id} component={L} width={W} height={H} />)}</>);
