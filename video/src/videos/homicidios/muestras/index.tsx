// Entrada propia: scripts/muestras-homicidios.mjs arma solo estos cuadros, sin los demás videos
import { registerRoot, Still } from "remotion";
import { Muestra } from "./Muestras";

registerRoot(() => <Still id="Muestra" component={Muestra} width={1080} height={1920} defaultProps={{ estilo: "laminas" as const, cuadro: "pregunta" as const, guias: false }} />);
