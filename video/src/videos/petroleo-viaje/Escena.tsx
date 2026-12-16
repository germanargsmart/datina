// La escena del segundo video del petróleo, "el viaje del barril" (pedido del autor del 13 de diciembre de 2026: "hay
// mucho espacio para mejorar en el de petróleo, con vigías, torres, fotos de Neuquén, la Patagonia, etc. Hacelo dando
// una vuelta de tuerca. Y donde se exporta o consume eso con un barco y el principal consumidor"). El primer video
// (src/videos/petroleo/) queda como estaba. Este recibe los momentos de afuera: los usan la maqueta (Maqueta.tsx, con
// momentos fijos) y el video (PetroleoViaje.tsx, con los de la voz). Una sola metáfora, el barril, y tres partes:
// 1. El campo: "¿Es la Argentina un país petrolero?". La estepa de Añelo (foto libre) con cigüeñas y una torre dibujadas
//    que bombean. Sube una hoja de papel con el puesto en el mundo (EIA) y cien barriles, cada uno el 1% del petróleo
//    del mundo: el de la Argentina se llena menos que entero. Después la hoja tapa el paisaje y cada año es una columna
//    de barriles (cada uno, 100 mil barriles por día) que se llena con el resto abajo y Vaca Muerta arriba, con el mes
//    más alto como una línea.
// 2. Neuquén (corte): "¿De qué provincias sale el petróleo?". El mapa con Neuquén hecho de la foto de sus bardas y diez
//    barriles del país, siete de Neuquén. La cámara va a Neuquén, aparecen las máquinas en Añelo y su puesto si fuera
//    un país, entre sus vecinos de la tabla.
// 3. El barco (corte): "¿Quién compra el petróleo que se exporta?". América en vertical, lo exportado en dólares, Estados
//    Unidos que paga casi seis de cada diez y un petrolero que va de Bahía Blanca a Houston por un recorrido estimado
//    (el de Rutas comerciales). Chile, el segundo, sin recorrido: el de la tabla es un artefacto de los datos.
// Ninguna cifra a mano: todo sale de src/datos/petroleo.json (preparar-petroleo.mjs) y src/datos/petroleo-viaje.json
// (preparar-petroleo-viaje.mjs) con src/estilo/textos.ts.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolateColors,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { geoArea, geoMercator, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import datos from "../../datos/petroleo.json";
import viaje from "../../datos/petroleo-viaje.json";
import { Cuadricula, Papel, PAPEL, TexturaPapelViva } from "../../estilo/papel";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { enPoses } from "../../estilo/reloj";
import { mayus, n0, pct, veces } from "../../estilo/textos";
import { geo, zona } from "../lugares/Bocetos";
import { centroVisual, GRIS_MAPA, useMapa } from "../lugares/mapas";
import {
  Bajada,
  barraQueCrece,
  EncabezadoAnimado,
  tramo,
} from "../lugares/piezas";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { Aros, barril } from "./maquinas";
import { BarcoCollage, CiguenaCollage, PapelRasgado, Puntos, TorreCollage } from "./collage";
import { renglones, useLetra } from "../otros-datos/letra";
import { finPregunta, FuenteAbajo, pisoFuente, trasPregunta } from "../otros-datos/fuente";

export const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
export const PREGUNTAS = {
  mundo: "¿Es la Argentina un país petrolero?",
  neuquen: "¿De qué provincias sale el petróleo?",
  barco: "¿Quién compra el petróleo que se exporta?",
};

const MUNDO = datos.mundo;
const ANIOS = datos.evolucion;
export const PRIMERA = datos.provincias[0];
// las fotos son de Añelo: si la primera dejara de ser Neuquén, esta escena no sirve
if (PRIMERA.codigo !== "58")
  throw new Error(
    "La provincia que más produce ya no es Neuquén: las fotos y el texto son de Neuquén",
  );
const EXPORTADO = viaje.serie.at(-1)!;
const BASE = viaje.serie.find((s) => s.anio === ANIOS[0].anio);
if (!BASE) throw new Error(`No hay exportaciones de ${ANIOS[0].anio}`);
export const ANIO_BASE = BASE.anio;
const [COMPRADOR, SEGUNDO] = EXPORTADO.paises;
if (COMPRADOR.codigo !== viaje.barco.destino || SEGUNDO.codigo !== "CL")
  throw new Error(
    "Cambió quién compra: el barco y Chile ya no son los dos primeros",
  );
export const VECES_EXPORTADO = veces(EXPORTADO.musd, BASE.musd);
export const ANIO_EXPORTADO = EXPORTADO.anio;
// lo exportado como lo lee la voz (guion-voz-petroleo-viaje.mjs): sin decimales, con punto de miles
export const CIFRA_EXPORTADA = n0(Math.round(EXPORTADO.musd));

// Colores: celeste, lo argentino (el barril de la Argentina, Vaca Muerta, Neuquén). Sol, quien compra. Gris, el resto.
const CELESTE = DATINA.celesteFuerte;
const TIERRA = "#d6d3c5"; // GRIS_MAPA al 40% sobre el papel, macizo para poder pasar a otro color
const PROVINCIAS_GRIS = "#c9c6b8"; // GRIS_MAPA al 55% sobre el papel
const SOL_CLARO = "#f8d67b"; // el sol a la mitad sobre el papel: el segundo comprador

// Abajo del todo, chicas y resumidas (otros-datos/fuente.tsx, pedidos del autor del 14/12/2026): el organismo y, entre
// paréntesis, el año de lo que se muestra de él. Las enteras van en la descripción (guiones/petroleo-viaje-descripcion.md).
// Los doce meses de Neuquén quedan enteros: ningún rótulo los dice y en la nota del 7 de cada 10 no entran con la letra B
// (son tres renglones más). La del barco va a la izquierda, al lado de la Patagonia, en dos renglones: con "en dólares de
// cada año" eran tres y tapaba a Chile (ese dato queda en la descripción). Lo estimado del recorrido lo dice el rótulo
// del mapa
const ANIO_RECORD = datos.mes.match(/\d{4}$/)?.[0];
if (!ANIO_RECORD) throw new Error(`No hay año en "${datos.mes}"`);
const FUENTES = {
  mundo: `Fuentes: EIA (${MUNDO.anio}) y ${datos.fuenteCorta} (${ANIOS[0].anio} a ${ANIO_RECORD})`,
  neuquen: `Fuentes: ${datos.fuenteCorta} (doce meses hasta ${datos.hasta}) y EIA (${MUNDO.neuquen.anio})`,
  barco: `Fuente: INDEC (${ANIO_BASE} y ${ANIO_EXPORTADO})`,
};
// Los renglones de cada pregunta en Playfair, mirando el cuadro (finPregunta)
const RENGLONES_PREGUNTA = 3;

export type Momentos = {
  palabrasMundo: number[]; // el cuadro de cada palabra de la primera pregunta
  numero: number; // "el productor número 21": sube la hoja con el puesto
  argentina: number; // "menos del 1%": se llena su barril
  anios: number; // "Pero": la hoja tapa el paisaje y se llenan las columnas
  crecio: number; // "55%": la flecha de 2019 a 2025
  cifra0: number; // la cifra del primer año
  cifra1: number; // la del último
  vacaMuerta: number; // "Vaca Muerta": su parte pasa a celeste fuerte
  record: number; // el mes más alto: la línea
  corteNeuquen: number; // la segunda parte
  palabrasNeuquen: number[];
  diez: number; // "De cada 10": los diez barriles
  siete: number; // "7": se llenan siete
  neuquen: number; // "Neuquén": la foto en la provincia
  foco: number; // "Si fuera un país": la cámara y el puesto
  puesto: number; // "puesto": la fila de Neuquén entre sus vecinos
  corteBarco: number; // la tercera parte
  palabrasBarco: number[];
  exporta: number; // "exportó"
  cifra: number; // lo exportado
  veces: number; // las dos columnas y las veces
  comprador: number; // "Estados Unidos"
  barco: number; // "adonde viaja en barco": zarpa
  chile: number;
  datina: number;
};

