// La escena del tercer video del petróleo, "¿Vivís en un país petrolero?" (14 de diciembre de 2026). Sale de los pedidos
// de ese día: una sola pregunta al comienzo, las tres cosas que hay que mirar dichas de entrada, un hilo sin preguntas
// nuevas y un cierre que empieza con "Entonces" y deja la respuesta a los comentarios (BITACORA.md, "Por qué te importa,
// la letra B y la fuente abajo"). Usa las piezas del segundo video (src/videos/petroleo-viaje/), que queda como estaba:
// el campo de Añelo en collage, la hoja con los cien barriles, las columnas de cada año, Neuquén hecho de la foto de sus
// bardas y el barco a Houston. Lo nuevo:
// - La pregunta queda arriba todo el video, en su hoja, y debajo la etapa del hilo (1, 2 o 3).
// - Al comienzo, una hoja con las tres cosas: cuánto produce, si vende más combustibles de los que compra y cuánto pesa
//   en lo que exporta. Cada una entra cuando la voz la dice.
// - Los dólares: lo vendido menos lo comprado de combustibles, una barra por año desde 2011. Gris, los años en que
//   compró más, y celeste, los que vendió más. Un óvalo a mano marca 2020.
// - Lo que exporta: los cinco primeros complejos exportadores del INDEC, con el petróleo en celeste.
// - El cierre: la hoja tapa el mapa y repite las tres cosas, ahora con su respuesta.
// Ninguna cifra a mano: todo sale de src/datos/petroleo.json, petroleo-viaje.json y petroleo-preguntas.json con
// src/estilo/textos.ts, y lo que lee la voz se compara con lo que se dibuja (si no coinciden, el video no arma).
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
import nuevos from "../../datos/petroleo-preguntas.json";
import guion from "../../datos/petroleo-preguntas-voz.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { enPoses } from "../../estilo/reloj";
import { mayus, n0, pct } from "../../estilo/textos";
import { geo, zona } from "../lugares/Bocetos";
import { centroVisual, GRIS_MAPA, useMapa } from "../lugares/mapas";
import { Bajada, barraQueCrece, EncabezadoAnimado, tramo } from "../lugares/piezas";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { Aros, barril } from "../petroleo-viaje/maquinas";
import { BarcoCollage } from "../petroleo-viaje/collage";
import { Asienta, Cifra, dibujada, EscenaCampo, PRIMERA } from "../petroleo-viaje/Escena";
import { renglones, useLetra } from "../otros-datos/letra";
import { finPregunta, FuenteAbajo, pisoFuente } from "../otros-datos/fuente";

export const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
export const PREGUNTA = guion.preguntas.gancho;

const MUNDO = datos.mundo;
const ANIOS = datos.evolucion;
export const ANIO_INICIAL = ANIOS[0].anio;
export const ANIO_FINAL = ANIOS[ANIOS.length - 1].anio;
const EXPORTADO = viaje.serie[viaje.serie.length - 1];
const [COMPRADOR, SEGUNDO] = EXPORTADO.paises;
if (COMPRADOR.codigo !== viaje.barco.destino || SEGUNDO.codigo !== "CL")
  throw new Error("Cambió quién compra: el barco y Chile ya no son los dos primeros");
const BALANZA = nuevos.balanza.serie;
const B = guion.balanza;
const ANIOS_BALANZA = BALANZA.filter((s) => s.anio >= B.antesDesde);
const COMPLEJOS = nuevos.complejos.lista;
const [SOJA, PETROLEO] = COMPLEJOS;
export const PCT_PETROLEO = pct(PETROLEO.pct);
export const PCT_SOJA = pct(SOJA.pct);

// Lo que lee la voz (guion-voz-petroleo-preguntas.mjs) tiene que ser lo que se dibuja
const igual = (condicion: boolean, que: string) => {
  if (!condicion)
    throw new Error(
      `La voz no dice lo que muestra la escena (${que}): volver a correr guion-voz-petroleo-preguntas.mjs y leerla`,
    );
};
igual(guion.crecio === Math.round((ANIOS[ANIOS.length - 1].total / ANIOS[0].total - 1) * 100), "el aumento");
igual(guion.decimos === Math.round(PRIMERA.pctPais / 10), "los barriles de Neuquén");
igual(MUNDO.pct < 1, "menos del 1% del mundo");
const ULTIMO = BALANZA[BALANZA.length - 1];
igual(ULTIMO.anio === B.ultimo, "el último año de la balanza");
igual(B.saldo === n0(Math.round(ULTIMO.saldo / 100) * 100), "el saldo del último año");
for (const s of ANIOS_BALANZA) {
  const compro = s.anio < B.desde && !B.salvo.includes(s.anio);
  igual(s.saldo < 0 === compro, `el saldo de ${s.anio}`);
}
igual(SOJA.nombre === "Complejo soja" && PETROLEO.nombre === "Petróleo", "el orden de los complejos");
igual(
  guion.complejos.soja === SOJA.pct &&
    guion.complejos.petroleo === PETROLEO.pct &&
    guion.complejos.periodo === nuevos.complejos.periodo,
  "los complejos",
);
igual(guion.exportado.anio === EXPORTADO.anio, "el año exportado");
igual(
  Math.round(COMPRADOR.pct / 10) === guion.exportado.comprador.n &&
    COMPRADOR.pct < 10 * guion.exportado.comprador.n === guion.exportado.comprador.casi,
  "la parte de quien compra",
);
igual(
  Math.round(SEGUNDO.pct / 10) === guion.exportado.segundo.n &&
    SEGUNDO.pct < 10 * guion.exportado.segundo.n === guion.exportado.segundo.casi,
  "la parte de Chile",
);
if (nuevos.balanza.fuenteCorta !== "INDEC" || nuevos.complejos.fuenteCorta !== "INDEC")
  throw new Error('Las fuentes cortas ya no son el INDEC: revisar "e INDEC" en la del cierre');

// Colores: celeste, lo argentino y lo que vende. Sol, quien compra. Gris, el resto y lo que compra
const CELESTE = DATINA.celesteFuerte;
const TIERRA = "#d6d3c5"; // GRIS_MAPA al 40% sobre el papel, macizo para poder pasar a otro color
const PROVINCIAS_GRIS = "#c9c6b8"; // GRIS_MAPA al 55% sobre el papel
const SOL_CLARO = "#f8d67b"; // el sol a la mitad sobre el papel: el segundo comprador

// Abajo del todo, chicas y resumidas: el organismo y, entre paréntesis, el año de lo que se muestra de él. Las enteras van
// en la descripción (guiones/petroleo-preguntas-descripcion.md). Lo estimado del recorrido lo dice el rótulo del mapa
const ANIOS_CIERRE = [...new Set([B.desde, B.ultimo])].join(", ");
const FUENTES = {
  produce: `Fuentes: EIA (${MUNDO.anio}) y ${datos.fuenteCorta} (${ANIO_INICIAL} a ${ANIO_FINAL})`,
  neuquen: `Fuente: ${datos.fuenteCorta} (doce meses hasta ${datos.hasta})`,
  dolares: `Fuente: ${nuevos.balanza.fuenteCorta} (${B.antesDesde} a ${B.ultimo})`,
  exporta: `Fuente: ${nuevos.complejos.fuenteCorta} (${nuevos.complejos.periodo})`,
  barco: `Fuente: INDEC (${EXPORTADO.anio})`,
  repaso: `Fuentes: EIA (${MUNDO.anio}) e INDEC (${ANIOS_CIERRE} y ${nuevos.complejos.periodo})`,
};

