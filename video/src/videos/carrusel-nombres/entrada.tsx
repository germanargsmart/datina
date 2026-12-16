// Entrada propia: así un video que otra sesión está cambiando no frena a este
import { registerRoot, Still } from "remotion";
import { H, W } from "../carrusel-sueldos/piezas";
import * as Laminas from "./Laminas";

registerRoot(() => <>{Object.entries(Laminas).map(([id, L]) => <Still key={id} id={id} component={L} width={W} height={H} />)}</>);