// Lo que tarda cada cosa en quedar entera (cada rótulo, entero 1,2 s antes de su corte: REGLAS.md)
const ESCALON_COLUMNAS = 6;
const DURACION_BARRA = 28; // barraQueCrece, 11 poses
export const COLUMNAS_LLENAS =
  10 + ESCALON_COLUMNAS * (ANIOS.length - 1) + DURACION_BARRA;
const DURACION_BAJADA = 10;
const VIAJE = 96; // lo que tarda el barco de Bahía Blanca a Houston
export const DURACION_LAPIZ = 22; // "Subrayado a mano (E)", lineal como se midió

export const controlarMomentos = (m: Momentos) => {
  const orden = [
    m.numero,
    m.argentina,
    m.anios,
    m.crecio,
    m.cifra0,
    m.cifra1,
    m.vacaMuerta,
    m.record,
    m.corteNeuquen,
    m.diez,
    m.siete,
    m.neuquen,
    m.foco,
    m.puesto,
    m.corteBarco,
    m.exporta,
    m.cifra,
    m.veces,
    m.comprador,
    m.barco,
    m.chile,
    m.datina,
  ];
  if (orden.some((t, i) => i > 0 && t <= orden[i - 1]))
    throw new Error("Los momentos no están en el orden del texto");
  if (m.anios - m.argentina < DURACION_BARRA + 36)
    throw new Error(
      "El barril de la Argentina no llega a verse lleno 1,2 s antes de que la hoja tape el paisaje",
    );
  if (m.crecio < m.anios + COLUMNAS_LLENAS)
    throw new Error(
      "La flecha del aumento sale antes de que las columnas estén llenas",
    );
  if (m.corteNeuquen - m.record < DURACION_LAPIZ + 36)
    throw new Error("El mes más alto no llega a verse 1,2 s antes del corte");
  if (m.corteNeuquen - m.vacaMuerta < DURACION_BAJADA + 36)
    throw new Error("Lo de Vaca Muerta no llega a verse 1,2 s antes del corte");
  if (m.corteBarco - m.puesto < DURACION_BAJADA + 36)
    throw new Error(
      "La fila de Neuquén no llega a verse 1,2 s antes del corte",
    );
  if (m.foco - m.neuquen < 12)
    throw new Error("La cámara sale antes de que Neuquén se llene con la foto");
  if (m.datina - (m.barco + VIAJE) < 36)
    throw new Error("El barco no llega a Houston 1,2 s antes del cierre");
  if (m.datina - m.chile < DURACION_BAJADA + 36)
    throw new Error("Chile no llega a verse 1,2 s antes del cierre");
};