// Las tres cosas: en la hoja del comienzo, como las dice la voz, y en la etapa y el cierre, cortas (en un renglón)
const COSAS = [
  "Cuánto produce",
  "Si vende más combustibles de los que compra",
  "Cuánto pesa en lo que exporta",
];
const ETAPAS = ["Cuánto produce", "Si vende más de lo que compra", "Cuánto pesa en lo que exporta"];

// Los renglones de la pregunta en Playfair, mirando el cuadro (finPregunta). "¿Es la Argentina un país petrolero?" con la
// letra de siempre (0,075) iba en tres renglones y no dejaba lugar a los gráficos: va un poco más chica, en dos
const RENGLONES_PREGUNTA = 2;
export const TAMANO_PREGUNTA = 0.066;
// Debajo de la hoja de la pregunta va la etapa, y debajo de la etapa, cada parte
const bajoPregunta = (W: number, H: number) => finPregunta(RENGLONES_PREGUNTA, true, W, H, TAMANO_PREGUNTA) + 0.012 * H;
const bajoEtapa = (W: number, H: number, nombre: number) => bajoPregunta(W, H) + nombre * 1.3 + 0.012 * H;

export type Momentos = {
  palabras: number[]; // el cuadro de cada palabra de la pregunta
  cosas: number[]; // las tres cosas que hay que mirar
  numero: number; // "el productor número 21": sube la hoja con el puesto
  argentina: number; // "menos del 1%": se llena su barril
  anios: number; // "Pero": la hoja tapa el paisaje y se llenan las columnas
  cifra0: number; // la cifra del primer año
  cifra1: number; // la del último
  crecio: number; // "55%": la flecha del primero al último
  aumento: number; // "todo el aumento": lo de Vaca Muerta, escrito
  vacaMuerta: number; // "Vaca Muerta": su parte pasa a celeste fuerte
  corteNeuquen: number; // "De Neuquén salen"
  neuquen: number; // la foto en la provincia
  siete: number; // "7 de cada 10": se llenan siete barriles
  corteDolares: number; // "la cuenta de los combustibles dio vuelta"
  antes: number; // "De 2011 a 2023": las barras de los años en que compró más
  salvo: number; // "salvo 2020": el óvalo
  ahora: number; // "Desde 2024": las barras de los años en que vendió más
  saldo: number; // lo que vendió de más el último año
  corteExporta: number; // "Y entre todo lo que la Argentina le vende al mundo"
  petroleo: number; // el petróleo pasa a celeste
  cadena: number; // "Contando del crudo a la nafta": qué es un complejo
  pctPetroleo: number;
  pctSoja: number;
  corteBarco: number; // "En 2025, casi 6 de cada 10 dólares"
  comprador: number; // "Estados Unidos"
  barco: number; // "Estados Unidos": zarpa hacia allá (con "adonde" no llegaba a Houston 1,2 s antes del cierre)
  chile: number; // "Otros 3, Chile"
  corteRepaso: number; // "Entonces: el número 21": la hoja tapa el mapa
  repaso: number[]; // cada una de las tres respuestas
  comentarios: number; // "¿Vos pensás que la Argentina es un país petrolero?"
  datina: number;
};

// Lo que tarda cada cosa en quedar entera (cada rótulo, entero 1,2 s antes de su corte: REGLAS.md)
const ESCALON_COLUMNAS = 6;
const DURACION_BARRA = 28; // barraQueCrece, 11 poses
const COLUMNAS_LLENAS = 10 + ESCALON_COLUMNAS * (ANIOS.length - 1) + DURACION_BARRA;
const DURACION_BAJADA = 10;
const DURACION_CIFRA = 20; // Cifra: el nombre, el número 4 cuadros después y la nota 6 más, cada uno en 10
const ESCALON_BARRILES = 3; // los siete barriles de Neuquén
const ESCALON_SALDOS = 4; // las barras de los dólares
const VIAJE = 72; // lo que tarda el barco de Bahía Blanca a Houston (en el segundo video, 96: acá la voz es más corta)
const DURACION_LAPIZ = 22; // "Subrayado a mano (E)", lineal como se midió
const DURACION_HOJA = 14; // lo que tarda la hoja en tapar lo de abajo
const CAMARA = 18; // lo que tarda la cámara en ir a Neuquén
// la cámara va a Neuquén cuando casi terminó de llenarse con la foto (12 cuadros): con "De Neuquén salen 7" la voz
// llega al 7 a los 29 cuadros del nombre, y los barriles se llenan con la cámara ya quieta
export const focoDe = (m: Momentos) => m.neuquen + 10;
// los diez barriles entran con la frase, antes de que la voz los cuente
const diezDe = (m: Momentos) => m.corteNeuquen + 8;
// la cifra de cada extremo, con su año pero no antes de que su columna esté llena
export const cifrasDe = (m: Momentos) => [
  Math.max(m.cifra0, m.anios + 10 + DURACION_BARRA),
  Math.max(m.cifra1, m.anios + COLUMNAS_LLENAS),
];
// cada respuesta del cierre, con la voz pero no antes de que la hoja llegue arriba
export const respuestasDe = (m: Momentos) => m.repaso.map((t) => Math.max(t, m.corteRepaso + DURACION_HOJA));

export const controlarMomentos = (m: Momentos) => {
  const orden = [
    ...m.palabras,
    ...m.cosas,
    m.numero,
    m.argentina,
    m.anios,
    m.cifra0,
    m.cifra1,
    m.crecio,
    m.aumento,
    m.vacaMuerta,
    m.corteNeuquen,
    m.neuquen,
    m.siete,
    m.corteDolares,
    m.antes,
    m.salvo,
    m.ahora,
    m.saldo,
    m.corteExporta,
    m.petroleo,
    m.cadena,
    m.pctPetroleo,
    m.pctSoja,
    m.corteBarco,
    m.comprador,
    m.barco,
    m.chile,
    m.corteRepaso,
    ...m.repaso,
    m.comentarios,
    m.datina,
  ];
  if (orden.some((t, i) => i > 0 && t <= orden[i - 1])) throw new Error("Los momentos no están en el orden del texto");
  const antes = (que: string, listo: number, corte: number) => {
    if (corte - listo < 36) throw new Error(`${que} no llega a verse entero 1,2 s antes de su corte`);
  };
  antes("La hoja de las tres cosas", m.cosas[2] + DURACION_BAJADA, m.anios);
  antes("El barril de la Argentina", m.argentina + 4 + DURACION_BARRA, m.anios);
  if (m.crecio < m.anios + COLUMNAS_LLENAS) throw new Error("La flecha del aumento sale antes de que las columnas estén llenas");
  antes("La cifra de cada extremo", Math.max(...cifrasDe(m)) + DURACION_BAJADA, m.corteNeuquen);
  antes("El aumento", m.crecio + DURACION_LAPIZ - 4 + DURACION_BAJADA, m.corteNeuquen);
  antes("Lo de Vaca Muerta", m.aumento + DURACION_BAJADA, m.corteNeuquen);
  if (m.siete < focoDe(m) + CAMARA) throw new Error("Los barriles de Neuquén se llenan antes de que llegue la cámara");
  antes("Los siete barriles de Neuquén", m.siete + ESCALON_BARRILES * 6 + DURACION_BARRA, m.corteDolares);
  antes("El 7 de cada 10", m.siete + DURACION_CIFRA, m.corteDolares);
  if (m.salvo < m.antes + ESCALON_SALDOS * (B.desde - B.antesDesde - 1) + DURACION_BARRA)
    throw new Error("El óvalo de 2020 sale antes de que estén las barras");
  antes("El óvalo de 2020", m.salvo + DURACION_LAPIZ, m.corteExporta);
  antes("Las barras de los últimos años", m.ahora + 6 * (B.ultimo - B.desde) + DURACION_BARRA, m.corteExporta);
  antes("Lo que vendió de más", m.saldo + DURACION_CIFRA, m.corteExporta);
  antes("La nota de los complejos", m.cadena + DURACION_BAJADA, m.corteBarco);
  antes("El porcentaje de la soja", m.pctSoja + DURACION_BAJADA, m.corteBarco);
  antes("Quien compra", m.comprador + DURACION_CIFRA, m.corteRepaso);
  antes("El barco en Houston", m.barco + VIAJE, m.corteRepaso);
  antes("Chile", m.chile + DURACION_CIFRA, m.corteRepaso);
  antes("Las tres respuestas", Math.max(...respuestasDe(m)) + DURACION_CIFRA, m.datina);
  antes("Lo de los comentarios", m.comentarios + DURACION_BAJADA, m.datina);
};

