import { Composition, registerRoot } from "remotion";
import { Cuadros } from "./cuadros";
import { ClipCobertura, ClipConVoz } from "./vida";

registerRoot(() => (
  <>
    <Composition id="cuadros" component={Cuadros} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ id: "1-marco-a", guias: false }} />
    <Composition id="caminata" component={ClipConVoz} durationInFrames={400} fps={30} width={1080} height={1920} defaultProps={{ desde: 10.6, llega: 9, resta: 11.5 }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.resta + 2) * 30) })} />
    <Composition id="cobertura" component={ClipCobertura} durationInFrames={400} fps={30} width={1080} height={1920} defaultProps={{ desde: 22, ch: [1, 2] as [number, number], ca: [7, 8] as [number, number], fin: 10 }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.fin * 30) })} />
  </>
));