// "Asentamiento después de un corte (C)": lo nuevo sube 0,03 H y aparece en 15 cuadros, ease-out (como en NatalidadCompleto)
export const Asienta: React.FC<{
  f: number;
  desde: number;
  children: React.ReactNode;
}> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 15, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill
      style={
        k < 1
          ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` }
          : undefined
      }
    >
      {children}
    </AbsoluteFill>
  );
};

// Una cifra sin caja: el nombre, el número en Anton y una nota, cada uno subiendo enfocado (Bajada), uno tras otro
export const Cifra: React.FC<{
  f: number;
  desde: number;
  desdeCifra?: number;
  x: number;
  y: number;
  ancho: number;
  nombre?: string;
  cifra: string;
  nota?: string;
  tam?: number;
  color?: string;
  alinear?: "left" | "right";
}> = ({
  f,
  desde,
  desdeCifra = desde + 4,
  x,
  y,
  ancho,
  nombre,
  cifra,
  nota,
  tam = 0.075,
  color = TINTA,
  alinear = "left",
}) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const T = useLetra();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: ancho,
        textAlign: alinear,
      }}
    >
      {nombre ? (
        <Bajada
          f={f}
          desde={desde}
          L={L}
          H={H}
          style={{
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nombre * L,
            lineHeight: 1.2,
            color: TINTA,
          }}
        >
          {nombre}
        </Bajada>
      ) : null}
      <Bajada
        f={f}
        desde={desdeCifra}
        L={L}
        H={H}
        style={{
          fontFamily: ANTON,
          fontSize: tam * L,
          lineHeight: 1.08,
          color,
        }}
      >
        {cifra}
      </Bajada>
      {nota ? (
        <Bajada
          f={f}
          desde={desdeCifra + 6}
          L={L}
          H={H}
          style={{
            fontFamily: COURIER,
            fontStyle: "italic",
            fontSize: T.nota * L,
            lineHeight: 1.25,
            color: GRIS,
          }}
        >
          {nota}
        </Bajada>
      ) : null}
    </div>
  );
};

// Una línea que se dibuja de punta a punta (`k` de 0 a 1)
export const dibujada = (k: number) =>
  k < 1
    ? {
        pathLength: 1,
        strokeDasharray: "1 1",
        strokeDashoffset: 1 - Math.max(0, k),
      }
    : {};

// ─── 1. El campo ──────────────────────────────────────────────────────────────────────────────────────────────

// La foto de la estepa de Añelo llena el cuadro (3240 x 2160, recortada a lo alto): las bardas rojas quedan a un 54% de
// la altura. Encima, recortes de papel de fotos de dominio público (collage.tsx, pedido del autor del 14/12/2026): sobre
// la barda, una cigüeña lejana y la torre del primer pozo de Comodoro Rivadavia (1907), que se despliega mientras entra
// la pregunta. Adelante, abajo, una cigüeña grande de Texas (2014) que se pega de golpe en el primer cuadro, arranca
// quieta y toma velocidad: se ve entera hasta que sube la hoja. El fondo se acerca 0,6% por segundo y la cigüeña de
// adelante 1,1%: da profundidad.
// Dos fondos para elegir (14/12/2026): "foto", la estepa a sangre como en la v2, o "papel", la estepa como una tira de
// foto rasgada sobre papel, con un papel celeste liso detrás y una trama de puntos.
const FONDO_CAMPO = "papel" as "foto" | "papel";

export const EscenaCampo: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const escala = 1 + (0.006 * f) / fps;
  const escalaFrente = 1 + (0.011 * f) / fps;
  // la foto, recortada a lo alto como object-fit: cover
  const foto = (
    <image
      href={staticFile(`imagenes/${IMAGENES["anelo-estepa"].archivo}`)}
      x={(W - (H * 3) / 2) / 2}
      y={0}
      width={(H * 3) / 2}
      height={H}
    />
  );
  const lejos = (
    <>
      <CiguenaCollage
        id="campo-lejos"
        x={0.2 * W}
        y={0.572 * H}
        ancho={0.27 * W}
        f={f}
        fase={2.6}
        periodo={76}
        entra={8}
      />
      <TorreCollage
        id="campo-torre"
        x={0.875 * W}
        y={0.562 * H}
        alto={0.235 * H}
        f={f}
        entra={4}
      />
    </>
  );
  return (
    <>
      {FONDO_CAMPO === "papel" ? (
        <>
          <Papel />
          <TexturaPapelViva semitono />
        </>
      ) : null}
      <AbsoluteFill style={{ scale: String(escala) }}>
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          {FONDO_CAMPO === "papel" ? (
            <>
              <PapelRasgado
                id="campo-cielo"
                x0={0.1 * W}
                y0={0.335 * H}
                x1={1.04 * W}
                y1={0.5 * H}
                giro={2.2}
                margen={0}
                relleno={DATINA.celeste}
              />
              <Puntos
                id="campo-puntos"
                x={-0.02 * W}
                y={0.75 * H}
                ancho={0.5 * W}
                alto={0.12 * H}
                paso={0.022 * W}
                color={DATINA.celesteFuerte}
              />
              <PapelRasgado
                id="campo-foto"
                x0={-0.04 * W}
                y0={0.455 * H}
                x1={1.04 * W}
                y1={0.755 * H}
                giro={-1.6}
                margen={12}
              >
                {foto}
              </PapelRasgado>
            </>
          ) : (
            foto
          )}
          {lejos}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ scale: String(escalaFrente) }}>
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <CiguenaCollage
            id="campo-frente"
            x={0.42 * W}
            y={0.955 * H}
            ancho={0.92 * W}
            f={f}
            arranque={18}
          />
        </svg>
      </AbsoluteFill>
    </>
  );
};

// La hoja con el puesto en el mundo y cien barriles: cada uno, el 1% del petróleo del mundo. El de la Argentina (el
// primero) se vacía y se llena de celeste hasta su parte.
const ContenidoMundo: React.FC<{ f: number; m: Momentos; arriba: number }> = ({
  f,
  m,
  arriba,
}) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  // el puesto, su nota y dos renglones: con la letra grande, los cien barriles van de a 25 por fila
  const notaPuesto = `de los productores del mundo, en ${MUNDO.anio}`;
  const textoY =
    arriba + 0.012 * H + 0.065 * L * 1.08 + renglones(notaPuesto, T.nota * L, ancho) * T.nota * L * 1.25 + 0.01 * H;
  const renglon = T.nombre * L * 1.25;
  const POR_FILA = 25;
  const paso = ancho / POR_FILA;
  const bw = 0.8 * paso;
  const bh = 1.2 * bw;
  const filaPaso = bh + 0.0042 * H;
  const grillaY = textoY + 2 * renglon + 0.01 * H;
  if (grillaY + (100 / POR_FILA - 1) * filaPaso + bh > pisoFuente(FUENTES.mundo, W, H))
    throw new Error("Los cien barriles no entran sobre la zona de abajo");
  const vacia = tramo(f, m.argentina, 4, Easing.out(Easing.quad));
  const llena = barraQueCrece(f, m.argentina + 4, fps) * Math.min(1, MUNDO.pct);
  const borde = tramo(f, m.argentina, 8, Easing.out(Easing.cubic));
  const [ax, ay] = [izq + (paso - bw) / 2, grillaY];
  return (
    <AbsoluteFill>
      <Cifra
        f={f}
        desde={m.numero + 6}
        x={izq}
        y={arriba + 0.012 * H}
        ancho={ancho}
        cifra={`Puesto ${MUNDO.puesto}`}
        tam={0.065}
        nota={notaPuesto}
      />
      <Bajada
        f={f}
        desde={m.numero + 14}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: textoY,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.25,
          color: TINTA,
        }}
      >
        Cada barril, el 1% del mundo
      </Bajada>
      <Bajada
        f={f}
        desde={m.argentina + 8}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: textoY + renglon,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.25,
          color: CELESTE,
        }}
      >
        El primero, la Argentina: {pct(MUNDO.pct)}
      </Bajada>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <clipPath id="barril-argentina">
            <path d={barril(ax, ay, bw, bh)} />
          </clipPath>
        </defs>
        {Array.from({ length: 100 }, (_, i) => {
          const fila = Math.floor(i / POR_FILA);
          const col = i % POR_FILA;
          // de a una fila, cada 2 cuadros, subiendo un poco: "Escalonado" en un grupo grande
          const entra = tramo(
            f,
            m.numero + 16 + 2 * fila,
            6,
            Easing.out(Easing.quad),
          );
          const x = izq + col * paso + (paso - bw) / 2;
          const y = grillaY + fila * filaPaso + (1 - entra) * 0.25 * bh;
          const opacidad = i === 0 ? 1 - vacia : 1;
          return (
            <g key={i} opacity={entra * opacidad}>
              <path d={barril(x, y, bw, bh)} fill={GRIS_MAPA} opacity={0.55} />
              <Aros x={x} y={y} ancho={bw} alto={bh} grueso={0.06 * bw} />
            </g>
          );
        })}
        {f >= m.argentina ? (
          <>
            <rect
              x={ax}
              y={ay + bh * (1 - llena)}
              width={bw}
              height={bh * llena}
              fill={CELESTE}
              clipPath="url(#barril-argentina)"
            />
            <Aros x={ax} y={ay} ancho={bw} alto={bh} grueso={0.06 * bw} />
            <path
              d={barril(ax, ay, bw, bh)}
              fill="none"
              stroke={TINTA}
              strokeWidth={0.0035 * L}
              opacity={borde}
            />
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

// Cada año, una columna de barriles (cada uno, 100 mil barriles por día) que se llena: el resto abajo, en gris, y Vaca
// Muerta arriba, en celeste (fuerte cuando la voz la nombra). Una flecha del primero al último con cuánto creció, la
// cifra de los dos extremos y el mes más alto como una línea punteada.
const UNIDAD_BARRIL = 100; // miles de barriles por día en cada barril
const EscenaAnios: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  // la leyenda debajo de la pregunta, el mes más alto debajo de la leyenda y la base para que lo de Vaca Muerta termine
  // sobre la fuente
  const textoRecord = `${mayus(datos.mes)}: ${n0(datos.kbd)} mil, el mes más alto desde ${datos.anioIni}`;
  const textoVm = `Vaca Muerta, de ${n0(ANIOS[0].vacaMuerta)} mil a ${n0(ANIOS.at(-1)!.vacaMuerta)} mil por día. El resto, de ${n0(ANIOS[0].resto)} mil a ${n0(ANIOS.at(-1)!.resto)} mil`;
  const leyendaY = finPregunta(RENGLONES_PREGUNTA, true, W, H) + 0.02 * H;
  const lineaRecord =
    leyendaY +
    2 * T.nombre * L * 1.5 +
    0.015 * H +
    renglones(textoRecord, T.nombre * L, ancho) * T.nombre * L * 1.2 +
    0.006 * H;
  const base =
    pisoFuente(FUENTES.mundo, W, H) - 0.032 * H - renglones(textoVm, T.nota * L, ancho) * T.nota * L * 1.3;
  const paso = (base - lineaRecord) / (datos.kbd / UNIDAD_BARRIL);
  const bh = paso - 0.0042 * H;
  const casilla = ancho / ANIOS.length;
  const bw = 0.5 * casilla;
  const centro = (i: number) => izq + (i + 0.5) * casilla;
  // arriba del último barril de la columna (el de arriba puede estar casi vacío)
  const tope = (v: number) =>
    base - Math.ceil(v / UNIDAD_BARRIL) * paso + (paso - bh);
  const leyenda = tramo(f, m.anios + 8, 10, Easing.out(Easing.quad));
  const fuerte = tramo(f, m.vacaMuerta, 8, Easing.out(Easing.quad));
  const colorVm = interpolateColors(fuerte, [0, 1], [DATINA.celeste, CELESTE]);
  const [a0, a1] = [ANIOS[0], ANIOS.at(-1)!];
  const muestra = (color: string, texto: string) => (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.008 * L,
        marginRight: 0.04 * L,
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: 1.2 * T.nombre * L,
          height: 0.5 * T.nombre * L,
          background: color,
        }}
      />
      {texto}
    </span>
  );
  // la flecha: de arriba de la primera columna a arriba de la última, por encima de las del medio
  const flecha = (t: number) => t; // lineal, como el subrayado a mano medido
  const kFlecha = tramo(f, m.crecio, DURACION_LAPIZ, flecha);
  const p0 = { x: centro(0) + 0.15 * casilla, y: tope(a0.total) - 0.04 * H };
  const p1 = {
    x: centro(ANIOS.length - 1) - 0.42 * casilla,
    y: tope(a1.total) + 0.012 * H,
  };
  const control = { x: (p0.x + p1.x) / 2, y: Math.min(p0.y, p1.y) - 0.03 * H };
  const punta = Math.atan2(p1.y - control.y, p1.x - control.x);
  // la mitad de la curva, para la cifra que va justo debajo
  const medio = {
    x: (p0.x + 2 * control.x + p1.x) / 4,
    y: (p0.y + 2 * control.y + p1.y) / 4,
  };
  const kRecord = tramo(f, m.record, DURACION_LAPIZ, (t) => t);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: izq,
          top: leyendaY,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.5,
          color: TINTA,
          opacity: leyenda,
        }}
      >
        <div>Cada barril: {n0(UNIDAD_BARRIL)} mil por día</div>
        <div>
          {muestra(colorVm, "Vaca Muerta")}
          {muestra(GRIS_MAPA, "El resto")}
        </div>
      </div>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {ANIOS.map((a, i) => {
          const nivel =
            barraQueCrece(f, m.anios + 10 + ESCALON_COLUMNAS * i, fps) *
            (a.total / UNIDAD_BARRIL);
          const resto = Math.min(nivel, a.resto / UNIDAD_BARRIL);
          const x = centro(i) - bw / 2;
          const ranuras = Array.from(
            { length: Math.ceil(nivel) },
            (_, j) => base - (j + 1) * paso + (paso - bh),
          );
          return (
            <g key={a.anio}>
              <defs>
                <clipPath id={`columna-${i}`}>
                  {ranuras.map((y, j) => (
                    <path key={j} d={barril(x, y, bw, bh)} />
                  ))}
                </clipPath>
              </defs>
              <g clipPath={`url(#columna-${i})`}>
                <rect
                  x={x}
                  y={base - resto * paso}
                  width={bw}
                  height={resto * paso}
                  fill={GRIS_MAPA}
                />
                <rect
                  x={x}
                  y={base - nivel * paso}
                  width={bw}
                  height={(nivel - resto) * paso}
                  fill={colorVm}
                />
              </g>
              {ranuras.map((y, j) => (
                <g key={j}>
                  <Aros x={x} y={y} ancho={bw} alto={bh} grueso={0.05 * bw} />
                  <path
                    d={barril(x, y, bw, bh)}
                    fill="none"
                    stroke={TINTA}
                    strokeWidth={0.0015 * L}
                    opacity={0.55}
                  />
                </g>
              ))}
            </g>
          );
        })}
        {/* el mes más alto: una línea punteada a su altura, de izquierda a derecha, hasta antes de la última columna (que
            lleva su cifra arriba) */}
        {f >= m.record ? (
          <line
            x1={izq}
            y1={lineaRecord}
            x2={izq + (ancho - casilla) * kRecord}
            y2={lineaRecord}
            stroke={DATINA.solFuerte}
            strokeWidth={0.004 * L}
            strokeDasharray={`${0.012 * L} ${0.008 * L}`}
          />
        ) : null}
        {f >= m.crecio ? (
          <g
            fill="none"
            stroke={TINTA}
            strokeWidth={0.003 * L}
            strokeLinecap="round"
          >
            <path
              d={`M${p0.x},${p0.y} Q${control.x},${control.y} ${p1.x},${p1.y}`}
              {...dibujada(kFlecha)}
            />
            {kFlecha >= 1 ? (
              <path
                d={`M${p1.x - 0.018 * L * Math.cos(punta - 0.5)},${p1.y - 0.018 * L * Math.sin(punta - 0.5)} L${p1.x},${p1.y} L${p1.x - 0.018 * L * Math.cos(punta + 0.5)},${p1.y - 0.018 * L * Math.sin(punta + 0.5)}`}
              />
            ) : null}
          </g>
        ) : null}
      </svg>
      {/* el año debajo de cada columna */}
      {ANIOS.map((a, i) => (
        <div
          key={a.anio}
          style={{
            position: "absolute",
            left: centro(i) - casilla / 2,
            width: casilla,
            top: base + 0.006 * H,
            textAlign: "center",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nombre * L,
            color: TINTA,
            opacity: leyenda,
          }}
        >
          {a.anio}
        </div>
      ))}
      {/* la cifra de los extremos, cuando la voz la dice */}
      {[
        { a: a0, i: 0, desde: m.cifra0 },
        { a: a1, i: ANIOS.length - 1, desde: m.cifra1 },
      ].map(({ a, i, desde }) => (
        <Bajada
          key={a.anio}
          f={f}
          desde={desde}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: centro(i) - casilla / 2,
            width: casilla,
            top: tope(a.total) - 0.8 * T.cifraChica * L - 0.006 * H,
            textAlign: "center",
            fontFamily: ANTON,
            fontSize: 0.8 * T.cifraChica * L,
            lineHeight: 1,
            color: TINTA,
          }}
        >
          {n0(a.total)}
        </Bajada>
      ))}
      <Bajada
        f={f}
        desde={m.crecio + DURACION_LAPIZ - 4}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: medio.x - 0.15 * W,
          width: 0.3 * W,
          top: medio.y + 0.008 * H,
          textAlign: "center",
          fontFamily: ANTON,
          fontSize: T.cifraChica * L,
          lineHeight: 1,
          color: TINTA,
        }}
      >
        {/* redondeado a la unidad, como lo dice la voz (guion-voz-petroleo-viaje.mjs) */}
        +{pct(Math.round((a1.total / a0.total - 1) * 100))}
      </Bajada>
      <Bajada
        f={f}
        desde={m.record + 6}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: lineaRecord - renglones(textoRecord, T.nombre * L, ancho) * T.nombre * L * 1.2 - 0.006 * H,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.2,
          color: TINTA,
        }}
      >
        {textoRecord}
      </Bajada>
      <Bajada
        f={f}
        desde={m.vacaMuerta}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: base + 0.032 * H,
          width: ancho,
          fontFamily: COURIER,
          fontSize: T.nota * L,
          lineHeight: 1.3,
          color: TINTA,
        }}
      >
        {textoVm}
      </Bajada>
    </AbsoluteFill>
  );
};