// ─── La etapa del hilo, debajo de la pregunta ─────────────────────────────────────────────────────────────────

const Etapa: React.FC<{ f: number; desde: number; n?: number; texto: string }> = ({ f, desde, n, texto }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  return (
    <Bajada
      f={f}
      desde={desde}
      L={L}
      H={H}
      style={{
        position: "absolute",
        left: z.left,
        top: bajoPregunta(W, H),
        width: W - z.left - z.right,
        display: "flex",
        alignItems: "baseline",
        gap: 0.016 * L,
        whiteSpace: "nowrap",
        color: CELESTE,
      }}
    >
      {n ? <span style={{ fontFamily: ANTON, fontSize: 1.15 * T.nombre * L, lineHeight: 1.1 }}>{n}</span> : null}
      <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.1 }}>{texto}</span>
    </Bajada>
  );
};

// ─── 0. Las tres cosas, en una hoja sobre el campo ────────────────────────────────────────────────────────────

// Cada una entra cuando la voz la dice. Cuando sube la hoja con el puesto, la primera queda y las otras dos se apagan: es
// la que se mira ahora. La hoja de los años las tapa
const TresCosas: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  if (f < m.cosas[0] - 4 || f >= m.anios + DURACION_HOJA) return null;
  const hoja = tramo(f, m.cosas[0] - 4, 6, Easing.out(Easing.cubic));
  const apaga = tramo(f, m.numero, 8, Easing.out(Easing.quad));
  return (
    <div
      style={{
        position: "absolute",
        left: z.left,
        top: bajoPregunta(W, H),
        width: W - z.left - z.right - 0.17 * W,
        padding: `${0.022 * L}px ${0.035 * L}px`,
        background: PAPEL,
        boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
        rotate: "0.5deg",
        opacity: hoja,
        scale: String(0.96 + 0.04 * hoja),
        display: "flex",
        flexDirection: "column",
        gap: 0.012 * H,
      }}
    >
      {COSAS.map((texto, i) => (
        <div key={texto} style={{ opacity: i ? 1 - 0.65 * apaga : 1 }}>
          <Bajada
            f={f}
            desde={m.cosas[i]}
            L={L}
            H={H}
            style={{ display: "flex", alignItems: "baseline", gap: 0.02 * L }}
          >
            <span style={{ fontFamily: ANTON, fontSize: 1.15 * T.nombre * L, lineHeight: 1.1, color: CELESTE }}>
              {i + 1}
            </span>
            <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.25, color: TINTA }}>
              {texto}
            </span>
          </Bajada>
        </div>
      ))}
    </div>
  );
};

// ─── 1. Cuánto produce: la hoja con los cien barriles y las columnas de cada año ─────────────────────────────

