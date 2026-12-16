// El cierre nuevo del reel "Mismo país, casi el triple de sueldo" (22 de diciembre de 2026). El proyecto de ese video no está
// en esta computadora: se trabaja sobre el video terminado, y acá se dibuja solo el cierre, con fondo transparente.
// Lo pega scripts/cierre-sueldos.py. La frase es la del reel de la región: la misma voz, ya grabada.
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import tiempos from "../../datos/pbi-region-cierre-web-palabras-final.json";
import { CierreSitio, duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { hacerCue, type VozEditada } from "../natalidad40/tiempos";
import montaje from "./montaje.json";

// Las palabras de la frase, corridas al lugar que les toca desde el cuadro del corte
const primera = tiempos.palabras.findIndex((p) => p.texto === "Estos");
const corre = ((montaje.estos - montaje.corte) / 30) * 1000 - tiempos.palabras[primera].inicioMs;
const voz: VozEditada = {
  duracionMs: tiempos.duracionMs + corre,
  palabras: tiempos.palabras.slice(primera).map((p) => ({ texto: p.texto, inicioMs: p.inicioMs + corre, finMs: p.finMs + corre })),
};
const cue = hacerCue(voz, "el cierre de sueldos");
const momentos = momentosCierreSitio((_, palabra, vez) => cue(palabra, { vez }));
const Cierre: React.FC = () => (
  <AbsoluteFill>
    <CierreSitio momentos={momentos} />
  </AbsoluteFill>
);
registerRoot(() => <Composition id="SueldosCierre" component={Cierre} durationInFrames={duracionCierreSitio(voz, momentos)} fps={30} width={1080} height={1920} />);
