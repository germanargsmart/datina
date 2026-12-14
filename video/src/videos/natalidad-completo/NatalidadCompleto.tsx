// Video completo de natalidad, vertical y con voz (pedido del autor del 12 de diciembre de 2026, después de ver
// NatalidadProvincias: "de lo más general a lo más particular", con el formato del mapa gris y lo que tenían los videos
// anteriores). Cuatro partes sobre el mismo papel:
// 1. El país: sobre el satélite de la NASA, la cámara se aleja desde dentro del país hasta mostrarlo entero y, a su lado,
//    los nacimientos registrados de 2014 y de 2024 (ArranqueSatelite.tsx, elegido por el autor el 13 de diciembre de
//    2026). Antes del corte la imagen se funde en el mapa gris de una sola pieza.
// 2. Las jurisdicciones: el país se divide en sus 24, se pinta con el degradé y siguen los momentos de
//    NatalidadProvincias (la que menos bajó, las cuatro que más y el detalle de Tierra del Fuego).
// 3. La OCDE (corte): cuánto bajaron los nacimientos desde 2014 en la Argentina y en los 38 países de la OCDE.
// 4. Las edades (corte): los nacimientos de 2014 y de 2024 según la edad al tener un hijo, cuánto bajaron y qué grupo
//    tuvo más. Sin "madre" (pedido del autor del 13 de diciembre de 2026).
// Y el cierre con el sol.
//
// Un comentario sobre el video (13 de diciembre de 2026) pidió guiar el ojo y sumar sonido. El autor eligió: la cámara
// va a Tierra del Fuego y vuelve, en las edades se apaga todo menos lo que nombra la voz y la cámara se acerca, los
// efectos suben y se suma la tecla cuando se escribe cada título, y sale la nota sobre el mapa.
//
// Tres medidas en un video, y cada parte dice la suya en su fuente: el país, la OCDE y las edades cuentan
// nacimientos registrados, y las jurisdicciones, nacidos cada mil habitantes (el sitio no publica la tasa del país).
// Ninguna cifra a mano: todo sale de src/datos/natalidad.json (preparar-natalidad.mjs) con src/estilo/textos.ts.
//
// La voz: node scripts/guion-voz-natalidad-completo.mjs escribe el texto, node scripts/voz-elevenlabs.mjs
// natalidad-completo claudio --velocidad 1.12 lo lee y node scripts/editar-voz.mjs natalidad-completo-40s-claudio
// acorta las pausas. Cada momento se busca dentro de su frase. Si la voz no es la lectura de este texto, palabra por
// palabra, o si los datos ya darían otro texto, el video no se arma.
//
// El sonido (voz, música e Himno) repite a propósito el de Natalidad40.tsx y NatalidadProvincias.tsx. Los efectos son
// los mismos, más altos y con algunos más desde el comentario del 13 de diciembre de 2026.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import datos from "../../datos/natalidad.json";
import guion from "../../datos/natalidad-completo-voz.json";
import vozClaudio from "../../datos/natalidad-completo-40s-claudio-palabras-editadas.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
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
import { ArranqueSatelite, DURACION_ALEJA, FUNDIDO } from "./ArranqueSatelite";