// Como en el segundo video, sin el mes más alto (la voz ya no lo dice): cada barril, el 1% del petróleo del mundo, y el
// de la Argentina (el primero) se vacía y se llena de celeste hasta su parte
const ContenidoMundo: React.FC<{ f: number; m: Momentos; arriba: number }> = ({ f, m, arriba }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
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
  if (grillaY + (100 / POR_FILA - 1) * filaPaso + bh > pisoFuente(FUENTES.produce, W, H))
    throw new Error("Los cien barriles no entran sobre la zona de abajo");
  const vacia = tramo(f, m.argentina, 4, Easing.out(Easing.quad));
  const llena = barraQueCrece(f, m.argentina + 4, fps) * Math.min(1, MUNDO.pct);
  const borde = tramo(f, m.argentina, 8, Easing.out(Easing.cubic));
  const [ax, ay] = [izq + (paso - bw) / 2, grillaY];
  const texto = (desde: number, top: number, color: string, children: React.ReactNode) => (
    <Bajada
      f={f}
      desde={desde}
      L={L}
      H={H}
      style={{
        position: "absolute",
        left: izq,
        top,
        width: ancho,
        fontFamily: COURIER,
        fontWeight: 700,
        fontSize: T.nombre * L,
        lineHeight: 1.25,
        color,
      }}
    >
      {children}
    </Bajada>
  );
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
      {texto(m.numero + 14, textoY, TINTA, "Cada barril, el 1% del mundo")}
      {texto(m.argentina + 8, textoY + renglon, CELESTE, `El primero, la Argentina: ${pct(MUNDO.pct)}`)}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id="barril-argentina">
            <path d={barril(ax, ay, bw, bh)} />
          </clipPath>
        </defs>
        {Array.from({ length: 100 }, (_, i) => {
          const fila = Math.floor(i / POR_FILA);
          const col = i % POR_FILA;
          // de a una fila, cada 2 cuadros, subiendo un poco: "Escalonado" en un grupo grande
          const entra = tramo(f, m.numero + 16 + 2 * fila, 6, Easing.out(Easing.quad));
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
            <path d={barril(ax, ay, bw, bh)} fill="none" stroke={TINTA} strokeWidth={0.0035 * L} opacity={borde} />
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

// Cada año, una columna de barriles (cada uno, 100 mil barriles por día) que se llena: el resto abajo, en gris, y Vaca
// Muerta arriba, en celeste (fuerte cuando la voz la nombra). Una flecha del primero al último con cuánto creció y la
// cifra de los dos extremos. La escala, la del año más alto
const UNIDAD_BARRIL = 100; // miles de barriles por día en cada barril
const EscenaAnios: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  const [a0, a1] = [ANIOS[0], ANIOS[ANIOS.length - 1]];
  const textoVm = `Vaca Muerta, de ${n0(a0.vacaMuerta)} mil a ${n0(a1.vacaMuerta)} mil por día. El resto, de ${n0(a0.resto)} mil a ${n0(a1.resto)} mil`;
  const leyendaY = bajoEtapa(W, H, T.nombre * L) + 0.006 * H;
  // arriba de la columna más alta, el lugar de su cifra
  const techo = leyendaY + 2 * T.nombre * L * 1.5 + 0.02 * H + 0.8 * T.cifraChica * L + 0.012 * H;
  const base =
    pisoFuente(FUENTES.produce, W, H) - 0.032 * H - renglones(textoVm, T.nota * L, ancho) * T.nota * L * 1.3;
  const maximo = Math.ceil(Math.max(...ANIOS.map((a) => a.total)) / UNIDAD_BARRIL);
  const paso = (base - techo) / maximo;
  const bh = paso - 0.0042 * H;
  const casilla = ancho / ANIOS.length;
  const bw = 0.5 * casilla;
  const centro = (i: number) => izq + (i + 0.5) * casilla;
  // arriba del último barril de la columna (el de arriba puede estar casi vacío)
  const tope = (v: number) => base - Math.ceil(v / UNIDAD_BARRIL) * paso + (paso - bh);
  const leyenda = tramo(f, m.anios + 8, 10, Easing.out(Easing.quad));
  const fuerte = tramo(f, m.vacaMuerta, 8, Easing.out(Easing.quad));
  const colorVm = interpolateColors(fuerte, [0, 1], [DATINA.celeste, CELESTE]);
  const muestra = (color: string, texto: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.008 * L, marginRight: 0.04 * L }}>
      <span style={{ display: "inline-block", width: 1.2 * T.nombre * L, height: 0.5 * T.nombre * L, background: color }} />
      {texto}
    </span>
  );
  // la flecha: de arriba de la primera columna a arriba de la última, por encima de las del medio
  const kFlecha = tramo(f, m.crecio, DURACION_LAPIZ, (t) => t); // lineal, como el subrayado a mano medido
  const p0 = { x: centro(0) + 0.15 * casilla, y: tope(a0.total) - 0.04 * H };
  const p1 = { x: centro(ANIOS.length - 1) - 0.42 * casilla, y: tope(a1.total) + 0.012 * H };
  const control = { x: (p0.x + p1.x) / 2, y: Math.min(p0.y, p1.y) - 0.03 * H };
  const punta = Math.atan2(p1.y - control.y, p1.x - control.x);
  // la mitad de la curva, para la cifra que va justo debajo
  const medio = { x: (p0.x + 2 * control.x + p1.x) / 4, y: (p0.y + 2 * control.y + p1.y) / 4 };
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
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {ANIOS.map((a, i) => {
          const nivel = barraQueCrece(f, m.anios + 10 + ESCALON_COLUMNAS * i, fps) * (a.total / UNIDAD_BARRIL);
          const resto = Math.min(nivel, a.resto / UNIDAD_BARRIL);
          const x = centro(i) - bw / 2;
          const ranuras = Array.from({ length: Math.ceil(nivel) }, (_, j) => base - (j + 1) * paso + (paso - bh));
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
                <rect x={x} y={base - resto * paso} width={bw} height={resto * paso} fill={GRIS_MAPA} />
                <rect x={x} y={base - nivel * paso} width={bw} height={(nivel - resto) * paso} fill={colorVm} />
              </g>
              {ranuras.map((y, j) => (
                <g key={j}>
                  <Aros x={x} y={y} ancho={bw} alto={bh} grueso={0.05 * bw} />
                  <path d={barril(x, y, bw, bh)} fill="none" stroke={TINTA} strokeWidth={0.0015 * L} opacity={0.55} />
                </g>
              ))}
            </g>
          );
        })}
        {f >= m.crecio ? (
          <g fill="none" stroke={TINTA} strokeWidth={0.003 * L} strokeLinecap="round">
            <path d={`M${p0.x},${p0.y} Q${control.x},${control.y} ${p1.x},${p1.y}`} {...dibujada(kFlecha)} />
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
      {/* la cifra de los extremos, cuando la voz dice su año y su columna está llena */}
      {[
        { a: a0, i: 0, desde: cifrasDe(m)[0] },
        { a: a1, i: ANIOS.length - 1, desde: cifrasDe(m)[1] },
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
        {/* redondeado a la unidad, como lo dice la voz */}+{pct(guion.crecio)}
      </Bajada>
      <Bajada
        f={f}
        desde={m.aumento}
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
// las columnas de cada año
const Hoja: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  if (f < m.numero) return null;
  const arriba = 0.545 * H;
  const entra = tramo(f, m.numero, 15, Easing.out(Easing.cubic));
  const tapa = tramo(f, m.anios, DURACION_HOJA, Easing.inOut(Easing.cubic));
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
        <div style={{ position: "absolute", left: 0, top: -borde, width: W, height: H }}>
          <Papel />
          <Cuadricula W={W} H={H} />
        </div>
      </div>
      {sale < 1 ? (
        // lo de la hoja sube con ella al entrar y se apaga cuando la hoja tapa el paisaje
        <AbsoluteFill style={{ opacity: 1 - sale, translate: `0px ${(H - arriba) * (1 - entra)}px` }}>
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

// ─── 1. Cuánto produce: Neuquén ───────────────────────────────────────────────────────────────────────────────

// El mapa con Neuquén hecho de la foto de sus bardas, la cámara que va a Neuquén y diez barriles del país, siete de
// Neuquén. Sin la lupa ni su puesto si fuera un país: la voz ya no los dice y la parte dura cuatro segundos
const NEUQUEN = PRIMERA.codigo;
const ZOOM = 2.5;
const EscenaNeuquen: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W0, height: H0, fps } = useVideoConfig();
  const z = zona(W0, H0);
  // el mapa, a la izquierda y debajo de la pregunta
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.3 * H0, 0.47 * W0, 0.91 * H0);
  const nqn = geo.features.find((p) => p.properties.codigo_indec === NEUQUEN)!;
  const d = useMemo(() => camino(nqn) ?? "", [camino, nqn]);
  const centro = useMemo(() => centroVisual(NEUQUEN, proyeccion, camino), [proyeccion, camino]);
  const [[bx0, by0], [bx1, by1]] = camino.bounds(nqn);
  // la cámara: Neuquén va de su lugar a (0,28 W, 0,6 H) y se acerca 2,5 veces
  const foco = focoDe(m);
  const k = tramo(f, foco, CAMARA, Easing.inOut(Easing.cubic));
  const zoom = 1 + (ZOOM - 1) * k;
  const destino = [0.28 * W, 0.6 * H];
  const lugar = [centro[0] + (destino[0] - centro[0]) * k, centro[1] + (destino[1] - centro[1]) * k];
  const tx = lugar[0] - zoom * centro[0];
  const ty = lugar[1] - zoom * centro[1];
  const apaga = tramo(f, foco, CAMARA, Easing.inOut(Easing.cubic));
  const foto = tramo(f, m.neuquen, 12, Easing.out(Easing.cubic));
  const contorno = tramo(f, m.neuquen, 14, Easing.out(Easing.quad));
  // la columna de la derecha: diez barriles y siete de Neuquén
  const T = useLetra();
  const izq = 0.48 * W;
  const ancho = W - z.right - izq;
  const bw = 0.155 * ancho;
  const hueco = (ancho - 5 * bw) / 4;
  const bh = 1.28 * bw;
  const diez = diezDe(m);
  const textoDiez = "De cada 10 barriles";
  const diezY = bajoEtapa(W, H, T.nombre * L) + 0.02 * H;
  const barrilesY = diezY + renglones(textoDiez, T.nombre * L, ancho) * T.nombre * L * 1.25 + 0.008 * H;
  const parte = PRIMERA.pctPais / 10; // barriles de los diez: 6,98
  const notaSiete = `salen de ${PRIMERA.nombre}: el ${pct(PRIMERA.pctPais)} del país`;
  const sieteY = barrilesY + 2 * bh + 0.02 * H;
  const finSiete = sieteY + 0.058 * L * 1.08 + renglones(notaSiete, T.nota * L, ancho) * T.nota * L * 1.25;
  if (finSiete > pisoFuente(FUENTES.neuquen, W, H)) throw new Error("Los siete de Neuquén no entran sobre la zona de abajo");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${zoom})` }}>
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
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
              clipPath: foto < 1 ? `inset(0 ${(1 - foto) * 100}% 0 0)` : undefined,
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
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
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
      {/* diez barriles del país: siete de Neuquén */}
      <Bajada
        f={f}
        desde={diez}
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
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const fila = Math.floor(i / 5);
          const col = i % 5;
          const entra = tramo(f, diez + 3 * i, 6, Easing.out(Easing.quad));
          const x = izq + col * (bw + hueco);
          const y = barrilesY + fila * (bh + 0.01 * H) + (1 - entra) * 0.25 * bh;
          const llena =
            i < Math.ceil(parte)
              ? barraQueCrece(f, m.siete + ESCALON_BARRILES * i, fps) * Math.min(1, parte - i)
              : 0;
          return (
            <g key={i} opacity={entra}>
              <defs>
                <clipPath id={`diez-${i}`}>
                  <path d={barril(x, y, bw, bh)} />
                </clipPath>
              </defs>
              <path d={barril(x, y, bw, bh)} fill={GRIS_MAPA} opacity={0.55} />
              <rect x={x} y={y + bh * (1 - llena)} width={bw} height={bh * llena} fill={CELESTE} clipPath={`url(#diez-${i})`} />
              <Aros x={x} y={y} ancho={bw} alto={bh} grueso={0.06 * bw} />
            </g>
          );
        })}
      </svg>
      <Cifra
        f={f}
        desde={m.siete}
        x={izq}
        y={sieteY}
        ancho={ancho}
        cifra={`${Math.round(parte)} de cada 10`}
        tam={0.058}
        color={CELESTE}
        nota={notaSiete}
      />
    </AbsoluteFill>
  );
};

