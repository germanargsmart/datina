// Las dos aperturas del reel de la esperanza de vida, para probarlas como reels de prueba (27 de diciembre de 2026). Cuadros fijos.
// Lo único que cambia es el texto de la primera escena (de 0 a 4,7 s): el mundo, la voz y todo lo que sigue son los mismos.
// El mundo entra como dos capas (atrás y adelante del texto): cuando el autor elija la imagen se cambia ahí y no en las aperturas.
// Hoy es el pastizal de ../cien-vidas.tsx, que le gustó: provisorio. Las cifras salen de los datos, nunca escritas acá.
import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import datos from "../../../datos/esperanza-vida.json";
import vidas from "../../../datos/cien-vidas.json";
import { mono } from "../../comercio-afiches/materiales";
import { az, FirmaCien, Lienzo, MENOS, mezclar, Texto } from "../cien-vidas";
import { matas, planta, type Tinte } from "../pastizal";

type C = CanvasRenderingContext2D;
export type Mundo = { fondo: string; Atras: React.FC; Adelante: React.FC };
export type Variante = "a" | "b";

// ─── El mundo provisorio: el mismo dibujo del gancho de "Cien vidas" ─────────────────────────────────────────────
const CREMA: Tinte = { tallo: "#a9663e", medio: "#e9b27c", luz: "#fff4dc" }, AMBAR: Tinte = { tallo: "#8a4a1c", medio: "#e08a2c", luz: "#ffe0a0" }, SOMBRA: Tinte = { tallo: "#4a1a20", medio: "#7b3732", luz: "#9c5145" };
const atras = (c: C) => { for (let i = 0; i < 70; i++) planta(c, { x: az(`fx${i}`, -40, 1120), base: 1640, alto: az(`fh${i}`, 250, 640), tinte: SOMBRA, semilla: `f${i}`, ancho: 22, pelos: 130, viento: az(`fv${i}`, 10, 60), alfa: 0.7 }); };
const orden = mezclar(vidas.pais.cien, "orden");
const adelante = (c: C) => {
  matas(c, -40, 1120, 1790, 190, 420, ["#7a2f22", "#b3562c", "#4a1a18"], "m1");
  mezclar(orden.map((v, i) => [v, i] as const), "capas").forEach(([v, i]) => planta(c, { x: -10 + i * 11 + az(`gx${i}`, -5, 5), base: 1770, alto: v * 8.9, tinte: i % 5 ? CREMA : AMBAR, semilla: `g${i}`, ancho: 34, pelos: 420, pluma: 230, viento: az(`gv${i}`, 12, 74) }));
  const g = c.createLinearGradient(0, 1640, 0, 1810); g.addColorStop(0, "rgba(30,9,14,0)"); g.addColorStop(0.55, "rgba(30,9,14,.9)"); g.addColorStop(1, "#1a080e"); c.fillStyle = g; c.fillRect(0, 1640, 1080, 280);
  matas(c, -40, 1120, 1935, 260, 520, ["#1d090d", "#2c0f12", "#48191a", "#6d2a1f"], "m2");
};
const PASTIZAL: Mundo = {
  fondo: "linear-gradient(180deg, #1d0c18 0, #3d1424 525px, #7d2828 1082px, #c4532d 1476px, #e88a3c 1640px, #2a0d12 1770px, #14070c 1920px)",
  Atras: () => <Lienzo dibuja={atras} style={{ filter: "blur(5px)" }} />,
  Adelante: () => <Lienzo dibuja={adelante} />,
};

// ─── Las aperturas: completas desde el cuadro 0, sin entrada, para que la prueba no mida la animación ─────────────
const Frase: React.FC = () => <><Texto y={290} t={92}>El lugar donde nacés<br />puede definir</Texto><Texto y={492} t={196} w={940}>cuántos<br />años vivís</Texto></>;
const Cifra: React.FC = () => (
  <>
    <Texto y={262} t={66}>El lugar donde nacés puede<br />definir cuántos años vivís</Texto>
    <Texto y={428} t={52} color="#ffb443">La diferencia llega a</Texto>
    <Texto y={492} t={196} w={940} color="#ffb443">más de<br />{MENOS} años</Texto>
  </>
);
const Fuente: React.FC = () => <div style={{ position: "absolute", left: 60, bottom: 326, padding: "10px 16px", backgroundColor: "rgba(29,9,13,.86)", fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.4, color: "#f3d9c0" }}>Esperanza de vida. Fuente: INDEC, {datos.fin.periodo},<br />por jurisdicción de residencia</div>;
export const Apertura: React.FC<{ variante: Variante; mundo?: Mundo; guias?: boolean }> = ({ variante, mundo = PASTIZAL, guias }) => (
  <AbsoluteFill style={{ background: mundo.fondo }}>
    <mundo.Atras />{variante === "a" ? <Frase /> : <Cifra />}<mundo.Adelante />
    {variante === "b" ? <Fuente /> : null}
    <FirmaCien />
    {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}
  </AbsoluteFill>
);
const Cuadro: React.FC<{ variante: Variante; guias: boolean }> = (p) => <Apertura {...p} />;
registerRoot(() => <Composition id="apertura" component={Cuadro} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variante: "a" as Variante, guias: false }} />);
