// La escena de las pensiones por invalidez con el formato del petróleo "viaje" (pedido del autor del 13 de diciembre de
// 2026: "hacé el de pensiones con el mismo formato, me gusta"), con el guion nuevo del 14 de diciembre de 2026 (el autor:
// "por provincia prefiero que hables en números absolutos [...] cerrá con otro dato [...] comparar a nivel internacional").
// Recibe los momentos de afuera (PensionesMil.tsx). Cuatro partes:
// 1. "¿Cuántas pensiones por invalidez paga el Estado?". El satélite de la NASA (dominio público, licencias.ts) se aleja
//    desde el Chaco, sube la hoja y cada año es una columna de cuadritos (cada uno, 50.000 pensiones por mes). La flecha
//    de las veces, los años que bajan y la ficha con qué son.
// 2. "¿Dónde hay más?" (corte). El mapa gris y, a la derecha, una fila por provincia que nombra la voz, en números
//    absolutos: Buenos Aires (una de cada cuatro), Chaco, Córdoba con sus habitantes, Santiago del Estero, Santa Fe y CABA
//    juntas y Tierra del Fuego. Las que se comparan, en gris.
// 3. "¿Cuántas hay en otros países?" (corte). Una fila por país, en el orden de la voz y sin ranking: una cada cuántos
//    habitantes, con una barra que crece con las pensiones por habitante. Gran Bretaña en 1922 va en una tira de papel
//    viejo, rayada: es otra cosa (pensiones de guerra, otra época). Al final, que cada país las define a su manera.
// 4. El cierre (corte): el mapa con las 24 jurisdicciones que bajaron, Santiago del Estero, la que más, y lo que no
//    cuentan estas cifras.
// Ninguna cifra a mano: la Argentina sale de src/datos/pensiones-invalidez.json, los otros países de
// src/datos/pensiones-otros-paises.json (transcripta de sus fuentes, excepción anotada en BITACORA.md), todo con
// src/estilo/textos.ts. Cuadritos neutros: ninguna figura de persona ni de silla de ruedas.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { geoPath, geoTransverseMercator } from "d3-geo";
import datos from "../../datos/pensiones-invalidez.json";
import mundo from "../../datos/pensiones-otros-paises.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { FondoSatelital } from "../../estilo/satelital";
import { enPoses } from "../../estilo/reloj";
import { mayus, n0, n1, variacion } from "../../estilo/textos";
import { geo, zona } from "../lugares/Bocetos";
import { centroVisual, GRIS_MAPA, OSCURO, useMapa } from "../lugares/mapas";
import {
  Bajada,
  barraQueCrece,
  clamp,
  EncabezadoAnimado,
  tramo,
} from "../lugares/piezas";
import { ANTON, COURIER, GRIS, PLAYFAIR, TINTA } from "../natalidad40/piezas";
import { ALEJA } from "../natalidad-completo/ArranqueSatelite";
import { INI, MAX, MAYOR, VELOCIDAD_CIERRE } from "../pensiones-invalidez/Escena";
import { Asienta, Cifra, dibujada } from "../petroleo-viaje/Escena";
import { renglones, useLetra } from "../otros-datos/letra";
import { finPregunta, FuenteAbajo, pisoFuente, trasPregunta } from "../otros-datos/fuente";

export { VELOCIDAD_CIERRE };
// Las tres preguntas de la voz (guion-voz-pensiones-mil.mjs): PensionesMil.tsx controla que sean las mismas
export const PREGUNTAS = {
  serie: "¿Cuántas pensiones por invalidez paga el Estado?",
  mapa: "¿Dónde hay más?",
  mundo: "¿Cuántas hay en otros países?",
};

const CELESTE = DATINA.celesteFuerte;
const CELESTE_CLARO = DATINA.celeste;
const VACIO = "#c9c6b8"; // GRIS_MAPA al 55% sobre el papel: el cuadrito sin llenar y las provincias
const ROJO_FICHA = "#c8553d"; // la línea del margen de la ficha, como en las fichas de cartulina

// La serie: cada año (el promedio de sus doce meses) y el último, con la cifra de su último mes
const SERIE = datos.serie;
const I_MAX = SERIE.indexOf(MAX);
const ULTIMO = SERIE[SERIE.length - 1];
// "76 mil" y "1,2 millones", como los dice la voz
const enMiles = (v: number) =>
  v < 1e6 ? `${n0(Math.round(v / 1000))} mil` : `${n1(v / 1e6)} millones`;
export const VECES_SERIE = Math.round(MAX.pensiones / INI.pensiones);
// La unidad de las columnas: el año más alto entra en 24 cuadritos
const UNIDAD = 50000;
const FILAS_MAX = Math.ceil(MAX.pensiones / UNIDAD);
// ─── Las provincias, en números absolutos (el mes de la tabla por provincia) ─────────────────────────────────
type Provincia = (typeof datos.provincias)[number];
const POR_PENSIONES = [...datos.provincias].sort((a, b) => b.pensiones - a.pensiones);
const porNombre = (nombre: string) => {
  const p = datos.provincias.find((x) => x.nombre === nombre);
  if (!p) throw new Error(`No está ${nombre} en pensiones-invalidez.json`);
  return p;
};
// los habitantes de cada una, de la misma tabla: pensiones / (pensiones cada mil), como en el sitio
const habitantes = (p: Provincia) => (p.pensiones / p.valor) * 1000;
export const PRIMERA = POR_PENSIONES[0];
export const SEGUNDA = POR_PENSIONES[1];
export const CORDOBA = porNombre("Córdoba");
export const SANTIAGO = porNombre("Santiago del Estero");
export const JUNTAS = [porNombre("Santa Fe"), porNombre("CABA")];
export const MENOR = POR_PENSIONES[POR_PENSIONES.length - 1];
const SUMA_JUNTAS = JUNTAS.reduce((a, p) => a + p.pensiones, 0);
// "más de 3 veces sus habitantes"
export const VECES_HABITANTES = Math.floor(habitantes(CORDOBA) / habitantes(SEGUNDA));
// "una de cada cuatro del país"
const DE_CADA = Math.round(datos.paisPensiones / PRIMERA.pensiones);
// "287 mil", como lo dice la voz
const mil = (v: number) => `${n0(Math.round(v / 1000))} mil`;
// Del promedio del año anterior al último mes: todas bajaron y la que más
const VARIACIONES = datos.provincias
  .map((p) => ({ ...p, cambio: (p.pensiones / p.pensionesAnioAnt - 1) * 100 }))
  .sort((a, b) => a.cambio - b.cambio);