// ─── 2. Los dólares: lo vendido menos lo comprado de combustibles, cada año ──────────────────────────────────

// Una barra por año desde el primero que dice la voz: hacia abajo y en gris, los años en que compró más de lo que vendió,
// y hacia arriba y en celeste, los que vendió más. Los que compró más crecen con "De 2011 a 2023", el óvalo a mano marca
// los que no ("salvo 2020"), los últimos crecen con "Desde 2024" y la cifra entra cuando la voz la lee, arriba a la
// izquierda (donde no hay barras). Los años de abajo: el primero, los de la excepción y el último
const EscenaDolares: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  const titulo = "Combustibles: lo vendido menos lo comprado";
  const unidad = `en ${nuevos.balanza.unidad}`;
  const tituloY = bajoEtapa(W, H, T.nombre * L) + 0.006 * H;
  const unidadY = tituloY + renglones(titulo, T.nombre * L, ancho) * T.nombre * L * 1.2;
  const filaLeyenda = T.nombre * L * 1.4;
  const leyendaY = unidadY + renglones(unidad, T.nota * L, ancho) * T.nota * L * 1.25 + 0.01 * H;
  const arribaGraf = leyendaY + 2 * filaLeyenda + 0.025 * H;
  const anioAlto = T.nombre * L * 1.2;
  const abajoGraf = pisoFuente(FUENTES.dolares, W, H) - anioAlto - 0.014 * H;
  const maxArriba = Math.max(0, ...ANIOS_BALANZA.map((s) => s.saldo));
  const maxAbajo = Math.max(0, ...ANIOS_BALANZA.map((s) => -s.saldo));
  const escala = (abajoGraf - arribaGraf) / (maxArriba + maxAbajo);
  const cero = arribaGraf + maxArriba * escala;
  const casilla = ancho / ANIOS_BALANZA.length;
  const bw = 0.66 * casilla;
  const centro = (i: number) => izq + (i + 0.5) * casilla;
  // la cifra: arriba a la izquierda, sin llegar a las barras de los años en que vendió más ni al óvalo
  const cifraNombre = `En ${B.ultimo} vendió`;
  const cifraNota = "de dólares más de lo que compró";
  const cifraAncho = ANIOS_BALANZA.filter((s) => s.anio < B.desde).length * casilla - 0.02 * W;
  const cifraAlto =
    T.nombre * L * 1.2 + 0.075 * L * 1.08 + renglones(cifraNota, T.nota * L, cifraAncho) * T.nota * L * 1.25;
  const ovalos = ANIOS_BALANZA.flatMap((s, i) => (B.salvo.includes(s.anio) ? [{ s, i }] : []));
  const ovaloAlto = (v: number) => (v * escala) / 2 + 0.028 * H;
  const ovaloArriba = Math.min(cero, ...ovalos.map(({ s }) => cero - (s.saldo * escala) / 2 - ovaloAlto(s.saldo)));
  if (arribaGraf + cifraAlto > ovaloArriba - 0.01 * H) throw new Error(`La cifra de los dólares no entra sobre las barras: faltan ${Math.round(arribaGraf + cifraAlto - ovaloArriba + 0.01 * H)} px`);
  const leyenda = tramo(f, m.corteDolares + 6, 10, Easing.out(Easing.quad));
  const kOvalo = tramo(f, m.salvo, DURACION_LAPIZ, (t) => t); // lineal, como el subrayado a mano medido
  const anchoAnio = 4 * 0.6 * T.nombre * L;
  const rotulados = [ANIOS_BALANZA[0].anio, ...B.salvo, B.ultimo];
  const muestra = (color: string, texto: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 0.012 * L, height: filaLeyenda }}>
      <span style={{ display: "inline-block", width: 1.2 * T.nombre * L, height: 0.5 * T.nombre * L, background: color }} />
      {texto}
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: tituloY, width: ancho, opacity: leyenda }}>
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.2, color: TINTA }}>
          {titulo}
        </div>
        <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: T.nota * L, lineHeight: 1.25, color: GRIS }}>
          {unidad}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: izq,
          top: leyendaY,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          color: TINTA,
          opacity: leyenda,
        }}
      >
        {muestra(CELESTE, "Vendió más de lo que compró")}
        {muestra(GRIS_MAPA, "Compró más de lo que vendió")}
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {ANIOS_BALANZA.map((s, i) => {
          const desde = s.anio < B.desde ? m.antes + ESCALON_SALDOS * i : m.ahora + 6 * (s.anio - B.desde);
          const k = barraQueCrece(f, desde, fps);
          // los años casi en cero (2019 y 2023) se ven igual: una raya de 3 px
          const alto = Math.max(Math.abs(s.saldo) * escala, 3) * k;
          return (
            <rect
              key={s.anio}
              x={centro(i) - bw / 2}
              y={s.saldo >= 0 ? cero - alto : cero}
              width={bw}
              height={alto}
              fill={s.saldo >= 0 ? CELESTE : GRIS_MAPA}
            />
          );
        })}
        <line x1={izq} x2={izq + ancho} y1={cero} y2={cero} stroke={TINTA} strokeWidth={0.0025 * L} opacity={leyenda} />
        {f >= m.salvo
          ? ovalos.map(({ s, i }) => {
              const [cx, cy] = [centro(i), cero - (s.saldo * escala) / 2];
              const [rx, ry] = [0.85 * casilla, ovaloAlto(s.saldo)];
              return (
                <path
                  key={s.anio}
                  d={`M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`}
                  transform={`rotate(-8 ${cx} ${cy})`}
                  fill="none"
                  stroke={TINTA}
                  strokeWidth={0.0035 * L}
                  strokeLinecap="round"
                  {...dibujada(kOvalo)}
                />
              );
            })
          : null}
      </svg>
      {/* el primero alineado a la izquierda de su barra y el último a la derecha de la suya: centrados no entran */}
      {ANIOS_BALANZA.map((s, i) =>
        rotulados.includes(s.anio) ? (
          <div
            key={s.anio}
            style={{
              position: "absolute",
              left:
                i === 0
                  ? centro(i) - bw / 2
                  : i === ANIOS_BALANZA.length - 1
                    ? centro(i) + bw / 2 - anchoAnio
                    : centro(i) - anchoAnio / 2,
              width: anchoAnio,
              top: abajoGraf + 0.008 * H,
              textAlign: i === 0 ? "left" : i === ANIOS_BALANZA.length - 1 ? "right" : "center",
              fontFamily: COURIER,
              fontWeight: 700,
              fontSize: T.nombre * L,
              lineHeight: 1.2,
              color: TINTA,
              opacity: leyenda,
            }}
          >
            {s.anio}
          </div>
        ) : null,
      )}
      <Cifra
        f={f}
        desde={m.saldo}
        x={izq}
        y={arribaGraf}
        ancho={cifraAncho}
        nombre={cifraNombre}
        cifra={`${B.saldo} millones`}
        tam={0.075}
        color={CELESTE}
        nota={cifraNota}
      />
    </AbsoluteFill>
  );
};