const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
// La frase final del Himno, como en Natalidad40: entra 3 s antes de que termine la voz y sube cuando termina
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14, bajoVoz: 3 };
const VOZ = { archivo: "voz/natalidad-completo-40s-claudio-editada.wav", palabras: vozClaudio as VozEditada, volumen: 0.56 };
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
const PREGUNTAS = {
  ...guion.preguntas,
  ocde: "¿Cuánto bajaron los nacimientos en la OCDE?", // la voz no la dice: entra sola, palabra por palabra
};
// La voz se leyó con un texto: si los datos ya darían otro, hay que volver a escribirlo y leerlo
if (
  guion.preguntas.pais !== datos.pregunta ||
  guion.anioIni !== datos.anioPico ||
  guion.anioFin !== datos.anioUlt ||
  guion.mayor !== MAYOR.codigo ||
  guion.menor !== MENOR.codigo ||
  guion.cuatro.join(",") !== CUATRO.join(",") ||
  guion.piso !== PISO ||
  guion.grupoIni !== GRUPO_INI.nombre ||
  guion.grupoFin !== GRUPO_FIN.nombre
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-natalidad-completo.mjs y volver a leer la voz");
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
  throw new Error("La voz no es la lectura de guiones/natalidad-completo-voz.md: volver a leerla");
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

const C = {
  // 1. El país
  tituloPais: enPregunta("pais.pregunta", PREGUNTAS.pais),
  argentina: cue("pais.pregunta", "Argentina"),
  anioIni: cue("pais.cifras", String(datos.anioPico)),
  pico: cue("pais.cifras", String(Math.round(datos.pico / 1000))), // "777 mil": en pantalla va la cifra exacta
  anioFin: cue("pais.cifras", String(datos.anioUlt)),
  ult: cue("pais.cifras", String(Math.round(datos.nUlt / 1000))),
  baja: cue("pais.baja", pct(Math.abs(datos.caida))),
  // 2. Las jurisdicciones
  tituloProvincias: enPregunta("provincias.pregunta", PREGUNTAS.provincias),
  bordes: cue("provincias.pregunta", "jurisdicciones"), // el país se divide en sus 24
  color: cue("provincias.todas", "bajó"), // "bajó en las 24 jurisdicciones": el mapa se pinta mientras lo dice
  todas: cue("provincias.todas", "todas"),
  piso: cue("provincias.todas", pct(PISO)),
  menor: cue("provincias.menor", primera(MENOR.nombre)),
  menorCifra: cue("provincias.menor", pct(Math.abs(MENOR.variacion))),
  dondeMas: cue("provincias.dondeMas", "Donde"),
  rotulos: CUATRO.map((c) => cue("provincias.dondeMas", primera(nombreDe(c)))),
  // el foco espera a "pasó": así los cuatro rótulos se ven enteros y sin apagar más de 1,2 s
  foco: cue("provincias.mayor", "pasó"),
  ini: cue("provincias.mayor", tasa(MAYOR.ini)),
  fin: cue("provincias.mayor", tasa(MAYOR.fin)),
  caida: cue("provincias.mayor", pct(Math.abs(MAYOR.variacion))),
  // 3. La OCDE
  ocde: cue("ocde.ocde", "En"), // el corte
  paises: cue("ocde.ocde", "países"),
  ocdeCifra: cue("ocde.ocde", pct(Math.abs(datos.ocdeCaida))),
  argentinaOcde: cue("ocde.ocde", "Argentina"),
  argentinaCifra: cue("ocde.ocde", pct(Math.abs(datos.caida))),
  // 4. Las edades
  tituloEdades: enPregunta("edades.pregunta", PREGUNTAS.edades),
  edades: cue("edades.pregunta", "edades"),
  todasEdades: cue("edades.pregunta", "todas"),
  joven: cue("edades.pregunta", "y"), // "y más cuanto más baja la edad": el foco en las más jóvenes
  grupo: cue("edades.grupo", "grupo"), // "el grupo con más nacimientos": vuelven todas
  grupoIni: cue("edades.grupo", primera(GRUPO_INI.voz)),
  grupoFin: cue("edades.grupo", primera(GRUPO_FIN.voz)),
  datina: cue("cierre.cierre", "Datina"),
};
// Y todos en el orden del texto
const ORDEN = [
  ...C.tituloPais,
  C.argentina,
  C.anioIni,
  C.pico,
  C.anioFin,
  C.ult,
  C.baja,
  ...C.tituloProvincias,
  C.color,
  C.todas,
  C.piso,
  C.menor,
  C.menorCifra,
  C.dondeMas,
  ...C.rotulos,
  C.foco,
  C.ini,
  C.fin,
  C.caida,
  C.ocde,
  C.paises,
  C.ocdeCifra,
  C.argentinaOcde,
  C.argentinaCifra,
  ...C.tituloEdades,
  C.todasEdades,
  C.joven,
  C.grupo,
  C.grupoIni,
  C.grupoFin,
  C.datina,
];
if (ORDEN.some((t, i) => i > 0 && t <= ORDEN[i - 1])) throw new Error("Los momentos de la voz no están en el orden del texto: revisar cue()");
const CORTE_OCDE = C.ocde;
// El satélite del comienzo: la cámara termina de alejarse antes de que la voz diga la primera cifra, y la imagen se
// funde después de que la caja del país quedó entera
const M_PAIS = { argentina: C.argentina, fin: C.tituloProvincias[0] };
if (DURACION_ALEJA > C.pico || C.baja + 34 > M_PAIS.fin - FUNDIDO.antes) throw new Error("El satélite no entra entre la pregunta y el corte a las jurisdicciones");
const CORTE_EDADES = C.tituloEdades[0];

const himnoDesde = duracionVoz(VOZ.palabras) - Math.round(HIMNO.bajoVoz * FPS);
export const DURACION_NATALIDAD_COMPLETO = Math.max(
  duracionVoz(VOZ.palabras),
  C.datina + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE),
  himnoDesde + Math.ceil(HIMNO.segundos * FPS),
);
// Para la hoja de contacto: el país, las jurisdicciones, los rótulos, el detalle, la OCDE, las edades y el cierre
export const marcasNatalidadCompleto: Marcas = {
  escenas: [0, C.tituloProvincias[0], C.dondeMas, C.foco, CORTE_OCDE, CORTE_EDADES],
  cierre: C.datina,
};

