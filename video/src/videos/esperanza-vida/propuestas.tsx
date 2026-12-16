// Las propuestas del 27 de diciembre de 2026 que se imprimen con @remotion/effects: 4 (letra) y 6 (tinta). También la firma sola.
// Las planchas las dibuja scripts/propuestas-esperanza/planchas.py, con las cifras de los datos.
import React from "react";
import { halftone } from "@remotion/effects/halftone";
import { paper } from "@remotion/effects/paper";
import { roughenEdges } from "@remotion/effects/roughen-edges";
import { tint } from "@remotion/effects/tint";
import { AbsoluteFill, CanvasImage, Composition, registerRoot, Solid, staticFile } from "remotion";
import { Firma } from "../comercio-afiches/materiales";

type Efectos = React.ComponentProps<typeof CanvasImage>["effects"];
const Plancha: React.FC<{ de: string; color: string; efectos?: Efectos; x?: number; y?: number; modo?: React.CSSProperties["mixBlendMode"]; alfa?: number }> = ({ de, color, efectos = [], x = 0, y = 0, modo = "multiply", alfa = 1 }) => (
  <AbsoluteFill style={{ mixBlendMode: modo, opacity: alfa, transform: `translate(${x}px, ${y}px)` }}>
    <CanvasImage src={staticFile(`${de}.png`)} width={1080} height={1920} effects={[tint({ color, amount: 1 }), ...efectos]} />
  </AbsoluteFill>
);
const Papel: React.FC<{ frente: string; fondo: string; semilla: number }> = ({ frente, fondo, semilla }) => (
  <AbsoluteFill><Solid width={1080} height={1920} color={fondo} effects={[paper({ amount: 0.42, colorFront: frente, colorBack: fondo, contrast: 0.12, roughness: 0.35, fiber: 0.06, crumples: 0.18, folds: 0.12, drops: 0.05, seed: semilla })]} /></AbsoluteFill>
);
const AZUL = "#2036e8", ROJO = "#ff4b33", TINTA = "#15161d", BERMELLON = "#c8321f", CREMA = "#fbf3e1";
const borde = roughenEdges({ amount: 0.35, border: 4, scale: 0.12, seed: 4 });
const Letra: React.FC<{ k: string }> = ({ k }) => (
  <AbsoluteFill style={{ backgroundColor: "#f7ecd6" }}>
    <Papel frente="#fff8e8" fondo="#f3e6cb" semilla={12} />
    <Plancha de={`letra-${k}-trama`} color={ROJO} efectos={[halftone({ shape: "circle", dotSize: 9, dotSpacing: 15, rotation: 45, dotColor: ROJO })]} alfa={0.95} />
    <Plancha de={`letra-${k}-azul`} color={AZUL} efectos={[borde]} />
    <Plancha de={`letra-${k}-rojo`} color={ROJO} efectos={[borde]} x={4} y={-3} />
    <Firma color={AZUL} sinSol />
  </AbsoluteFill>
);
const Tinta: React.FC<{ k: string }> = ({ k }) => (
  <AbsoluteFill style={{ backgroundColor: "#efe6d4" }}>
    <Papel frente="#fbf6ea" fondo="#e9dfca" semilla={31} />
    <Plancha de={`tinta-${k}-pincel`} color={TINTA} />
    {k === "a" ? null : <Plancha de={`tinta-${k}-blanco`} color={CREMA} modo="normal" />}
    <Plancha de={`tinta-${k}-texto`} color={k === "a" ? BERMELLON : TINTA} />
    <Firma color={TINTA} sinSol />
  </AbsoluteFill>
);
const medida = { width: 1080, height: 1920, fps: 30, durationInFrames: 1 };
const Todas: React.FC = () => (
  <>
    <Composition id="firma" component={() => <Firma color="#ffffff" sinSol />} {...medida} />
    {["a", "b", "c"].map((k) => <Composition key={`4${k}`} id={`4-letra-${k}`} component={() => <Letra k={k} />} {...medida} />)}
    {["a", "b", "c"].map((k) => <Composition key={`6${k}`} id={`6-tinta-${k}`} component={() => <Tinta k={k} />} {...medida} />)}
  </>
);
registerRoot(Todas);