// ─── 3. Lo que exporta: los complejos exportadores ────────────────────────────────────────────────────────────

// Los cinco primeros del INDEC, cada uno con su puesto, su nombre y una barra de su parte de lo exportado. El petróleo
// pasa a celeste cuando la voz lo nombra, y las dos partes que lee la voz entran cuando las lee. Los nombres, cortos
const FILAS_COMPLEJOS = 5;
const NOMBRES_COMPLEJOS: Record<string, string> = {
  "Complejo soja": "Soja",
  Petróleo: "Petróleo",
  "Complejo maicero": "Maíz",
  "Complejo oro y plata": "Oro y plata",
  "Vehículos para transporte de mercancías": "Vehículos de carga",
  "Complejo carne y cuero bovinos": "Carne y cuero bovinos",
};
const LISTA_COMPLEJOS = COMPLEJOS.slice(0, FILAS_COMPLEJOS).map((c) => {
  const corto = NOMBRES_COMPLEJOS[c.nombre];
  if (!corto) throw new Error(`Falta el nombre corto del complejo "${c.nombre}"`);
  return { ...c, corto };
});
const EscenaExporta: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  const titulo = "Lo exportado, por complejo";
  const unidad = `${mayus(nuevos.complejos.periodo)}, en ${nuevos.complejos.unidad}`;
  const tituloY = bajoEtapa(W, H, T.nombre * L) + 0.006 * H;
  const filasY =
    tituloY +
    renglones(titulo, T.nombre * L, ancho) * T.nombre * L * 1.2 +
    renglones(unidad, T.nota * L, ancho) * T.nota * L * 1.25 +
    0.022 * H;
  const puestoAncho = 0.075 * W;
  const nombreAlto = T.nombre * L * 1.25;
  const barraAlto = 0.024 * H;
  const filaPaso = nombreAlto + barraAlto + 0.022 * H;
  const barraIzq = izq + puestoAncho;
  const barraMax = ancho - puestoAncho - 0.19 * W;
  const nota = "Cada complejo suma una cadena entera: el del petróleo, del crudo a la nafta";
  const notaY = filasY + FILAS_COMPLEJOS * filaPaso + 0.004 * H;
  if (notaY + renglones(nota, T.nota * L, ancho) * T.nota * L * 1.3 > pisoFuente(FUENTES.exporta, W, H))
    throw new Error("Los complejos no entran sobre la zona de abajo");
  const maximo = LISTA_COMPLEJOS[0].pct;
  const leyenda = tramo(f, m.corteExporta + 6, 10, Easing.out(Easing.quad));
  const celeste = tramo(f, m.petroleo, 8, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: tituloY, width: ancho, opacity: leyenda }}>
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.2, color: TINTA }}>
          {titulo}
        </div>
        <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: T.nota * L, lineHeight: 1.25, color: GRIS }}>
          {unidad}
        </div>
      </div>
      {LISTA_COMPLEJOS.map((c, i) => {
        const y = filasY + i * filaPaso;
        const entra = m.corteExporta + 10 + 3 * i;
        const esPetroleo = c.nombre === PETROLEO.nombre;
        const color = esPetroleo ? interpolateColors(celeste, [0, 1], [TINTA, CELESTE]) : TINTA;
        const relleno = esPetroleo ? interpolateColors(celeste, [0, 1], [GRIS_MAPA, CELESTE]) : GRIS_MAPA;
        const largo = (barraMax * c.pct) / maximo;
        const dice = esPetroleo ? m.pctPetroleo : c.nombre === SOJA.nombre ? m.pctSoja : null;
        return (
          <React.Fragment key={c.nombre}>
            <Bajada
              f={f}
              desde={entra}
              L={L}
              H={H}
              style={{
                position: "absolute",
                left: izq,
                top: y,
                width: ancho,
                display: "flex",
                alignItems: "baseline",
                whiteSpace: "nowrap",
                color,
              }}
            >
              <span style={{ fontFamily: ANTON, fontSize: 1.15 * T.nombre * L, lineHeight: 1.1, width: puestoAncho }}>
                {i + 1}
              </span>
              <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.1 }}>
                {c.corto}
              </span>
            </Bajada>
            <div
              style={{
                position: "absolute",
                left: barraIzq,
                top: y + nombreAlto,
                width: largo * barraQueCrece(f, entra + 2, fps),
                height: barraAlto,
                background: relleno,
              }}
            />
            {dice !== null ? (
              <Bajada
                f={f}
                desde={dice}
                L={L}
                H={H}
                style={{
                  position: "absolute",
                  left: barraIzq + largo + 0.016 * W,
                  top: y + nombreAlto + barraAlto / 2 - 0.55 * T.cifraChica * L,
                  fontFamily: ANTON,
                  fontSize: T.cifraChica * L,
                  lineHeight: 1.1,
                  color,
                  whiteSpace: "nowrap",
                }}
              >
                {pct(c.pct)}
              </Bajada>
            ) : null}
          </React.Fragment>
        );
      })}
      <Bajada
        f={f}
        desde={m.cadena}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: notaY,
          width: ancho,
          fontFamily: COURIER,
          fontStyle: "italic",
          fontSize: T.nota * L,
          lineHeight: 1.3,
          color: GRIS,
        }}
      >
        {nota}
      </Bajada>
    </AbsoluteFill>
  );
};