// Las filas de las edades y cuándo entra cada una: "Filas escalonadas (D)", una cada 20 cuadros desde que la voz dice
// "edades" (así lo de abajo no queda vacío mientras entra el título)
const EDADES = datos.edades.map((e, i) => ({ ...e, desde: C.edades + 20 * i }));
const filaDe = (nombre: string) => {
  const i = EDADES.findIndex((e) => e.nombre === nombre);
  if (i < 0) throw new Error(`No hay grupo ${nombre}`);
  return i;
};
// Los dos grupos con más nacimientos se marcan cuando la voz los nombra: la barra de su año y una aclaración
const MARCAS_EDAD = [
  { fila: filaDe(GRUPO_INI.nombre), anio: "ini" as const, desde: C.grupoIni, texto: `más nacimientos en ${datos.anioPico}` },
  { fila: filaDe(GRUPO_FIN.nombre), anio: "fin" as const, desde: C.grupoFin, texto: `más nacimientos en ${datos.anioUlt}` },
];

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
    ...tecleo(C.tituloPais),
    ...tecleo(C.tituloProvincias),
    // la pregunta de la OCDE no la dice la voz: sus palabras entran cada 5 cuadros desde el corte (EncabezadoAnimado)
    ...tecleo(PREGUNTAS.ocde.split(" ").map((_, i) => CORTE_OCDE + 5 * i)),
    ...tecleo(C.tituloEdades),
    { archivo: "whoosh-camara", desde: C.foco, volumen: 0.3 }, // la cámara va a Tierra del Fuego
    { archivo: "papel", desde: C.foco + 12, volumen: 0.25 }, // su detalle
    { archivo: "whoosh-camara", desde: C.caida, volumen: 0.3 }, // y vuelve
    // las líneas de la OCDE: el lápiz dura 30 cuadros y la línea se dibuja en 24, pero cortarlo ahí lo terminaba en seco
    // (a los 0,8 s todavía suena a −13 dB). Se apaga solo hacia el segundo
    { archivo: "lapiz", desde: C.paises, volumen: 0.2 },
    // las cajas de las edades no suenan: seis golpes en 3,5 s le parecieron "insostenibles" al autor (13/12/2026)
    { archivo: "whoosh-camara", desde: C.joven, volumen: 0.25 }, // la cámara se acerca a las más jóvenes
    ] satisfies Efecto[]
  ).map((e) =>
    e.archivo === "caja" ? { archivo: sonidoCaja, desde: e.desde, volumen: SONIDOS_CAJA[sonidoCaja] * nivel } : { ...e, volumen: e.volumen * nivel },
  );
