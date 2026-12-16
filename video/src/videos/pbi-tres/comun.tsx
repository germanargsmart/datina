// Los momentos y el montaje de "¿Quién produce más por habitante: la Argentina, Chile o Uruguay?" (25 de diciembre de 2026).
// El guion: scripts/guion-voz-pbi-tres.mjs. Sale de ../pbi-sol/, que queda.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import datos from "../../datos/pbi-tres.json";
import tiempos from "../../datos/pbi-tres-40s-grave-palabras-final.json";
import guion from "../../datos/pbi-tres-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { Capa, CREMA, Firma, Lienzo, posado, Reloj, textura, TINTA, tope, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel, VELOCIDAD_CIERRE } from "../pbi-reels/sistema";

const VOZ = tiempos as unknown as VozEditada;
export const SOL = DATINA.sol, NOCHE = "#101a33";
export const { ini: INI, fin: FIN } = datos;
export const BM = "Banco Mundial, en dólares constantes de 2015";
// Las cifras, como las escribe el guion: el programa las saca de los datos y las guarda como la palabra destacada de su frase
const frase = (id: string) => guion.frases.find((x) => x.id === id)!;
const tenia = (id: string) => frase(id).texto.match(/tenía (\S+) dólares/)![1];
export const CIFRA = { antes: frase("primera").enfasis, arg: frase("argentina").enfasis, chl: frase("chile").enfasis, ury: frase("uruguay").enfasis, chl0: tenia("chile"), ury0: tenia("uruguay") };

const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pbi-tres-voz.md");
export const M = {
  argentina0: cue("pregunta", "Argentina"), chile0: cue("pregunta", "Chile"), uruguay0: cue("pregunta", "Uruguay"),
  en: cue("antes", "En"), descontada: cue("antes", "descontada"), la: cue("primera", "la"), primera: cue("primera", "primera"), casi: cue("primera", "casi"), diez: cue("primera", CIFRA.antes),
  es: cue("medida", "Es"), pbi: cue("medida", "PBI"), valor: cue("valor", "valor"), enUn: cue("valor", "en"), dividido: cue("poblacion", "dividido"), promedio: cue("promedio", "Es"), no: cue("promedio", "no"),
  en2025: cue("argentina", "En"), arg: cue("argentina", "Argentina"), pasoLos: cue("argentina", "pasó"), nArg: cue("argentina", CIFRA.arg),
  pero: cue("chile", "Pero"), chile: cue("chile", "Chile"), queTenia: cue("chile", "que"), llego: cue("chile", "llegó"), nChl: cue("chile", CIFRA.chl),
  y: cue("uruguay", "Y"), uruguay: cue("uruguay", "Uruguay"), queTenia2: cue("uruguay", "que"), supero: cue("uruguay", "superó"), nUry: cue("uruguay", CIFRA.ury),
  cuando: cue("importa", "Cuando"), produce: cue("importa", "produce"), porHab: cue("importa", "por"), suelen: cue("vida", "suelen"), losIngresos: cue("vida", "los"), nivel: cue("vida", "nivel"), aunque: cue("igual", "aunque"),
  entonces: cue("entonces", "Entonces"), laPrimera: cue("entonces", "la"), esUruguay: cue("entonces", "Uruguay"), yLa: cue("ultima", "y"), dePrimera: cue("ultima", "de"), aUltima: cue("ultima", "a"), deLos: cue("ultima", "los"),
};
enOrden(Object.values(M));
export const FINAL = momentosCierreSitio(cue);
export const DURACION = duracionCierreSitio(VOZ, FINAL);
export const C = { antes: M.en - 5, medida: M.es - 6, carrera: M.en2025 - 6, importa: M.cuando - 8, vida: M.suelen - 4, entonces: M.entonces - 8, ultima: M.yLa - 3 };
// Un rótulo que se ve entero menos de 1,2 s frena el armado: [nombre, desde, hasta]
const seVen = (lista: [string, number, number][]) => {
  const cortos = lista.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
  if (cortos.length) throw new Error(`Rótulos que se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);
};
// Cada texto, hasta el corte que de verdad lo saca
const HASTA: [number, [string, number][]][] = [
  [C.medida, [["En 1975", C.antes + 5], ["Descontada la inflación", M.descontada + 7], ["La Argentina iba", M.la - 3], ["Primera", M.primera + 7], ["Casi 10.000 dólares", M.casi + 7]]],
  [C.carrera, [["PBI", M.pbi + 7], ["El valor", M.valor + 7], ["En un país", M.enUn + 7], ["Dividido", M.dividido + 7], ["Es un promedio", M.promedio - 3], ["No un sueldo", M.no + 7]]],
  [M.pero - 4, [["Argentina", C.carrera + 5], ["Pasó los", M.pasoLos - 3], ["13.000 dólares", M.nArg + 7]]],
  [M.y - 4, [["Chile", M.pero + 1], ["Chile, que tenía", M.queTenia - 3], ["Llegó a casi", M.llego - 3], ["15.000 dólares", M.nChl + 7]]],
  [C.importa, [["Uruguay", M.y + 1], ["Uruguay, que tenía", M.queTenia2 - 3], ["Superó los", M.supero - 3], ["19.000 dólares", M.nUry + 7]]],
  [C.vida, [["Cuando un país", C.importa + 5], ["Produce más", M.produce + 7], ["Por habitante", M.porHab - 3]]],
  [C.entonces, [["Suelen mejorar", C.vida], ["Los ingresos", M.losIngresos + 7], ["Nivel de vida", M.nivel + 7], ["No a todos por igual", M.aunque + 7]]],
  [C.ultima, [["Entonces: hoy", C.entonces + 5], ["La primera es", M.laPrimera - 3], ["Uruguay, la respuesta", M.esUruguay + 7]]],
  [FINAL.desde, [["Y la Argentina pasó", C.ultima], ["De primera", M.dePrimera + 7], ["A última", M.aUltima + 7], ["De los tres", M.deLos - 6]]],
];
seVen(HASTA.flatMap(([hasta, textos]) => textos.map(([n, desde]): [string, number, number] => [n, desde, hasta])));

export const suave = Easing.inOut(Easing.quad);
export const entre = (f: number, a: number, b: number, e = suave) => interpolate(posado(f), [a, b], [0, 1], { ...tope, easing: e });
export const Rayas: React.FC<{ o?: number }> = ({ o = 0.18 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
export const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 6px 9px rgba(0,0,0,.34))" }}>{children}</Lienzo>;

export type Escena = { desde: number; Esc: React.FC };
const GOLPES: [number, number][] = [[M.nUry, 0.8], [M.aUltima, 1]];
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
  const { desde, Esc } = escenas.filter((e) => f >= e.desde).at(-1)!;
  const entra = desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <AbsoluteFill style={{ transform: `${sacude(f)} scale(${entra})` }}><Esc /></AbsoluteFill>
        {f < FINAL.desde + 8 ? <Firma color={CREMA} sinSol /> : null}
      </Reloj.Provider>
      {/* La frase la dice la voz y no se escribe. Desde el 26/12/2026 el cierre común lleva datina.com.ar en blanco: este video se exportó antes, sin la dirección */}
      <Sequence from={FINAL.desde} layout="none"><CierreSol velocidad={VELOCIDAD_CIERRE} /></Sequence>
      <SonidoReel voz="voz/pbi-tres-40s-grave-final.wav" tiempos={VOZ} musica="donJuan" efectos={efectos} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #00e5ff" }} /> : null}
    </AbsoluteFill>
  );
};
export const useCuadro = () => useF() ?? 0;