// ─── 3. Lo que exporta: el barco ──────────────────────────────────────────────────────────────────────────────

// Como en el segundo video, sin lo exportado en total ni sus veces (la voz ya no los dice): América en vertical, quién
// pagó el crudo exportado, Estados Unidos en sol, un petrolero de Bahía Blanca a Houston por un recorrido estimado (el
// de Rutas comerciales) y Chile, el segundo, sin recorrido (el de la tabla es un artefacto de los datos)
type Pais = { nombre: string; argentina: boolean; geometria: Geometry };
const PAISES = viaje.mapa.paises as unknown as Pais[];
const NOMBRE_COMPRADOR = (viaje.mapa.nombres as Record<string, string>)[COMPRADOR.codigo];
const NOMBRE_SEGUNDO = (viaje.mapa.nombres as Record<string, string>)[SEGUNDO.codigo];
if (!PAISES.some((p) => p.nombre === NOMBRE_COMPRADOR) || !PAISES.some((p) => p.nombre === NOMBRE_SEGUNDO))
  throw new Error("Falta la forma de un comprador en el mapa");
// Un polígono con más de media esfera está dado vuelta (el redondeo de preparar-petroleo-viaje.mjs puede invertir
// el sentido de un anillo): d3 lo pintaría como todo el mundo menos el país. Se dan vuelta sus anillos.
const derecho = (g: Geometry): Geometry => {
  if (g.type !== "MultiPolygon" && g.type !== "Polygon") return g;
  const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const arreglados = poligonos.map((anillos) =>
    geoArea({ type: "Polygon", coordinates: anillos }) > 2 * Math.PI ? anillos.map((a) => [...a].reverse()) : anillos,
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
      nuevo.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    nuevo.push(q[q.length - 1]);
    q = nuevo;
  }
  return q;
};
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

// Mercator: Bahía Blanca a 0,8 H y Houston a 0,385 H, y el punto del recorrido más al este (frente a Brasil) dentro de
// la zona segura, con lugar para medio barco
const useAmerica = (W: number, H: number) =>
  useMemo(() => {
    const [o, d] = [LINEA[0], LINEA[LINEA.length - 1]];
    const s = (0.8 * H - 0.385 * H) / (merc(d[1]) - merc(o[1]));
    const lonEste = Math.max(...LINEA.map((p) => p[0]));
    const lonC = lonEste - ((W / 2 - zona(W, H).right - 0.02 * W) / s) * (180 / Math.PI);
    const proy = geoMercator()
      .rotate([-lonC, 0])
      .scale(s)
      .translate([W / 2, 0.385 * H + s * merc(d[1])]);
    return { proy, camino: geoPath(proy) };
  }, [W, H]);

// `frame` es el cuadro real: el viaje (el barco, la cámara y los kilómetros) es una pieza de mapa con paneo continuo y
// va a 30 por segundo reales (01-base.md). Lo demás de la escena, a 12 poses (`f`)
const EscenaBarco: React.FC<{ f: number; frame: number; m: Momentos }> = ({ f, frame, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const { proy, camino } = useAmerica(W, H);
  const caminos = useMemo(
    () =>
      PAISES.map(
        (p) => camino({ type: "Feature", geometry: derecho(p.geometria), properties: {} } as Feature) ?? "",
      ),
    [camino],
  );
  const puntos = useMemo(() => suave(LINEA.map((p) => proy(p)! as [number, number])), [proy]);
  const largos = useMemo(
    () =>
      puntos.reduce<number[]>(
        (a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1]) : 0],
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
    return [puntos[i - 1][0] + (puntos[i][0] - puntos[i - 1][0]) * t, puntos[i - 1][1] + (puntos[i][1] - puntos[i - 1][1]) * t];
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
  // sale con la popa en Bahía Blanca y llega con la proa en Houston: un recorte de foto de perfil (BarcoCollage), sin
  // estela, con la línea del recorrido hecho atrás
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
    (k) => ladoEn(centroEn(frame - k * POSE)) !== lado0 || ladoEn(centroEn(frame + k * POSE)) !== lado0,
  );
  const lado = lado0 * (cambio ? [0.12, 0.45, 0.8][cambio - 1] : 1);
  const i0 = Math.max(
    1,
    largos.findIndex((l) => l >= recorrido),
  );
  const hecho = [...puntos.slice(0, i0), barco].map((p) => p.join(",")).join(" ");
  // la cámara: mientras navega se acerca hasta 1,22 veces con centro en el barco y vuelve a 1 al llegar. Los nombres de
  // los puertos siguen al mapa y se apagan mientras está cerca
  const acerca = avance > 0 && avance < 1 ? 1 + 0.22 * Math.sin(Math.PI * avance) : 1;
  const camara = `translate(${casco[0]},${casco[1]}) scale(${acerca}) translate(${-casco[0]},${-casco[1]})`;
  const enCamara = (p: number[]) => [casco[0] + acerca * (p[0] - casco[0]), casco[1] + acerca * (p[1] - casco[1])];
  const nombres = 1 - Math.min(1, (acerca - 1) / 0.06);
  const ruta = tramo(f, m.barco - 12, 12, Easing.out(Easing.quad));
  const pinta = (desde: number) => tramo(f, desde, 10, Easing.out(Easing.quad));
  const colorDe = (p: Pais) => {
    if (p.argentina) return DATINA.celeste;
    if (p.nombre === NOMBRE_COMPRADOR) return interpolateColors(pinta(m.comprador), [0, 1], [TIERRA, DATINA.sol]);
    if (p.nombre === NOMBRE_SEGUNDO) return interpolateColors(pinta(m.chile), [0, 1], [TIERRA, SOL_CLARO]);
    return TIERRA;
  };
  const T = useLetra();
  // a la izquierda, qué se mira y Chile debajo. Cada bloque empieza donde termina el anterior
  const panelX = z.left;
  const panelAncho = 0.44 * W;
  const panelY = 0.43 * H;
  const titulo = `Petróleo crudo exportado en ${EXPORTADO.anio}`;
  const chileY = panelY + renglones(titulo, T.nombre * L, panelAncho) * T.nombre * L * 1.2 + 0.025 * H;
  // la fuente, más angosta que el panel: termina antes de Chile y al lado de la Patagonia, sin pisarla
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
  const origen = puntos[0];
  const destino = puntos[puntos.length - 1];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={camara}>
          {PAISES.map((p, i) => (
            <path key={i} d={caminos[i]} fill={colorDe(p)} stroke={PAPEL} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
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
                <circle key={i} cx={p[0]} cy={p[1]} r={0.007 * L} fill={TINTA} stroke={PAPEL} strokeWidth={0.003 * L} />
              ))}
              <BarcoCollage id="barco" x={casco[0]} y={casco[1]} ancho={eslora} f={f} lado={lado} />
            </g>
          ) : null}
        </g>
      </svg>
      {/* el mapa se apaga debajo de la pregunta y su etapa, para que se lean (las cifras van encima) */}
      <AbsoluteFill
        style={{ background: `linear-gradient(${PAPEL} 0%, ${PAPEL} 29%, rgba(249,247,231,0) 33%)` }}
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
      {/* qué se mira: el crudo exportado ese año */}
      <Bajada
        f={f}
        desde={m.corteBarco + 8}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: panelX,
          top: panelY,
          width: panelAncho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.2,
          color: TINTA,
        }}
      >
        {titulo}
      </Bajada>
      <FuenteAbajo f={f} desde={m.corteBarco + 10} texto={FUENTES.barco} ancho={anchoFuente} />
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