// Los que tenía el video antes del comentario (las cajas, con su sonido desde el pedido del autor del 13/12/2026)
const EFECTOS_ANTES: Efecto[] = [
  { archivo: "whoosh-camara", desde: 0, volumen: 0.3 }, // la cámara se aleja sobre el satélite
  { archivo: "papel", desde: C.argentina, volumen: 0.25 },
  { archivo: "tick-dato", desde: C.pico, volumen: 0.35 },
  { archivo: "tick-dato", desde: C.ult, volumen: 0.35 },
  caja(C.baja), // la caja de cuánto bajó en el país
  { archivo: "lapiz", desde: C.bordes, volumen: 0.2 },
  { archivo: "papel", desde: C.color, volumen: 0.3 },
  { archivo: "papel", desde: C.todas, volumen: 0.25 },
  ...rotulo(C.menor),
  ...C.rotulos.flatMap(rotulo),
  { archivo: "papel", desde: C.foco, volumen: 0.3 },
  { archivo: "tick-dato", desde: C.ini, volumen: 0.4 },
  { archivo: "tick-dato", desde: C.fin, volumen: 0.4 },
  { archivo: "papel", desde: CORTE_OCDE, volumen: 0.3 },
  caja(C.ocdeCifra),
  caja(C.argentinaCifra),
  { archivo: "papel", desde: CORTE_EDADES, volumen: 0.3 },
  ...MARCAS_EDAD.map((m): Efecto => ({ archivo: "lapiz", desde: m.desde, volumen: 0.2 })),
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
const DetallePais: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris(CUATRO);
  const { fps } = useVideoConfig();
  // "Etiquetas: fundido de 15 cuadros (E)", cuando empieza la parte de las jurisdicciones (la guía no mide la curva:
  // suave en los dos extremos)
  const sale = tramo(f, C.tituloProvincias[0], 15, Easing.inOut(Easing.quad));
  if (sale >= 1) return null;
  const ancho = W - z.right - referencia.x;
  const filas = [
    { anio: datos.anioPico, valor: datos.pico, texto: n0(datos.pico), desde: C.anioIni, cifraDesde: C.pico, color: ANTES },
    { anio: datos.anioUlt, valor: datos.nUlt, texto: n0(datos.nUlt), desde: C.anioFin, cifraDesde: C.ult, color: AHORA },
  ];
  const mayor = Math.max(...filas.map((fila) => fila.valor));
  return (
    <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: ancho, opacity: 1 - sale }}>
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
          <div key={anio} style={{ marginTop: 0.01 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
            <div style={{ display: "flex", alignItems: "baseline" }}>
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
          </div>
        );
      })}
      <div style={{ marginTop: 0.016 * L }}>
        {/* la caja se barre cuando la voz dice la cifra. El nombre va en dos renglones: en uno no entra con esta letra */}
        <CifraEnCaja
          L={L}
          f={f}
          t0={C.baja - 16}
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
    { clave: "argentina" as const, nombre: "Argentina", color: AHORA, grosor: 0.006 * L, t0: C.argentinaCifra - 16, cifra: variacion(datos.caida), caja: undefined },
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
const FOCOS_EDAD: FocoEdad[] = [{ desde: C.joven, fila: MAS_BAJO }, { desde: C.grupo }, ...MARCAS_EDAD.map((m) => ({ desde: m.desde, fila: m.fila, anio: m.anio }))];
if (FOCOS_EDAD.some((foco, i) => i > 0 && foco.desde < FOCOS_EDAD[i - 1].desde + 12)) throw new Error("Un foco de las edades empieza antes de que termine el anterior");
const luzEdad = (f: number, fila: number, parte: "nombre" | "ini" | "fin" | "caja") =>
  FOCOS_EDAD.reduce((luz, foco) => {
    const k = tramo(f, foco.desde, 12, (t) => t);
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
  const leyenda = tramo(f, C.edades - 10, 10, Easing.out(Easing.quad));
  const muestra = (color: string, texto: number) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.008 * L, marginLeft: 0.025 * L }}>
      <span style={{ display: "inline-block", width: 0.03 * W, height: 0.012 * H, background: color }} />
      {texto}
    </span>
  );
  // la cámara: el centro de cada fila, el de la fila encendida y cuánto se acercó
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
                {marca ? (
                  <span style={{ fontWeight: 400, fontStyle: "italic", color: GRIS, opacity: tramo(f, marca.desde + 6, 8, Easing.out(Easing.cubic)) }}> · {marca.texto}</span>
                ) : null}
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
                    // el borde de tinta se dibuja alrededor de la barra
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