export const BAJARON = VARIACIONES.filter((p) => p.cambio < 0).length;
export const BAJA = VARIACIONES[0];

// ─── Otros países: una cada cuántos habitantes ───────────────────────────────────────────────────────────────
// La Argentina con la población de la misma tabla. Los otros, con la de su instituto de estadística, redondeados como
// los dice la voz (guion-voz-pensiones-mil.mjs, que controla las puntas de cada margen)
const HABITANTES_PAIS = datos.provincias.reduce((a, p) => a + habitantes(p), 0);
export const CADA_PAIS = Math.round(HABITANTES_PAIS / datos.paisPensiones);
export const PAISES = mundo.paises.map((x) => {
  const r = ("redondeo" in x ? x.redondeo : undefined) ?? 1;
  return {
    ...x,
    cada: Math.round(x.poblacion / x.beneficiarios / r) * r,
    porHabitante: x.beneficiarios / x.poblacion,
    alrededor: x.texto.includes("alrededor de"),
    edades: "edades" in x ? (x.edades as number[]) : null,
  };
});

// "y" pasa a "e" delante del sonido de la i
const yE = (a: string, b: string) =>
  `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;
const listaY = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : yE(xs.slice(0, -1).join(", "), xs[xs.length - 1]);

const anioDe = (fecha: string) => {
  const anios = fecha.match(/\d{4}/g);
  if (!anios) throw new Error(`No hay año en "${fecha}"`);
  return anios[anios.length - 1];
};

// Abajo del todo, chicas y resumidas en un renglón (otros-datos/fuente.tsx, pedidos del autor del 14/12/2026): el
// organismo y, entre paréntesis, el año de lo que se muestra de él (en el mapa, el mes: ningún rótulo lo dice). Las
// enteras, con la fecha y la población de cada país, van en la descripción (guiones/pensiones-mil-descripcion.md)
const ANIOS_PAISES = [...new Set([String(datos.provAnio), ...PAISES.map((x) => anioDe(x.fecha))])].sort();
const FUENTES = {
  serie: `Fuente: ${datos.fuenteCorta} (${datos.serie[0].anio} a ${datos.serie[datos.serie.length - 1].anio})`,
  mapa: `Fuente: ${datos.fuenteCorta} (${datos.provMes} de ${datos.provAnio})`,
  mundo: `Fuentes oficiales de cada país (${listaY(ANIOS_PAISES)})`,
  cierre: `Fuente: ${datos.fuenteCorta} (${yE(String(datos.provAnioAnt), String(datos.provAnio))})`,
};
// Los renglones de cada pregunta en Playfair, mirando el cuadro (finPregunta)
const RENGLONES_PREGUNTA = { serie: 4, mapa: 1, mundo: 2 };

// Lo que dice la ficha, renglón por renglón, con la palabra de la voz que lo trae (PensionesMil.tsx)
export const FICHA = {
  titulo: "Pensión por invalidez",
  renglones: [
    {
      texto: "Se la conoce como pensión por discapacidad",
      palabra: "discapacidad",
    },
    { texto: "La paga ANSES", palabra: "ANSES" },
    {
      texto: "A quien no puede trabajar por una incapacidad",
      palabra: "trabajar",
    },
    { texto: "y no tiene otros ingresos que alcancen", palabra: "tienen" },
  ],
};

export type Momentos = {
  palabrasSerie: number[]; // el cuadro de cada palabra de la primera pregunta
  hoja: number; // sube la hoja: tapa el satélite
  columnas: number; // empieza el barrido de columnas, del primer año al más alto
  escalon: number; // cuadros entre columna y columna: la del más alto termina con la voz
  ini: number; // "76 mil"
  maximo: number; // "1,2 millones"
  veces: number; // "16": la flecha
  bajaron: number; // los años que siguen
  ficha: number; // "pensiones" (la segunda vez): la ficha con qué son
  renglones: number[]; // cada renglón de la ficha
  // 2. las provincias
  corteMapa: number;
  palabrasMapa: number[];
  primera: number; // "Buenos": su fila y su provincia
  primeraCifra: number; // "287": su barra
  deCada: number; // "cuatro": una de cada cuatro
  segunda: number; // "Chaco,"
  segundaCifra: number; // "93"
  cordoba: number; // "Córdoba,": su fila, en gris
  habitantes: number; // "3": más de 3 veces sus habitantes
  santiago: number; // "Santiago"
  santiagoCifra: number; // "78"
  santaFe: number; // "Santa": la barra de Santa Fe
  caba: number; // "CABA": la de CABA, encima
  menor: number; // "menos": la fila de la que menos tiene, entera de una vez
  // 3. otros países
  corteMundo: number;
  palabrasMundo: number[];
  paises: { nombre: number; cifra: number }[]; // la Argentina y los de PAISES, en el orden de la voz
  limiteMundo: number; // "Cada país las define a su manera"
  // 4. el cierre
  corteCierre: number; // "Entre"
  todas: number; // "todas": se llenan las 24
  baja: number; // "Santiago": la que más bajó
  bajaCifra: number; // "4%"
  limite: number; // "Estas cifras cuentan pensiones"
  datina: number;
};

const DURACION_BARRA = 28; // barraQueCrece, 11 poses
const DURACION_BAJADA = 10;
const DURACION_LAPIZ = 22; // "Subrayado a mano (E)", lineal como se midió
const ESCALON_SIGUEN = 6;
const NOTA_ULTIMO = 4; // el último mes entra con sus columnas: la ficha lo tapa poco después
const DURACION_FILA = 6 + DURACION_BARRA; // una fila de provincia: el nombre y, 6 cuadros después, su barra

export const controlarMomentos = (m: Momentos) => {
  const orden = [
    m.hoja,
    m.ini,
    m.maximo,
    m.veces,
    m.bajaron,
    m.ficha,
    ...m.renglones,
    m.corteMapa,
    m.primera,
    m.primeraCifra,
    m.deCada,
    m.segunda,
    m.segundaCifra,
    m.cordoba,
    m.habitantes,
    m.santiago,
    m.santiagoCifra,
    m.santaFe,
    m.caba,
    m.menor,
    m.corteMundo,
    ...m.paises.flatMap((x) => [x.nombre, x.cifra]),
    m.limiteMundo,
    m.corteCierre,
    m.todas,
    m.baja,
    m.bajaCifra,
    m.limite,
    m.datina,
  ];
  if (orden.some((t, i) => i > 0 && t <= orden[i - 1]))
    throw new Error("Los momentos no están en el orden del texto");
  if (m.columnas < m.hoja + 12)
    throw new Error(
      "Las columnas empiezan antes de que la hoja tape el satélite",
    );
  if (m.columnas + m.escalon * I_MAX + DURACION_BARRA > m.maximo)
    throw new Error("La columna del año más alto no termina antes de su cifra");
  if (
    m.corteMapa -
      (m.bajaron +
        ESCALON_SIGUEN * (SERIE.length - I_MAX - 2) +
        DURACION_BARRA) <
    36
  )
    throw new Error(
      "Los años que bajan no se ven enteros 1,2 s antes del corte",
    );
  if (m.ficha - (m.bajaron + NOTA_ULTIMO + DURACION_BAJADA) < 36)
    throw new Error(
      "La ficha tapa el último mes antes de que se vea entero 1,2 s",
    );
  if (m.corteMapa - m.renglones[m.renglones.length - 1] < DURACION_BAJADA + 36)
    throw new Error(
      "El último renglón de la ficha no se ve entero 1,2 s antes del corte",
    );
  // las provincias: la última fila entera 1,2 s antes del corte
  if (m.corteMundo - (m.menor + DURACION_FILA) < 36)
    throw new Error("La fila de la que menos tiene no se ve entera 1,2 s antes del corte");
  if (m.corteMundo - (m.caba + DURACION_FILA) < 36)
    throw new Error("Santa Fe y CABA no se ven enteras 1,2 s antes del corte");
  // los países: la última fila y el límite, enteros 1,2 s antes del cierre
  const ultimoPais = m.paises[m.paises.length - 1];
  if (m.corteCierre - (ultimoPais.cifra + DURACION_BARRA) < 36)
    throw new Error("La última fila de países no se ve entera 1,2 s antes del corte");
  if (m.corteCierre - (m.limiteMundo + DURACION_BAJADA) < 36)
    throw new Error("Que cada país las define a su manera no se ve entero 1,2 s antes del corte");
  if (m.datina - (m.bajaCifra + DURACION_BAJADA) < 36)
    throw new Error("La que más bajó no se ve entera 1,2 s antes del cierre");
  if (m.datina - (m.limite + DURACION_BAJADA) < 36)
    throw new Error("Lo que no dicen estas cifras no se ve entero 1,2 s antes del cierre");
};

// ─── 1. Cada año ─────────────────────────────────────────────────────────────────────────────────────────────

// El satélite: la imagen se calcula al doble del cuadro (una sola vez, con la proyección quieta) y la cámara la mueve
// con una transformación, como en ArranqueSatelite: "Alejarse desde dentro de un país (E)", desde el Chaco
const NITIDEZ = 2;
const Satelite: React.FC<{ f: number; hasta: number }> = ({ f, hasta }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const proyeccion = useMemo(
    () =>
      geoTransverseMercator()
        .rotate([65, 0])
        .fitExtent(
          [
            [z.left, 0.34 * H],
            [W - z.right, 0.97 * H],
          ],
          geo,
        ),
    [W, H, z.left, z.right],
  );
  const doble = useMemo(() => {
    const [tx, ty] = proyeccion.translate();
    return geoTransverseMercator()
      .rotate(proyeccion.rotate())
      .scale(proyeccion.scale() * NITIDEZ)
      .translate([tx * NITIDEZ, ty * NITIDEZ]);
  }, [proyeccion]);
  const camino = useMemo(() => geoPath(proyeccion), [proyeccion]);
  const caminos = useMemo(
    () => geo.features.map((g) => camino(g) ?? ""),
    [camino],
  );
  const [cx, cy] = useMemo(
    () =>
      camino.centroid(
        geo.features.find((p) => p.properties.codigo_indec === MAYOR.codigo)!,
      ),
    [camino],
  );
  if (f >= hasta) return null;
  const escala = interpolate(f, ALEJA.cuadros, ALEJA.escala, clamp);
  const aclara = tramo(f, 0, 15, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: OSCURO }} />
      <AbsoluteFill
        style={
          escala !== 1
            ? { scale: String(escala), transformOrigin: `${cx}px ${cy}px` }
            : undefined
        }
      >
        <FondoSatelital
          id="satelite-argentina"
          proyeccion={doble}
          W={W * NITIDEZ}
          H={H * NITIDEZ}
          clave={`pensiones-${W}x${H}-x${NITIDEZ}`}
          style={{ width: W, height: H }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(10,20,28,${0.2 + 0.38 * (1 - aclara)})`,
          }}
        />
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          {caminos.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={PAPEL}
              strokeOpacity={0.6}
              strokeWidth={(0.0022 * L) / escala}
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Las columnas de cuadritos, una por año
const Columnas: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const izq = z.left;
  const ancho = W - z.right - izq;
  // la leyenda, debajo de la pregunta. La base, para que el último mes termine sobre la fuente
  const leyendaY = finPregunta(RENGLONES_PREGUNTA.serie, true, W, H) + 0.02 * H;
  const techo = leyendaY + 0.125 * H;
  const base = pisoFuente(FUENTES.serie, W, H) - 0.032 * H - T.nota * L * 1.25;
  const paso = (base - techo) / FILAS_MAX;
  const bh = paso - 0.002 * H;
  const casilla = ancho / SERIE.length;
  const bw = 0.74 * casilla;
  const centro = (i: number) => izq + (i + 0.5) * casilla;
  const inicio = (i: number) =>
    i <= I_MAX
      ? m.columnas + m.escalon * i
      : m.bajaron + ESCALON_SIGUEN * (i - I_MAX - 1);
  const nivel = (i: number) =>
    (SERIE[i].pensiones / UNIDAD) * barraQueCrece(f, inicio(i), fps);
  const tope = (i: number) =>
    base - Math.ceil(SERIE[i].pensiones / UNIDAD) * paso + (paso - bh);
  // la flecha de las veces: de arriba de la primera columna a arriba de la más alta, por encima de las del medio
  const kFlecha = tramo(f, m.veces, DURACION_LAPIZ, (t) => t);
  // sale de arriba de "76 mil", para no cruzarlo
  const p0 = { x: centro(0) + 0.5 * casilla, y: tope(0) - 0.08 * H };
  const p1 = { x: centro(I_MAX) - 0.7 * casilla, y: techo - 0.008 * H };
  const control = { x: p0.x + 0.12 * (p1.x - p0.x), y: p1.y };
  const punta = Math.atan2(p1.y - control.y, p1.x - control.x);
  const leyenda = tramo(f, m.hoja + 14, 10, Easing.out(Easing.quad));
  return (
    <>
      {/* qué vale un cuadrito */}
      <div
        style={{
          position: "absolute",
          left: izq,
          top: leyendaY,
          opacity: leyenda,
          translate: `0px ${(1 - leyenda) * 0.01 * H}px`,
          display: "flex",
          alignItems: "center",
          gap: 0.012 * L,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          color: TINTA,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: bw,
            height: bh,
            background: CELESTE,
            borderRadius: 0.12 * bh,
          }}
        />
        Cada cuadrito: {n0(UNIDAD)} pensiones
      </div>
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {SERIE.map((s, i) => {
          const n = nivel(i);
          if (n <= 0) return null;
          const x = centro(i) - bw / 2;
          return (
            <g key={s.anio}>
              {Array.from({ length: Math.ceil(n) }, (_, j) => {
                const k = Math.min(1, n - j);
                const y = base - j * paso - bh;
                const lleno = Math.min(1, s.pensiones / UNIDAD - j); // el de arriba puede no estar entero
                return (
                  <g key={j}>
                    {k >= 1 && lleno < 1 ? (
                      <rect
                        x={x}
                        y={y}
                        width={bw}
                        height={bh}
                        rx={0.12 * bh}
                        fill={VACIO}
                      />
                    ) : null}
                    <rect
                      x={x}
                      y={y + bh * (1 - Math.min(k, lleno))}
                      width={bw}
                      height={bh * Math.min(k, lleno)}
                      rx={Math.min(0.12 * bh, (bh * Math.min(k, lleno)) / 2)}
                      fill={CELESTE}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
        <line
          x1={izq}
          y1={base + 0.002 * H}
          x2={W - z.right}
          y2={base + 0.002 * H}
          stroke={TINTA}
          strokeWidth={0.0025 * L}
          opacity={leyenda}
        />
        {f >= m.veces ? (
          <g
            fill="none"
            stroke={TINTA}
            strokeWidth={0.004 * L}
            strokeLinecap="round"
          >
            <path
              d={`M${p0.x},${p0.y} Q${control.x},${control.y} ${p1.x},${p1.y}`}
              {...dibujada(kFlecha)}
            />
            {kFlecha >= 1 ? (
              <path
                d={`M${p1.x - 0.018 * W * Math.cos(punta - 0.5)},${p1.y - 0.018 * W * Math.sin(punta - 0.5)} L${p1.x},${p1.y} L${p1.x - 0.018 * W * Math.cos(punta + 0.5)},${p1.y - 0.018 * W * Math.sin(punta + 0.5)}`}
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        ) : null}
      </svg>
      {/* los años de las dos cifras */}
      {[0, I_MAX].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            // el primero contra el margen: centrado bajo su columna se sale de la zona segura
            left: i ? centro(i) - 0.08 * W : izq,
            width: 0.16 * W,
            top: base + 0.004 * H,
            textAlign: i ? "center" : "left",
            opacity: leyenda,
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.nombre * L,
            color: TINTA,
          }}
        >
          {SERIE[i].anio}
        </div>
      ))}
      <Cifra
        f={f}
        desde={m.ini}
        x={centro(1) - 0.01 * W}
        y={tope(0) - 0.065 * H}
        ancho={0.3 * W}
        cifra={enMiles(INI.pensiones)}
        tam={0.05}
        nota={`en ${INI.anio}`}
      />
      <Cifra
        f={f}
        desde={m.maximo}
        x={W - z.right - 0.5 * W}
        y={techo - 0.075 * H}
        ancho={0.5 * W}
        cifra={enMiles(MAX.pensiones)}
        tam={0.06}
        nota={`en ${MAX.anio}`}
        alinear="right"
      />
      <Cifra
        f={f}
        desde={m.veces + DURACION_LAPIZ - 8}
        x={izq}
        y={techo - 0.075 * H}
        ancho={0.36 * W}
        cifra={`${n0(VECES_SERIE)} veces`}
        tam={0.06}
        nota={`las de ${INI.anio}`}
      />
      {/* el último mes se va cuando llega la ficha, en vez de quedar medio tapado */}
      <div
        style={{ opacity: 1 - tramo(f, m.ficha, 6, Easing.out(Easing.quad)) }}
      >
        <Bajada
          f={f}
          desde={m.bajaron + NOTA_ULTIMO}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: izq,
            width: ancho,
            top: base + 0.032 * H,
            textAlign: "right",
            fontFamily: COURIER,
            fontStyle: "italic",
            fontSize: T.nota * L,
            color: GRIS,
          }}
        >
          {mayus(ULTIMO.mes ?? "")} {ULTIMO.anio}: {n0(ULTIMO.pensiones)} pensiones
        </Bajada>
      </div>
    </>
  );
};

// La ficha: una cartulina que sube desde abajo y se escribe renglón por renglón con la voz
const Ficha: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  if (f < m.ficha) return null;
  const entra = tramo(f, m.ficha, 12, Easing.out(Easing.cubic));
  // arriba de las columnas, para terminar sobre la fuente (el techo de Columnas)
  const top = finPregunta(RENGLONES_PREGUNTA.serie, true, W, H) + 0.145 * H;
  return (
    <div
      style={{
        position: "absolute",
        left: z.left - 0.01 * W,
        top,
        width: 0.82 * W,
        background: PAPEL,
        boxShadow: "0 8px 22px rgba(0,0,0,0.3)",
        rotate: "-0.8deg",
        translate: `0px ${(1 - entra) * 0.45 * H}px`,
        padding: `${0.024 * L}px ${0.032 * L}px ${0.03 * L}px`,
        boxSizing: "border-box",
      }}
    >
      {/* el margen rojo de las fichas de cartulina, debajo del título */}
      <div
        style={{
          fontFamily: PLAYFAIR,
          fontWeight: 800,
          fontSize: 0.055 * L,
          lineHeight: 1.1,
          color: TINTA,
          paddingBottom: 0.014 * L,
          borderBottom: `${0.0022 * L}px solid ${ROJO_FICHA}`,
        }}
      >
        {FICHA.titulo}
      </div>
      {/* cada renglón aparece con su línea celeste */}
      {FICHA.renglones.map((r, i) => (
        <Bajada
          key={i}
          f={f}
          desde={m.renglones[i]}
          L={L}
          H={H}
          style={{
            padding: `${0.012 * L}px 0 ${0.008 * L}px`,
            borderBottom: `${0.0012 * L}px solid ${DATINA.celeste}80`,
            fontFamily: COURIER,
            fontWeight: i === 1 ? 700 : 400,
            fontSize: T.tira * L,
            lineHeight: 1.3,
            color: TINTA,
          }}
        >
          {r.texto}
        </Bajada>
      ))}
    </div>
  );
};

// La hoja sube y tapa el satélite. Su papel es el mismo del fondo, quieto: cuando tapa todo, no se nota el borde
const Hoja: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  if (f < m.hoja) return null;
  const k = tramo(f, m.hoja, 15, Easing.inOut(Easing.cubic));
  const borde = H * (1 - k);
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
          boxShadow: k < 1 ? "0 -8px 22px rgba(0,0,0,0.28)" : "none",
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
      {f >= m.hoja + 12 ? (
        <Asienta f={f} desde={m.hoja + 12}>
          <Columnas f={f} m={m} />
          <Ficha f={f} m={m} />
        </Asienta>
      ) : null}
    </>
  );
};

// ─── 2. Dónde hay más ────────────────────────────────────────────────────────────────────────────────────────

const CELESTE_FILA = CELESTE; // la provincia o el país del que habla la voz
const GRIS_COMPARA = GRIS_MAPA; // con la que se compara
const GRIS_COMPARA_2 = "#8a8679"; // la segunda de una suma (CABA encima de Santa Fe)

type FilaProvincia = {
  clave: string;
  nombre: string;
  codigos: string[];
  partes: { valor: number; desde: number; color: string }[];
  cifra: string;
  desde: number; // el nombre y la provincia en el mapa
  desdeCifra: number;
  nota?: React.ReactNode;
  notaTexto?: string; // la nota como texto, para contar sus renglones (la de Buenos Aires lleva cuadritos)
  desdeNota?: number;
};

const ALTO_BARRA = 0.024; // en fracción de H
// Dónde va cada cosa de una fila, desde su borde de arriba (en píxeles): la letra manda
const medidasFila = (T: { nombre: number; nota: number }, L: number, H: number, renglonesNota: number) => {
  const barra = T.nombre * L * 1.2 + 0.004 * H;
  const nota = barra + ALTO_BARRA * H + 0.006 * H;
  const alto = renglonesNota ? nota + renglonesNota * T.nota * L * 1.3 : barra + ALTO_BARRA * H;
  return { barra, nota, alto };
};

// Una fila: el nombre, la barra (en la escala de la que más tiene) y la cifra al lado; debajo, una nota
const Fila: React.FC<{
  f: number;
  fila: FilaProvincia;
  x: number;
  y: number;
  ancho: number;
  escala: number;
  renglonesNota: number;
}> = ({ f, fila, x, y, ancho, escala, renglonesNota }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const L = Math.min(W, H);
  const T = useLetra();
  if (f < fila.desde) return null;
  const med = medidasFila(T, L, H, renglonesNota);
  const alto = ALTO_BARRA * H;
  let x0 = x;
  const barras = fila.partes.map((p) => {
    const largo = Math.max(0.0025 * W, p.valor * escala) * barraQueCrece(f, p.desde, fps);
    const b = { x: x0, largo, color: p.color };
    x0 += p.valor * escala;
    return b;
  });
  const fin = Math.max(...barras.map((b) => b.x + b.largo));
  return (
    <>
      <Bajada
        f={f}
        desde={fila.desde}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: x,
          top: y,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: T.nombre * L,
          lineHeight: 1.2,
          color: TINTA,
          whiteSpace: "nowrap",
        }}
      >
        {fila.nombre}
      </Bajada>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {barras.map((b, i) =>
          b.largo > 0 ? (
            <rect
              key={i}
              x={b.x}
              y={y + med.barra}
              width={b.largo}
              height={alto}
              rx={Math.min(0.12 * alto, b.largo / 2)}
              fill={b.color}
            />
          ) : null,
        )}
      </svg>
      <Bajada
        f={f}
        desde={fila.desdeCifra}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: fin + 0.014 * W,
          top: y + med.barra + alto / 2 - 0.625 * T.cifraChica * L,
          fontFamily: ANTON,
          fontSize: T.cifraChica * L,
          lineHeight: 1.25,
          color: TINTA,
          whiteSpace: "nowrap",
        }}
      >
        {fila.cifra}
      </Bajada>
      {fila.nota ? (
        <Bajada
          f={f}
          desde={fila.desdeNota ?? fila.desdeCifra + 6}
          L={L}
          H={H}
          style={{
            position: "absolute",
            left: x,
            top: y + med.nota,
            width: ancho,
            fontFamily: COURIER,
            fontStyle: "italic",
            fontSize: T.nota * L,
            lineHeight: 1.3,
            color: GRIS,
          }}
        >
          {fila.nota}
        </Bajada>
      ) : null}
    </>
  );
};

