// Las cifras del reel del petróleo, calculadas una sola vez desde src/datos/petroleo-viaje.json
// (scripts/preparar-petroleo-viaje.mjs: lo exportado de petróleo crudo por año y país, el recorrido del barco y el mapa
// de América) y src/datos/petroleo-reel.json (scripts/guion-voz-petroleo-reel.mjs: cómo sale a cada comprador y dónde
// cruza a Chile). Ninguna va escrita a mano: son las mismas cuentas que controla el guion antes de escribir la voz.
import type { Geometry } from "geojson";
import viaje from "../../datos/petroleo-viaje.json";
import extra from "../../datos/petroleo-reel.json";
import provincias from "../../datos/provincias.json";

type PaisComprador = {
  codigo: string;
  nombre: string;
  musd: number;
  pct: number;
};
type Anio = { anio: number; musd: number; paises: PaisComprador[] };
const SERIE_ENTERA = viaje.serie as Anio[];

export const ULT = SERIE_ENTERA[SERIE_ENTERA.length - 1];
export const ANIO = ULT.anio;
if (ANIO !== extra.anio)
  throw new Error(
    "petroleo-reel.json es de otro año que petroleo-viaje.json: node scripts/guion-voz-petroleo-reel.mjs",
  );

// Una barra por año desde el primero que da la tabla por subrubro, y una más, aparte, con lo que va del año en curso
export const SERIE = SERIE_ENTERA.map((s) => ({ anio: s.anio, musd: s.musd }));
export const DESDE = SERIE[0].anio;
if (SERIE.length !== ANIO - DESDE + 1)
  throw new Error("Falta un año del petróleo crudo exportado");
export const PARCIAL = extra.parcial as {
  anio: number;
  meses: number;
  hasta: string;
  musd: number;
};
if (PARCIAL.anio !== ANIO + 1 || PARCIAL.meses < 1 || PARCIAL.meses > 11)
  throw new Error(
    "Lo que va del año en curso no sigue al último año completo: node scripts/guion-voz-petroleo-reel.mjs",
  );
export const MAXIMO = Math.max(PARCIAL.musd, ...SERIE.map((s) => s.musd));

// Neuquén: su parte de lo exportado en combustibles y energía, y su forma en el mapa
export const NEUQUEN = extra.neuquen as {
  anio: number;
  musd: number;
  pct: number;
  fuente: string;
};
const neuquen = (
  provincias as unknown as {
    features: {
      properties: { codigo_indec: string; nombre: string };
      geometry: Geometry;
    }[];
  }
).features.find((p) => p.properties.codigo_indec === "58");
if (!neuquen || neuquen.properties.nombre !== "Neuquén")
  throw new Error("Falta la forma de Neuquén en provincias.json");
export const NEUQUEN_FORMA = neuquen.geometry;

// Los dos primeros compradores
export const [PRIMERO, SEGUNDO] = ULT.paises;
if (
  PRIMERO.codigo !== extra.primero.codigo ||
  SEGUNDO.codigo !== extra.segundo.codigo
)
  throw new Error(
    "Cambiaron los compradores: node scripts/guion-voz-petroleo-reel.mjs",
  );
export const SUMA = PRIMERO.pct + SEGUNDO.pct;
export const OTROS = 100 - SUMA;
// De cada 10 dólares, cuántos paga cada uno (para las monedas)
export const DE_10 = {
  primero: Math.round(PRIMERO.pct / 10),
  segundo: Math.round(SEGUNDO.pct / 10),
  otros: Math.round(OTROS / 10),
};
if (DE_10.primero + DE_10.segundo + DE_10.otros !== 10)
  throw new Error("Las diez monedas no suman diez");

// El barco
export const BARCO = viaje.barco as {
  salida: string;
  destino: string;
  puerto: string;
  km: number;
  linea: [number, number][];
  estimado: boolean;
};
if (extra.primero.modo !== "mar" || BARCO.destino !== PRIMERO.codigo)
  throw new Error("El barco ya no va al primer comprador");
if (extra.segundo.modo !== "tierra")
  throw new Error("Al segundo comprador ya no va por tierra");
export const PASO = {
  nombre: extra.segundo.destino,
  lugar: extra.segundo.paso as [number, number],
};

// El mapa
export type PaisMapa = {
  nombre: string;
  argentina: boolean;
  geometria: Geometry;
};
export const PAISES = viaje.mapa.paises as unknown as PaisMapa[];
const NOMBRES = viaje.mapa.nombres as Record<string, string>;
export const EN_MAPA = {
  primero: NOMBRES[PRIMERO.codigo],
  segundo: NOMBRES[SEGUNDO.codigo],
};
if (
  !PAISES.some((p) => p.nombre === EN_MAPA.primero) ||
  !PAISES.some((p) => p.nombre === EN_MAPA.segundo)
)
  throw new Error("Falta la forma de un comprador en el mapa");

// La producción de petróleo (Secretaría de Energía) y el saldo de combustibles de cada año (INDEC): otras dos tablas del
// sitio, cada una con su unidad. Las arma y las controla scripts/guion-voz-petroleo-reel.mjs
export const PRODUCCION = extra.produccion as {
  fuente: string;
  unidad: string;
  piso: number;
  pct: number;
  serie: { anio: number; kbd: number }[];
};
export const BALANZA = extra.balanza as {
  fuente: string;
  unidad: string;
  desde: number;
  hasta: number;
  salvo: number[];
  serie: { anio: number; saldo: number; expo: number; impo: number }[];
};
if (
  PRODUCCION.serie[PRODUCCION.serie.length - 1].anio !== ANIO ||
  BALANZA.serie[BALANZA.serie.length - 1].anio !== ANIO
)
  throw new Error(
    "La producción o el saldo de combustibles no llegan al último año: node scripts/guion-voz-petroleo-reel.mjs",
  );
