// Natalidad con ganchos (pedido del autor del 15 de diciembre de 2026). Es NatalidadPreguntas v2, el video que más le
// gustó ("Elegido natalidad"), con otro guion y tres piezas nuevas. NatalidadPreguntas no se toca.
//
// - El guion (scripts/guion-voz-natalidad-ganchos.mjs): "Y, Pero, Entonces", el gancho con su tamaño en 3 s, un lazo
//   abierto al final de cada parte y sinónimos de la caída ("el guion es una cagada", "repetís mil veces bajó, bajaron").
//   El autor pidió además que diga qué es la OCDE y que sea más corto.
// - El zoom del comienzo con el corte por coincidencia (T15, estilo/03-transiciones.md): con "Por cada 10 bebés" la
//   cámara se acerca a la hoja de la Argentina y, con "Pero el cambio no fue igual en todo el mapa", se aleja y corta
//   seco al mapa gris en "mapa". Las dos hojas se van con el corte (elegido por el autor el 15/12/2026).
// - Nubes de papel recortado sobre el satélite, que derivan despacio y se achican más rápido que la Tierra cuando la
//   cámara se aleja (natalidad-ganchos/piezas.tsx). Se van con el corte.
// - La flecha de baja, curva, del final de la barra de 2014 al final de la de 2024, cuando la voz dice "413 mil".
//
// Lo demás, como en NatalidadPreguntas: tres medidas, cada parte con la suya en su fuente, sin "madre", ninguna cifra a
// mano (src/datos/natalidad.json con src/estilo/textos.ts). La voz: node scripts/guion-voz-natalidad-ganchos.mjs,
// node scripts/voz-elevenlabs.mjs natalidad-ganchos claudio --velocidad 1.12 y node scripts/editar-voz.mjs
// natalidad-ganchos-40s-claudio. Si la voz no es la lectura de este texto, o si los datos ya darían otro, no se arma.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import datos from "../../datos/natalidad.json";
import guion from "../../datos/natalidad-ganchos-voz.json";
import vozClaudio from "../../datos/natalidad-ganchos-40s-claudio-palabras-editadas.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { enPoses, pose } from "../../estilo/reloj";
import { SOL } from "../../estilo/sol";
import { MUSICAS, type IdMusica } from "../../estilo/musicas";
import { tramosDeVoz, volumenMusica } from "../../estilo/musica-curva";
import { n0, pct, tasa, variacion } from "../../estilo/textos";
import { duracionVoz, FPS, type VozEditada } from "../natalidad40/tiempos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { ANTON, COURIER, FANTASMA, GRIS, OCDE, TINTA } from "../natalidad40/piezas";
import { zona } from "../lugares/Bocetos";
import { fuenteGris } from "../lugares/Maquetas";
import { Dato, enDegrade, GRIS_MAPA } from "../lugares/mapas";
import { Bajada, barraQueCrece, clamp, DetalleAnios, EncabezadoAnimado, entradaRotulo, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";
import { ALTO_HOJA_DETALLE, ArranqueSatelite } from "../natalidad-completo/ArranqueSatelite";
import { AVANCE, POSE_CORTE } from "../corte-coincidencia/CorteCoincidencia";
import { FlechaPapel, NubesSatelite } from "./piezas";
import { renglones } from "../otros-datos/letra";
import { finPregunta } from "../otros-datos/fuente";

const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
// La frase final del Himno, como en Natalidad40: entra 3 s antes de que termine la voz y sube cuando termina
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14, bajoVoz: 3 };
const VOZ = { archivo: "voz/natalidad-ganchos-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada, volumen: 0.56 };
// "Antes" (2014) en gris y "ahora" (2024) en el tono más oscuro del degradé, en todas las partes
const ANTES = GRIS_MAPA;
const AHORA = enDegrade(1);

// ─── Los datos y el texto de la voz ──────────────────────────────────────────────────────────────────────────

const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.variacion }));
const MAYOR = datos.provincias[0];
const MENOR = datos.provincias[datos.provincias.length - 1];
const CUATRO = datos.provincias
  .slice(0, 4)
  .reverse()
  .map((p) => p.codigo);
const nombreDe = (codigo: string) => {
  const p = datos.provincias.find((x) => x.codigo === codigo);
  if (!p) throw new Error(`Falta la natalidad de ${codigo}`);
  return p.nombre;
};
const PISO = Math.floor(Math.abs(MENOR.variacion) / 10) * 10; // "En todas, más de 40%"
const masNacimientos = (clave: "ini" | "fin") => datos.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [GRUPO_INI, GRUPO_FIN] = [masNacimientos("ini"), masNacimientos("fin")];
// La pregunta de todo el video, la de la ficha del sitio
const PREGUNTA = guion.pregunta;
const RENGLONES_PREGUNTA = 2;
// La voz se leyó con un texto: si los datos ya darían otro, hay que volver a escribirlo y leerlo
if (
  guion.pregunta !== datos.pregunta ||
  guion.anioIni !== datos.anioPico ||
  guion.anioFin !== datos.anioUlt ||
  guion.mayor !== MAYOR.codigo ||
  guion.menor !== MENOR.codigo ||
  guion.cuatro.join(",") !== CUATRO.join(",") ||
  guion.piso !== PISO ||
  guion.grupoIni !== GRUPO_INI.nombre ||
  guion.grupoFin !== GRUPO_FIN.nombre
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-natalidad-ganchos.mjs y volver a leer la voz");
}

// ─── Los momentos: cada parte entra con su palabra, buscada dentro de su frase ──────────────────────────────

// "¿Cuántos" → "cuántos", "2024," → "2024" (como cue() de natalidad40/tiempos.ts)
const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[¿¡"]+|[.,;:?!"]+$/g, "");
const PALABRAS_VOZ = VOZ.palabras.palabras;
// La voz tiene que ser la lectura de este texto, palabra por palabra
const ESCRITAS = guion.frases.flatMap((fr) => fr.texto.split(/\s+/));
if (ESCRITAS.length !== PALABRAS_VOZ.length || ESCRITAS.some((p, i) => normal(p) !== normal(PALABRAS_VOZ[i].texto))) {
  throw new Error("La voz no es la lectura de guiones/natalidad-ganchos-voz.md: volver a leerla");
}
// Dónde empieza y termina cada frase ("pais.cifras") entre las palabras de la voz
const RANGOS = new Map<string, [number, number]>();
guion.frases.reduce((desde, fr) => {
  const hasta = desde + fr.texto.split(/\s+/).length;
  RANGOS.set(`${fr.parte}.${fr.id}`, [desde, hasta]);
  return hasta;
}, 0);
// El cuadro en que empieza la `vez`-ésima aparición de `palabra` dentro de la frase. Si no está, el video no se arma.
const cue = (frase: string, palabra: string, vez = 1) => {
  const rango = RANGOS.get(frase);
  if (!rango) throw new Error(`No hay frase ${frase}`);
  const lugares: number[] = [];
  for (let i = rango[0]; i < rango[1]; i++) if (normal(PALABRAS_VOZ[i].texto) === normal(palabra)) lugares.push(i);
  if (lugares.length < vez) throw new Error(`"${palabra}" no aparece ${vez} veces en la frase ${frase} de la voz`);
  return Math.round((PALABRAS_VOZ[lugares[vez - 1]].inicioMs / 1000) * FPS);
};
const enPregunta = (frase: string, pregunta: string) => pregunta.split(" ").map((p) => cue(frase, p));
const primera = (s: string) => s.split(" ")[0];