// "una de cada cuatro": cuatro cuadritos, uno lleno, del alto de la letra de la nota
const DeCada: React.FC<{ lado: number }> = ({ lado }) => (
  <span style={{ display: "inline-flex", gap: 0.25 * lado, marginRight: 0.5 * lado, verticalAlign: "-0.1em" }}>
    {Array.from({ length: DE_CADA }, (_, i) => (
      <span
        key={i}
        style={{
          display: "inline-block",
          width: lado,
          height: lado,
          borderRadius: 0.14 * lado,
          background: i === 0 ? CELESTE_FILA : VACIO,
        }}
      />
    ))}
  </span>
);

const EscenaProvincias: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const L0 = Math.min(W0, H0);
  const T = useLetra();
  // la columna de las filas: tan ancha como el nombre más largo, contra el margen derecho. El mapa, en lo que queda
  const nombres = [PRIMERA, SEGUNDA, CORDOBA, SANTIAGO, MENOR].map((p) => p.nombre);
  const ancho = Math.max(...nombres.map((n) => n.length)) * 0.6 * T.nombre * L0 + 4;
  const x = W0 - z.right - ancho;
  const arriba = finPregunta(RENGLONES_PREGUNTA.mapa, false, W0, H0) + 0.03 * H0;
  const piso = pisoFuente(FUENTES.mapa, W0, H0);
  const { W, H, L, camino } = useMapa(z.left, arriba + 0.01 * H0, x - 0.03 * W0, piso);
  const caminos = useMemo(
    () => geo.features.map((p) => ({ codigo: p.properties.codigo_indec, d: camino(p) ?? "" })),
    [camino],
  );
  const lado = 0.8 * T.nota * L;
  const filas: FilaProvincia[] = [
    {
      clave: "primera",
      nombre: PRIMERA.nombre,
      codigos: [PRIMERA.codigo],
      partes: [{ valor: PRIMERA.pensiones, desde: m.primeraCifra, color: CELESTE_FILA }],
      cifra: mil(PRIMERA.pensiones),
      desde: m.primera,
      desdeCifra: m.primeraCifra,
      nota: (
        <>
          <DeCada lado={lado} />
          una de cada {n0(DE_CADA)} del país
        </>
      ),
      notaTexto: `_____ una de cada ${n0(DE_CADA)} del país`,
      desdeNota: m.deCada,
    },
    {
      clave: "segunda",
      nombre: SEGUNDA.nombre,
      codigos: [SEGUNDA.codigo],
      partes: [{ valor: SEGUNDA.pensiones, desde: m.segundaCifra, color: CELESTE_FILA }],
      cifra: mil(SEGUNDA.pensiones),
      desde: m.segunda,
      desdeCifra: m.segundaCifra,
    },
    {
      clave: "cordoba",
      nombre: CORDOBA.nombre,
      codigos: [CORDOBA.codigo],
      partes: [{ valor: CORDOBA.pensiones, desde: m.cordoba + 6, color: GRIS_COMPARA }],
      cifra: mil(CORDOBA.pensiones),
      desde: m.cordoba,
      desdeCifra: m.cordoba + 6,
      nota: `más de ${n0(VECES_HABITANTES)} veces los habitantes de ${SEGUNDA.nombre}`,
      desdeNota: m.habitantes,
    },
    {
      clave: "santiago",
      nombre: SANTIAGO.nombre,
      codigos: [SANTIAGO.codigo],
      partes: [{ valor: SANTIAGO.pensiones, desde: m.santiagoCifra, color: CELESTE_FILA }],
      cifra: mil(SANTIAGO.pensiones),
      desde: m.santiago,
      desdeCifra: m.santiagoCifra,
    },
    {
      clave: "juntas",
      // "juntas" va abajo, en la nota: con la letra grande el nombre entero no entra en la columna
      nombre: listaY(JUNTAS.map((p) => p.nombre)),
      codigos: JUNTAS.map((p) => p.codigo),
      partes: [
        { valor: JUNTAS[0].pensiones, desde: m.santaFe, color: GRIS_COMPARA },
        { valor: JUNTAS[1].pensiones, desde: m.caba, color: GRIS_COMPARA_2 },
      ],
      cifra: mil(SUMA_JUNTAS),
      desde: m.santaFe,
      desdeCifra: m.caba + 6,
      nota: "las dos juntas",
      desdeNota: m.caba + 6,
    },
    {
      clave: "menor",
      nombre: MENOR.nombre,
      codigos: [MENOR.codigo],
      partes: [{ valor: MENOR.pensiones, desde: m.menor + 6, color: CELESTE_FILA }],
      cifra: n0(MENOR.pensiones),
      desde: m.menor,
      desdeCifra: m.menor + 6,
      nota: "la que menos tiene",
      desdeNota: m.menor + 10,
    },
  ];
  for (const fila of filas)
    if (fila.nombre.length * 0.6 * T.nombre * L > ancho) throw new Error(`El nombre de ${fila.clave} no entra en la columna`);
  // el color de cada provincia en el mapa: el de su fila, desde que la voz la nombra
  const colorDe = (codigo: string) => {
    const fila = filas.find((x) => x.codigos.includes(codigo));
    if (!fila) return VACIO;
    const i = fila.codigos.indexOf(codigo);
    const parte = fila.partes[Math.min(i, fila.partes.length - 1)];
    const k = tramo(f, i === 0 ? fila.desde : parte.desde, 8, Easing.out(Easing.quad));
    return interpolateColors(k, [0, 1], [VACIO, parte.color]);
  };
  // la barra más larga deja lugar a su cifra ("287 mil") antes del margen derecho
  const anchoCifra = 0.5 * T.cifraChica * L * mil(PRIMERA.pensiones).length;
  const escala = (ancho - 0.014 * W - anchoCifra) / PRIMERA.pensiones;
  const renglonesNota = filas.map((fila) =>
    fila.nota ? renglones(fila.notaTexto ?? String(fila.nota), T.nota * L, ancho) : 0,
  );
  const tops = filas.reduce<number[]>(
    (a, _, i) => [...a, i ? a[i - 1] + medidasFila(T, L, H, renglonesNota[i - 1]).alto + 0.012 * H : arriba],
    [],
  );
  const ultima = filas.length - 1;
  if (tops[ultima] + medidasFila(T, L, H, renglonesNota[ultima]).alto > piso)
    throw new Error("Las filas de las provincias no entran sobre la zona de abajo");
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {caminos.map((p) => (
          <path key={p.codigo} d={p.d} fill={colorDe(p.codigo)} stroke={PAPEL} strokeWidth={1.5} />
        ))}
      </svg>
      {filas.map((fila, i) => (
        <Fila
          key={fila.clave}
          f={f}
          fila={fila}
          x={x}
          y={tops[i]}
          ancho={ancho}
          escala={escala}
          renglonesNota={renglonesNota[i]}
        />
      ))}
    </AbsoluteFill>
  );
};