// La hoja de papel que sube sobre la foto con el puesto y los cien barriles, y que después tapa todo el paisaje para
// las columnas de cada año. El papel de la hoja es el mismo del fondo, quieto: cuando tapa todo, no se nota el borde.
const Hoja: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  if (f < m.numero) return null;
  // con la fuente abajo, la hoja sube un poco más (antes 0,575 H)
  const arriba = 0.545 * H;
  const entra = tramo(f, m.numero, 15, Easing.out(Easing.cubic));
  const tapa = tramo(f, m.anios, 14, Easing.inOut(Easing.cubic));
  const borde = (H - (H - arriba) * entra) * (1 - tapa);
  const sale = tramo(f, m.anios, 8, Easing.out(Easing.quad));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: borde,
          width: W,
          height: H - borde,
          overflow: "hidden",
          boxShadow: tapa < 1 ? "0 -8px 22px rgba(0,0,0,0.28)" : "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -borde,
            width: W,
            height: H,
          }}
        >
          <Papel />
          <Cuadricula W={W} H={H} />
        </div>
      </div>
      {sale < 1 ? (
        // lo de la hoja sube con ella al entrar y se apaga cuando la hoja tapa el paisaje
        <AbsoluteFill
          style={{
            opacity: 1 - sale,
            translate: `0px ${(H - arriba) * (1 - entra)}px`,
          }}
        >
          <ContenidoMundo f={f} m={m} arriba={arriba} />
        </AbsoluteFill>
      ) : null}
      {f >= m.anios + 8 ? (
        <Asienta f={f} desde={m.anios + 8}>
          <EscenaAnios f={f} m={m} />
        </Asienta>
      ) : null}
    </>
  );
};

// ─── 2. Neuquén ───────────────────────────────────────────────────────────────────────────────────────────────

const NEUQUEN = PRIMERA.codigo;
const ANELO: [number, number] = [-68.79, -38.35]; // Añelo, en el centro de Vaca Muerta: de ahí son las dos fotos
const ZOOM = 2.5;