const ROTULOS = CUATRO.map((c) => cue("provincias.mayores", primera(nombreDe(c))));
// El foco espera a "Tierra" (la frase de Tierra del Fuego) y a que el último rótulo se vea entero 1,2 s (entra en 34)
const FOCO = Math.max(cue("provincias.mayor", "Tierra"), ROTULOS[ROTULOS.length - 1] + 34 + 36);
// Las partes cambian en el borde de una pose: el corte al mapa gris es el de T15, y va en la pose de "mapa"
const inicioDePose = (n: number) => Math.ceil((n * FPS) / 12);
const CORTE_MAPA = inicioDePose(pose(cue("pais.lazo", "mapa"), FPS));
const C = {
  // 1. El país
  titulo: enPregunta("pais.pregunta", PREGUNTA),
  argentina: cue("pais.pregunta", "Argentina"),
  // la respuesta, en pantalla desde "Casi" (pedido del autor del 15/12/2026: los primeros 4,5 s no tenían nada)
  casi: cue("pais.pregunta", "Casi"),
  mitad: cue("pais.pregunta", "mitad"),
  anioIni: cue("pais.cifras", String(datos.anioPico)),
  pico: cue("pais.cifras", String(Math.round(datos.pico / 1000))), // "777 mil": en pantalla va la cifra exacta
  anioFin: cue("pais.cifras", String(datos.anioUlt)),
  ult: cue("pais.cifras", String(Math.round(datos.nUlt / 1000))),
  // "Por cada 10 bebés...": la cámara se acerca a la hoja, y la caja del cambio entra con "5"
  diez: cue("pais.diez", "Por"),
  baja: cue("pais.diez", "5"),
  lazoPais: cue("pais.lazo", "Pero"),
  // 2. Las jurisdicciones: el corte al mapa gris en "mapa", los límites con "Contando" y el color con "cayó"
  corteProvincias: CORTE_MAPA,
  // los límites se dibujan con "nacidos": con "Contando", el mapa todavía se aleja (voz del 16/12/2026)
  bordes: cue("provincias.todas", "nacidos"),
  color: cue("provincias.todas", "cayó"),
  todas: cue("provincias.todas", "jurisdicciones"),
  rotulos: ROTULOS,
  foco: FOCO,
  // la fila de 2014 del detalle entra después de su nombre y su unidad (foco + 12 y + 15)
  ini: Math.max(cue("provincias.mayor", tasa(MAYOR.ini)), FOCO + 18),
  fin: cue("provincias.mayor", tasa(MAYOR.fin)),
  caida: cue("provincias.mayor", pct(Math.abs(MAYOR.variacion))),
  // 3. La OCDE: el lazo "Afuera también nacen menos chicos, pero a otro ritmo" se dice sobre el mapa y corta en su
  // última palabra, como los otros dos lazos ("mapa" y "edades"). Antes, las líneas no tendrían qué dibujar
  ocde: cue("provincias.lazo", "ritmo"), // el corte
  paises: cue("ocde.ocde", "países"),
  ocdeCifra: cue("ocde.ocde", pct(Math.abs(datos.ocdeCaida))),
  argentinaOcde: cue("ocde.triple", "Argentina"),
  // 4. Las edades: el lazo "Y el cambio más fuerte está en las edades" corta en "edades", y el foco va a las más
  // jóvenes con "menores"
  corteEdades: cue("ocde.lazo", "edades"),
  joven: cue("edades.jovenes", "menores"),
  // 5. Entonces: la hoja sube con "en una década" y cada respuesta entra cuando la voz la dice
  corteRepaso: cue("cierre.repaso", "década"),
  repaso: [cue("cierre.repaso", "mitad"), cue("cierre.repaso", "territorio"), cue("cierre.repaso", "edad")],
  limite: cue("cierre.limite", "Estas"),
  comentarios: cue("cierre.comentarios", "vos"),
  datina: cue("cierre.datina", "Datina"),
};
// La caja de la Argentina en la OCDE entra cuando la voz la nombra
const ARGENTINA_OCDE = C.argentinaOcde;
// La flecha de baja se dibuja cuando subió la cifra de 2024 (5 cuadros después de "413")
const FLECHA = C.ult + 6;
const DIBUJO_FLECHA = 11; // "Flecha que se dibuja (A y C)": 9 a 11 cuadros
// Y todos en el orden del texto
const ORDEN = [
  ...C.titulo,
  C.argentina,
  C.casi,
  C.mitad,
  C.anioIni,
  C.pico,
  C.anioFin,
  C.ult,
  C.diez,
  C.baja,
  C.lazoPais,
  C.corteProvincias,
  C.bordes,
  C.color,
  C.todas,
  ...C.rotulos,
  C.foco,
  C.ini,
  C.fin,
  C.caida,
  C.ocde,
  C.paises,
  C.ocdeCifra,
  ARGENTINA_OCDE,
  C.corteEdades,
  C.joven,
  C.corteRepaso,
  ...C.repaso,
  C.limite,
  C.comentarios,
  C.datina,
];
if (ORDEN.some((t, i) => i > 0 && t <= ORDEN[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto: revisar cue()");
const CORTE_OCDE = C.ocde;
// El satélite del comienzo: la cámara del arranque (ArranqueSatelite) termina de alejarse antes de la primera cifra
const M_PAIS = { argentina: C.argentina, fin: CORTE_MAPA };

// ─── El zoom y el corte por coincidencia (T15) ──────────────────────────────────────────────────────────────
// Con "Por cada 10 bebés" la cámara se acerca a la hoja de la Argentina (la curva de "Alejarse para revelar (C)" al revés,
// 48 cuadros), tan cerca como entra entera debajo del encabezado. Cuatro poses antes de "mapa" se aleja con la escala de
// T15 (AVANCE) alrededor del único punto que no se mueve en ese camino, corta seco al mapa gris en la pose más rápida, y
// el mapa sigue alejándose con la misma cámara hasta quedar en su lugar
const ACERCA = { cuadros: 48, curva: Easing.bezier(0.6, 0, 0.3, 1) };
const ALEJA_MAPA = {
  desde: inicioDePose(pose(CORTE_MAPA, FPS) - POSE_CORTE),
  hasta: inicioDePose(pose(CORTE_MAPA, FPS) - POSE_CORTE + AVANCE.length - 1),
};
const avanceAlMapa = (f: number) => {
  const n = pose(f, FPS) - pose(ALEJA_MAPA.desde, FPS);
  return n < 0 ? 0 : n >= AVANCE.length ? 1 : AVANCE[n];
};
if (pose(CORTE_MAPA - 1, FPS) === pose(CORTE_MAPA, FPS)) throw new Error("El corte al mapa tiene que caer en el borde de una pose");
if (C.diez + ACERCA.cuadros > ALEJA_MAPA.desde) throw new Error("La cámara no llega a la hoja antes de alejarse al mapa");
// la caja del cambio se barre en 18 cuadros y se ve entera 1,2 s antes de que la cámara se aleje y se la lleve el corte
if (C.baja + 18 + 36 > ALEJA_MAPA.desde) throw new Error("La caja del país no se ve entera 1,2 s antes de que la cámara se aleje");
if (FLECHA + DIBUJO_FLECHA > C.diez) throw new Error("La flecha no termina de dibujarse antes de que la cámara se acerque");
if (ALEJA_MAPA.hasta > C.bordes) throw new Error("El mapa no termina de alejarse antes de que se dibujen los límites");
const CORTE_EDADES = C.corteEdades;
// Cada caja se ve entera (18 cuadros después de su momento) 1,2 s antes del corte que la saca
if (ARGENTINA_OCDE + 18 + 36 > CORTE_EDADES) throw new Error("La caja de la Argentina en la OCDE no se ve entera 1,2 s antes del corte a las edades");
// la cámara llega a las más jóvenes en 48 cuadros, y su fila se ve 1,2 s antes de la hoja de Entonces
if (C.joven + 48 + 36 > C.corteRepaso) throw new Error("El foco en las más jóvenes no se ve 1,2 s antes de la hoja de Entonces");
if (C.comentarios + 10 + 36 > C.datina) throw new Error("Los comentarios no se ven enteros 1,2 s antes del cierre");
// La hoja de Entonces tapa las edades en 14 cuadros, como la del petróleo
const DURACION_HOJA = 14;
if (C.corteRepaso + DURACION_HOJA > C.repaso[0]) throw new Error("La primera respuesta entra antes de que la hoja tape las edades");

const himnoDesde = duracionVoz(VOZ.palabras) - Math.round(HIMNO.bajoVoz * FPS);
export const DURACION_NATALIDAD_GANCHOS = Math.max(
  duracionVoz(VOZ.palabras),
  C.datina + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE),
  himnoDesde + Math.ceil(HIMNO.segundos * FPS),
);
// Para la hoja de contacto: el país, el acercamiento, el alejamiento, el corte al mapa, los rótulos, el detalle, la OCDE,
// las edades, Entonces y el cierre
export const marcasNatalidadGanchos: Marcas = {
  escenas: [0, C.diez, ALEJA_MAPA.desde, CORTE_MAPA, C.rotulos[0], C.foco, CORTE_OCDE, CORTE_EDADES, C.corteRepaso, C.comentarios],
  cierre: C.datina,
};

// Las filas de las edades: "Filas escalonadas (D)", una cada 8 cuadros desde el corte (como en NatalidadCorto): con esta
// voz, "menores" llega poco más de un segundo después del corte
const EDADES = datos.edades.map((e, i) => ({ ...e, desde: CORTE_EDADES + 4 + 8 * i }));

// Los efectos. El comentario del 13 de diciembre de 2026 pidió "un efecto de sonido cuando aparece algo, cuando escribe
// algo": los que había quedaban unos 20 dB debajo de la voz y casi no se oían. `nivel` los multiplica a todos (1 es
// como estaban). Remotion acepta volúmenes de más de 1 (probado el 13/12/2026). El limitador de masterizar.mjs no
// arregla una saturación de la mezcla de Remotion: con otro nivel, medir el pico antes de masterizar. Se suman la tecla
// en cada palabra de los títulos, el barrido de cada movimiento de cámara, el papel del detalle de Tierra del Fuego, el
// lápiz de las líneas de la OCDE.
type Efecto = { archivo: "papel" | "lapiz" | "tick-dato" | "whoosh-camara" | "tecla" | "caja"; desde: number; volumen: number };
// Cada caja con una cifra suena cuando empieza a barrerse: el autor pidió el 13/12/2026 "un sonido que llame la
// atención" cuando salen, y después de oír la marimba (caja-dato), "más llamativos". "caja" es el sonido elegido con
// `sonidoCaja`, cada uno con su volumen: a nivel 2,5, la marimba llega a unos −25 LUFS de sonoridad momentánea y los
// otros tres a unos −22 a −25 (el pop es corto y su golpe se oye más de lo que mide). El pulso de tick-dato quedaba en
// unos −33. Las cifras sin caja (las de los años en las barras) siguen con el pulso.
const SONIDOS_CAJA = { "caja-dato": 0.35, "caja-pop": 0.3, "caja-campana": 0.3, "caja-golpe": 0.3 } as const;
export type SonidoCaja = keyof typeof SONIDOS_CAJA;
// el golpe de sello, elegido por el autor el 13/12/2026 entre los cuatro
const SONIDO_CAJA: SonidoCaja = "caja-golpe";
const caja = (desde: number): Efecto => ({ archivo: "caja", desde, volumen: 1 });
const rotulo = (t0: number): Efecto[] => [
  { archivo: "lapiz", desde: t0, volumen: 0.2 }, // el borde de la provincia
  caja(t0 + 16), // la caja con la cifra (entradaRotulo la barre desde t0 + 16)
];
// elegido por el autor el 13/12/2026 entre tres mezclas: la B (1 era como estaban, 5 la más alta)
const NIVEL_EFECTOS = 2.5;
const tecleo = (tiempos: number[]): Efecto[] => tiempos.map((t) => ({ archivo: "tecla", desde: t, volumen: 0.3 }));
const efectos = (nivel: number, sonidoCaja: SonidoCaja) =>
  (
    [
    ...EFECTOS_ANTES,
    ...tecleo(C.titulo), // la pregunta se escribe una sola vez
    { archivo: "whoosh-camara", desde: C.foco, volumen: 0.3 }, // la cámara va a Tierra del Fuego
    { archivo: "papel", desde: C.foco + 12, volumen: 0.25 }, // su detalle
    { archivo: "whoosh-camara", desde: C.caida, volumen: 0.3 }, // y vuelve
    // las líneas de la OCDE: el lápiz dura 30 cuadros y la línea se dibuja en 24, pero cortarlo ahí lo terminaba en seco
    // (a los 0,8 s todavía suena a −13 dB). Se apaga solo hacia el segundo
    { archivo: "lapiz", desde: C.paises, volumen: 0.2 },
    // las cajas de las edades no suenan: seis golpes en 3,5 s le parecieron "insostenibles" al autor (13/12/2026)
    { archivo: "whoosh-camara", desde: C.joven, volumen: 0.25 }, // la cámara se acerca a las más jóvenes
    { archivo: "whoosh-camara", desde: C.diez, volumen: 0.25 }, // la cámara se acerca a la hoja de la Argentina
    { archivo: "whoosh-camara", desde: ALEJA_MAPA.desde, volumen: 0.3 }, // y se aleja hasta el corte al mapa
    { archivo: "lapiz", desde: FLECHA, volumen: 0.2 }, // la flecha de baja
    // Entonces: la hoja, el golpe de cada respuesta (se dicen de a una, a más de un segundo) y los comentarios
    { archivo: "papel", desde: C.corteRepaso, volumen: 0.3 },
    ...C.repaso.map(caja),
    { archivo: "tick-dato", desde: C.comentarios, volumen: 0.35 },
    ] satisfies Efecto[]
  ).map((e) =>
    e.archivo === "caja" ? { archivo: sonidoCaja, desde: e.desde, volumen: SONIDOS_CAJA[sonidoCaja] * nivel } : { ...e, volumen: e.volumen * nivel },
  );
// Los que tenía el video antes del comentario (las cajas, con su sonido desde el pedido del autor del 13/12/2026)
const EFECTOS_ANTES: Efecto[] = [
  caja(C.mitad), // "Casi la mitad", la respuesta del comienzo
  { archivo: "whoosh-camara", desde: 0, volumen: 0.3 }, // la cámara se aleja sobre el satélite
  { archivo: "papel", desde: C.argentina, volumen: 0.25 },
  { archivo: "tick-dato", desde: C.pico, volumen: 0.35 },
  { archivo: "tick-dato", desde: C.ult, volumen: 0.35 },
  caja(C.baja), // la caja de cuánto bajó en el país
  { archivo: "lapiz", desde: C.bordes, volumen: 0.2 },
  { archivo: "papel", desde: C.color, volumen: 0.3 },
  { archivo: "papel", desde: C.todas, volumen: 0.25 },
  ...C.rotulos.flatMap(rotulo),
  { archivo: "papel", desde: C.foco, volumen: 0.3 },
  { archivo: "tick-dato", desde: C.ini, volumen: 0.4 },
  { archivo: "tick-dato", desde: C.fin, volumen: 0.4 },
  { archivo: "papel", desde: CORTE_OCDE, volumen: 0.3 },
  caja(C.ocdeCifra),
  // la de la Argentina, ahora que la voz la dice aparte, a más de un segundo de la de la OCDE
  caja(ARGENTINA_OCDE),
  { archivo: "papel", desde: CORTE_EDADES, volumen: 0.3 },
];

// ─── Piezas de este video ────────────────────────────────────────────────────────────────────────────────────

// "Asentamiento después de un corte (C)": lo nuevo sube 0,03 H y aparece en 15 cuadros, ease-out
const Asienta: React.FC<{ f: number; desde: number; children: React.ReactNode }> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 15, Easing.out(Easing.cubic));
  return <AbsoluteFill style={k < 1 ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` } : undefined}>{children}</AbsoluteFill>;
};

// Una cifra en su caja de sol, que se barre como la de los rótulos del mapa (sin posición propia: va donde la pongan)
// `renglones`: los del nombre, que sube desde abajo de su propio alto (con 1,3 em por renglón, el de dos renglones se
// veía antes de tiempo)
const CifraEnCaja: React.FC<{ L: number; t0: number; f: number; nombre?: React.ReactNode; renglones?: number; cifra: string; escala?: number }> = ({
  L,
  t0,
  f,
  nombre,
  renglones = 1,
  cifra,
  escala = 0.9,
}) => {
  const e = entradaRotulo(f, t0);
  return (
    <div>
      {nombre ? (
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L * escala, lineHeight: 1.15, color: TINTA, whiteSpace: "nowrap", clipPath: e.nombre < 1 ? "inset(0 -20% 0 -20%)" : undefined }}>
          <span style={{ position: "relative", top: `${(1 - e.nombre) * 1.3 * renglones}em` }}>{nombre}</span>
        </div>
      ) : null}
      <div
        style={{
          fontFamily: ANTON,
          fontSize: 0.05 * L * escala,
          lineHeight: 1.05,
          color: TINTA,
          background: DATINA.sol,
          padding: `0 ${0.008 * L}px`,
          display: "inline-block",
          marginTop: 0.003 * L,
          clipPath: e.caja < 1 ? `inset(0 ${(1 - Math.max(0, e.caja)) * 100}% 0 0)` : undefined,
        }}
      >
        <span style={{ opacity: e.texto }}>{cifra}</span>
      </div>
    </div>
  );
};

// 1. Los nacimientos del país, en el lugar de la referencia del mapa (que todavía no está), y cuánto bajaron. Con
// letras más grandes que las de DetalleAnios, unas 1,4 a 1,5 veces: el autor pidió el 13/12/2026 agrandarlas ("queda
// pequeñísimo"). Al costado de la cifra no quedaba lugar para la barra, así que cada barra va debajo de su año y su
// cifra, a todo el ancho, y el bloque crece hacia abajo, sobre el mar: a la izquierda está la costa (x ≈ 500 hasta
// y ≈ 1100) y más abajo, las Malvinas (hasta x ≈ 445). La hoja de papel la pone ArranqueSatelite (ALTO_HOJA_DETALLE).
const LETRA_DETALLE = { nombre: 0.036, unidad: 0.026, anio: 0.033, cifra: 0.063, caja: 1.4 };
// La flecha de baja (pedido del autor del 15/12/2026, "que llame la atención"; eligió la curva): del final de la barra
// de 2014 al final de la de 2024, en el color del borde del sol. Va adentro de la fila de 2024: su 0 es el comienzo de
// la fila, la barra de 2024 queda a la altura de la cifra más 0,011 H y la de 2014, 0,029 H más arriba de la fila (el
// margen de 0,01 H y media barra). Se dibuja de la cola a la punta en 10 cuadros
const FlechaBaja: React.FC<{ f: number; ancho: number; L: number; W: number; H: number }> = ({ f, ancho, L, W, H }) => {
  const k = tramo(f, FLECHA, DIBUJO_FLECHA, Easing.inOut(Easing.quad));
  if (k <= 0) return null;
  const alto = LETRA_DETALLE.cifra * L * 1.05;
  // de papel (16/12/2026): sale del final de la barra de 2014, da la vuelta por afuera de la hoja y llega derecho, a la
  // altura de la barra de 2024, con la punta a 0,012 W de su final
  const grosor = 0.012 * H;
  const y2 = alto + 0.011 * H;
  const fin2024 = (ancho * datos.nUlt) / datos.pico;
  const base: [number, number] = [fin2024 + 0.012 * W + 2.3 * grosor, y2];
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <FlechaPapel
        id="flecha-baja"
        c={[
          [ancho + 0.012 * W, -0.018 * H],
          [ancho + 0.085 * W, -0.01 * H],
          [ancho + 0.06 * W, y2],
          base,
        ]}
        grosor={grosor}
        color={SOL.borde}
        k={k}
      />
    </svg>
  );
};

// La respuesta del comienzo: "Casi la mitad / que hace 10 años", el texto de la voz (lo controla el guion, que frena si
// la cifra ya no es "casi la mitad"). Va en un recorte de papel debajo de la hoja del título, a la izquierda, sobre Bolivia
// y el Pacífico (no tapa la Argentina), con la caja de sol que se barre cuando la voz dice "mitad". Va dentro de la cámara
// del país: cuando la cámara se acerca a la hoja de la Argentina, sale por arriba a la izquierda, debajo de la hoja del
// título, sin otra salida
const RESPUESTA = guion.frases[0].texto.split("? ")[1]?.replace(/\.$/, "").split(/ (?=que )/) ?? [];
if (guion.frases[0].id !== "pregunta" || RESPUESTA.length !== 2) throw new Error("La primera frase no es la pregunta con su respuesta: revisar la respuesta del comienzo");
const RECORTE = [1.08, 1.03, 1]; // se asienta en tres poses, como las hojas
const Respuesta: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  // el papel entra apenas antes de que la caja se barra (entradaRotulo la barre desde unos 15 cuadros después de t0)
  const desde = C.mitad - 4;
  if (f < desde) return null;
  const n = Math.floor(((f - desde) * 12) / FPS);
  const margen = 0.016 * L;
  const top = z.top - 0.025 * L + altoHojaTitulo(W, H) * L + 0.014 * H;
  return (
    <div
      style={{
        position: "absolute",
        left: z.left - 0.01 * L,
        top,
        padding: `${margen * 0.7}px ${margen}px ${margen}px`,
        background: PAPEL,
        boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
        rotate: "1.2deg",
        scale: n < RECORTE.length - 1 ? String(RECORTE[n]) : undefined,
      }}
    >
      <CifraEnCaja L={L} f={f} t0={C.mitad - 16} cifra={RESPUESTA[0]} escala={1.15} />
      <div style={{ marginTop: 0.006 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.028 * L, lineHeight: 1.2, color: GRIS, opacity: tramo(f, C.mitad + 6, 8, Easing.out(Easing.cubic)) }}>
        {RESPUESTA[1]}
      </div>
    </div>
  );
};

const DetallePais: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const { fps } = useVideoConfig();
  // se va con el corte al mapa gris (va adentro de la cámara, en la rama del satélite)
  const ancho = W - z.right - referencia.x;
  const filas = [
    { anio: datos.anioPico, valor: datos.pico, texto: n0(datos.pico), desde: C.anioIni, cifraDesde: C.pico, color: ANTES },
    { anio: datos.anioUlt, valor: datos.nUlt, texto: n0(datos.nUlt), desde: C.anioFin, cifraDesde: C.ult, color: AHORA },
  ];
  const mayor = Math.max(...filas.map((fila) => fila.valor));
  return (
    <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: ancho }}>
      <Bajada f={f} desde={C.argentina} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.nombre * L, lineHeight: 1.2, color: TINTA }}>
        Argentina
      </Bajada>
      <Bajada f={f} desde={C.argentina + 3} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA_DETALLE.unidad * L, lineHeight: 1.25, color: GRIS }}>
        nacimientos registrados
      </Bajada>
      {filas.map(({ anio, valor, texto, desde, cifraDesde, color }) => {
        // como en DetalleAnios: la fila entra en `desde`, la barra crece y la cifra sube cuando la voz la dice
        const barra = barraQueCrece(f, desde, fps);
        const cifra = tramo(f, cifraDesde, 5, Easing.out(Easing.cubic));
        return (
          <div key={anio} style={{ position: "relative", marginTop: 0.01 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
            <div style={{ display: "flex", alignItems: "baseline", height: LETRA_DETALLE.cifra * L * 1.05 }}>
              <div style={{ width: 0.1 * W, fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.anio * L, color: TINTA }}>{anio}</div>
              <div
                style={{
                  fontFamily: ANTON,
                  fontSize: LETRA_DETALLE.cifra * L,
                  lineHeight: 1.05,
                  color: TINTA,
                  opacity: cifra,
                  translate: cifra < 1 ? `0px ${(1 - cifra) * 0.01 * H}px` : undefined,
                }}
              >
                {texto}
              </div>
            </div>
            <div style={{ width: ((ancho * valor) / mayor) * barra, height: 0.016 * H, marginTop: 0.003 * H, background: color }} />
            {anio === datos.anioUlt ? <FlechaBaja f={f} ancho={ancho} L={L} W={W} H={H} /> : null}
          </div>
        );
      })}
      <div style={{ marginTop: 0.016 * L }}>
        {/* la caja se barre cuando la voz dice "5". El nombre va en dos renglones: en uno no entra con esta letra */}
        <CifraEnCaja
          L={L}
          f={f}
          t0={C.baja - 16}
          nombre={
            <>
              Cuánto cayó
              <br />
              en {datos.anioUlt - datos.anioPico} años
            </>
          }
          renglones={2}
          cifra={variacion(datos.caida)}
          escala={LETRA_DETALLE.caja}
        />
      </div>
    </div>
  );
};

// 2. El detalle de la que más bajó, como en NatalidadProvincias: en el lugar de la referencia, que se va con el foco
const DetalleMayor: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, z, rotulos, referencia } = useMapaGris(CUATRO);
  const abajo = Math.min(...rotulos.filter((r) => r.y > referencia.y).map((r) => r.y)) - 0.045 * H;
  if (referencia.y + 0.13 * H > abajo) throw new Error("El detalle no entra entre la referencia y el rótulo de abajo");
  return (
    <DetalleAnios
      f={f}
      x={referencia.x}
      y={referencia.y}
      ancho={W - z.right - referencia.x}
      nombre={MAYOR.nombre}
      unidad={datos.natalidadUnidad}
      desde={C.foco + 12}
      desdeUnidad={C.foco + 15}
      cifraAncho={0.1 * W}
      filas={[
        { anio: datos.anioPico, valor: MAYOR.ini, texto: tasa(MAYOR.ini), desde: C.ini, color: ANTES },
        { anio: datos.anioUlt, valor: MAYOR.fin, texto: tasa(MAYOR.fin), desde: C.fin, color: AHORA },
      ]}
    />
  );
};

// La cámara del país: se acerca a la hoja de la Argentina con "Por cada 10 bebés" y se aleja con T15 hasta el país
// entero (ver ACERCA y ALEJA_MAPA). La hoja de papel la pone ArranqueSatelite: el mismo lugar y el mismo tamaño
const useCamaraPais = (f: number): React.CSSProperties => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const hoja = { x: referencia.x - 0.025 * W, y: referencia.y - 0.018 * H, ancho: W - z.right - referencia.x + 0.052 * W, alto: ALTO_HOJA_DETALLE * H };
  const arriba = finEncabezado("pais", W, H) + 0.03 * L;
  const abajo = H - z.bottom;
  const medio = { x: W / 2, y: (arriba + abajo) / 2 };
  const centroHoja = { x: hoja.x + hoja.ancho / 2, y: hoja.y + hoja.alto / 2 };
  const cerca = Math.min((0.94 * W) / hoja.ancho, (abajo - arriba) / hoja.alto);
  if (cerca < 1.3) throw new Error("La hoja no entra más grande debajo del encabezado");
  const k = tramo(Math.min(f, ALEJA_MAPA.desde), C.diez, ACERCA.cuadros, ACERCA.curva);
  if (k <= 0) return {};
  const c = { s: 1 + (cerca - 1) * k, x: medio.x + (centroHoja.x - medio.x) * k, y: medio.y + (centroHoja.y - medio.y) * k };
  const tx = Math.min(0, Math.max(W - W * c.s, medio.x - c.x * c.s));
  const ty = Math.min(0, Math.max(H - H * c.s, medio.y - c.y * c.s));
  if (f >= ALEJA_MAPA.desde) {
    const a = avanceAlMapa(f);
    if (a >= 1) return {};
    const s = c.s ** (1 - a);
    // el punto que queda quieto: translate(p · (1 − s)) scale(s) va de la hoja (s = c.s) al cuadro entero (s = 1)
    const [px, py] = [tx / (1 - c.s), ty / (1 - c.s)];
    return { transform: `translate(${px * (1 - s)}px, ${py * (1 - s)}px) scale(${s})`, transformOrigin: "0 0" };
  }
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.s})`, transformOrigin: "0 0" };
};
const CamaraPais: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => <AbsoluteFill style={useCamaraPais(f)}>{children}</AbsoluteFill>;
// El mapa gris va con la misma cámara desde el corte hasta que termina de alejarse. Mientras está agrandado pasa por
// debajo de la pregunta: arriba se desvanece antes de llegar a ella. La máscara va en una capa que no se mueve
const CamaraAlMapa: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const { height: H } = useVideoConfig();
  const estilo = useCamaraPais(f);
  if (f < CORTE_MAPA || avanceAlMapa(f) >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const mascara = `linear-gradient(to bottom, transparent ${0.27 * H}px, #000 ${0.33 * H}px)`;
  return (
    <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
      <AbsoluteFill style={estilo}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// La cámara va a Tierra del Fuego y vuelve (comentario del 13 de diciembre de 2026: "que la cámara se desplace a Tierra
// del Fuego, después se vaya hacia afuera"). Se acerca cuando la voz empieza su frase con las cifras ("pasó", el momento
// del foco) y se aleja cuando dice cuánto bajó, para que "la baja más grande de las 24" se diga con el país entero a la
// vista. La guía no mide un acercamiento a un detalle: va "Alejarse para revelar (C)" al revés, con su curva y 48
// cuadros, y la escala se eligió mirando los cuadros (la guía mide hasta 3,3 en "Alejarse desde dentro de un país (E)").
// Se mueve el mapa. Los rótulos se apagan en el primer 40% del camino (se agrandarían con el mapa y taparían el detalle) y
// vuelven en el último 40% de la vuelta, cuando la voz dice la cifra. El título, la firma y el detalle quedan quietos, y
// arriba el mapa se desvanece antes de llegar al título.
const CAMARA = { escala: 2.6, x: 0.3, y: 0.76, cuadros: 48, curva: Easing.bezier(0.6, 0, 0.3, 1) };
// de 0 (el país entero) a 1 (Tierra del Fuego)
const camaraTierra = (f: number) => tramo(f, C.foco, CAMARA.cuadros, CAMARA.curva) - tramo(f, C.caida, CAMARA.cuadros, CAMARA.curva);
const luzRotulosTierra = (f: number) => interpolate(camaraTierra(f), [0, 0.4], [1, 0], clamp);
if (C.foco + CAMARA.cuadros > C.caida || C.caida + CAMARA.cuadros + 36 > CORTE_OCDE) throw new Error("La cámara no llega a ir y volver de Tierra del Fuego antes del corte");
const CamaraTierra: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const { W, H, rotulos } = useMapaGris(CUATRO);
  const tdf = rotulos.find((r) => r.codigo === MAYOR.codigo);
  if (!tdf) throw new Error("Falta el rótulo de la que más bajó");
  const k = camaraTierra(f);
  if (k <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const [px, py] = tdf.punto;
  // la máscara va en una capa que no se mueve: si fuera en la que se agranda, se agrandaría con ella
  const mascara = `linear-gradient(to bottom, transparent ${0.27 * H}px, #000 ${0.33 * H}px)`;
  return (
    <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
      <AbsoluteFill style={{ transformOrigin: `${px}px ${py}px`, translate: `${(CAMARA.x * W - px) * k}px ${(CAMARA.y * H - py) * k}px`, scale: String(1 + (CAMARA.escala - 1) * k) }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3. La OCDE: cuánto cambiaron los nacimientos desde 2014, año por año, en la Argentina y en la OCDE. Las dos líneas se
// dibujan juntas, de 2014 a 2024, en 24 cuadros con Easing.inOut(Easing.quad), como las de Natalidad40, y la cifra de
// cada una entra en una caja cuando la voz la dice: la de la Argentina en sol y la de la OCDE en violeta, el color que el
// sitio le da solo a ella.
const SERIE = datos.serie.filter((s) => s.anio >= datos.anioPico && s.anio <= datos.anioUlt);
const BASE = SERIE[0];
const CAMBIO = {
  argentina: SERIE.map((s) => s.nacimientos / BASE.nacimientos - 1),
  ocde: SERIE.map((s) => (s.idxOcde ?? NaN) / (BASE.idxOcde ?? NaN) - 1),
};
if (ARGENTINA_OCDE < C.ocdeCifra + 30) throw new Error("Las cajas de la OCDE y de la Argentina suenan tan seguidas que se oyen como una serie");
// Las líneas terminan en las cifras que dice la voz
if (pct(Math.abs(CAMBIO.argentina.at(-1)! * 100)) !== pct(Math.abs(datos.caida)) || pct(Math.abs(CAMBIO.ocde.at(-1)! * 100)) !== pct(Math.abs(datos.ocdeCaida))) {
  throw new Error("La serie de la OCDE o la del país no terminan en las cifras de la voz");
}
const EJE = Math.ceil(Math.abs(datos.caida) / 10) * 10; // de 0% a −50%
const DIBUJO_LINEA = 24;

const EscenaOcde: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left + 0.11 * W;
  const der = W - z.right - 0.27 * W;
  // el gráfico ocupa lo que queda entre el título y la zona de abajo
  const arriba = 0.37 * H;
  const abajo = 0.77 * H;
  if (abajo + 0.05 * H > H - z.bottom) throw new Error("El gráfico de la OCDE no deja lugar a los años sobre la zona de abajo");
  const x = (i: number) => izq + (i / (SERIE.length - 1)) * (der - izq);
  const y = (cambio: number) => arriba + ((-cambio * 100) / EJE) * (abajo - arriba);
  // hasta dónde llegó la línea, en años: 0 en 2014 y SERIE.length − 1 en 2024
  const avance = tramo(f, C.paises, DIBUJO_LINEA, Easing.inOut(Easing.quad)) * (SERIE.length - 1);
  const linea = (valores: number[]) => {
    const puntos = valores.map((v, i) => [x(i), y(v)] as const);
    let d = `M ${puntos[0][0]} ${puntos[0][1]}`;
    for (let i = 1; i < puntos.length; i++) {
      const k = Math.min(1, avance - (i - 1));
      if (k <= 0) break;
      const [x0, y0] = puntos[i - 1];
      const [x1, y1] = puntos[i];
      d += ` L ${x0 + (x1 - x0) * k} ${y0 + (y1 - y0) * k}`;
    }
    return d;
  };
  const finLinea = C.paises + DIBUJO_LINEA;
  const punto = tramo(f, finLinea, 9, Easing.out(Easing.exp));
  const marcas = Array.from({ length: EJE / 10 + 1 }, (_, i) => -i * 10);
  const anios = [0, Math.round((SERIE.length - 1) / 2), SERIE.length - 1];
  const ejes = tramo(f, CORTE_OCDE, 10, Easing.out(Easing.quad));
  const series = [
    { clave: "ocde" as const, nombre: "OCDE", color: OCDE, grosor: 0.005 * L, t0: C.ocdeCifra - 16, cifra: variacion(datos.ocdeCaida), caja: { fondo: OCDE, tinta: PAPEL } },
    { clave: "argentina" as const, nombre: "Argentina", color: AHORA, grosor: 0.006 * L, t0: ARGENTINA_OCDE - 16, cifra: variacion(datos.caida), caja: undefined },
  ];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", opacity: ejes }}>
        {marcas.map((m) => (
          <line key={m} x1={izq} x2={der} y1={y(m / 100)} y2={y(m / 100)} stroke={FANTASMA} strokeOpacity={m === 0 ? 0.9 : 0.45} strokeWidth={m === 0 ? 0.0022 * L : 0.0012 * L} />
        ))}
      </svg>
      {marcas.map((m) => (
        <div key={m} style={{ position: "absolute", left: izq - 0.12 * W, width: 0.1 * W, top: y(m / 100), translate: "0 -50%", textAlign: "right", fontFamily: COURIER, fontSize: 0.02 * L, color: GRIS, opacity: ejes }}>
          {m === 0 ? pct(0) : variacion(m)}
        </div>
      ))}
      {anios.map((i) => (
        <div key={i} style={{ position: "absolute", left: x(i), top: abajo + 0.012 * H, translate: "-50% 0", fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: TINTA, opacity: ejes }}>
          {SERIE[i].anio}
        </div>
      ))}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {series.map((s) => (
          <g key={s.clave}>
            <path d={linea(CAMBIO[s.clave])} fill="none" stroke={s.color} strokeWidth={s.grosor} strokeLinejoin="round" strokeLinecap="round" />
            {punto > 0 ? <circle cx={x(SERIE.length - 1)} cy={y(CAMBIO[s.clave].at(-1)!)} r={0.009 * L * punto} fill={s.color} stroke={PAPEL} strokeWidth={0.003 * L} /> : null}
          </g>
        ))}
      </svg>
      {series.map((s) => (
        <Dato key={s.clave} L={L} x={der + 0.03 * W} y={y(CAMBIO[s.clave].at(-1)!)} nombre={s.nombre} cifra={s.cifra} escala={0.9} entrada={entradaRotulo(f, s.t0)} caja={s.caja} />
      ))}
    </AbsoluteFill>
  );
};

// El foco de las edades (comentario del 13 de diciembre de 2026: "que el resto pierda foco, enfoques puntualmente en
// eso"). Con "y más cuanto más baja la edad" queda encendida la fila del grupo que más bajó, con "el grupo con más
// nacimientos" vuelven todas, y cuando la voz nombra cada grupo queda encendida su barra de ese año. Lo demás baja al 35%
// en 12 cuadros, lineal: el "Foco (E)" del mapa. La leyenda de los colores no se apaga.
type FocoEdad = { desde: number; fila?: number; anio?: "ini" | "fin" };
const MAS_BAJO = EDADES.reduce((a, e, i) => (e.variacion < EDADES[a].variacion ? i : a), 0);
// Con esta voz, solo las más jóvenes: "Entre los menores de 20"
const FOCOS_EDAD: FocoEdad[] = [{ desde: C.joven, fila: MAS_BAJO }];
if (FOCOS_EDAD.some((foco, i) => i > 0 && foco.desde < FOCOS_EDAD[i - 1].desde + 12)) throw new Error("Un foco de las edades empieza antes de que termine el anterior");
// Con esta voz las últimas filas todavía entran cuando empieza el foco en las más jóvenes: cada una se apaga recién
// cuando terminó su nombre (8 poses), y la que no llegaría a apagarse antes de que vuelvan todas queda encendida
const desdeFoco = (foco: FocoEdad, i: number, fila: number) => {
  if (i > 0) return foco.desde;
  const desde = Math.max(foco.desde, EDADES[fila].desde + 20);
  const siguiente = FOCOS_EDAD[1]?.desde ?? Infinity;
  return desde + 12 > siguiente ? null : desde;
};
const luzEdad = (f: number, fila: number, parte: "nombre" | "ini" | "fin" | "caja") =>
  FOCOS_EDAD.reduce((luz, foco, i) => {
    const desde = desdeFoco(foco, i, fila);
    const k = desde === null ? 0 : tramo(f, desde, 12, (t) => t);
    if (k <= 0) return luz;
    const encendida = foco.fila === undefined || (foco.fila === fila && (!foco.anio || parte === "nombre" || parte === foco.anio));
    return luz + ((encendida ? 1 : 0.35) - luz) * k;
  }, 1);
// Y la cámara se acerca a la fila encendida desde "y más cuanto": "Alejarse para revelar (C)" al revés, con su curva y
// 48 cuadros, hasta 1,12, lo más que deja la zona de la derecha (las filas ya ocupan todo el ancho). El borde izquierdo
// no se mueve, y la cámara pasa de fila en fila con el "Paneo o subida corta (C)", 24 cuadros con la misma curva.
const ACERCA_EDADES = 1.12;

// 4. Las edades: una fila por grupo con la barra de 2014 y la de 2024 (los nacimientos registrados de cada año) y, en
// su caja, cuánto bajaron. Los dos grupos con más nacimientos se marcan con un borde de tinta y su aclaración.
const EscenaEdades: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const ancho = W - z.right - izq;
  const barraMax = 0.62 * ancho;
  const cajaX = izq + 0.7 * ancho;
  const leyendaY = 0.3 * H;
  const arriba = 0.345 * H;
  const paso = 0.075 * H;
  const etiqueta = 0.022 * H; // el renglón del nombre del grupo
  const alto = 0.016 * H; // cada barra
  const entre = 0.004 * H;
  if (arriba + EDADES.length * paso > H - z.bottom) throw new Error("Las filas de las edades no entran sobre la zona de abajo");
  const mayor = Math.max(...EDADES.flatMap((e) => [e.ini, e.fin]));
  const leyenda = tramo(f, CORTE_EDADES + 4, 10, Easing.out(Easing.quad));
  const muestra = (color: string, texto: number) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.008 * L, marginLeft: 0.025 * L }}>
      <span style={{ display: "inline-block", width: 0.03 * W, height: 0.012 * H, background: color }} />
      {texto}
    </span>
  );
  // la cámara: el centro de cada fila, el de la fila encendida y cuánto se acercó
  const centro = (i: number) => arriba + i * paso + etiqueta + alto + entre / 2;
  const origenY = centro(MAS_BAJO);
  const acerca = tramo(f, C.joven, 48, CAMARA.curva);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: leyendaY, width: ancho, display: "flex", justifyContent: "space-between", fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: TINTA, opacity: leyenda }}>
        <span>Edad al tener un hijo</span>
        <span>
          {muestra(ANTES, datos.anioPico)}
          {muestra(AHORA, datos.anioUlt)}
        </span>
      </div>
      <AbsoluteFill style={acerca > 0 ? { transformOrigin: `${izq}px ${origenY}px`, scale: String(1 + (ACERCA_EDADES - 1) * acerca) } : undefined}>
      {EDADES.map((e, i) => {
        const top = arriba + i * paso;
        const barras = [
          { clave: "ini" as const, valor: e.ini, color: ANTES, y: top + etiqueta },
          { clave: "fin" as const, valor: e.fin, color: AHORA, y: top + etiqueta + alto + entre },
        ];
        return (
          <React.Fragment key={e.nombre}>
            <div style={{ opacity: luzEdad(f, i, "nombre") }}>
              <Bajada f={f} desde={e.desde} L={L} H={H} style={{ position: "absolute", left: izq, top, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, lineHeight: 1, color: TINTA, whiteSpace: "nowrap" }}>
                {e.nombre} años
              </Bajada>
            </div>
            {barras.map((b) => {
              const largo = (barraMax * b.valor) / mayor;
              return (
                <div key={b.clave} style={{ opacity: luzEdad(f, i, b.clave) }}>
                  <div style={{ position: "absolute", left: izq, top: b.y, width: largo * barraQueCrece(f, e.desde + (b.clave === "fin" ? 3 : 0), fps), height: alto, background: b.color }} />
                </div>
              );
            })}
            <div style={{ position: "absolute", left: cajaX, top: top + etiqueta + alto + entre / 2, translate: "0 -50%", opacity: luzEdad(f, i, "caja") }}>
              {/* la caja se barre cuando la barra de 2024 ya creció */}
              <CifraEnCaja L={L} f={f} t0={e.desde + 4} cifra={variacion(e.variacion)} escala={0.8} />
            </div>
          </React.Fragment>
        );
      })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── El encabezado: la pregunta fija, el nombre de la parte y su fuente ─────────────────────────────────────

// Cada parte dice su medida en su fuente
const FUENTES = {
  pais: `Nacimientos registrados en la Argentina, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  provincias: fuenteGris,
  ocde: `Nacimientos por año, cambio desde ${datos.anioPico}, ${datos.anioPico} a ${datos.anioUlt}. Fuentes: ${datos.natalidadFuente} y, para la OCDE, Banco Mundial`,
  edades: `Nacimientos registrados según la edad al tener un hijo, ${datos.anioPico} y ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  // Entonces ya no tiene la respuesta de la OCDE
  repaso: `Nacimientos, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}`,
};
const ETAPAS = { pais: "El país", provincias: "Las jurisdicciones", ocde: "La OCDE", edades: "Las edades", repaso: "Entonces" };
type Parte = keyof typeof ETAPAS;
const LETRA_ETAPA = 0.032;
const LETRA_FUENTE = 0.025;
// El ancho del encabezado, como el de EncabezadoAnimado (a la derecha queda la firma)
const anchoEncabezado = (W: number, H: number) => {
  const z = zona(W, H);
  return W - z.left - z.right - 0.17 * W;
};
const bajoPregunta = (W: number, H: number) => finPregunta(RENGLONES_PREGUNTA, false, W, H) + 0.012 * Math.min(W, H);
// Dónde termina el encabezado de cada parte: la pregunta, el nombre de la parte y la fuente
const finEncabezado = (parte: Parte, W: number, H: number) => {
  const L = Math.min(W, H);
  return bajoPregunta(W, H) + LETRA_ETAPA * L * 1.2 + 0.008 * L + renglones(FUENTES[parte], LETRA_FUENTE * L, anchoEncabezado(W, H)) * LETRA_FUENTE * L * 1.3;
};
// El encabezado no puede bajar más que lo más alto de cada escena: la leyenda de las edades (0,3 H), el mapa que se
// desvanece arriba cuando la cámara va a Tierra del Fuego (desde 0,27 H) y el gráfico de la OCDE (0,37 H)
const TOPE_ENCABEZADO = { pais: 0.3, provincias: 0.27, ocde: 0.33, edades: 0.29, repaso: 1 };

// El nombre de la parte y su fuente, debajo de la pregunta: entran con cada corte
const Subtitulo: React.FC<{ f: number; parte: Parte; desde: number }> = ({ f, parte, desde }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  if (finEncabezado(parte, W, H) > TOPE_ENCABEZADO[parte] * H) throw new Error(`El encabezado de ${parte} baja demasiado: tapa lo de abajo`);
  return (
    <div style={{ position: "absolute", left: z.left, top: bajoPregunta(W, H), width: anchoEncabezado(W, H) }}>
      <Bajada f={f} desde={desde} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_ETAPA * L, lineHeight: 1.2, color: TINTA }}>
        {ETAPAS[parte]}
      </Bajada>
      <Bajada f={f} desde={desde + 3} L={L} H={H} style={{ marginTop: 0.008 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA_FUENTE * L, lineHeight: 1.3, color: GRIS }}>
        {FUENTES[parte]}
      </Bajada>
    </div>
  );
};
// La hoja del título sobre el satélite tapa todo el encabezado del país, con el mismo margen de papel arriba y abajo
const altoHojaTitulo = (W: number, H: number) => {
  const L = Math.min(W, H);
  const z = zona(W, H);
  return (finEncabezado("pais", W, H) + 0.025 * L - (z.top - 0.025 * L)) / L;
};

