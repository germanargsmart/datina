// Lo que comparten los dos reels nuevos de "¿Cuánto tardaría la Argentina en duplicar lo que produce?" (24 de diciembre de 2026):
// los datos, los momentos de la voz (la aprobada el 23 de diciembre, con "Se mide con el PBI..." después de los países: scripts/reordenar-voz-duplicar.py), las piezas y el montaje. ReelFranjas.tsx
// es "años a escala" y ReelSol.tsx, "el sol y el aro". Reemplazan a ReelDuplicar.tsx, el de los autos, que el autor rechazó.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-duplicar.json";
import tiempos from "../../datos/pbi-duplicar-orden-40s-grave-palabras-final.json";
import guion from "../../datos/pbi-duplicar-orden-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { n0, n1 } from "../../estilo/textos";
import { Afiche, Cae, Capa, CREMA, Cursiva, Etiqueta, Firma, Lienzo, mono, posado, Reloj, textura, TINTA, tope, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";

const VOZ = tiempos as unknown as VozEditada;
const ARCHIVO_VOZ = "voz/pbi-duplicar-orden-40s-grave-final.wav";
export const SOL = DATINA.sol, NOCHE = "#101a33", GRAFITO = "#2b2d33";
export const { arg: ARG, chl: CHL, ury: URY, col: COL, ini: INI, fin: FIN, otrosTramos: [MENOS, MAS] } = datos;
export const LARGO = FIN - INI;
export const BM = `Banco Mundial (${INI} a ${FIN})`;

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-duplicar-voz.md");
export const M = {
  al: cue("respuesta", "Al"), anios: cue("respuesta", n0(ARG.anios)),
  llegaria: cue("llegada", "Llegaría"), llega: cue("llegada", String(ARG.anio)),
  propio: cue("vecinos", "A"), chile: cue("vecinos", "Chile"), chl: cue("vecinos", n0(CHL.anios)), uruguay: cue("vecinos", "Uruguay"), ury: cue("vecinos", n0(URY.anios)), colombia: cue("vecinos", "Colombia"), col: cue("vecinos", n0(COL.anios)),
  los: cue("lograron", "Los"), lograron: cue("lograron", "lograron"), anioChl: cue("lograron", String(CHL.duplico)), anioUry: cue("lograron", String(URY.duplico)), anioCol: cue("lograron", String(COL.duplico)),
  la: cue("todavia", "La"), todavia: cue("todavia", "todavía"),
  mide: cue("medida", "Se"), pbi: cue("medida", "PBI"), total: cue("medida", "total"), repartido: cue("medida", "repartido"),
  entonces: cue("entonces", "Entonces"), son: cue("entonces", n0(ARG.anios)), si: cue("entonces", "si"),
  no: cue("limite", "No"), pronostico: cue("limite", "pronóstico"), cuenta: cue("limite", "cuenta"),
  vos: cue("comentarios", "¿Vos"), podemos: cue("comentarios", "podemos"), mas: cue("comentarios", "más"), leemos: cue("leemos", "Te"),
};
enOrden(Object.values(M));
export const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
export const C = { ritmo: M.al - 5, llega: M.llegaria - 5, mide: M.mide - 5, vecinos: M.propio - 5, filas: M.los - 5, todavia: M.la - 5, entonces: M.entonces - 5, limite: M.no - 5, pregunta: M.vos - 5 };
// Un rótulo que se ve entero menos de 1,2 s frena el armado: [nombre, desde, hasta]
export const seVen = (lista: [string, number, number][]) => {
  const cortos = lista.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
  if (cortos.length) throw new Error(`Rótulos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);
};
seVen([
  ["119", M.anios + 3, C.llega], ["2144", M.llega + 3, C.vecinos], ["PBI por persona", M.pbi + 7, C.entonces], ["El total del país", M.total + 5, C.entonces], ["Repartido", M.repartido + 9, C.entonces],
  ["Chile", M.chl + 7, C.filas], ["Uruguay", M.ury + 7, C.filas], ["Colombia", M.col + 7, C.filas], ["Chile duplicó", M.anioChl + 7, C.todavia], ["Todavía no", M.todavia + 7, C.mide],
  ["119 final", M.son + 7, C.limite], ["Si todo sigue igual", M.si + 7, C.limite], ["No es un pronóstico", M.pronostico + 7, C.pregunta], ["La cuenta", M.cuenta + 7, C.pregunta], ["Más rápido", M.mas + 7, FINAL.desde], ["Te leemos", M.mas + 14, FINAL.desde],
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
    <Cursiva x={62} y={345} t={112} color={cursiva}>¿Cuánto tardaría</Cursiva>
    <Afiche x={60} y={571} t={280} ancho={888} color={letra}>LA ARGENTINA</Afiche>
    <Cursiva x={62} y={670} t={102} color={cursiva}>en duplicar</Cursiva>
    <Afiche x={60} y={867} t={240} ancho={888} color={letra}>LO QUE PRODUCE?</Afiche>
  </>
);
// "No es un pronóstico" y la etiqueta con la cuenta: es igual en los dos
export const TextoLimite: React.FC<{ fuerte: string }> = ({ fuerte }) => (
  <>
    <Titulo><Cursiva x={62} y={380} t={130} color={CREMA}>No es un</Cursiva></Titulo>
    <Cae en={M.pronostico - 3} centro="45% 30%"><Titulo><Afiche x={60} y={742} t={345} ancho={888} color={fuerte}>PRONÓSTICO</Afiche></Titulo></Cae>
    <Cae en={M.cuenta - 5} desde="abajo" giro={5}>
      <Etiqueta x={84} y={930} w={800} giro={-2} semilla={9} filas={[{ rotulo: "Es la cuenta de medio siglo", valor: `${n1(ARG.anual)}% por año`, grande: true }, { rotulo: `Con otros períodos de ${LARGO} años`, valor: `Da entre ${n0(MENOS)} y ${n0(MAS)} años` }]} />
    </Cae>
  </>
);

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
export type Escena = { desde: number; Esc: React.FC; firma: string; sinSol?: boolean };
const GOLPES: [number, number][] = [[M.anios + 3, 1], [M.llega + 3, 0.8], [M.pbi, 0.6], [M.todavia, 0.8], [M.son, 1], [M.pronostico, 0.6], [M.mas, 0.6]];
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