// ─── 3. Otros países ─────────────────────────────────────────────────────────────────────────────────────────

const SEPIA = "#e6dcc3"; // la tira de papel viejo de 1922
const TINTA_VIEJA = "#5a4a36";

type FilaPais = {
  clave: string;
  nombre: string;
  anio: string; // de qué año es (la fuente va abajo del todo y lo que cuenta cada país, en la descripción)
  cada: number;
  porHabitante: number;
  alrededor: boolean;
  vieja: boolean;
  propia: boolean;
};

const FILAS_PAISES: FilaPais[] = [
  {
    clave: "argentina",
    nombre: "Argentina",
    anio: `en ${datos.provAnio}`,
    cada: CADA_PAIS,
    porHabitante: datos.paisPensiones / HABITANTES_PAIS,
    alrededor: false,
    vieja: false,
    propia: true,
  },
  ...PAISES.map((x) => ({
    clave: x.id,
    nombre: x.nombre,
    // 1922 ya lleva el año en el nombre
    anio: x.id === "guerra" ? "" : `en ${anioDe(x.fecha)}`,
    cada: x.cada,
    porHabitante: x.porHabitante,
    alrededor: x.alrededor,
    vieja: x.id === "guerra",
    propia: false,
  })),
];

const ALTO_BARRA_PAIS = 0.02; // en fracción de H
// El nombre y su año en un renglón (en dos si no entran), la barra debajo y la cifra al final de la barra
const medidasPais = (fila: FilaPais, T: { nombre: number; nota: number }, L: number, H: number, ancho: number) => {
  const largo = (fila.nombre.length + 1) * 0.6 * T.nombre * L + fila.anio.length * 0.6 * T.nota * L;
  const dos = largo > ancho;
  const texto = T.nombre * L * 1.2 + (dos ? T.nota * L * 1.25 : 0);
  const barra = texto + 0.008 * H;
  return { dos, barra, alto: barra + ALTO_BARRA_PAIS * H };
};