// ─── 5. Entonces: las cuatro respuestas, el límite y los comentarios ─────────────────────────────────────────

// Una hoja sube y tapa las edades. Cada respuesta, en el orden en que la dice la voz, con su cifra en la caja de sol y
// su aclaración. Las cifras salen de los datos: "casi a la mitad" y "casi el triple" los controla el guion
const RESPUESTAS = [
  { nombre: "En el país", cifra: variacion(datos.caida), nota: `de ${n0(datos.pico)} nacimientos en ${datos.anioPico} a ${n0(datos.nUlt)} en ${datos.anioUlt}` },
  // sin repetir palabras entre las respuestas (pedido del autor del 16/12/2026)
  { nombre: "En las jurisdicciones", cifra: `${n0(FILAS.length)} de ${n0(FILAS.length)}`, nota: `de ${variacion(MENOR.variacion)} en ${MENOR.nombre} a ${variacion(MAYOR.variacion)} en ${MAYOR.nombre}, en ${datos.natalidadUnidad}` },
  { nombre: "En las edades", cifra: "Todos los grupos", nota: `más con ${EDADES[MAS_BAJO].nombre.toLowerCase()} años: ${variacion(EDADES[MAS_BAJO].variacion)}` },
];
if (RESPUESTAS.length !== C.repaso.length) throw new Error("Cada respuesta necesita su momento en la voz");
if (MAS_BAJO !== 0) throw new Error("El grupo que más cayó no es el más joven: reescribir la voz");
// El límite y la pregunta para los comentarios, como los dice la voz (la pregunta y el pedido, cada uno en su renglón)
const fraseDe = (parte: string, id: string) => {
  const fr = guion.frases.find((x) => x.parte === parte && x.id === id);
  if (!fr) throw new Error(`Falta la frase ${parte}.${id}`);
  return fr.texto;
};
const LIMITE = fraseDe("cierre", "limite");
const COMENTARIOS = fraseDe("cierre", "comentarios")
  .replace(/\.$/, "")
  .split(/(?<=\?) /);