// La lupa sobre Añelo: un círculo con la foto de la estepa y, sobre la barda, una cigüeña y una torre en collage. Entra
// creciendo de 0,9 a 1 con ease-out (nada aparece de la nada) y una línea la une con el punto de Añelo en el mapa.
const Lupa: React.FC<{
  f: number;
  desde: number;
  cx: number;
  cy: number;
  r: number;
  hacia: [number, number];
}> = ({ f, desde, cx, cy, r, hacia }) => {
  const { width: W, height: H } = useVideoConfig();
  if (f < desde) return null;
  const k = tramo(f, desde, 8, Easing.out(Easing.cubic));
  const linea = tramo(f, desde + 2, 8, Easing.out(Easing.quad));
  const D = 2 * r;
  // la foto: la barda (54% de su alto) al 64% de la lupa. La torre, lejos sobre la barda, y la cigüeña más adelante
  const alto = 3 * D;
  const ang = Math.atan2(hacia[1] - cy, hacia[0] - cx);
  const borde = [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  return (
    <>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <line
          x1={borde[0]}
          y1={borde[1]}
          x2={hacia[0]}
          y2={hacia[1]}
          stroke={TINTA}
          strokeWidth={0.0035 * W}
          {...dibujada(linea)}
        />
        <circle
          cx={hacia[0]}
          cy={hacia[1]}
          r={0.008 * W}
          fill={TINTA}
          stroke={PAPEL}
          strokeWidth={0.003 * W}
          opacity={linea}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - r,
          top: cy - r,
          width: D,
          height: D,
          borderRadius: "50%",
          overflow: "hidden",
          border: `${0.008 * W}px solid ${PAPEL}`,
          boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
          boxSizing: "border-box",
          opacity: k,
          scale: String(0.9 + 0.1 * k),
        }}
      >
        <Img
          src={staticFile(`imagenes/${IMAGENES["anelo-estepa"].archivo}`)}
          style={{
            position: "absolute",
            height: alto,
            width: 1.5 * alto,
            left: (D - 1.5 * alto) / 2,
            top: 0.64 * D - 0.54 * alto,
          }}
        />
        <svg
          width={D}
          height={D}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          {/* en collage desde el 14/12/2026, como las del comienzo: la torre de 1907 y la cigüeña de Texas, pegadas
              cuando la lupa termina de abrirse (ids propios: los filtros no se cruzan con los del comienzo) */}
          <TorreCollage
            id="lupa-torre"
            x={0.74 * D}
            y={0.645 * D}
            alto={0.42 * D}
            f={f}
            entra={desde + 6}
          />
          <CiguenaCollage
            id="lupa-ciguena"
            x={0.3 * D}
            y={0.75 * D}
            ancho={0.44 * D}
            f={f}
            fase={0.8}
            periodo={76}
            entra={desde + 9}
          />
        </svg>
      </div>
    </>
  );
};