// El título de cada parte: la pregunta (con la voz, si la dice) y su fuente. Cambia de golpe en cada parte.
const FUENTES = {
  pais: `Nacimientos registrados en la Argentina, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.fuente}`,
  provincias: fuenteGris,
  ocde: `Nacimientos por año, cambio desde ${datos.anioPico}, ${datos.anioPico} a ${datos.anioUlt}. Fuentes: ${datos.natalidadFuente} y, para la OCDE, Banco Mundial`,
  edades: `Nacimientos registrados según la edad al tener un hijo, ${datos.anioPico} y ${datos.anioUlt}. Fuente: ${datos.fuente}`,
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────

// marcas: la lee la inspección por hoja de contacto, el video no la usa. nivelEfectos: cuánto suben los efectos (1 es
// como estaban antes del comentario del 13/12/2026). sonidoCaja: el sonido de las cajas con cifra
export const NatalidadCompleto: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; nivelEfectos?: number; sonidoCaja?: SonidoCaja }> = ({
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
  const parte = frame < C.tituloProvincias[0] ? "pais" : frame < CORTE_OCDE ? "provincias" : frame < CORTE_EDADES ? "ocde" : "edades";
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < CORTE_OCDE ? (
        <>
          <CamaraTierra f={f}>
            <MapaGrisAnimado
              marco={false}
              bordes={C.bordes}
              filas={FILAS}
              rotulos={CUATRO}
              cifra={variacion}
              leyenda={{ titulo: "Cuánto bajó", formato: pct }}
              // sin la nota sobre el mapa ("La natalidad bajó en las 24 jurisdicciones..."): el autor eligió sacarla el
              // 13/12/2026, por el comentario que la vio genérica. La voz lo dice.
              nota={[]}
              pregunta={PREGUNTAS.provincias}
              fuente={FUENTES.provincias}
              momentos={{ mapa: 0, titulo: C.tituloProvincias[0], palabras: C.tituloProvincias, color: C.color, leyenda: C.todas, rotulos: C.rotulos }}
              pasajero={{ codigo: MENOR.codigo, desde: C.menor, hasta: C.dondeMas, aclaracion: "la que menos bajó" }}
              foco={{ codigo: MAYOR.codigo, desde: C.foco, referencia: 0 }}
              luzRotulos={luzRotulosTierra(f)}
            />
          </CamaraTierra>
          {/* el satélite tapa el mapa gris y se funde encima antes del corte */}
          {parte === "pais" ? <ArranqueSatelite f={f} m={M_PAIS} rotulos={CUATRO} /> : null}
          <DetallePais f={f} />
          <DetalleMayor f={f} />
        </>
      ) : frame < CORTE_EDADES ? (
        <Asienta f={f} desde={CORTE_OCDE}>
          <EscenaOcde f={f} />
        </Asienta>
      ) : (
        <Asienta f={f} desde={CORTE_EDADES}>
          <EscenaEdades f={f} />
        </Asienta>
      )}
      {parte === "pais" ? <EncabezadoAnimado f={f} desde={C.tituloPais[0]} pregunta={PREGUNTAS.pais} fuente={FUENTES.pais} papel={false} tiempos={C.tituloPais} /> : null}
      {parte === "provincias" ? (
        <EncabezadoAnimado f={f} desde={C.tituloProvincias[0]} pregunta={PREGUNTAS.provincias} fuente={FUENTES.provincias} papel={false} tiempos={C.tituloProvincias} />
      ) : null}
      {parte === "ocde" ? <EncabezadoAnimado f={f} desde={CORTE_OCDE} pregunta={PREGUNTAS.ocde} fuente={FUENTES.ocde} papel={false} /> : null}
      {parte === "edades" ? <EncabezadoAnimado f={f} desde={CORTE_EDADES} pregunta={PREGUNTAS.edades} fuente={FUENTES.edades} papel={false} tiempos={C.tituloEdades} /> : null}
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