const FilaDePais: React.FC<{
  f: number;
  fila: FilaPais;
  desde: number;
  desdeCifra: number;
  y: number;
  escala: number;
}> = ({ f, fila, desde, desdeCifra, y, escala }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  if (f < desde) return null;
  const x = z.left + (fila.vieja ? 0.025 * W : 0);
  const med = medidasPais(fila, T, L, H, W - x - z.right);
  const alto = ALTO_BARRA_PAIS * H;
  const yBarra = y + med.barra;
  const largo = fila.porHabitante * escala * barraQueCrece(f, desdeCifra, fps);
  const tinta = fila.vieja ? TINTA_VIEJA : TINTA;
  const entra = tramo(f, desde, 10, Easing.out(Easing.cubic));
  return (
    <>
      {/* 1922: una tira de papel viejo, un poco torcida, debajo de su fila */}
      {fila.vieja ? (
        <div
          style={{
            position: "absolute",
            left: z.left - 0.01 * W,
            top: y - 0.01 * H,
            width: W - z.left - z.right + 0.03 * W,
            height: med.alto + 0.02 * H,
            background: SEPIA,
            boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
            rotate: "-1.2deg",
            opacity: entra,
            translate: `0px ${(1 - entra) * 0.02 * H}px`,
          }}
        />
      ) : null}
      <Bajada
        f={f}
        desde={desde}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: W - x - z.right,
          fontFamily: COURIER,
          color: tinta,
          lineHeight: 1.2,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: T.nombre * L }}>{fila.nombre}</span>
        {med.dos ? <br /> : " "}
        <span style={{ fontStyle: "italic", fontSize: T.nota * L, color: fila.vieja ? TINTA_VIEJA : GRIS }}>
          {fila.anio}
        </span>
      </Bajada>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="rayado-1922" width={0.012 * W} height={0.012 * W} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={0.012 * W} height={0.012 * W} fill={SEPIA} />
            <rect width={0.005 * W} height={0.012 * W} fill={TINTA_VIEJA} />
          </pattern>
        </defs>
        {largo > 0 ? (
          <rect
            x={x}
            y={yBarra}
            width={largo}
            height={alto}
            rx={Math.min(0.12 * alto, largo / 2)}
            fill={fila.vieja ? "url(#rayado-1922)" : fila.propia ? CELESTE : CELESTE_CLARO}
            stroke={fila.vieja ? TINTA_VIEJA : "none"}
            strokeWidth={0.0015 * W}
          />
        ) : null}
      </svg>
      <Bajada
        f={f}
        desde={desdeCifra}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: x + fila.porHabitante * escala + 0.016 * W,
          top: yBarra + alto / 2 - 0.625 * T.cifraChica * L,
          whiteSpace: "nowrap",
          color: tinta,
          lineHeight: 1.25,
        }}
      >
        {fila.alrededor ? (
          <span style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: T.nota * L, marginRight: 0.01 * L }}>
            alrededor de
          </span>
        ) : null}
        <span style={{ fontFamily: ANTON, fontSize: T.cifraChica * L }}>una cada {n0(fila.cada)}</span>
      </Bajada>
    </>
  );
};