if (COMENTARIOS.length !== 2) throw new Error("La frase de los comentarios no es una pregunta y un pedido");
const ESCALA_RESPUESTA = 1.15;
const EscenaRepaso: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const ancho = W - z.right - izq;
  const tapa = tramo(f, C.corteRepaso, DURACION_HOJA, Easing.inOut(Easing.cubic));
  const borde = H * (1 - tapa);
  const nota = 0.025 * L;
  // el alto de cada respuesta: el nombre y la caja de CifraEnCaja, y la aclaración
  const alturas = RESPUESTAS.map((r) => 0.024 * L * ESCALA_RESPUESTA * 1.15 + 0.003 * L + 0.05 * L * ESCALA_RESPUESTA * 1.05 + 0.006 * L + renglones(r.nota, nota, ancho) * nota * 1.3);
  const hueco = 0.02 * H;
  const y0 = finEncabezado("repaso", W, H) + 0.025 * H;
  const ys = alturas.map((_, i) => y0 + alturas.slice(0, i).reduce((a, b) => a + b, 0) + i * hueco);
  const limiteY = ys[ys.length - 1] + alturas[alturas.length - 1] + 1.4 * hueco;
  const comentariosY = limiteY + renglones(LIMITE, nota, ancho) * nota * 1.3 + 1.4 * hueco;
  const letraComentarios = 0.03 * L;
  const finComentarios = comentariosY + COMENTARIOS.reduce((a, t) => a + renglones(t, letraComentarios, ancho), 0) * letraComentarios * 1.25;
  if (finComentarios > H - z.bottom - 0.02 * H) throw new Error("Las respuestas de Entonces no entran sobre la zona de abajo");
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: borde, width: W, height: H - borde, overflow: "hidden", boxShadow: tapa < 1 ? "0 -8px 22px rgba(0,0,0,0.28)" : "none" }}>
        <div style={{ position: "absolute", left: 0, top: -borde, width: W, height: H }}>
          <Papel />
          <Cuadricula W={W} H={H} />
        </div>
      </div>
      {RESPUESTAS.map((r, i) => (
        <div key={r.nombre} style={{ position: "absolute", left: izq, top: ys[i], width: ancho }}>
          <CifraEnCaja L={L} f={f} t0={C.repaso[i] - 16} nombre={r.nombre} cifra={r.cifra} escala={ESCALA_RESPUESTA} />
          <Bajada f={f} desde={C.repaso[i] + 6} L={L} H={H} style={{ marginTop: 0.006 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: nota, lineHeight: 1.3, color: GRIS }}>
            {r.nota}
          </Bajada>
        </div>
      ))}
      <Bajada f={f} desde={C.limite} L={L} H={H} style={{ position: "absolute", left: izq, top: limiteY, width: ancho, fontFamily: COURIER, fontStyle: "italic", fontSize: nota, lineHeight: 1.3, color: TINTA }}>
        {LIMITE}
      </Bajada>
      <Bajada
        f={f}
        desde={C.comentarios}
        L={L}
        H={H}
        style={{ position: "absolute", left: izq, top: comentariosY, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: letraComentarios, lineHeight: 1.25, color: TINTA }}
      >
        {COMENTARIOS.map((t) => (
          <div key={t}>{t}</div>
        ))}
      </Bajada>
    </>
  );
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────

