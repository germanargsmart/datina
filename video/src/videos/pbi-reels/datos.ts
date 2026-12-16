// Las cifras de los tres reels del PBI por persona, calculadas una sola vez desde src/datos/pbi.json
// (scripts/preparar-pbi.mjs). Ninguna va escrita a mano: son las mismas cuentas que controla
// scripts/guion-voz-pbi-reels.mjs antes de escribir la voz.
import datos from "../../datos/pbi.json";
import type { Punto } from "./sistema";

type Serie = Record<string, number>;
const D = datos as unknown as {
  ult: number;
  paises: Record<string, string>;
  fmi: { pico: number; parecido: number; argentina: Serie };
  maddison: { ult: number };
  largo: { maddison: Record<string, Serie> };
};
const puntos = (s: Serie, a0: number, a1: number): Punto[] =>
  Array.from({ length: a1 - a0 + 1 }, (_, i) => {
    const v = s[String(a0 + i)];
    if (v === undefined) throw new Error(`Falta el año ${a0 + i} en una serie del PBI por persona`);
    return { a: a0 + i, v };
  });

// ─── Maddison 2023: el medio siglo que termina en su último año, en dólares de 2011 a igual poder de compra ─────
const MPD = D.largo.maddison;
export const MEDIO = 50;
export const ULT = D.maddison.ult; // 2022
export const DESDE = ULT - MEDIO; // 1972
if (Object.keys(MPD).some((c) => c === "GUY" || c === "SUR")) throw new Error("Guyana o Surinam quedaron en los datos de los reels");

export const SERIE = Object.fromEntries(Object.keys(MPD).map((c) => [c, puntos(MPD[c], DESDE, ULT)])) as Record<string, Punto[]>;
export const ARG = SERIE.ARG;
export const ARG_ULT = ARG[ARG.length - 1];
export const NOMBRE = D.paises;

// Lo que creció cada país, de más a menos
export const PAISES = Object.keys(MPD)
  .map((c) => ({ codigo: c, nombre: D.paises[c], crecio: (MPD[c][String(ULT)] / MPD[c][String(DESDE)] - 1) * 100 }))
  .sort((a, b) => b.crecio - a.crecio);
export const CRECIO = PAISES.find((p) => p.codigo === "ARG")!.crecio;

// Chile y Uruguay: el punto en que pasan a la Argentina para no volver atrás (entre dos años, por la recta que los une)
export const PASARON = ["CHL", "URY"].map((c) => {
  const s = SERIE[c];
  let i = s.length - 1;
  while (i > 0 && s[i - 1].v > ARG[i - 1].v) i--;
  if (i === 0 || i === s.length - 1 && s[i].v <= ARG[i].v) throw new Error(`${c} no pasa a la Argentina`);
  const antes = ARG[i - 1].v - s[i - 1].v; // la Argentina arriba
  const despues = s[i].v - ARG[i].v; // el vecino arriba
  const k = antes / (antes + despues);
  return { codigo: c, nombre: D.paises[c], serie: s, cruce: { a: s[i - 1].a + k, v: s[i - 1].v + k * (s[i].v - s[i - 1].v), anio: s[i].a } };
});

// Cada año con el más alto anterior (contando desde 1970): `bajo` si quedó debajo
export const RECORD = ARG.reduce<(Punto & { tope: number; bajo: boolean })[]>((o, p) => {
  const antes = o.length ? o[o.length - 1].tope : Math.max(...puntos(MPD.ARG, 1970, DESDE - 1).map((x) => x.v));
  o.push({ ...p, tope: Math.max(antes, p.v), bajo: p.v < antes });
  return o;
}, []);
export const ANIOS_BAJO = RECORD.slice(1).filter((p) => p.bajo).length; // de los últimos 50

// A qué ritmo creció cada uno y cuánto tarda en duplicar a ese ritmo
const anual = (c: string) => (MPD[c][String(ULT)] / MPD[c][String(DESDE)]) ** (1 / MEDIO) - 1;
const duplica = (c: string) => Math.log(2) / Math.log(1 + anual(c));
export const ANUAL = anual("ARG");
export const ANIOS_DOBLE = Math.round(duplica("ARG"));
export const ANIO_DOBLE = ULT + ANIOS_DOBLE;
export const DOBLE = 2 * ARG_ULT.v;
export const VECINOS = ["CHL", "URY"].map((c) => ({ codigo: c, nombre: D.paises[c], anual: anual(c), anios: Math.round(duplica(c)), exacto: duplica(c) }));
// La curva de "a este ritmo": desde el nivel del último año, año por año, hasta `hasta`
export const proyeccion = (ritmo: number, hasta: number): Punto[] => Array.from({ length: hasta - ULT + 1 }, (_, i) => ({ a: ULT + i, v: ARG_ULT.v * (1 + ritmo) ** i }));

// ─── FMI: la Argentina de 1980 al último año, a precios constantes (1983 = 100), con sus cuatro decimales ────────────────────────────────────────────────────────
export const HOY_ANIO = D.ult;
export const FMI = puntos(D.fmi.argentina, 1980, HOY_ANIO);
const deFmi = (a: number) => FMI.find((p) => p.a === a)!;
export const HOY = deFmi(HOY_ANIO);
export const PICO = deFmi(D.fmi.pico);
export const PARECIDO = deFmi(D.fmi.parecido);
export const VS_PICO = (HOY.v / PICO.v - 1) * 100;
export const VS_PARECIDO = (HOY.v / PARECIDO.v - 1) * 100;
if (FMI.some((p) => p.v > PICO.v)) throw new Error("El pico del FMI no es el más alto de la serie");
