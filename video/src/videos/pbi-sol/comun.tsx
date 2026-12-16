// "El sol y el aro", con el guion del 25 de diciembre de 2026 (scripts/guion-voz-pbi-sol.mjs): explica qué es el PBI y qué implica duplicarlo.
// La voz es la grave, grabada el 25 de diciembre. Sale de ../pbi-carrera/, que queda.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-sol.json";
import tiempos from "../../datos/pbi-sol-40s-grave-palabras-final.json";
import guion from "../../datos/pbi-sol-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { n0, n1 } from "../../estilo/textos";
import { Afiche, Cae, Capa, CREMA, Cursiva, Etiqueta, Firma, Lienzo, mono, posado, Reloj, textura, TINTA, tope, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";

const VOZ = tiempos as unknown as VozEditada;
const ARCHIVO_VOZ = "voz/pbi-sol-40s-grave-final.wav";
export const SOL = DATINA.sol, NOCHE = "#101a33";
export const { arg: ARG, chl: CHL, ury: URY, col: COL, ini: INI, fin: FIN } = datos;
export const LARGO = FIN - INI;
export const BM = `Banco Mundial (${INI} a ${FIN})`;

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-sol-voz.md");
export const M = {
  lleva: cue("lleva", "Lleva"), cincuenta: cue("lleva", n0(LARGO)), desde: cue("lleva", String(INI)), todavia: cue("lleva", "todavía"),
  chile: cue("chile", "Chile"), chl: cue("chile", n0(CHL.anios)), uruguay: cue("uruguay", "Uruguay"), ury: cue("uruguay", n0(URY.anios)), colombia: cue("colombia", "Colombia"), col: cue("colombia", n0(COL.anios)),
  esto: cue("importa", "Esto"), porque: cue("importa", "porque"), cuando: cue("importa", "cuando"), produce: cue("importa", "produce"), porPersona: cue("importa", "por"),
  suelen: cue("vida", "suelen"), losIngresos: cue("vida", "los"), nivel: cue("vida", "nivel"), aunque: cue("igual", "aunque"),
  el: cue("ritmos", "El"), pbi: cue("ritmos", "PBI"), chile3: cue("ritmos", "Chile"), tres: cue("ritmos", `${n0(CHL.anual)}%`), elDe: cue("ritmo", "El"), ritmo: cue("ritmo", `${n1(ARG.anual)}%`),
  entonces: cue("entonces", "Entonces"), son: cue("entonces", n0(ARG.faltan)), para: cue("entonces", "para"),
  vos: cue("comentarios", "¿Vos"), podemos: cue("comentarios", "podemos"), llegar: cue("comentarios", "llegar"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
export const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
export const C = { lleva: M.lleva - 24, carrera: M.chile - 20, importa: M.esto - 5, vida: M.suelen - 5, ritmos: M.el - 5, entonces: M.entonces - 5, pregunta: M.vos - 5 };
// Un rótulo que se ve entero menos de 1,2 s frena el armado: [nombre, desde, hasta]
export const seVen = (lista: [string, number, number][]) => {
  const cortos = lista.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
  if (cortos.length) throw new Error(`Rótulos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);
};
seVen([
  ["Lleva 50", M.cincuenta + 2, C.carrera], ["Desde 1975", M.desde + 7, C.carrera], ["Todavía no lo logró", M.todavia + 7, C.carrera], ["Chile, 20", M.chl + 2, M.uruguay - 2], ["Uruguay, 35", M.ury + 2, M.colombia - 2], ["Colombia, 38", M.col + 2, C.importa],
  ["Esto importa", C.importa + 12, C.vida], ["Porque, cuando un país", M.cuando - 3, C.vida], ["Por persona", M.porPersona - 3, C.vida], ["Produce más", M.produce + 7, C.vida], ["Los ingresos", M.losIngresos + 7, C.ritmos], ["Nivel de vida", M.nivel + 7, C.ritmos], ["No a todos por igual", M.aunque + 7, C.ritmos], ["Qué es el PBI", M.pbi + 14, C.entonces], ["Chile, 3%", M.tres + 7, C.entonces], ["Argentina, 0,6%", M.ritmo + 7, C.entonces],
  ["Los que faltan", M.son + 7, C.pregunta], ["No es un pronóstico", C.entonces + 25, C.pregunta], ["Llegar antes", M.llegar + 7, FINAL.desde], ["Te leemos", M.llegar + 14, FINAL.desde],
]);

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const suave = Easing.inOut(Easing.quad);
export const entre = (f: number, a: number, b: number, e = suave) => interpolate(posado(f), [a, b], [0, 1], { ...tope, easing: e });
export const Papel: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>;
export const Rayas: React.FC<{ o?: number }> = ({ o = 0.18 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
export const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 6px 9px rgba(0,0,0,.34))" }}>{children}</Lienzo>;
export const Nota: React.FC<{ x?: number; y: number; color?: string; children: React.ReactNode }> = ({ x = 64, y, color = CREMA, children }) => <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: 27, lineHeight: 1.3, color, whiteSpace: "nowrap" }}>{children}</div>;
export const Pregunta0: React.FC<{ cursiva: string; letra: string }> = ({ cursiva, letra }) => (
  <>
    <Cursiva x={62} y={340} t={108} color={cursiva}>¿Cuánto tardaría</Cursiva>
    <Afiche x={60} y={552} t={270} ancho={888} color={letra}>LA ARGENTINA</Afiche>
    <Cursiva x={62} y={648} t={98} color={cursiva}>en duplicar</Cursiva>
    <Afiche x={60} y={832} t={228} ancho={888} color={letra}>LO QUE PRODUCE</Afiche>
    <Cursiva x={62} y={932} t={98} color={cursiva}>por persona?</Cursiva>
  </>
);
// La cuenta y lo que no es: igual en los dos
export const Aclaracion: React.FC<{ y: number }> = ({ y }) => (
  <Cae en={C.entonces + 12} desde="abajo" giro={5}>
    <Etiqueta x={84} y={y} w={800} giro={-2} semilla={9} filas={[{ rotulo: `Si sigue al ritmo de ${INI} a ${FIN}`, valor: "No es un pronóstico", grande: true }]} />
  </Cae>
);

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
export type Escena = { desde: number; Esc: React.FC; firma: string; sinSol?: boolean };
const GOLPES: [number, number][] = [[M.cincuenta, 0.8], [M.ritmo, 0.8], [M.son, 1], [M.llegar, 0.6]];
// Al temblar se agranda apenas, lo justo para que no asome el borde
const sacude = (f: number) => {
  let x = 0, y = 0, amplitud = 0;
  for (const [en, fuerza] of GOLPES) {
    const t = posado(f) - en;
    if (t < 0 || t > 12) continue;
    const k = fuerza * 18 * Math.exp(-t / 3.4);
    x += k * (random(`dx${en}${t}`) * 2 - 1);
    y += k * (random(`dy${en}${t}`) * 2 - 1);
    amplitud += k;
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + (amplitud * 2.1) / 1080).toFixed(4)})`;
};
export const Montaje: React.FC<{ escenas: Escena[]; efectos: Efecto[]; guias?: boolean }> = ({ escenas, efectos, guias }) => {
  const f = useCurrentFrame();
  const { desde, Esc, firma, sinSol } = escenas.filter((e) => f >= e.desde).at(-1)!;
  const entra = desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <AbsoluteFill style={{ transform: `${sacude(f)} scale(${entra})` }}><Esc /></AbsoluteFill>
        {f < FINAL.desde + 8 ? <Firma color={firma} sinSol={sinSol} /> : null}
      </Reloj.Provider>
      {/* La frase la dice la voz y no se escribe. Desde el 26/12/2026 el cierre común lleva datina.com.ar en blanco: este video se exportó antes, sin la dirección */}
      <Sequence from={FINAL.desde} layout="none"><CierreSol velocidad={VELOCIDAD_CIERRE} /></Sequence>
      {"borrador" in tiempos ? null : <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica="donJuan" efectos={efectos} />}
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}
    </AbsoluteFill>
  );
};
export const useCuadro = () => useF() ?? 0;
