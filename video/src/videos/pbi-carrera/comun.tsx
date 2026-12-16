// Lo que comparten los dos reels de la carrera (24 de diciembre de 2026): "¿Cuánto tardaría la Argentina en duplicar lo que produce por
// persona?". Todos arrancan en 1975 y se cuenta cuántos años le lleva a cada uno llegar al doble. ReelFranjas.tsx es "años a escala" y
// ReelSol.tsx, "el sol y el aro". El guion: scripts/guion-voz-pbi-duplicar-carrera.mjs. Reemplazan a los de ../pbi-duplicar/, que quedan.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-duplicar-carrera.json";
import tiempos from "../../datos/pbi-duplicar-carrera-40s-grave-palabras-final.json";
import guion from "../../datos/pbi-duplicar-carrera-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { n0, n1 } from "../../estilo/textos";
import { Afiche, Cae, Capa, CREMA, Cursiva, Etiqueta, Firma, Lienzo, mono, posado, Reloj, textura, TINTA, tope, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";

const VOZ = tiempos as unknown as VozEditada;
const ARCHIVO_VOZ = "voz/pbi-duplicar-carrera-40s-grave-final.wav";
export const SOL = DATINA.sol, NOCHE = "#101a33";
export const { arg: ARG, chl: CHL, ury: URY, col: COL, ini: INI, fin: FIN, otrosTramos: [MENOS, MAS] } = datos;
export const LARGO = FIN - INI;
export const BM = `Banco Mundial (${INI} a ${FIN})`;

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-duplicar-carrera-voz.md");
export const M = {
  empecemos: cue("largada", "Empecemos"), desde: cue("largada", String(INI)),
  chile: cue("chile", "Chile"), chl: cue("chile", n0(CHL.anios)), uruguay: cue("otros", "Uruguay"), ury: cue("otros", n0(URY.anios)), colombia: cue("otros", "Colombia"), col: cue("otros", n0(COL.anios)),
  la: cue("argentina", "La"), lleva: cue("argentina", n0(LARGO)), todavia: cue("argentina", "todavía"), crecio: cue("argentina", "creció"), tercio: cue("argentina", "un"),
  ritmo: cue("llegada", "A"), llegaria: cue("llegada", "llegaría"), llega: cue("llegada", String(ARG.anio)),
  entonces: cue("entonces", "Entonces"), son: cue("entonces", n0(ARG.anios)), enTotal: cue("entonces", "total"),
  los: cue("resto", "Los"), pasaron: cue("resto", "pasaron"), faltan: cue("resto", n0(ARG.faltan)),
  vos: cue("comentarios", "¿Vos"), podemos: cue("comentarios", "podemos"), llegar: cue("comentarios", "llegar"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
export const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
export const C = { largada: M.empecemos - 5, carrera: M.chile - 8, falta: M.todavia - 4, llegada: M.ritmo - 5, entonces: M.entonces - 5, resto: M.los - 5, pregunta: M.vos - 5 };
// Un rótulo que se ve entero menos de 1,2 s frena el armado: [nombre, desde, hasta]
export const seVen = (lista: [string, number, number][]) => {
  const cortos = lista.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
  if (cortos.length) throw new Error(`Rótulos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);
};
seVen([
  [String(INI), M.desde + 7, C.carrera], ["Chile", M.chl + 7, C.falta], ["Uruguay", M.ury + 7, C.falta], ["Colombia", M.col + 7, C.falta], ["Ya lleva 50", M.la + 2, C.falta], ["Creció un tercio", M.tercio + 7, C.llegada], ["El ritmo por año", C.llegada + 12, C.entonces],
  [String(ARG.anio), M.llega + 3, C.entonces], [`${n0(ARG.anios)} años`, M.son + 7, C.resto], ["En total", M.son + 15, C.resto], ["Los que faltan", M.faltan + 7, C.pregunta], ["No es un pronóstico", M.faltan + 5, C.pregunta], ["Llegar antes", M.llegar + 7, FINAL.desde], ["Te leemos", M.llegar + 14, FINAL.desde],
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
  <Cae en={M.faltan - 8} desde="abajo" giro={5}>
    <Etiqueta x={84} y={y} w={800} giro={-2} semilla={9} filas={[{ rotulo: `Es la cuenta de ${INI} a ${FIN}`, valor: "No es un pronóstico", grande: true }, { rotulo: `Con otros períodos de ${LARGO} años`, valor: `Da entre ${n0(MENOS)} y ${n0(MAS)} años` }]} />
  </Cae>
);
export const PORANIO = `Creció ${n1(ARG.anual)}% por año, en promedio`;

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
export type Escena = { desde: number; Esc: React.FC; firma: string; sinSol?: boolean };
const GOLPES: [number, number][] = [[M.desde, 0.8], [M.tercio, 0.8], [M.llega + 3, 0.9], [M.son, 1], [M.faltan, 0.7], [M.llegar, 0.6]];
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
      <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica="donJuan" efectos={efectos} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}
    </AbsoluteFill>
  );
};
export const useCuadro = () => useF() ?? 0;