const EscenaNeuquen: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W0, height: H0, fps } = useVideoConfig();
  const z = zona(W0, H0);
  // el mapa, a la izquierda y debajo de la pregunta
  const { W, H, L, proyeccion, camino } = useMapa(
    z.left,
    0.3 * H0,
    0.47 * W0,
    0.91 * H0,
  );
  const nqn = geo.features.find((p) => p.properties.codigo_indec === NEUQUEN)!;
  const d = useMemo(() => camino(nqn) ?? "", [camino, nqn]);
  const centro = useMemo(
    () => centroVisual(NEUQUEN, proyeccion, camino),
    [proyeccion, camino],
  );
  const [[bx0, by0], [bx1, by1]] = camino.bounds(nqn);
  const anelo = proyeccion(ANELO)!;
  // la cámara: Neuquén va de su lugar a (0,28 W, 0,6 H) y se acerca 2,5 veces
  const k = tramo(f, m.foco, 18, Easing.inOut(Easing.cubic));
  const zoom = 1 + (ZOOM - 1) * k;
  const destino = [0.28 * W, 0.6 * H];
  const lugar = [
    centro[0] + (destino[0] - centro[0]) * k,
    centro[1] + (destino[1] - centro[1]) * k,
  ];
  const tx = lugar[0] - zoom * centro[0];
  const ty = lugar[1] - zoom * centro[1];
  const apaga = tramo(f, m.foco, 18, Easing.inOut(Easing.cubic));
  const foto = tramo(f, m.neuquen, 12, Easing.out(Easing.cubic));
  const contorno = tramo(f, m.neuquen, 14, Easing.out(Easing.quad));
  // la columna de la derecha: diez barriles, siete de Neuquén, y después su puesto si fuera un país. Cada bloque
  // empieza donde termina el anterior: la letra manda
  const T = useLetra();
  const izq = 0.48 * W;
  const ancho = W - z.right - izq;
  const bw = 0.155 * ancho;
  const hueco = (ancho - 5 * bw) / 4;
  const bh = 1.28 * bw;
  const textoDiez = "De cada 10 barriles";
  const diezY = finPregunta(RENGLONES_PREGUNTA, false, W, H) + 0.03 * H;
  const barrilesY = diezY + renglones(textoDiez, T.nombre * L, ancho) * T.nombre * L * 1.25 + 0.008 * H;
  const parte = PRIMERA.pctPais / 10; // barriles de los diez: 6,98
  const notaSiete = `salen de ${PRIMERA.nombre}: el ${pct(PRIMERA.pctPais)} del país`;
  const sieteY = barrilesY + 2 * bh + 0.02 * H;
  const ladderY =
    sieteY + 0.058 * L * 1.08 + renglones(notaSiete, T.nota * L, ancho) * T.nota * L * 1.25 + 0.015 * H;
  const filasY = ladderY + T.nombre * L * 1.2 + 0.065 * L * 1.08 + T.nota * L * 1.25 + 0.012 * H;
  const filaPaso = 1.25 * T.nombre * L + 0.008 * H;
  if (filasY + 3 * filaPaso > pisoFuente(FUENTES.neuquen, W, H)) throw new Error("El puesto de Neuquén y sus vecinos no entran sobre la zona de abajo");
  const filas = [
    {
      puesto: MUNDO.neuquen.puesto - 1,
      nombre: MUNDO.neuquen.arriba,
      desde: m.foco + 16,
    },
    { puesto: MUNDO.neuquen.puesto, nombre: PRIMERA.nombre, desde: m.puesto },
    {
      puesto: MUNDO.neuquen.puesto + 1,
      nombre: MUNDO.neuquen.abajo,
      desde: m.foco + 22,
    },
  ];
  // la lupa: cuando llega la cámara, un círculo arriba de Neuquén muestra de cerca lo que hay en Añelo
  const aneloFinal = [
    destino[0] + ZOOM * (anelo[0] - centro[0]),
    destino[1] + ZOOM * (anelo[1] - centro[1]),
  ];
  const lupaR = 0.17 * W;
  const lupa = {
    x: Math.min(
      Math.max(aneloFinal[0] - 0.03 * W, z.left + lupaR),
      izq - 0.03 * W - lupaR,
    ),
    y: Math.max(
      0.31 * H + lupaR,
      Math.min(aneloFinal[1] - lupaR - 0.07 * H, 0.42 * H),
    ),
  };
  const desdeLupa = m.foco + 18;
  const textoAnelo = "Añelo, Vaca Muerta";
  // Courier avanza 0,6 de su tamaño por letra, más el relleno de la tira
  const anchoAnelo = textoAnelo.length * 0.6 * T.nota * L + 0.02 * L;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${zoom})`,
        }}
      >
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          <g opacity={1 - 0.65 * apaga}>
            {geo.features.map((p) => (
              <path
                key={p.properties.codigo_indec}
                d={camino(p) ?? ""}
                fill={PROVINCIAS_GRIS}
                stroke={PAPEL}
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </svg>
        {/* Neuquén hecho de la foto de sus bardas, que se barre de izquierda a derecha */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: W,
            height: H,
            clipPath: `path('${d}')`,
            opacity: f < m.neuquen ? 0 : 1,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: bx0,
              top: by0,
              width: bx1 - bx0,
              height: by1 - by0,
              overflow: "hidden",
              clipPath:
                foto < 1 ? `inset(0 ${(1 - foto) * 100}% 0 0)` : undefined,
            }}
          >
            {/* sin el cielo: la franja de las bardas (del 35% al 95% de la altura de la foto) cubre la provincia */}
            <Img
              src={staticFile(`imagenes/${IMAGENES["anelo-bardas"].archivo}`)}
              style={{
                position: "absolute",
                left: (bx1 - bx0) / 2 - (1.5 * (by1 - by0)) / 0.6 / 2,
                top: (-0.35 * (by1 - by0)) / 0.6,
                width: (1.5 * (by1 - by0)) / 0.6,
                height: (by1 - by0) / 0.6,
              }}
            />
          </div>
        </div>
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          {f >= m.neuquen ? (
            <path
              d={d}
              fill="none"
              stroke={TINTA}
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
              {...dibujada(contorno)}
            />
          ) : null}
        </svg>
      </AbsoluteFill>
      <Lupa
        f={f}
        desde={desdeLupa}
        cx={lupa.x}
        cy={lupa.y}
        r={lupaR}
        hacia={aneloFinal as [number, number]}
      />
      {/* el nombre del lugar, en una tira de papel sobre el borde de la lupa */}
      <Bajada
        f={f}
        desde={desdeLupa + 8}
        L={L}
        H={H}
        style={{
          position: "absolute",
          // centrada en la lupa, pero sin llegar a la columna de la derecha: con la letra grande la tocaba
          left: Math.max(
            z.left,
            Math.min(lupa.x - anchoAnelo / 2, izq - 0.03 * W - anchoAnelo),
          ),
          top: lupa.y + lupaR - 0.016 * H,
          width: anchoAnelo,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            background: PAPEL,
            padding: `${0.004 * L}px ${0.01 * L}px`,
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nota * L,
            color: TINTA,
            boxShadow: "0 3px 8px rgba(0,0,0,0.25)",
          }}
        >
          {textoAnelo}
        </span>
      </Bajada>
      {/* diez barriles del país: siete de Neuquén */}
      <Bajada
        f={f}
        desde={m.diez}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: diezY,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.25,
          color: TINTA,
        }}
      >
        {textoDiez}
      </Bajada>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const fila = Math.floor(i / 5);
          const col = i % 5;
          const entra = tramo(f, m.diez + 3 * i, 6, Easing.out(Easing.quad));
          const x = izq + col * (bw + hueco);
          const y =
            barrilesY + fila * (bh + 0.01 * H) + (1 - entra) * 0.25 * bh;
          const llena =
            i < Math.ceil(parte)
              ? barraQueCrece(f, m.siete + 4 * i, fps) * Math.min(1, parte - i)
              : 0;
          return (
            <g key={i} opacity={entra}>
              <defs>
                <clipPath id={`diez-${i}`}>
                  <path d={barril(x, y, bw, bh)} />
                </clipPath>
              </defs>
              <path d={barril(x, y, bw, bh)} fill={GRIS_MAPA} opacity={0.55} />
              <rect
                x={x}
                y={y + bh * (1 - llena)}
                width={bw}
                height={bh * llena}
                fill={CELESTE}
                clipPath={`url(#diez-${i})`}
              />
              <Aros x={x} y={y} ancho={bw} alto={bh} grueso={0.06 * bw} />
            </g>
          );
        })}
      </svg>
      <Cifra
        f={f}
        desde={m.neuquen}
        x={izq}
        y={sieteY}
        ancho={ancho}
        cifra={`${Math.round(parte)} de cada 10`}
        tam={0.058}
        color={CELESTE}
        nota={notaSiete}
      />
      {/* si fuera un país: su puesto y sus vecinos de la tabla, cada uno con su barril */}
      <Cifra
        f={f}
        desde={m.foco + 10}
        x={izq}
        y={ladderY}
        ancho={ancho}
        nombre="Si fuera un país"
        cifra={`Puesto ${MUNDO.neuquen.puesto}`}
        tam={0.065}
        nota={`del mundo en ${MUNDO.neuquen.anio}`}
      />
      {filas.map((q, i) => {
        const y = filasY + i * filaPaso;
        const esNqn = q.nombre === PRIMERA.nombre;
        return (
          <Bajada
            key={q.puesto}
            f={f}
            desde={q.desde}
            L={L}
            H={H}
            style={{
              position: "absolute",
              left: izq,
              top: y,
              width: ancho,
              display: "flex",
              alignItems: "center",
              gap: 0.014 * L,
              whiteSpace: "nowrap",
            }}
          >
            <svg width={0.75 * T.nombre * L} height={0.95 * T.nombre * L}>
              <path
                d={barril(0, 0, 0.75 * T.nombre * L, 0.95 * T.nombre * L)}
                fill={esNqn ? CELESTE : GRIS_MAPA}
              />
            </svg>
            <span
              style={{
                fontFamily: ANTON,
                fontSize: 0.8 * T.cifraChica * L,
                color: TINTA,
                width: 1.4 * T.cifraChica * L,
              }}
            >
              {q.puesto}
            </span>
            <span
              style={{
                fontFamily: COURIER,
                fontWeight: esNqn ? 700 : 400,
                fontSize: T.nombre * L,
                color: esNqn ? CELESTE : TINTA,
              }}
            >
              {q.nombre}
            </span>
          </Bajada>
        );
      })}
    </AbsoluteFill>
  );
};

// ─── 3. El barco ──────────────────────────────────────────────────────────────────────────────────────────────

type Pais = { nombre: string; argentina: boolean; geometria: Geometry };
const PAISES = viaje.mapa.paises as unknown as Pais[];
const NOMBRE_COMPRADOR = (viaje.mapa.nombres as Record<string, string>)[
  COMPRADOR.codigo
];
const NOMBRE_SEGUNDO = (viaje.mapa.nombres as Record<string, string>)[
  SEGUNDO.codigo
];
if (
  !PAISES.some((p) => p.nombre === NOMBRE_COMPRADOR) ||
  !PAISES.some((p) => p.nombre === NOMBRE_SEGUNDO)
)
  throw new Error("Falta la forma de un comprador en el mapa");
// Un polígono con más de media esfera está dado vuelta (el redondeo de preparar-petroleo-viaje.mjs puede invertir
// el sentido de un anillo): d3 lo pintaría como todo el mundo menos el país. Se dan vuelta sus anillos.
const derecho = (g: Geometry): Geometry => {
  if (g.type !== "MultiPolygon" && g.type !== "Polygon") return g;
  const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const arreglados = poligonos.map((anillos) =>
    geoArea({ type: "Polygon", coordinates: anillos }) > 2 * Math.PI
      ? anillos.map((a) => [...a].reverse())
      : anillos,
  );
  return { type: "MultiPolygon", coordinates: arreglados };
};
const LINEA = viaje.barco.linea as [number, number][];

// El recorrido viene en 41 puntos con esquinas: se suaviza con tres pasadas de Chaikin (cada tramo se corta al 25 y al
// 75%), sin mover los puertos
const suave = (pts: [number, number][], pasadas = 3): [number, number][] => {
  let q = pts;
  for (let k = 0; k < pasadas; k++) {
    const nuevo: [number, number][] = [q[0]];
    for (let i = 0; i < q.length - 1; i++) {
      const [a, b] = [q[i], q[i + 1]];
      nuevo.push(
        [0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]],
        [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]],
      );
    }
    nuevo.push(q[q.length - 1]);
    q = nuevo;
  }
  return q;
};
const merc = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

