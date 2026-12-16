// Natalidad en unos 59 s: el guion corto que aprobó el autor el 15 de diciembre de 2026, después de la prueba de
// atención (ATENCION.md y src/videos/natalidad-prueba/ESTADO.md). Lo que eligió ese día:
// - el comienzo de NatalidadPrueba v2: la pregunta escrita desde el primer cuadro, "casi la mitad que hace 10 años" a
//   los 3 s, la hoja con las cifras del país y el mapa cuando la voz dice "todo el país";
// - el "Entonces" revisado con la habilidad revisar-guion-video: dice cuántos nacieron en 2024 y deja "casi la mitad"
//   solo para el país;
// - el final 2 ("Contanos en los comentarios...") con la frase final del Himno desde su primera palabra.
//
// El medio es el de NatalidadPreguntas, que no se toca: Tierra del Fuego, la OCDE y las edades, con sus piezas copiadas
// porque cada una lee sus momentos de la voz. Cambia lo que el guion corto ya no dice: no hay frase de dónde menos y
// dónde más bajó (sin rótulos en el mapa), y la cámara va a Tierra del Fuego cuando la voz la nombra y se queda hasta
// el corte (para volver no hay tiempo: la caja de cuánto bajó no se vería entera 1,2 s antes del corte a la OCDE).
//
// La voz se graba una sola vez, con los ajustes de la toma A: node scripts/guion-voz-natalidad-prueba.mjs escribe el
// texto (src/datos/natalidad-corto-voz.json), node scripts/voz-elevenlabs.mjs natalidad-corto claudio --velocidad 1.12
// lo lee y node scripts/editar-voz.mjs natalidad-corto-40s-claudio acorta las pausas. Si la voz no es la lectura de
// ese texto, palabra por palabra, o si los datos ya darían otro texto, el video no se arma. Ninguna cifra a mano: todo
// sale de src/datos/natalidad.json con src/estilo/textos.ts.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import datos from "../../datos/natalidad.json";
import guion from "../../datos/natalidad-corto-voz.json";
import vozCorto from "../../datos/natalidad-corto-40s-claudio-palabras-editadas.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { enPoses, pose } from "../../estilo/reloj";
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
import { ArranqueSatelite, DURACION_ALEJA, FUNDIDO, salePorElBorde } from "../natalidad-completo/ArranqueSatelite";
import { AVANCE, POSE_CORTE } from "../corte-coincidencia/CorteCoincidencia";
import { renglones } from "../otros-datos/letra";
import { finPregunta } from "../otros-datos/fuente";

const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
// El final corto (guiones/natalidad-prueba-voz.md, punto 3): la frase final del Himno entra con la primera palabra del
// pedido, más baja debajo de la voz, y sube cuando la voz termina
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14 };
const VOZ = { archivo: "voz/natalidad-corto-40s-claudio-editada.wav", palabras: vozCorto as VozEditada, volumen: 0.56 };
// "Antes" (2014) en gris y "ahora" (2024) en el tono más oscuro del degradé, en todas las partes
const ANTES = GRIS_MAPA;
const AHORA = enDegrade(1);

// ─── Los datos y el texto de la voz ──────────────────────────────────────────────────────────────────────────

const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.variacion }));
const MAYOR = datos.provincias[0];
const MENOR = datos.provincias[datos.provincias.length - 1];
// Las cuatro que más bajaron: no se rotulan, pero el satélite, la hoja, el mapa y la cámara se ubican con la misma
// lista que en NatalidadPrueba y NatalidadPreguntas
const CUATRO = datos.provincias
  .slice(0, 4)
  .reverse()
  .map((p) => p.codigo);
const PISO = Math.floor(Math.abs(MENOR.variacion) / 10) * 10; // "en todas más de 40%"
const masNacimientos = (clave: "ini" | "fin") => datos.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [GRUPO_INI, GRUPO_FIN] = [masNacimientos("ini"), masNacimientos("fin")];
const PREGUNTA = guion.pregunta;
const RENGLONES_PREGUNTA = 2;
// La voz se leyó con un texto: si los datos ya darían otro, hay que volver a escribirlo y leerlo
if (
  guion.pregunta !== datos.pregunta ||
  guion.anioIni !== datos.anioPico ||
  guion.anioFin !== datos.anioUlt ||
  guion.piso !== PISO ||
  guion.mayor !== MAYOR.codigo ||
  guion.grupoIni !== GRUPO_INI.nombre ||
  guion.grupoFin !== GRUPO_FIN.nombre
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-natalidad-prueba.mjs y volver a leer la voz");
}

// ─── Los momentos: cada cosa entra con su palabra, buscada dentro de su frase ───────────────────────────────

const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/^[¿¡"]+|[.,;:?!"]+$/g, "");
const PALABRAS_VOZ = VOZ.palabras.palabras;
const ESCRITAS = guion.frases.flatMap((fr) => fr.texto.split(/\s+/));
if (ESCRITAS.length !== PALABRAS_VOZ.length || ESCRITAS.some((p, i) => normal(p) !== normal(PALABRAS_VOZ[i].texto))) {
  throw new Error("La voz no es la lectura de src/datos/natalidad-corto-voz.json: volver a leerla");
}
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
const primera = (s: string) => s.split(" ")[0];