const LEYENDA_MUNDO = "Una pensión cada cuántos habitantes. Barra más larga: más pensiones";

const EscenaMundo: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const T = useLetra();
  const ancho = W - z.left - z.right;
  // la barra más larga (la de más pensiones por habitante) deja lugar a "alrededor de una cada 24" antes del margen
  const anchoCifra = 12 * 0.6 * T.nota * L + 0.5 * T.cifraChica * L * 12;
  const escala = (ancho - 0.016 * W - anchoCifra) / Math.max(...FILAS_PAISES.map((x) => x.porHabitante));
  const leyenda = tramo(f, m.paises[0].nombre, 10, Easing.out(Easing.quad));
  const arriba = finPregunta(RENGLONES_PREGUNTA.mundo, false, W, H) + 0.02 * H;
  const primera = arriba + renglones(LEYENDA_MUNDO, T.nota * L, ancho) * T.nota * L * 1.3 + 0.016 * H;
  const tops = FILAS_PAISES.reduce<number[]>((a, fila, i) => {
    const anterior = FILAS_PAISES[i - 1];
    const y = i ? a[i - 1] + medidasPais(anterior, T, L, H, ancho).alto + 0.014 * H : primera;
    return [...a, y + (fila.vieja ? 0.014 * H : 0)];
  }, []);
  const ultima = FILAS_PAISES.length - 1;
  const limite = tops[ultima] + medidasPais(FILAS_PAISES[ultima], T, L, H, ancho).alto + 0.022 * H;
  const renglonesLimite = renglones(mundo.limite, T.tira * L, ancho - 0.024 * L);
  if (limite + renglonesLimite * T.tira * L * 1.35 + 0.016 * L > pisoFuente(FUENTES.mundo, W, H))
    throw new Error("Los países y la aclaración no entran sobre la zona de abajo");
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: z.left,
          top: arriba,
          width: ancho,
          lineHeight: 1.3,
          opacity: leyenda,
          fontFamily: COURIER,
          fontStyle: "italic",
          fontSize: T.nota * L,
          color: GRIS,
        }}
      >
        {LEYENDA_MUNDO}
      </div>
      {FILAS_PAISES.map((fila, i) => (
        <FilaDePais
          key={fila.clave}
          f={f}
          fila={fila}
          desde={m.paises[i].nombre}
          desdeCifra={m.paises[i].cifra}
          y={tops[i]}
          escala={escala}
        />
      ))}
      <Bajada
        f={f}
        desde={m.limiteMundo}
        L={L}
        H={H}
        style={{
          position: "absolute",
          left: z.left,
          top: limite,
          width: ancho,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: PAPEL,
            padding: `${0.008 * L}px ${0.012 * L}px`,
            boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.tira * L,
            lineHeight: 1.35,
            color: TINTA,
          }}
        >
          {mundo.limite}
        </div>
      </Bajada>
    </AbsoluteFill>
  );
};