// Mercator: Bahía Blanca a 0,8 H y Houston a 0,385 H, y el punto del recorrido más al este (frente a Brasil) dentro de
// la zona segura, con lugar para medio barco
const useAmerica = (W: number, H: number) =>
  useMemo(() => {
    const [o, d] = [LINEA[0], LINEA[LINEA.length - 1]];
    const s = (0.8 * H - 0.385 * H) / (merc(d[1]) - merc(o[1]));
    const lonEste = Math.max(...LINEA.map((p) => p[0]));
    const lonC =
      lonEste - ((W / 2 - zona(W, H).right - 0.02 * W) / s) * (180 / Math.PI);
    const proy = geoMercator()
      .rotate([-lonC, 0])
      .scale(s)
      .translate([W / 2, 0.385 * H + s * merc(d[1])]);
    return { proy, camino: geoPath(proy) };
  }, [W, H]);

// `frame` es el cuadro real: el viaje (el barco, su estela, la cámara y los kilómetros) es una pieza de mapa con paneo
// continuo y va a 30 por segundo reales (01-base.md). Lo demás de la escena, a 12 poses (`f`)
const EscenaBarco: React.FC<{ f: number; frame: number; m: Momentos }> = ({
  f,
  frame,
  m,
}) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const { proy, camino } = useAmerica(W, H);
  const caminos = useMemo(
    () =>
      PAISES.map(
        (p) =>
          camino({
            type: "Feature",
            geometry: derecho(p.geometria),
            properties: {},
          } as Feature) ?? "",
      ),
    [camino],
  );
  const puntos = useMemo(
    () => suave(LINEA.map((p) => proy(p)! as [number, number])),
    [proy],
  );
  const largos = useMemo(
    () =>
      puntos.reduce<number[]>(
        (a, p, i) => [
          ...a,
          i
            ? a[i - 1] +
              Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1])
            : 0,
        ],
        [],
      ),
    [puntos],
  );
  const total = largos[largos.length - 1];
  // un punto del recorrido a `d` px del comienzo
  const en = (d: number): [number, number] => {
    const dd = Math.min(total, Math.max(0, d));
    const i = Math.max(
      1,
      largos.findIndex((l) => l >= dd),
    );
    const t = (dd - largos[i - 1]) / Math.max(1e-6, largos[i] - largos[i - 1]);
    return [
      puntos[i - 1][0] + (puntos[i][0] - puntos[i - 1][0]) * t,
      puntos[i - 1][1] + (puntos[i][1] - puntos[i - 1][1]) * t,
    ];
  };
  // el rumbo, de un punto un poco atrás a uno un poco adelante: no salta en cada esquina
  const rumboEn = (d: number) => {
    const [a, b] = [en(d - 0.04 * W), en(d + 0.04 * W)];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  // dónde va el barco: con curva suave (sale y llega despacio)
  const avance = tramo(frame, m.barco, VIAJE, Easing.inOut(Easing.quad));
  const recorrido = avance * total;
  const barco = en(recorrido);
  // sale con la popa en Bahía Blanca y llega con la proa en Houston. Desde el 14/12/2026 es un recorte de foto de
  // perfil (BarcoCollage), más largo que el dibujado de arriba, y sin estela: la línea del recorrido hecho queda atrás
  const eslora = 0.19 * W;
  const centroEn = (fr: number) => {
    const a = tramo(fr, m.barco, VIAJE, Easing.inOut(Easing.quad));
    return a * total + (0.5 - a) * eslora;
  };
  const centroBarco = centroEn(frame);
  const casco = en(centroBarco);
  // para qué lado mira: el del último tramo que iba claramente de costado (subiendo por la costa no cambia)
  const ladoEn = (d: number) => {
    for (let k = 0; k < 200; k++) {
      const c = Math.cos(rumboEn(d - k * 0.01 * W));
      if (Math.abs(c) > 0.35) return Math.sign(c);
    }
    return 1;
  };
  // la vuelta de la tarjeta: cuatro poses de ancho que se achica y vuelve del otro lado
  const POSE = fps / 12;
  const lado0 = ladoEn(centroBarco);
  const cambio = [1, 2, 3].find(
    (k) =>
      ladoEn(centroEn(frame - k * POSE)) !== lado0 ||
      ladoEn(centroEn(frame + k * POSE)) !== lado0,
  );
  const lado = lado0 * (cambio ? [0.12, 0.45, 0.8][cambio - 1] : 1);
  const i0 = Math.max(
    1,
    largos.findIndex((l) => l >= recorrido),
  );
  const hecho = [...puntos.slice(0, i0), barco]
    .map((p) => p.join(","))
    .join(" ");
  // la cámara: mientras navega se acerca hasta 1,22 veces con centro en el barco (el barco no se corre de su camino) y
  // vuelve a 1 al llegar. Los nombres de los puertos siguen al mapa y se apagan mientras está cerca
  const acerca =
    avance > 0 && avance < 1 ? 1 + 0.22 * Math.sin(Math.PI * avance) : 1;
  const camara = `translate(${casco[0]},${casco[1]}) scale(${acerca}) translate(${-casco[0]},${-casco[1]})`;
  const enCamara = (p: number[]) => [
    casco[0] + acerca * (p[0] - casco[0]),
    casco[1] + acerca * (p[1] - casco[1]),
  ];
  const nombres = 1 - Math.min(1, (acerca - 1) / 0.06);
  const ruta = tramo(f, m.barco - 12, 12, Easing.out(Easing.quad));
  const pinta = (desde: number) => tramo(f, desde, 10, Easing.out(Easing.quad));
  const colorDe = (p: Pais) => {
    if (p.argentina) return DATINA.celeste;
    if (p.nombre === NOMBRE_COMPRADOR)
      return interpolateColors(
        pinta(m.comprador),
        [0, 1],
        [TIERRA, DATINA.sol],
      );
    if (p.nombre === NOMBRE_SEGUNDO)
      return interpolateColors(pinta(m.chile), [0, 1], [TIERRA, SOL_CLARO]);
    return TIERRA;
  };
  // lo exportado, en el Pacífico: la cifra y dos columnas, el año base y el último
  const T = useLetra();
  // a la izquierda, lo exportado y sus dos columnas; Chile debajo. Cada bloque empieza donde termina el anterior
  const panelX = z.left;
  const panelAncho = 0.44 * W;
  const panelY = 0.43 * H;
  const nombrePanel = `Petróleo crudo exportado, ${EXPORTADO.anio}`;
  const notaPanel = "millones de dólares";
  const colAlto = 0.065 * H;
  const colBase =
    panelY +
    renglones(nombrePanel, T.nombre * L, panelAncho) * T.nombre * L * 1.2 +
    0.1 * L * 1.08 +
    renglones(notaPanel, T.nota * L, panelAncho) * T.nota * L * 1.25 +
    0.015 * H +
    colAlto;
  const chileY = colBase + 0.006 * H + T.nombre * L * 1.2 + 0.012 * H;
  // la fuente, más angosta que el panel: termina antes de Chile, que llega hasta abajo y se corre a la izquierda cuando la
  // cámara se acerca al barco
  const anchoFuente = 0.3 * W;
  if (chileY + T.nombre * L * 1.2 + 0.055 * L * 1.08 + T.nota * L * 1.25 > pisoFuente(FUENTES.barco, W, H, anchoFuente))
    throw new Error("Chile no entra sobre la zona de abajo");
  // a la derecha, el comprador y debajo el recorrido
  const derX = 0.5 * W;
  const recorridoY =
    0.305 * H +
    renglones(COMPRADOR.nombre, T.nombre * L, W - z.right - derX) * T.nombre * L * 1.2 +
    0.065 * L * 1.08 +
    T.nota * L * 1.25 +
    0.01 * H;
  const colAncho = 0.075 * W;
  const crece = barraQueCrece(f, m.veces, fps);
  const columnas = [
    { anio: BASE.anio, musd: BASE.musd, color: GRIS_MAPA, x: panelX },
    {
      anio: EXPORTADO.anio,
      musd: EXPORTADO.musd,
      color: CELESTE,
      x: panelX + 1.4 * colAncho,
    },
  ];
  const origen = puntos[0];
  const destino = puntos[puntos.length - 1];
  return (
    <AbsoluteFill>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <g transform={camara}>
          {PAISES.map((p, i) => (
            <path
              key={i}
              d={caminos[i]}
              fill={colorDe(p)}
              stroke={PAPEL}
              strokeWidth={1.2}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {f >= m.barco - 12 ? (
            <g opacity={ruta}>
              {/* el recorrido que falta, punteado, y el hecho, entero */}
              <polyline
                points={puntos.map((p) => p.join(",")).join(" ")}
                fill="none"
                stroke={TINTA}
                strokeOpacity={0.4}
                strokeWidth={0.0025 * L}
                strokeDasharray={`${0.006 * L} ${0.008 * L}`}
              />
              <polyline
                points={hecho}
                fill="none"
                stroke={TINTA}
                strokeWidth={0.004 * L}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {[origen, destino].map((p, i) => (
                <circle
                  key={i}
                  cx={p[0]}
                  cy={p[1]}
                  r={0.007 * L}
                  fill={TINTA}
                  stroke={PAPEL}
                  strokeWidth={0.003 * L}
                />
              ))}
              <BarcoCollage id="barco" x={casco[0]} y={casco[1]} ancho={eslora} f={f} lado={lado} />
            </g>
          ) : null}
        </g>
      </svg>
      {/* el mapa se apaga debajo de la pregunta y su fuente, para que se lean (las cifras van encima) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(${PAPEL} 0%, ${PAPEL} 29%, rgba(249,247,231,0) 33%)`,
        }}
      />
      {/* los puertos (siguen a la cámara) y la aclaración del recorrido */}
      <div style={{ opacity: nombres }}>
        <Bajada
          f={f}
          desde={m.barco - 8}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: enCamara(origen)[0] + 0.014 * W,
            top: enCamara(origen)[1] + 0.004 * H,
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nota * L,
            color: TINTA,
          }}
        >
          {viaje.barco.salida}
        </Bajada>
        <Bajada
          f={f}
          desde={m.barco - 8}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: enCamara(destino)[0] - 0.3 * W - 0.016 * W,
            width: 0.3 * W,
            textAlign: "right",
            top: enCamara(destino)[1] + 0.004 * H,
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nota * L,
            color: TINTA,
          }}
        >
          {viaje.barco.puerto}
        </Bajada>
      </div>
      <Bajada
        f={f}
        desde={m.barco}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: derX,
          top: recorridoY,
          width: W - z.right - derX,
          fontFamily: COURIER,
          fontStyle: "italic",
          fontSize: T.nota * L,
          lineHeight: 1.3,
          color: GRIS,
        }}
      >
        {/* en dos renglones fijos: con la letra grande, "km" quedaba solo en un tercero */}
        Recorrido estimado
        <br />
        {n0(Math.round(avance * viaje.barco.km))} km
      </Bajada>
      {/* lo exportado */}
      <Cifra
        f={f}
        desde={m.exporta}
        desdeCifra={m.cifra}
        x={panelX}
        y={panelY}
        ancho={panelAncho}
        nombre={nombrePanel}
        cifra={n0(EXPORTADO.musd)}
        tam={0.1}
        nota={notaPanel}
      />
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {f >= m.veces
          ? columnas.map((c) => {
              const alto = (colAlto * c.musd * crece) / EXPORTADO.musd;
              return (
                <rect
                  key={c.anio}
                  x={c.x}
                  y={colBase - alto}
                  width={colAncho}
                  height={alto}
                  fill={c.color}
                />
              );
            })
          : null}
      </svg>
      {columnas.map((c) => (
        <Bajada
          key={c.anio}
          f={f}
          desde={m.veces}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: c.x - 0.03 * W,
            width: colAncho + 0.06 * W,
            top: colBase + 0.005 * H,
            textAlign: "center",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nombre * L,
            color: TINTA,
          }}
        >
          {c.anio}
        </Bajada>
      ))}
      <Bajada
        f={f}
        desde={m.veces + 6}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: columnas[0].x - 0.03 * W,
          width: colAncho + 0.06 * W,
          top: colBase - (colAlto * BASE.musd) / EXPORTADO.musd - T.nombre * L * 1.2 - 0.004 * H,
          textAlign: "center",
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          color: TINTA,
        }}
      >
        {n0(BASE.musd)}
      </Bajada>
      <Cifra
        f={f}
        desde={m.veces + 14}
        x={panelX + 2.6 * colAncho}
        y={colBase - colAlto}
        ancho={panelAncho - 2.6 * colAncho}
        cifra={`${VECES_EXPORTADO} veces`}
        tam={0.05}
        nota={`lo de ${BASE.anio}`}
      />
      {/* la fuente, debajo de Chile: al lado de la Patagonia, sin pisarla */}
      <FuenteAbajo f={f} desde={trasPregunta(m.palabrasBarco)} texto={FUENTES.barco} ancho={anchoFuente} />
      {/* quién compra: Estados Unidos y Chile, con su parte de los dólares */}
      <Cifra
        f={f}
        desde={m.comprador}
        x={derX}
        y={0.305 * H}
        ancho={W - z.right - derX}
        nombre={COMPRADOR.nombre}
        cifra={pct(COMPRADOR.pct)}
        tam={0.065}
        nota="de los dólares"
      />
      <Cifra
        f={f}
        desde={m.chile}
        x={panelX}
        y={chileY}
        ancho={panelAncho}
        nombre={SEGUNDO.nombre}
        cifra={pct(SEGUNDO.pct)}
        tam={0.055}
        nota="de los dólares"
      />
    </AbsoluteFill>
  );
};