const C = {
  // 1. El país, como en NatalidadPrueba: con "Casi" la cámara va a la hoja y entra 2024, con "mitad", la caja
  casi: cue("pais.pregunta", "Casi"),
  mitad: cue("pais.pregunta", "mitad"),
  // 2. Las jurisdicciones: "todo el país" corta al mapa gris, "contando" dibuja los límites, "bajó" lo pinta y "todas"
  // trae la referencia
  corte: cue("provincias.todas", "país"),
  bordes: cue("provincias.todas", "contando"),
  color: cue("provincias.todas", "bajó"),
  todas: cue("provincias.todas", "todas"),
  // Tierra del Fuego: la cámara va cuando la voz la nombra, cada año entra con su cifra y la caja, con cuánto bajó
  foco: cue("provincias.mayor", primera(MAYOR.nombre)),
  ini: cue("provincias.mayor", tasa(MAYOR.ini)),
  fin: cue("provincias.mayor", tasa(MAYOR.fin)),
  caida: cue("provincias.mayor", pct(Math.abs(MAYOR.variacion))),
  // 3. La OCDE: el corte con "En", las líneas con "países", la caja de la OCDE con su cifra y la de la Argentina con
  // "en la Argentina, casi el triple"
  ocde: cue("ocde.ocde", "En"),
  paises: cue("ocde.ocde", "países"),
  ocdeCifra: cue("ocde.ocde", pct(Math.abs(datos.ocdeCaida))),
  argentina: cue("ocde.ocde", "en", 3),
  // 4. Las edades: el corte con "Y", el foco en las más jóvenes con "más baja la edad", y los dos grupos al nombrarlos
  corteEdades: cue("edades.todas", "Y"),
  joven: cue("edades.todas", "baja"),
  grupo: cue("edades.grupo", "grupo"),
  grupoIni: cue("edades.grupo", primera(GRUPO_INI.voz)),
  grupoFin: cue("edades.grupo", primera(GRUPO_FIN.voz)),
  // 5. Entonces: la hoja sube con "en 2024" (con "Entonces" la marca del último grupo todavía no se ve entera 1,2 s), y
  // cada respuesta entra cuando la voz la dice
  corteRepaso: cue("cierre.repaso", "en"),
  repaso: [cue("cierre.repaso", String(Math.round(datos.nUlt / 1000))), cue("cierre.todas", "jurisdicciones"), cue("cierre.todas", "edades")],
  limite: cue("cierre.limite", "Estos"),
  comentarios: cue("cierre.comentarios", "Contanos"),
  datina: cue("cierre.datina", "Datina"),
};
const ORDEN = [
  0,
  C.casi,
  C.mitad,
  C.corte,
  C.bordes,
  C.color,
  C.todas,
  C.foco,
  C.ini,
  C.fin,
  C.caida,
  C.ocde,
  C.paises,
  C.ocdeCifra,
  C.argentina,
  C.corteEdades,
  C.joven,
  C.grupo,
  C.grupoIni,
  C.grupoFin,
  C.corteRepaso,
  ...C.repaso,
  C.limite,
  C.comentarios,
  C.datina,
];
if (ORDEN.some((t, i) => i > 0 && t <= ORDEN[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto: revisar cue()");
const CORTE_OCDE = C.ocde;
const CORTE_EDADES = C.corteEdades;

// Cada rótulo se ve entero 1,2 s (36 cuadros) antes del corte que lo saca:
// - la caja del país se barre en 18 cuadros desde "mitad" y la hoja se funde FUNDIDO.antes antes del corte al mapa
if (C.mitad + 18 + 36 > C.corte - FUNDIDO.antes) throw new Error("La caja del país no se ve entera 1,2 s antes del corte al mapa");
// - la referencia termina de entrar 34 cuadros después de "todas" y se apaga con el foco en Tierra del Fuego
if (C.todas + 34 + 36 > C.foco) throw new Error("La referencia del mapa no se ve entera 1,2 s antes del foco en Tierra del Fuego");
// - la caja de Tierra del Fuego y la de la Argentina en la OCDE (18 cuadros después de su momento)
if (C.caida + 18 + 36 > CORTE_OCDE) throw new Error("La caja de Tierra del Fuego no se ve entera 1,2 s antes del corte a la OCDE");
if (C.argentina + 18 + 36 > CORTE_EDADES) throw new Error("La caja de la Argentina en la OCDE no se ve entera 1,2 s antes del corte a las edades");
// - la marca del último grupo: la cámara llega a su fila en 24 cuadros
if (C.grupoFin + 24 + 36 > C.corteRepaso) throw new Error("La marca del último grupo no se ve entera 1,2 s antes de la hoja de Entonces");
// - el pedido, antes del sol del cierre
if (C.comentarios + 10 + 36 > C.datina) throw new Error("El pedido no se ve entero 1,2 s antes del cierre");
// La hoja de Entonces tapa las edades en 14 cuadros, como la del petróleo
const DURACION_HOJA = 14;
if (C.corteRepaso + DURACION_HOJA > C.repaso[0]) throw new Error("La primera respuesta entra antes de que la hoja tape las edades");

// El satélite arranca quieto, claro y con el borde del país (como en NatalidadPrueba): se le pasa el reloj adelantado lo
// que dura su alejamiento, y se funde antes del corte al mapa
const ADELANTO = DURACION_ALEJA;
const M_PAIS = { argentina: 0, fin: C.corte + ADELANTO };
// La cámara tarda 18 cuadros en ir a la hoja
const MOVIMIENTO = 18;

// El corte por coincidencia (T15 de estilo/03-transiciones.md), en prueba (pedido del autor del 15/12/2026: "Sí,
// probalo"). En lugar de fundirse, la cámara se aleja de la hoja del país hasta el país entero con la escala de T15
// (AVANCE, de CorteCoincidencia) y, en su pose más rápida, corta seco del satélite al mapa gris, que sigue alejándose con
// la misma cámara hasta quedar en su lugar. El corte va en la pose que empieza con "país" o justo antes. Dos pruebas,
// porque la hoja del país tapa casi todo el satélite cuando corta:
// - "corte" (NatalidadCortoCorte): las dos hojas se van con el corte ("Casi nada sale: las escenas terminan con un corte
//   y se llevan todo", estilo/02-movimiento.md, "Salidas")
// - "corte-hoja-antes" (NatalidadCortoCorteHojaAntes): la hoja del país sale por el borde derecho antes de que la cámara
//   se mueva ("Objeto: sale por un borde acelerando", E), y en el corte se ve solo el satélite. La del título se va con
//   el corte.
// NatalidadCorto sigue con el fundido.
export type Paso = "fundido" | "corte" | "corte-hoja-antes";
const inicioDePose = (n: number) => Math.ceil((n * FPS) / 12);
const CORTE_MAPA = inicioDePose(pose(C.corte, FPS));
const ALEJA_MAPA = {
  desde: inicioDePose(pose(CORTE_MAPA, FPS) - POSE_CORTE),
  hasta: inicioDePose(pose(CORTE_MAPA, FPS) - POSE_CORTE + AVANCE.length - 1),
};
// la hoja del país sale en los 5 cuadros antes de que la cámara empiece a alejarse
const SALE_HOJA = ALEJA_MAPA.desde - 5;
// cuánto se alejó la cámara, de 0 a 1, de pose en pose
const avanceAlMapa = (f: number) => {
  const n = pose(f, FPS) - pose(ALEJA_MAPA.desde, FPS);
  return n < 0 ? 0 : n >= AVANCE.length ? 1 : AVANCE[n];
};
// Se controla al armar NatalidadCortoCorte, para que NatalidadCorto no dependa de esto
const controlarCorte = () => {
  if (pose(CORTE_MAPA - 1, FPS) === pose(CORTE_MAPA, FPS)) throw new Error("El corte al mapa tiene que caer en el borde de una pose");
  if (C.casi + MOVIMIENTO > ALEJA_MAPA.desde) throw new Error("La cámara no llega a la hoja antes de alejarse al mapa");
  // la caja del país se barre en 18 cuadros desde "mitad", y se tiene que ver entera y quieta 1,2 s antes de que la
  // cámara se mueva
  if (C.mitad + 18 + 36 > Math.min(ALEJA_MAPA.desde, SALE_HOJA)) throw new Error("La caja del país no se ve entera 1,2 s antes de que la hoja salga o la cámara se aleje");
  if (ALEJA_MAPA.hasta > C.bordes) throw new Error("El mapa no termina de alejarse antes de que se dibujen los límites");
};

const himnoDesde = C.comentarios;
export const DURACION_NATALIDAD_CORTO = Math.max(
  duracionVoz(VOZ.palabras),
  C.datina + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE),
  himnoDesde + Math.ceil(HIMNO.segundos * FPS),
);
// Para la hoja de contacto: el país, la respuesta, el mapa, su color, Tierra del Fuego, la OCDE, las edades, Entonces
// y el pedido
export const marcasNatalidadCorto: Marcas = {
  escenas: [0, C.casi, C.corte, C.color, C.foco, CORTE_OCDE, CORTE_EDADES, C.corteRepaso, C.comentarios],
  cierre: C.datina,
};
// La prueba del corte por coincidencia: el mapa empieza en la pose del corte
export const marcasNatalidadCortoCorte: Marcas = {
  ...marcasNatalidadCorto,
  escenas: marcasNatalidadCorto.escenas.map((t) => (t === C.corte ? CORTE_MAPA : t)),
};

// ─── Las edades: las filas, cuándo entra cada una y los dos grupos marcados (como en NatalidadPreguntas) ────────

// Las filas escalonadas, una cada 8 cuadros desde el corte, y no cada 20 como en NatalidadPreguntas ("Filas
// escalonadas (D)"): con esta voz, "más cuanto más baja la edad" llega 1,4 s después del corte, y con 20 cuadros el
// foco en las más jóvenes empezaba con medio gráfico sin dibujar y las últimas filas se apagaban y volvían a
// encenderse en menos de un segundo (cuadros 915 a 975 de la versión 1, 15/12/2026). Con 8, todas terminan de entrar
// antes de apagarse y quedan apagadas al menos 0,7 s
const PASO_FILAS = 8;
const EDADES = datos.edades.map((e, i) => ({ ...e, desde: CORTE_EDADES + 4 + PASO_FILAS * i }));
const filaDe = (nombre: string) => {
  const i = EDADES.findIndex((e) => e.nombre === nombre);
  if (i < 0) throw new Error(`No hay grupo ${nombre}`);
  return i;
};
const MARCAS_EDAD = [
  { fila: filaDe(GRUPO_INI.nombre), anio: "ini" as const, desde: C.grupoIni, texto: `más nacimientos en ${datos.anioPico}` },
  { fila: filaDe(GRUPO_FIN.nombre), anio: "fin" as const, desde: C.grupoFin, texto: `más nacimientos en ${datos.anioUlt}` },
];

// ─── El sonido: los de NatalidadPrueba y NatalidadPreguntas, al mismo nivel ───────────────────────────────────
// El golpe de sello en cada caja con cifra (elegido por el autor el 13/12/2026), ninguno en las cajas de las edades
// (seis golpes en 3,5 s le parecieron "insostenibles"), el barrido de cada movimiento de cámara, el lápiz de los
// límites y de las líneas, el papel de lo que entra. La caja de la Argentina en la OCDE suena: con esta voz entra 2,5 s
// después de la de la OCDE, y no se oyen como una serie.
type Efecto = { archivo: "papel" | "lapiz" | "tick-dato" | "whoosh-camara" | "caja-golpe"; desde: number; volumen: number };
const NIVEL_EFECTOS = 2.5;
const golpe = (desde: number): Efecto => ({ archivo: "caja-golpe", desde, volumen: 0.3 });
const EFECTOS: Efecto[] = [
  // 1. El país
  { archivo: "whoosh-camara", desde: C.casi, volumen: 0.3 },
  { archivo: "tick-dato", desde: C.casi + 4, volumen: 0.35 },
  golpe(C.mitad),
  // 2. Las jurisdicciones y Tierra del Fuego
  { archivo: "lapiz", desde: C.bordes, volumen: 0.2 },
  { archivo: "papel", desde: C.color, volumen: 0.3 },
  { archivo: "papel", desde: C.todas, volumen: 0.25 },
  { archivo: "whoosh-camara", desde: C.foco, volumen: 0.3 },
  { archivo: "papel", desde: C.foco + 12, volumen: 0.25 },
  { archivo: "tick-dato", desde: C.ini, volumen: 0.4 },
  { archivo: "tick-dato", desde: C.fin, volumen: 0.4 },
  golpe(C.caida),
  // 3. La OCDE
  { archivo: "papel", desde: CORTE_OCDE, volumen: 0.3 },
  { archivo: "lapiz", desde: C.paises, volumen: 0.2 },
  golpe(C.ocdeCifra),
  golpe(C.argentina),
  // 4. Las edades
  { archivo: "papel", desde: CORTE_EDADES, volumen: 0.3 },
  { archivo: "whoosh-camara", desde: C.joven, volumen: 0.25 },
  ...MARCAS_EDAD.map((m): Efecto => ({ archivo: "lapiz", desde: m.desde, volumen: 0.2 })),
  // 5. Entonces
  { archivo: "papel", desde: C.corteRepaso, volumen: 0.3 },
  ...C.repaso.map(golpe),
  { archivo: "tick-dato", desde: C.comentarios, volumen: 0.35 },
];

// ─── Piezas de este video ────────────────────────────────────────────────────────────────────────────────────

// "Asentamiento después de un corte (C)": lo nuevo sube 0,03 H y aparece en 15 cuadros, ease-out
const Asienta: React.FC<{ f: number; desde: number; children: React.ReactNode }> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 15, Easing.out(Easing.cubic));
  return <AbsoluteFill style={k < 1 ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` } : undefined}>{children}</AbsoluteFill>;
};

// Una cifra en su caja de sol, que se barre como la de los rótulos del mapa (va donde la pongan)
const CifraEnCaja: React.FC<{ L: number; t0: number; f: number; nombre?: React.ReactNode; renglones?: number; cifra: string; escala?: number }> = ({
  L,
  t0,
  f,
  nombre,
  renglones: r = 1,
  cifra,
  escala = 0.9,
}) => {
  const e = entradaRotulo(f, t0);
  return (
    <div>
      {nombre ? (
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L * escala, lineHeight: 1.15, color: TINTA, whiteSpace: "nowrap", clipPath: e.nombre < 1 ? "inset(0 -20% 0 -20%)" : undefined }}>
          <span style={{ position: "relative", top: `${(1 - e.nombre) * 1.3 * r}em` }}>{nombre}</span>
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

// ─── El encabezado: la pregunta entera desde el primer cuadro, el nombre de la parte y su fuente ─────────────────

// Cada parte dice su medida en su fuente
const FUENTES = {
  pais: `Nacimientos registrados en la Argentina, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  provincias: fuenteGris,
  ocde: `Nacimientos por año, cambio desde ${datos.anioPico}, ${datos.anioPico} a ${datos.anioUlt}. Fuentes: ${datos.natalidadFuente} y, para la OCDE, Banco Mundial`,
  edades: `Nacimientos registrados según la edad al tener un hijo, ${datos.anioPico} y ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  repaso: `Nacimientos registrados y ${datos.natalidadUnidad}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.fuente}`,
};
const ETAPAS = { pais: "El país", provincias: "Las jurisdicciones", ocde: "La OCDE", edades: "Las edades", repaso: "Entonces" };
type Parte = keyof typeof ETAPAS;
const LETRA_ETAPA = 0.032;
const LETRA_FUENTE = 0.025;
const anchoEncabezado = (W: number, H: number) => {
  const z = zona(W, H);
  return W - z.left - z.right - 0.17 * W;
};
const bajoPregunta = (W: number, H: number) => finPregunta(RENGLONES_PREGUNTA, false, W, H) + 0.012 * Math.min(W, H);
const finEncabezado = (parte: Parte, W: number, H: number) => {
  const L = Math.min(W, H);
  return bajoPregunta(W, H) + LETRA_ETAPA * L * 1.2 + 0.008 * L + renglones(FUENTES[parte], LETRA_FUENTE * L, anchoEncabezado(W, H)) * LETRA_FUENTE * L * 1.3;
};
// El encabezado no puede bajar más que lo más alto de cada escena: la hoja del país (0,3 H), el mapa que se desvanece
// arriba cuando la cámara va a Tierra del Fuego (desde 0,27 H), el gráfico de la OCDE y la leyenda de las edades
const TOPE_ENCABEZADO = { pais: 0.3, provincias: 0.27, ocde: 0.33, edades: 0.29, repaso: 1 };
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
// "Ya está": lo que se ve desde el primer cuadro entra en un momento muy anterior
const YA = -60;

// ─── 1. La hoja del país y la cámara sobre el satélite (las de NatalidadPrueba) ─────────────────────────────────

const LETRA_DETALLE = { nombre: 0.036, unidad: 0.026, anio: 0.033, cifra: 0.063, caja: 1.4 };
// El ancho del texto de la hoja y la hoja de papel, como la pone ArranqueSatelite: la cámara la centra
const disposicionHoja = (W: number, H: number, referencia: { x: number; y: number }, derecha: number) => {
  const ancho = W - derecha - referencia.x;
  return { ancho, hoja: { x: referencia.x - 0.025 * W, y: referencia.y - 0.018 * H, ancho: ancho + 0.052 * W, alto: 0.31 * H } };
};

const DetallePais: React.FC<{ f: number; paso: Paso }> = ({ f, paso }) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const { fps } = useVideoConfig();
  // se funde con el satélite, antes del corte: acercada por la cámara, no puede quedar encima del mapa. Con el corte
  // por coincidencia, se va con él
  const sale = paso !== "fundido" ? 0 : tramo(f, C.corte - FUNDIDO.antes, FUNDIDO.dura, Easing.inOut(Easing.quad));
  if (sale >= 1) return null;
  // con "corte-hoja-antes", sale por el borde derecho con su hoja de papel (ArranqueSatelite, saleDetalle)
  const corrida = paso === "corte-hoja-antes" && f >= SALE_HOJA ? salePorElBorde(f, SALE_HOJA, W) : 0;
  const { ancho } = disposicionHoja(W, H, referencia, z.right);
  const filas = [
    { anio: datos.anioPico, valor: datos.pico, texto: n0(datos.pico), desde: YA, cifraDesde: YA, color: ANTES },
    { anio: datos.anioUlt, valor: datos.nUlt, texto: n0(datos.nUlt), desde: C.casi, cifraDesde: C.casi + 4, color: AHORA },
  ];
  const mayor = Math.max(...filas.map((fila) => fila.valor));
  return (
    <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: ancho, opacity: 1 - sale, translate: corrida ? `${corrida}px 0px` : undefined }}>
      <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.nombre * L, lineHeight: 1.2, color: TINTA }}>Argentina</div>
      <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA_DETALLE.unidad * L, lineHeight: 1.25, color: GRIS }}>nacimientos registrados</div>
      {filas.map(({ anio, valor, texto, desde, cifraDesde, color }) => {
        const barra = barraQueCrece(f, desde, fps);
        const cifra = tramo(f, cifraDesde, 5, Easing.out(Easing.cubic));
        return (
          <div key={anio} style={{ marginTop: 0.01 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
            <div style={{ display: "flex", alignItems: "baseline", height: LETRA_DETALLE.cifra * L * 1.05 }}>
              <div style={{ width: 0.1 * W, fontFamily: COURIER, fontWeight: 700, fontSize: LETRA_DETALLE.anio * L, lineHeight: 1, color: TINTA }}>{anio}</div>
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
          </div>
        );
      })}
      <div style={{ marginTop: 0.016 * L }}>
        <CifraEnCaja
          L={L}
          f={f}
          t0={C.mitad - 16}
          nombre={
            <>
              Cuánto bajó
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

// Un acercamiento lento mientras se dice la pregunta y, con "Casi", la hoja tan cerca como entra entera debajo del
// encabezado (NatalidadPrueba)
const CURVA = Easing.bezier(0.6, 0, 0.3, 1);
// Con `paso="corte"`, desde ALEJA_MAPA.desde la cámara vuelve de la hoja al país entero: la escala va en proporción de
// la de la hoja a 1 alrededor del único punto que no se mueve en ese camino, así no hay otro movimiento que el de alejarse
const useCamara = (f: number, paso: Paso): React.CSSProperties => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const d = disposicionHoja(W, H, referencia, z.right);
  const arriba = finEncabezado("pais", W, H) + 0.03 * L;
  const abajo = H - z.bottom;
  const medio = { x: W / 2, y: (arriba + abajo) / 2 };
  const centroHoja = { x: d.hoja.x + d.hoja.ancho / 2, y: d.hoja.y + d.hoja.alto / 2 };
  const cerca = Math.min((0.94 * W) / d.hoja.ancho, (abajo - arriba) / d.hoja.alto);
  if (cerca < 1.3) throw new Error("La hoja no entra más grande debajo del encabezado");
  const destinos = [
    { desde: 0, dura: C.casi, curva: Easing.inOut(Easing.quad), s: 1.05, ...centroHoja },
    { desde: C.casi, dura: MOVIMIENTO, curva: CURVA, s: cerca, ...centroHoja },
  ];
  let c = { s: 1, ...medio };
  const fHoja = paso !== "fundido" ? Math.min(f, ALEJA_MAPA.desde) : f;
  for (const t of destinos) {
    const k = tramo(fHoja, t.desde, t.dura, t.curva);
    if (k <= 0) break;
    c = { s: c.s + (t.s - c.s) * k, x: c.x + (t.x - c.x) * k, y: c.y + (t.y - c.y) * k };
  }
  const tx = Math.min(0, Math.max(W - W * c.s, medio.x - c.x * c.s));
  const ty = Math.min(0, Math.max(H - H * c.s, medio.y - c.y * c.s));
  if (paso !== "fundido" && f >= ALEJA_MAPA.desde) {
    const k = avanceAlMapa(f);
    if (k >= 1) return {};
    const s = c.s ** (1 - k);
    // el punto que queda quieto: translate(p · (1 − s)) scale(s) va de la hoja (s = c.s) al cuadro entero (s = 1)
    const [px, py] = [tx / (1 - c.s), ty / (1 - c.s)];
    return { transform: `translate(${px * (1 - s)}px, ${py * (1 - s)}px) scale(${s})`, transformOrigin: "0 0" };
  }
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.s})`, transformOrigin: "0 0" } satisfies React.CSSProperties;
};
const Camara: React.FC<{ f: number; paso: Paso; children: React.ReactNode }> = ({ f, paso, children }) => (
  <AbsoluteFill style={useCamara(f, paso)}>{children}</AbsoluteFill>
);
// El mapa gris va con la misma cámara desde el corte hasta que termina de alejarse (solo con el corte). Mientras está
// agrandado pasa por debajo de la pregunta, que ya no tiene la hoja: arriba se desvanece antes de llegar a ella, como en
// la cámara a Tierra del Fuego. La máscara va en una capa que no se mueve
const CamaraAlMapa: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const { height: H } = useVideoConfig();
  const estilo = useCamara(f, "corte");
  if (f < CORTE_MAPA || avanceAlMapa(f) >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const mascara = `linear-gradient(to bottom, transparent ${0.27 * H}px, #000 ${0.33 * H}px)`;
  return (
    <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
      <AbsoluteFill style={estilo}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 2. Tierra del Fuego: la cámara y su detalle ──────────────────────────────────────────────────────────────

// La cámara va a Tierra del Fuego como en NatalidadPreguntas ("Alejarse para revelar (C)" al revés, 48 cuadros, hasta
// 2,6) y se queda hasta el corte a la OCDE. Arriba, el mapa se desvanece antes de llegar al encabezado.
const CAMARA = { escala: 2.6, x: 0.3, y: 0.76, cuadros: 48, curva: CURVA };
const camaraTierra = (f: number) => tramo(f, C.foco, CAMARA.cuadros, CAMARA.curva);
const CamaraTierra: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const { W, H, rotulos } = useMapaGris(CUATRO);
  const tdf = rotulos.find((r) => r.codigo === MAYOR.codigo);
  if (!tdf) throw new Error("Falta el lugar de la que más bajó");
  const k = camaraTierra(f);
  if (k <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const [px, py] = tdf.punto;
  const mascara = `linear-gradient(to bottom, transparent ${0.27 * H}px, #000 ${0.33 * H}px)`;
  return (
    <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}>
      <AbsoluteFill style={{ transformOrigin: `${px}px ${py}px`, translate: `${(CAMARA.x * W - px) * k}px ${(CAMARA.y * H - py) * k}px`, scale: String(1 + (CAMARA.escala - 1) * k) }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// El detalle de la que más bajó en el lugar de la referencia, que se apaga con el foco: el nombre, la unidad, 2014 y
// 2024 con su cifra cuando la voz la dice, y debajo la caja con cuánto bajó. Sube lo que ocupa la caja (0,06 H): en
// su lugar, con la cámara cerca, la caja tapaba las Malvinas (hoja de contacto del 15/12/2026)
const SUBE_DETALLE = 0.06;
const DetalleMayor: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  return (
    <DetalleAnios
      f={f}
      x={referencia.x}
      y={referencia.y - SUBE_DETALLE * H}
      ancho={W - z.right - referencia.x}
      nombre={MAYOR.nombre}
      unidad={datos.natalidadUnidad}
      desde={C.foco + 12}
      desdeUnidad={C.foco + 15}
      cifraAncho={0.1 * W}
      filas={[
        { anio: datos.anioPico, valor: MAYOR.ini, texto: tasa(MAYOR.ini), desde: Math.max(C.ini, C.foco + 18), color: ANTES },
        { anio: datos.anioUlt, valor: MAYOR.fin, texto: tasa(MAYOR.fin), desde: Math.max(C.fin, C.foco + 21), color: AHORA },
      ]}
    >
      <div style={{ marginTop: 0.014 * L }}>
        <CifraEnCaja L={L} f={f} t0={C.caida - 16} nombre="Cuánto bajó" cifra={variacion(MAYOR.variacion)} />
      </div>
    </DetalleAnios>
  );
};

// ─── 3. La OCDE (la de NatalidadPreguntas) ──────────────────────────────────────────────────────────────────

const SERIE = datos.serie.filter((s) => s.anio >= datos.anioPico && s.anio <= datos.anioUlt);
const BASE = SERIE[0];
const CAMBIO = {
  argentina: SERIE.map((s) => s.nacimientos / BASE.nacimientos - 1),
  ocde: SERIE.map((s) => (s.idxOcde ?? NaN) / (BASE.idxOcde ?? NaN) - 1),
};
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
  const arriba = 0.37 * H;
  const abajo = 0.77 * H;
  if (abajo + 0.05 * H > H - z.bottom) throw new Error("El gráfico de la OCDE no deja lugar a los años sobre la zona de abajo");
  const x = (i: number) => izq + (i / (SERIE.length - 1)) * (der - izq);
  const y = (cambio: number) => arriba + ((-cambio * 100) / EJE) * (abajo - arriba);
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
    { clave: "argentina" as const, nombre: "Argentina", color: AHORA, grosor: 0.006 * L, t0: C.argentina - 16, cifra: variacion(datos.caida), caja: undefined },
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

// ─── 4. Las edades (las de NatalidadPreguntas) ─────────────────────────────────────────────────────────────

// El foco: con "más baja la edad" queda encendida la fila del grupo que más bajó, con "el grupo con más nacimientos"
// vuelven todas, y cuando la voz nombra cada grupo queda encendida su barra de ese año. Lo demás baja al 35% en 12
// cuadros, lineal: el "Foco (E)" del mapa
type FocoEdad = { desde: number; fila?: number; anio?: "ini" | "fin" };
const MAS_BAJO = EDADES.reduce((a, e, i) => (e.variacion < EDADES[a].variacion ? i : a), 0);
const FOCOS_EDAD: FocoEdad[] = [{ desde: C.joven, fila: MAS_BAJO }, { desde: C.grupo }, ...MARCAS_EDAD.map((m) => ({ desde: m.desde, fila: m.fila, anio: m.anio }))];
if (FOCOS_EDAD.some((foco, i) => i > 0 && foco.desde < FOCOS_EDAD[i - 1].desde + 12)) throw new Error("Un foco de las edades empieza antes de que termine el anterior");
if (EDADES.some((e) => Math.max(C.joven, e.desde + 20) + 12 + 20 > C.grupo)) throw new Error("Una fila de las edades se apaga y vuelve a encenderse en menos de 0,7 s: revisar PASO_FILAS");
// Las últimas filas todavía entran cuando empieza el foco en las más jóvenes: cada una se apaga recién cuando terminó su
// nombre (8 poses), y la que no llegaría a apagarse antes de que vuelvan todas queda encendida
const desdeFoco = (foco: FocoEdad, i: number, fila: number) => {
  if (i > 0) return foco.desde;
  const desde = Math.max(foco.desde, EDADES[fila].desde + 20);
  return desde + 12 > FOCOS_EDAD[1].desde ? null : desde;
};
const luzEdad = (f: number, fila: number, parte: "nombre" | "ini" | "fin" | "caja") =>
  FOCOS_EDAD.reduce((luz, foco, i) => {
    const desde = desdeFoco(foco, i, fila);
    const k = desde === null ? 0 : tramo(f, desde, 12, (t) => t);
    if (k <= 0) return luz;
    const encendida = foco.fila === undefined || (foco.fila === fila && (!foco.anio || parte === "nombre" || parte === foco.anio));
    return luz + ((encendida ? 1 : 0.35) - luz) * k;
  }, 1);
// La cámara se acerca a la fila encendida, hasta 1,12, y pasa de fila en fila en 24 cuadros
const ACERCA_EDADES = 1.12;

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
  const etiqueta = 0.022 * H;
  const alto = 0.016 * H;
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
  const centro = (i: number) => arriba + i * paso + etiqueta + alto + entre / 2;
  const [m0, m1] = MARCAS_EDAD;
  const origenY =
    centro(MAS_BAJO) + (centro(m0.fila) - centro(MAS_BAJO)) * tramo(f, m0.desde, 24, CAMARA.curva) + (centro(m1.fila) - centro(m0.fila)) * tramo(f, m1.desde, 24, CAMARA.curva);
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
          const marca = MARCAS_EDAD.find((m) => m.fila === i);
          const barras = [
            { clave: "ini" as const, valor: e.ini, color: ANTES, y: top + etiqueta },
            { clave: "fin" as const, valor: e.fin, color: AHORA, y: top + etiqueta + alto + entre },
          ];
          return (
            <React.Fragment key={e.nombre}>
              <div style={{ opacity: luzEdad(f, i, "nombre") }}>
                <Bajada f={f} desde={e.desde} L={L} H={H} style={{ position: "absolute", left: izq, top, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, lineHeight: 1, color: TINTA, whiteSpace: "nowrap" }}>
                  {e.nombre} años
                  {marca ? <span style={{ fontWeight: 400, fontStyle: "italic", color: GRIS, opacity: tramo(f, marca.desde + 6, 8, Easing.out(Easing.cubic)) }}> · {marca.texto}</span> : null}
                </Bajada>
              </div>
              {barras.map((b) => {
                const largo = (barraMax * b.valor) / mayor;
                // "Subrayado a mano (E)": 22 cuadros, lineal como se midió
                const marcada = marca && marca.anio === b.clave ? tramo(f, marca.desde, 22, (t) => t) : 0;
                const borde = 0.0022 * L;
                return (
                  <div key={b.clave} style={{ opacity: luzEdad(f, i, b.clave) }}>
                    <div style={{ position: "absolute", left: izq, top: b.y, width: largo * barraQueCrece(f, e.desde + (b.clave === "fin" ? 3 : 0), fps), height: alto, background: b.color }} />
                    {marcada > 0 ? (
                      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
                        <rect
                          x={izq - borde * 1.5}
                          y={b.y - borde * 1.5}
                          width={largo + borde * 3}
                          height={alto + borde * 3}
                          fill="none"
                          stroke={TINTA}
                          strokeWidth={borde}
                          pathLength={1}
                          strokeDasharray={marcada < 1 ? "1 1" : undefined}
                          strokeDashoffset={marcada < 1 ? 1 - marcada : undefined}
                        />
                      </svg>
                    ) : null}
                  </div>
                );
              })}
              <div style={{ position: "absolute", left: cajaX, top: top + etiqueta + alto + entre / 2, translate: "0 -50%", opacity: luzEdad(f, i, "caja") }}>
                <CifraEnCaja L={L} f={f} t0={e.desde + 4} cifra={variacion(e.variacion)} escala={0.8} />
              </div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 5. Entonces: las tres respuestas, el límite y el pedido ──────────────────────────────────────────────────

// Una hoja sube y tapa las edades. Cada respuesta, en el orden en que la dice la voz, con su cifra en la caja de sol y su
// aclaración. La primera contesta la pregunta del título: cuántos nacieron en 2024. "Casi la mitad" es solo del país
// (revisión del guion del 15/12/2026): las edades no llevan la baja del país
const RESPUESTAS = [
  { nombre: `Nacimientos en ${datos.anioUlt}`, cifra: n0(datos.nUlt), nota: `frente a ${n0(datos.pico)} en ${datos.anioPico}: ${variacion(datos.caida)}` },
  { nombre: "En las jurisdicciones", cifra: `Bajó en las ${n0(FILAS.length)}`, nota: `de ${variacion(MENOR.variacion)} en ${MENOR.nombre} a ${variacion(MAYOR.variacion)} en ${MAYOR.nombre}, en ${datos.natalidadUnidad}` },
  { nombre: "En las edades", cifra: "Bajaron en todas", nota: `más con ${EDADES[MAS_BAJO].nombre.toLowerCase()} años: ${variacion(EDADES[MAS_BAJO].variacion)}` },
];
if (RESPUESTAS.length !== C.repaso.length) throw new Error("Cada respuesta necesita su momento en la voz");
if (MAS_BAJO !== 0) throw new Error("El grupo que más bajó no es el más joven: reescribir la voz");
// El límite y el pedido, como los dice la voz ("Más datos, en Datina" lo dice el sol del cierre)
const fraseDe = (parte: string, id: string) => {
  const fr = guion.frases.find((x) => x.parte === parte && x.id === id);
  if (!fr) throw new Error(`Falta la frase ${parte}.${id}`);
  return fr.texto;
};
const LIMITE = fraseDe("cierre", "limite");
const PEDIDO = fraseDe("cierre", "comentarios").replace(/\.$/, "");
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
  const alturas = RESPUESTAS.map((r) => 0.024 * L * ESCALA_RESPUESTA * 1.15 + 0.003 * L + 0.05 * L * ESCALA_RESPUESTA * 1.05 + 0.006 * L + renglones(r.nota, nota, ancho) * nota * 1.3);
  const hueco = 0.02 * H;
  const y0 = finEncabezado("repaso", W, H) + 0.025 * H;
  const ys = alturas.map((_, i) => y0 + alturas.slice(0, i).reduce((a, b) => a + b, 0) + i * hueco);
  const limiteY = ys[ys.length - 1] + alturas[alturas.length - 1] + 1.4 * hueco;
  const pedidoY = limiteY + renglones(LIMITE, nota, ancho) * nota * 1.3 + 1.4 * hueco;
  const letraPedido = 0.03 * L;
  const finPedido = pedidoY + renglones(PEDIDO, letraPedido, ancho) * letraPedido * 1.25;
  if (finPedido > H - z.bottom - 0.02 * H) throw new Error("Las respuestas de Entonces no entran sobre la zona de abajo");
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
      <Bajada f={f} desde={C.comentarios} L={L} H={H} style={{ position: "absolute", left: izq, top: pedidoY, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: letraPedido, lineHeight: 1.25, color: TINTA }}>
        {PEDIDO}
      </Bajada>
    </>
  );
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────

// marcas: la lee la inspección por hoja de contacto, el video no la usa
// `paso`: cómo se pasa del satélite al mapa gris. "fundido" si no se dice, como siempre, y "corte" o "corte-hoja-antes"
// en las pruebas del corte por coincidencia (NatalidadCortoCorte y NatalidadCortoCorteHojaAntes)
export const NatalidadCorto: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; paso?: Paso }> = ({ musica = null, paso = "fundido" }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const pieza = musica ? MUSICAS[musica] : null;
  const tramos = useMemo(() => tramosDeVoz(VOZ.palabras.palabras), []);
  const finVoz = duracionVoz(VOZ.palabras);
  // las partes cambian en el cuadro exacto (corte), y lo que entra se anima con el reloj a 12 poses
  const parte: Parte = frame < C.corte ? "pais" : frame < CORTE_OCDE ? "provincias" : frame < CORTE_EDADES ? "ocde" : frame < C.corteRepaso ? "edades" : "repaso";
  const desdeParte = { pais: YA, provincias: C.corte + 4, ocde: CORTE_OCDE + 4, edades: CORTE_EDADES + 4, repaso: C.corteRepaso + 4 }[parte];
  const fSatelite = f + ADELANTO;
  const conCorte = paso !== "fundido";
  if (conCorte) controlarCorte();
  const corteMapa = conCorte ? CORTE_MAPA : C.corte;
  const corteSatelite = conCorte ? CORTE_MAPA + ADELANTO : undefined;
  const saleDetalle = paso === "corte-hoja-antes" ? SALE_HOJA + ADELANTO : undefined;
  const mapa = (
    <CamaraTierra f={f}>
      <MapaGrisAnimado
        marco={false}
        bordes={C.bordes}
        filas={FILAS}
        rotulos={CUATRO}
        cifra={variacion}
        leyenda={{ titulo: "Cuánto bajó", formato: pct }}
        nota={[]}
        pregunta={PREGUNTA}
        fuente={FUENTES.provincias}
        // sin rótulos: la voz ya no nombra las cuatro que más bajaron
        momentos={{ mapa: 0, titulo: C.corte, color: C.color, leyenda: C.todas, rotulos: CUATRO.map(() => durationInFrames + 100) }}
        foco={{ codigo: MAYOR.codigo, desde: C.foco, referencia: 0 }}
      />
    </CamaraTierra>
  );
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < CORTE_OCDE ? (
        <>
          {conCorte ? <CamaraAlMapa f={f}>{mapa}</CamaraAlMapa> : mapa}
          {/* el satélite y la hoja del país se funden antes del corte al mapa (o se van con él, en las pruebas del corte) */}
          {frame < corteMapa ? (
            <>
              <Camara f={f} paso={paso}>
                <ArranqueSatelite f={fSatelite} m={M_PAIS} rotulos={CUATRO} altoTitulo={altoHojaTitulo(W, H)} capa="fondo" corte={corteSatelite} saleDetalle={saleDetalle} />
                <DetallePais f={f} paso={paso} />
              </Camara>
              <ArranqueSatelite f={fSatelite} m={M_PAIS} rotulos={CUATRO} altoTitulo={altoHojaTitulo(W, H)} capa="hoja" corte={corteSatelite} />
            </>
          ) : (
            <DetalleMayor f={f} />
          )}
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
      <EncabezadoAnimado f={f} desde={YA} pregunta={PREGUNTA} papel={false} tiempos={PREGUNTA.split(" ").map(() => YA)} />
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
      {EFECTOS.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen * NIVEL_EFECTOS} />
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