// ─── 4. El cierre: bajaron en todas ──────────────────────────────────────────────────────────────────────────

const LIMITE_CIERRE = "Cuentan pensiones, no cuántas personas tienen una discapacidad";

const EscenaCierre: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const L0 = Math.min(W0, H0);
  const T = useLetra();
  const ancho = W0 - z.left - z.right;
  const periodo = `Del promedio de ${datos.provAnioAnt} a ${datos.provMes} de ${datos.provAnio}`;
  const anchoPeriodo = ancho - 0.17 * W0; // como la pregunta: no pasa por debajo del sol de la firma
  // el encabezado: el período (uno o dos renglones) y "Bajaron en las 24". El mapa empieza debajo. La fuente va abajo
  const arriba = 0.115 * H0;
  const finEncabezado =
    arriba +
    renglones(periodo, T.nombre * L0, anchoPeriodo) * T.nombre * L0 * 1.2 +
    0.075 * L0 * 1.15;
  const renglonesLimite = renglones(LIMITE_CIERRE, T.tira * L0, ancho - 0.024 * L0);
  const topLimite = pisoFuente(FUENTES.cierre, W0, H0) - renglonesLimite * T.tira * L0 * 1.35 - 0.016 * L0;
  const mapaArriba = finEncabezado + 0.02 * H0;
  const { W, H, L, proyeccion, camino } = useMapa(0.1 * W0, mapaArriba, 0.56 * W0, topLimite - 0.02 * H0);
  const caminos = useMemo(
    () =>
      geo.features
        .map((p) => ({ codigo: p.properties.codigo_indec, d: camino(p) ?? "", y: camino.centroid(p)[1] }))
        .sort((a, b) => a.y - b.y),
    [camino],
  );
  const centro = useMemo(() => centroVisual(BAJA.codigo, proyeccion, camino), [proyeccion, camino]);
  // las 24 se llenan de norte a sur, de a una por pose
  const colorDe = (codigo: string, i: number) => {
    if (codigo === BAJA.codigo) {
      const k = tramo(f, m.baja, 8, Easing.out(Easing.quad));
      if (k > 0) return interpolateColors(k, [0, 1], [GRIS_COMPARA, CELESTE_FILA]);
    }
    const k = tramo(f, m.todas + 2 * Math.floor(i / 2), 6, Easing.out(Easing.quad));
    return interpolateColors(k, [0, 1], [VACIO, GRIS_COMPARA]);
  };
  const rotulo = { x: 0.6 * W, y: centro[1] - 0.05 * H };
  const linea = tramo(f, m.baja + 2, 8, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: z.left, top: arriba, width: ancho }}>
        <Bajada
          f={f}
          desde={m.corteCierre}
          L={L}
          H={H}
          style={{ width: anchoPeriodo, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.2, color: TINTA }}
        >
          {periodo}
        </Bajada>
        <Bajada
          f={f}
          desde={m.todas}
          L={L}
          H={H}
          style={{ fontFamily: ANTON, fontSize: 0.075 * L, lineHeight: 1.15, color: TINTA }}
        >
          Bajaron {BAJARON === 24 ? "en las 24" : `en ${n0(BAJARON)} de las 24`}
        </Bajada>
      </div>
      <FuenteAbajo f={f} desde={m.todas + 4} texto={FUENTES.cierre} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {caminos.map((p, i) => (
          <path key={p.codigo} d={p.d} fill={colorDe(p.codigo, i)} stroke={PAPEL} strokeWidth={1.5} />
        ))}
        {f >= m.baja + 2 ? (
          <line
            x1={centro[0]}
            y1={centro[1]}
            x2={rotulo.x - 0.012 * W}
            y2={rotulo.y + 0.035 * H}
            stroke={TINTA}
            strokeWidth={0.003 * W}
            {...dibujada(linea)}
          />
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: rotulo.x, top: rotulo.y, width: W - z.right - rotulo.x }}>
        <Cifra
          f={f}
          desde={m.baja + 4}
          desdeCifra={m.bajaCifra}
          x={0}
          y={0}
          ancho={W - z.right - rotulo.x}
          nombre={BAJA.nombre}
          cifra={variacion(BAJA.cambio)}
          tam={0.075}
          nota="la que más bajó"
        />
      </div>
      {/* lo que no dicen estas cifras, en una tira de papel */}
      <Bajada
        f={f}
        desde={m.limite}
        L={L}
        H={H}
        style={{ position: "absolute", left: z.left, top: topLimite, width: ancho }}
      >
        <div
          style={{
            display: "inline-block",
            background: PAPEL,
            padding: `${0.008 * L}px ${0.012 * L}px`,
            boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: T.tira * L,
            lineHeight: 1.35,
            color: TINTA,
          }}
        >
          {LIMITE_CIERRE}
        </div>
      </Bajada>
    </AbsoluteFill>
  );
};