export const EscenaPetroleoViaje: React.FC<{ m: Momentos }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < m.corteNeuquen ? (
        <>
          {f < m.anios + 14 ? <EscenaCampo f={f} /> : null}
          <Hoja f={f} m={m} />
          {/* sobre la foto, la pregunta va en su hoja de papel */}
          <EncabezadoAnimado
            f={f}
            desde={m.palabrasMundo[0]}
            pregunta={PREGUNTAS.mundo}
            papel
            tiempos={m.palabrasMundo}
          />
          {/* cuando sube la hoja: antes, abajo hay fotos */}
          <FuenteAbajo f={f} desde={Math.max(trasPregunta(m.palabrasMundo), m.numero + 10)} texto={FUENTES.mundo} />
        </>
      ) : frame < m.corteBarco ? (
        <>
          <Asienta f={f} desde={m.corteNeuquen}>
            <EscenaNeuquen f={f} m={m} />
          </Asienta>
          <EncabezadoAnimado
            f={f}
            desde={m.corteNeuquen}
            pregunta={PREGUNTAS.neuquen}
            papel={false}
            tiempos={m.palabrasNeuquen}
          />
          {/* sobre el mapa de fondo: el papel lo tapa debajo de la fuente */}
          <FuenteAbajo f={f} desde={trasPregunta(m.palabrasNeuquen)} texto={FUENTES.neuquen} fondo />
        </>
      ) : (
        <>
          <Asienta f={f} desde={m.corteBarco}>
            <EscenaBarco f={f} frame={frame} m={m} />
          </Asienta>
          <EncabezadoAnimado
            f={f}
            desde={m.corteBarco}
            pregunta={PREGUNTAS.barco}
            papel={false}
            tiempos={m.palabrasBarco}
          />
        </>
      )}
      <FirmaDatina zonaSegura />
      <Sequence
        from={m.datina}
        durationInFrames={Math.max(1, durationInFrames - m.datina)}
        layout="none"
      >
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};
