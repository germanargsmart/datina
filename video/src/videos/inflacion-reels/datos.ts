// Las cifras de los dos reels de la inflación, calculadas una sola vez desde src/datos/inflacion.json
// (scripts/preparar-inflacion.mjs). Ninguna va escrita a mano: son las mismas cuentas que controla
// scripts/guion-voz-inflacion-reels.mjs antes de escribir la voz.
import datos from "../../datos/inflacion.json";
import type { Punto } from "../pbi-reels/sistema";

// ─── La Argentina: variación de diciembre a diciembre (INDEC, con el IPC de San Luis de 2007 a 2016) ────────────
export const SERIE: Punto[] = datos.serie.map((s) => ({
  a: s.anio,
  v: s.valor,
}));
export const ANIO_INI = SERIE[0].a;
export const ANIO_ULT = SERIE[SERIE.length - 1].a;
export const ANIO_MIDE = datos.anioIni - 1; // el índice empieza en enero de ese año
export const UMBRAL = 10; // dos dígitos
export const CON_DOS = SERIE.filter((p) => p.v >= UMBRAL).length;
export const RECORD = datos.record;
export const MIL = 1000;
export const HIPER = SERIE.filter((p) => p.v >= MIL); // los años que no entran en el gráfico de todos los demás

// ─── Las monedas ────────────────────────────────────────────────────────────────────────────────────────────────
export const MONEDAS = datos.monedas.map((m) => ({
  nombre: m.moneda,
  anio: Number(m.vigencia.slice(0, 4)),
  ceros: m.ceros,
  enDemocracia: m.enDemocracia,
}));
export const TOTAL = MONEDAS.reduce((a, m) => a + m.ceros, 0);
export const DESDE = MONEDAS[0].anio;
export const DEMO = MONEDAS.filter((m) => m.enDemocracia).reduce(
  (a, m) => a + m.ceros,
  0,
);

// ─── Los precios en democracia ──────────────────────────────────────────────────────────────────────────────────
export const MULT_MILLONES =
  Math.floor(datos.multiplicoDemocracia / 1e9) * 1000; // "más de 4.000 millones"
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const mesDe = (fecha: string) =>
  `${MESES[Number(fecha.slice(5, 7)) - 1]} de ${fecha.slice(0, 4)}`;
export const DEMOCRACIA_DESDE = mesDe(datos.democracia);
export const HASTA = mesDe(datos.mesUlt);

// ─── La región: Perú y Uruguay con el FMI (fin de período), la Argentina con la serie de arriba ─────────────────
// La Argentina no sale del FMI: trae las cifras oficiales de 2007 a 2013 y le faltan 2015 y 2016.
const pais = (c: "PER" | "URY") => {
  const r = datos.mundo.region.find((x) => x.codigo === c);
  if (!r || r.ultimoAlto === null || r.seguidosUnDigito === null)
    throw new Error(`Falta ${c} en la región`);
  return {
    nombre: r.nombre,
    ultimoAlto: r.ultimoAlto,
    seguidos: r.seguidosUnDigito,
    serie: datos.mundo.series[c].map((s) => ({
      a: s.anio,
      v: s.valor,
    })) as Punto[],
  };
};
export const PERU = pais("PER");
export const URUGUAY = pais("URY");
// El gráfico arranca con el peso de hoy (1992): los tres países vienen de inflación alta
export const REGION_DESDE = MONEDAS[MONEDAS.length - 1].anio;
const desde = (s: Punto[]) => {
  const r = s.filter((p) => p.a >= REGION_DESDE && p.a <= ANIO_ULT);
  if (r.length !== ANIO_ULT - REGION_DESDE + 1)
    throw new Error("A una serie de la región le faltan años");
  return r;
};
export const LINEAS = {
  PER: desde(PERU.serie),
  URY: desde(URUGUAY.serie),
  ARG: desde(SERIE),
};
// Los años de un dígito de la Argentina en los mismos años que lleva Uruguay
export const VENTANA = { desde: URUGUAY.ultimoAlto + 1, hasta: ANIO_ULT };
export const ARG_UN_DIGITO = LINEAS.ARG.filter(
  (p) => p.a >= VENTANA.desde && p.v < UMBRAL,
);
export const ARG_MAX = LINEAS.ARG.reduce((m, p) => (p.v > m.v ? p : m));
export const PERU_HIPER = PERU.serie.reduce((m, p) => (p.v > m.v ? p : m));