// marcas: la lee la inspección por hoja de contacto, el video no la usa. nivelEfectos: cuánto suben los efectos (como en
// NatalidadCompleto). sonidoCaja: el sonido de las cajas con cifra
export const NatalidadGanchos: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; nivelEfectos?: number; sonidoCaja?: SonidoCaja }> = ({
  musica = null,
  nivelEfectos = NIVEL_EFECTOS,
  sonidoCaja = SONIDO_CAJA,
}) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(() => tramosDeVoz(VOZ.palabras.palabras), []);
  const finVoz = duracionVoz(VOZ.palabras);
  // las partes cambian en el cuadro exacto (corte), y lo que entra se anima con el reloj a 12 poses
  const parte: Parte =
    frame < C.corteProvincias ? "pais" : frame < CORTE_OCDE ? "provincias" : frame < CORTE_EDADES ? "ocde" : frame < C.corteRepaso ? "edades" : "repaso";
  // el nombre de la parte entra con su corte (el del país, cuando termina la pregunta)
  const desdeParte = { pais: C.titulo[C.titulo.length - 1] + 5, provincias: C.corteProvincias + 4, ocde: CORTE_OCDE + 4, edades: CORTE_EDADES + 4, repaso: C.corteRepaso + 4 }[parte];
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < CORTE_OCDE ? (
        <>
          <CamaraAlMapa f={f}>
            <CamaraTierra f={f}>
              <MapaGrisAnimado
                marco={false}
                bordes={C.bordes}
                filas={FILAS}
                rotulos={CUATRO}
                cifra={variacion}
                leyenda={{ titulo: "Cuánto cayó", formato: pct }}
                nota={[]}
                pregunta={PREGUNTA}
                fuente={FUENTES.provincias}
                momentos={{ mapa: 0, titulo: C.corteProvincias, color: C.color, leyenda: C.todas, rotulos: C.rotulos }}
                foco={{ codigo: MAYOR.codigo, desde: C.foco, referencia: 0 }}
                luzRotulos={luzRotulosTierra(f)}
              />
            </CamaraTierra>
          </CamaraAlMapa>
          {/* el satélite, sus nubes y la hoja de la Argentina, con la cámara del país, hasta el corte al mapa */}
          {frame < CORTE_MAPA ? (
            <>
              <CamaraPais f={f}>
                <ArranqueSatelite
                  f={f}
                  m={M_PAIS}
                  rotulos={CUATRO}
                  altoTitulo={altoHojaTitulo(W, H)}
                  capa="fondo"
                  corte={CORTE_MAPA}
                  nubes={(escala, cx, cy) => <NubesSatelite f={f} escala={escala} cx={cx} cy={cy} W={W} H={H} />}
                />
                <DetallePais f={f} />
                <Respuesta f={f} />
              </CamaraPais>
              <ArranqueSatelite f={f} m={M_PAIS} rotulos={CUATRO} altoTitulo={altoHojaTitulo(W, H)} capa="hoja" corte={CORTE_MAPA} />
            </>
          ) : null}
          <DetalleMayor f={f} />
        </>
      ) : frame < CORTE_EDADES ? (
        <Asienta f={f} desde={CORTE_OCDE}>
          <EscenaOcde f={f} />
        </Asienta>
      ) : frame < C.corteRepaso + DURACION_HOJA ? (
        <Asienta f={f} desde={CORTE_EDADES}>
          <EscenaEdades f={f} />
        </Asienta>
      ) : null}
      {parte === "repaso" ? <EscenaRepaso f={f} /> : null}
      <EncabezadoAnimado f={f} desde={C.titulo[0]} pregunta={PREGUNTA} papel={false} tiempos={C.titulo} />
      <Subtitulo key={parte} f={f} parte={parte} desde={desdeParte} />
      <FirmaDatina zonaSegura />
      <Sequence from={C.datina} durationInFrames={durationInFrames - C.datina} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
      <Audio src={staticFile(VOZ.archivo)} volume={VOZ.volumen} />
      {pieza ? (
        // un décimo del volumen de la voz, más baja mientras habla y apagada cuando entra el Himno
        <Audio src={staticFile(pieza.archivo)} volume={(c) => VOZ.volumen * volumenMusica((c / fps) * 1000, { tramos, apagarEnMs: (himnoDesde / fps) * 1000 })} />
      ) : null}
      {efectos(nivelEfectos, sonidoCaja).map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      <Sequence from={himnoDesde} layout="none">
        <Audio
          src={staticFile(HIMNO.archivo)}
          volume={(c) => interpolate(c + himnoDesde, [himnoDesde, himnoDesde + 6, Math.max(himnoDesde + 7, finVoz), Math.max(himnoDesde + 8, finVoz + 9)], [0, 0.22, 0.22, 0.6], clamp)}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