// ─── El cierre: las tres cosas con su respuesta ───────────────────────────────────────────────────────────────

// Una hoja sube y tapa el mapa. Arriba, "Entonces", y las tres cosas del comienzo, cada una con su respuesta cuando la
// voz la dice. Debajo, lo de los comentarios. Sin veredicto: si es un país petrolero lo decide quien mira
const RESPUESTAS = [
  { cifra: `Puesto ${MUNDO.puesto} del mundo`, nota: `con el ${pct(MUNDO.pct)} del petróleo, en ${MUNDO.anio}` },
  { cifra: `Sí, desde ${B.desde}`, nota: `en ${B.ultimo}, ${B.saldo} millones de dólares más` },
  { cifra: "Lo segundo", nota: `detrás de la soja: el ${pct(PETROLEO.pct)} en el ${nuevos.complejos.periodo}` },
];
// la pregunta y el pedido, cada uno en su renglón: juntos, el corte quedaba en "Dejá tu"
const COMENTARIOS = ["¿Vos pensás que la Argentina es un país petrolero?", "Dejá tu respuesta en los comentarios"];
const EscenaRepaso: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  const tapa = tramo(f, m.corteRepaso, DURACION_HOJA, Easing.inOut(Easing.cubic));
  const borde = H * (1 - tapa);
  const TAM = 0.062;
  const alturas = RESPUESTAS.map(
    (r, i) =>
      renglones(`${i + 1}. ${ETAPAS[i]}`, T.nombre * L, ancho) * T.nombre * L * 1.2 +
      TAM * L * 1.08 +
      renglones(r.nota, T.nota * L, ancho) * T.nota * L * 1.25,
  );
  const hueco = 0.026 * H;
  const y0 = bajoEtapa(W, H, T.nombre * L) + 0.012 * H;
  const ys = alturas.map((_, i) => y0 + alturas.slice(0, i).reduce((a, b) => a + b, 0) + i * hueco);
  const comentariosY = ys[2] + alturas[2] + 1.4 * hueco;
  const renglonesComentarios = COMENTARIOS.reduce((a, t) => a + renglones(t, T.nombre * L, ancho), 0);
  if (comentariosY + renglonesComentarios * T.nombre * L * 1.25 > pisoFuente(FUENTES.repaso, W, H))
    throw new Error("Las tres respuestas no entran sobre la zona de abajo");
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
        <div style={{ position: "absolute", left: 0, top: -borde, width: W, height: H }}>
          <Papel />
          <Cuadricula W={W} H={H} />
        </div>
      </div>
      {RESPUESTAS.map((r, i) => (
        <Cifra
          key={i}
          f={f}
          desde={respuestasDe(m)[i]}
          x={izq}
          y={ys[i]}
          ancho={ancho}
          nombre={`${i + 1}. ${ETAPAS[i]}`}
          cifra={r.cifra}
          tam={TAM}
          color={CELESTE}
          nota={r.nota}
        />
      ))}
      <Bajada
        f={f}
        desde={m.comentarios}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: izq,
          top: comentariosY,
          width: ancho,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.25,
          color: TINTA,
        }}
      >
        {COMENTARIOS.map((t) => (
          <div key={t}>{t}</div>
        ))}
      </Bajada>
      <FuenteAbajo f={f} desde={m.corteRepaso + DURACION_HOJA} texto={FUENTES.repaso} />
    </>
  );
};

export const EscenaPetroleoPreguntas: React.FC<{ m: Momentos }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  // la etapa del hilo, debajo de la pregunta: la primera cuando la hoja de los años tapa a la de las tres cosas
  const etapa =
    frame < m.corteDolares
      ? { n: 1, desde: m.anios + 10 }
      : frame < m.corteExporta
        ? { n: 2, desde: m.corteDolares + 4 }
        : { n: 3, desde: m.corteExporta + 4 };
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < m.corteNeuquen ? (
        <>
          {f < m.anios + DURACION_HOJA ? <EscenaCampo f={f} /> : null}
          <TresCosas f={f} m={m} />
          <Hoja f={f} m={m} />
          {/* cuando sube la hoja: antes, abajo hay fotos */}
          <FuenteAbajo f={f} desde={m.numero + 10} texto={FUENTES.produce} />
        </>
      ) : frame < m.corteDolares ? (
        <>
          <Asienta f={f} desde={m.corteNeuquen}>
            <EscenaNeuquen f={f} m={m} />
          </Asienta>
          {/* sobre el mapa de fondo: el papel lo tapa debajo de la fuente */}
          <FuenteAbajo f={f} desde={m.corteNeuquen + 6} texto={FUENTES.neuquen} fondo />
        </>
      ) : frame < m.corteExporta ? (
        <>
          <Asienta f={f} desde={m.corteDolares}>
            <EscenaDolares f={f} m={m} />
          </Asienta>
          <FuenteAbajo f={f} desde={m.corteDolares + 6} texto={FUENTES.dolares} />
        </>
      ) : frame < m.corteBarco ? (
        <>
          <Asienta f={f} desde={m.corteExporta}>
            <EscenaExporta f={f} m={m} />
          </Asienta>
          <FuenteAbajo f={f} desde={m.corteExporta + 6} texto={FUENTES.exporta} />
        </>
      ) : (
        <>
          {f < m.corteRepaso + DURACION_HOJA ? (
            <Asienta f={f} desde={m.corteBarco}>
              <EscenaBarco f={f} frame={frame} m={m} />
            </Asienta>
          ) : null}
          {frame >= m.corteRepaso ? <EscenaRepaso f={f} m={m} /> : null}
        </>
      )}
      {/* la tercera queda hasta que la hoja del cierre llega arriba */}
      {f >= m.corteRepaso + DURACION_HOJA ? (
        <Etapa f={f} desde={m.corteRepaso + DURACION_HOJA} texto="Entonces" />
      ) : f >= m.anios ? (
        <Etapa f={f} desde={etapa.desde} n={etapa.n} texto={ETAPAS[etapa.n - 1]} />
      ) : null}
      {/* la pregunta, en su hoja, todo el video */}
      <EncabezadoAnimado f={f} desde={m.palabras[0]} pregunta={PREGUNTA} papel tiempos={m.palabras} tamano={TAMANO_PREGUNTA} />
      <FirmaDatina zonaSegura />
      <Sequence from={m.datina} durationInFrames={Math.max(1, durationInFrames - m.datina)} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};