export const EscenaPensionesMil: React.FC<{ m: Momentos }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={1080} H={1920} />
      {frame < m.corteMapa ? (
        <>
          <Satelite f={f} hasta={m.hoja + 16} />
          <Hoja f={f} m={m} />
          {/* sobre el satélite, la pregunta va en su hoja de papel */}
          <EncabezadoAnimado
            f={f}
            desde={m.palabrasSerie[0]}
            pregunta={PREGUNTAS.serie}
            papel
            tiempos={m.palabrasSerie}
          />
          {/* cuando la hoja ya tapó el satélite: antes, abajo hay una foto */}
          <FuenteAbajo f={f} desde={Math.max(trasPregunta(m.palabrasSerie), m.hoja + 14)} texto={FUENTES.serie} />
        </>
      ) : frame < m.corteMundo ? (
        <>
          <Asienta f={f} desde={m.corteMapa}>
            <EscenaProvincias f={f} m={m} />
          </Asienta>
          <EncabezadoAnimado
            f={f}
            desde={m.corteMapa}
            pregunta={PREGUNTAS.mapa}
            papel={false}
            tiempos={m.palabrasMapa}
          />
          <FuenteAbajo f={f} desde={trasPregunta(m.palabrasMapa)} texto={FUENTES.mapa} />
        </>
      ) : frame < m.corteCierre ? (
        <>
          <Asienta f={f} desde={m.corteMundo}>
            <EscenaMundo f={f} m={m} />
          </Asienta>
          <EncabezadoAnimado
            f={f}
            desde={m.corteMundo}
            pregunta={PREGUNTAS.mundo}
            papel={false}
            tiempos={m.palabrasMundo}
          />
          <FuenteAbajo f={f} desde={trasPregunta(m.palabrasMundo)} texto={FUENTES.mundo} />
        </>
      ) : (
        <Asienta f={f} desde={m.corteCierre}>
          <EscenaCierre f={f} m={m} />
        </Asienta>
      )}
      <FirmaDatina zonaSegura />
      <Sequence from={m.datina} durationInFrames={Math.max(1, durationInFrames - m.datina)} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};
