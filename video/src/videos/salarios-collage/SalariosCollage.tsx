// "¿Dónde se gana más en un empleo privado registrado?" en collage de papel (pedido del autor del 20 de diciembre de
// 2026: combinar la prueba de papel recortado con la historia de SalariosHistoria y cerrar con la marca).
// La historia es la de SalariosHistoria (el país, el mapa con Neuquén, la Patagonia y Santiago del Estero, las 24
// jurisdicciones y el salario descontada la inflación). El aspecto es el de la prueba: cada pieza es papel recortado,
// con borde blanco y sombra, que cae desde abajo y se asienta con un rebote, y las escenas cambian con hojas
// rasgadas que cruzan el cuadro. Cierre con CierreSol y la frase final del Himno.
// Vertical 1080x1920, 30 cuadros por segundo, todo a 12 poses por segundo. Ninguna cifra escrita a mano: salen de
// src/datos/salarios.json (node scripts/preparar-salarios.mjs).
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, interpolate, interpolateColors, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import datos from "../../datos/salarios.json";
import vozFrases from "../../datos/salarios-collage-frases.json"; // la voz elegida: node scripts/usar-voz.mjs
import guion from "../../datos/salarios-collage-voz.json"; // el texto de la voz y lo que se escribe igual en pantalla
import provinciasGeo from "../../datos/provincias.json";
import { enPoses } from "../../estilo/reloj";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina, pesos } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { LIMITES } from "../../estilo/satelital";
import { PATAGONIA, pct } from "../../estilo/textos";
import { Afiche, avance, clicsRodillo, CREMA, Cursiva, Entra, Fondo, FiltrosAfiche, mono, Mono, Rodillo, saira, salida, vaivenSuave } from "./afiche";

type Props = { codigo_indec: string; nombre: string };
const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;
const FPS = 30;
const cuadro = (seg: number) => Math.round(seg * FPS);
// Grano del papel dibujado con un filtro (sin imagen: Remotion no espera a las imágenes de fondo del CSS)
const Grano: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
    <rect width="100%" height="100%" filter="url(#collage-grano)" />
  </svg>
);
const TINTA = DATINA.tinta;
const BAJADA = "#2b3440";

// ---------- los datos y los textos (todo sale de salarios.json)
const PROV = datos.provincias;
const ALTA = PROV[0];
const BAJA = PROV[PROV.length - 1];
const CUATRO = PROV.slice(0, 4);
const MAXIMO = ALTA.valor;
// "Las cuatro más altas están en la Patagonia" solo si es cierto
const PATAGONICAS = CUATRO.every((p) => PATAGONIA.has(p.codigo));
// El nombre de cada provincia va con espacios que no cortan: la tira no lo parte en dos.
const junto = (s: string) => s.replace(/ /g, "\u00a0");
const FRASE_VECES = guion.pantalla.fraseVeces.replace(ALTA.nombre, junto(ALTA.nombre)).replace(BAJA.nombre, junto(BAJA.nombre));
// La serie larga, desde 1996, con el índice de precios empalmado (scripts/preparar-salarios.mjs)
const LARGO = datos.largo;
const SERIE = LARGO.serie;
const buscar = (iso: string) => {
  const s = SERIE.find((x) => x.periodo === iso);
  if (!s) throw new Error(`La serie no tiene ${iso}`);
  return s;
};
const INI = buscar(LARGO.iniIso);
const MAX = buscar(LARGO.maxIso);
const MIN = buscar(LARGO.minIso);
const ULT = SERIE[SERIE.length - 1];
if (ULT.periodo !== datos.mesIso) throw new Error(`La serie termina en ${ULT.periodo} y el dato es de ${datos.mesIso}`);
const TEXTOS_TIEMPO = [
  guion.pantalla.tiempo,
  `El más alto fue en ${LARGO.maxMes}: hoy está ${pct(Math.abs(LARGO.vsMax))} debajo.`,
  `El más bajo, en ${LARGO.minMes}.`,
];
const mesCorto = (iso: string) => {
  const m = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][+iso.slice(5, 7) - 1];
  return `${m.charAt(0).toUpperCase()}${m.slice(1)} de ${iso.slice(0, 4)}`;
};
// renglones de hasta `max` letras
const partir = (txt: string, max: number) => {
  const out: string[] = [];
  let l = "";
  for (const w of txt.split(" ")) {
    if (l && (l + " " + w).length > max) {
      out.push(l);
      l = w;
    } else l = l ? `${l} ${w}` : w;
  }
  if (l) out.push(l);
  return out;
};

// ---------- los tiempos, en segundos
// La voz manda: cada escena entra con su frase. La voz (la que elige scripts/usar-voz.mjs: ElevenLabs o alpa-es) es un
// solo archivo y cada frase suena en su lugar, recortada con los tiempos que anota el programa, que caen en el silencio
// entre dos frases: nada de margen de más, o el final de una frase trae el comienzo de la siguiente. Los momentos que no
// dependen de una frase quedan a la distancia que tenían de su escena.
const fr = (id: string) => {
  const f = vozFrases.frases.find((x) => x.id === id);
  if (!f) throw new Error(`La voz no tiene la frase ${id}`);
  return f;
};
const dura = (id: string) => fr(id).hasta - fr(id).desde;
// cuándo empieza la palabra k de una frase, desde el comienzo de la frase (las voces de alpa-es no lo traen: 0)
const marca = (id: string, k: number) => (fr(id) as { marcas?: number[] }).marcas?.[k] ?? 0;
const VOZ_EN: Record<string, number> = {};
const T = (() => {
  const v = (id: string, en: number) => {
    VOZ_EN[id] = en;
    return en + dura(id); // dónde termina
  };
  // la portada: "Mismo país, casi el triple de sueldo"
  const portada = 0.35;
  let fin = v("portada", portada);
  const fuerte = portada + marca("portada", 2) - 0.1; // "casi el triple"
  const sueldo = portada + marca("portada", 5) - 0.1; // "de sueldo"
  const w0 = Math.max(fin + 0.6, sueldo + 1.6);
  const pregunta = w0 + 0.5;
  fin = v("pregunta", pregunta);
  const pais = Math.max(w0 + 3.85, fin + 0.4);
  fin = v("pais", pais - 0.1);
  const w1 = Math.max(8.6, fin - 0.6);
  const neuquen = w1 + 3.45;
  // "Neuquén" (la palabra 5) suena cuando se ilumina Neuquén: la frase arranca mientras el mapa se arma
  fin = v("primera", Math.max(fin + 0.35, neuquen - marca("primera", 5) - 0.1));
  const aleja = Math.max(neuquen + 3.45, fin + 0.25);
  const lista = aleja + 0.8;
  const patagonia = lista + 1.8;
  // "Las cuatro jurisdicciones" entra con la lista de las cuatro
  fin = v("patagonia", Math.max(fin + 0.35, lista));
  const aNorte = Math.max(patagonia + 1.5, fin + 0.1);
  const baja = aNorte + 0.75;
  fin = v("ultima", baja - 0.15);
  const frase = Math.max(baja + 1.25, fin + 0.3);
  fin = v("veces", frase);
  const w2 = Math.max(frase + 3.6, fin + 0.4);
  // las barras crecen con "De las 24 jurisdicciones", la línea del promedio y cuántas lo superan con "superan" (la
  // palabra 6) y se encienden la Patagonia y CABA con "cinco" (la palabra 12)
  const barras = w2 + 1.2;
  const enBarras = Math.max(fin + 0.35, barras + 0.1);
  const linea = enBarras + marca("barras", 6) - 0.45;
  const encima = enBarras + marca("barras", 6);
  const sobre = enBarras + marca("barras", 12) - 0.1;
  fin = v("barras", enBarras);
  // "El centro, Cuyo y el norte quedan debajo. Y las siete que menos pagan": las del norte se encienden con "siete"
  const enRegiones = fin + 0.3;
  const norte = enRegiones + marca("regiones", 10) - 0.1;
  fin = v("regiones", enRegiones);
  const w3 = fin + 0.6;
  // "¿Y se gana más que antes?" con el título de la escena
  fin = v("gancho", w3 + 0.3);
  const enTiempo = fin + 0.25;
  fin = v("tiempo", enTiempo);
  const textos = [Math.max(w3 + 3.4, enTiempo + marca("tiempo", 9) - 0.2), fin + 0.35, 0];
  fin = v("maximo", textos[1]);
  textos[2] = textos[1] + 2.2;
  // el final lleva a la página de cada provincia: "¿Cuánto se gana en tu provincia? Buscala en datina.com.ar."
  const publico = Math.max(textos[2] + 1.0, fin + 0.45);
  fin = v("publico", publico);
  const sitio = fin + 0.1;
  fin = v("sitio", sitio);
  const himno = fin + 0.5;
  const cierre = himno + 1.4;
  return {
    portada,
    fuerte,
    sueldo,
    w0,
    abre: w0 + 0.08,
    pregunta,
    sub: w0 + 1.45,
    despeja: pais - 0.55, // las hojas celestes se van y la pregunta sube
    pais,
    cifra: pais + 0.25,
    unidad: pais + 1.9,
    w1,
    piezas: w1 + 0.55,
    aNeuquen: w1 + 2.7,
    neuquen,
    vecesPais: neuquen + 2.2,
    aleja,
    lista,
    patagonia,
    aNorte,
    baja,
    frase,
    w2,
    barras, // crecen las barras
    linea, // la línea del promedio del país
    encima, // cuántas lo superan
    sobre, // se encienden la Patagonia y CABA
    norte, // se encienden las del norte
    w3,
    carta: w3 + 0.4,
    traza: w3 + 1.0,
    puntos: w3 + 2.9,
    textos,
    publico,
    sitio,
    himno,
    cierre,
  };
})();
const HIMNO = { archivo: "sonidos/himno-frase-final.wav", segundos: 7.14 };
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 3.3 };
const VOZ = { archivo: `voz/${vozFrases.archivo}`, volumen: 1 };
export const DURACION_SALARIOS_COLLAGE = Math.max(cuadro(T.cierre) + DURACION_CIERRE_SOL, cuadro(T.himno + HIMNO.segundos) + 6);
export const marcasSalariosCollage = {
  escenas: [0, cuadro(T.w0), cuadro(T.w1), cuadro(T.w2), cuadro(T.w3)],
  cierre: cuadro(T.cierre),
};

// ---------- curvas (las de la prueba)
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const P = (t: number, a: number, d: number) => cl((t - a) / d);
const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const back = (p: number, s = 1.2) => (p <= 0 ? 0 : 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2));
const vaiven = (t: number, k: number, a = 0.5, f = 0.45) => a * Math.sin(2 * Math.PI * f * t + k * 1.7);

// ---------- papel recortado
// Corte rasgado en porcentajes y px: dientes chicos arriba y abajo, más gruesos a los costados
const corte = (semilla: string, n = 26, m = 5) => {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${(random(`${semilla}a${i}`) * 6).toFixed(1)}px`);
  for (let i = 0; i < m; i++) pts.push(`calc(100% - ${(random(`${semilla}b${i}`) * 10).toFixed(1)}px) ${((i / m) * 100).toFixed(2)}%`);
  for (let i = 0; i < n; i++) pts.push(`${(100 - (i / n) * 100).toFixed(2)}% calc(100% - ${(random(`${semilla}c${i}`) * 6).toFixed(1)}px)`);
  for (let i = 0; i < m; i++) pts.push(`${(random(`${semilla}d${i}`) * 10).toFixed(1)}px ${(100 - (i / m) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(",")})`;
};

type Caida = { t: number; desde: number; x: number; y: number; giro?: number; k?: number; dy?: number; dg?: number; dur?: number; sale?: number; escala?: number };
// Una tira de papel tirada sobre la hoja: entra desde abajo con un giro y se asienta con un rebote chico.
// Con `sale`, se va hacia abajo más rápido de lo que entró.
const Tira: React.FC<
  Caida & { semilla: string; fondo?: string; style?: React.CSSProperties; children: React.ReactNode; ancla?: "centro" | "izquierda" }
> = ({ t, desde, x, y, giro = 0, k = 0, dy = 560, dg = 12, dur = 0.55, sale, escala = 1, semilla, fondo = "#ffffff", style, children, ancla = "centro" }) => {
  const clip = useMemo(() => corte(semilla), [semilla]);
  const p = P(t, desde, dur);
  const b = back(p);
  const q = sale === undefined ? 0 : io(P(t, sale, 0.32));
  if (p <= 0 || q >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${ancla === "centro" ? "-50%" : "0"},-50%) translate(0px,${(dy * (1 - b) + q * 900).toFixed(1)}px) rotate(${(giro + dg * (1 - b) + vaiven(t, k)).toFixed(2)}deg) scale(${escala})`,
        filter: "drop-shadow(0 12px 10px rgba(24,33,43,.20)) drop-shadow(0 2px 2px rgba(24,33,43,.16))",
      }}
    >
      <div
        style={{
          clipPath: clip,
          backgroundColor: fondo,
          position: "relative",
          padding: "14px 34px 18px",
          whiteSpace: "nowrap",
          fontFamily: saira,
          color: TINTA,
          ...style,
        }}
      >
        {children}
        <Grano />
      </div>
    </div>
  );
};

// Ruido suave con semilla, para los bordes de las hojas
const ruido = (w: number, paso: number, semilla: string) => {
  const n = Math.ceil(w / paso) + 3;
  const v = Array.from({ length: n }, (_, i) => random(`${semilla}-${paso}-${i}`) - 0.5);
  return (x: number) => {
    const u = x / paso;
    const i = Math.floor(u);
    const f = u - i;
    const s = (1 - Math.cos(Math.PI * f)) / 2;
    return v[i] * (1 - s) + v[i + 1] * s;
  };
};
const borde = (w: number, semilla: string) => {
  const a = ruido(w, 260, semilla), b = ruido(w, 80, semilla), c = ruido(w, 24, semilla), d = ruido(w, 7, semilla);
  return (x: number) => a(x) * 70 + b(x) * 28 + c(x) * 12 + d(x) * 5;
};
// Hoja rasgada (arriba, abajo o los dos bordes), con su fibra blanca y grano
const Hoja: React.FC<{ ancho: number; alto: number; color: string; arriba: boolean; abajo: boolean; semilla: string; style?: React.CSSProperties }> = ({
  ancho,
  alto,
  color,
  arriba,
  abajo,
  semilla,
  style,
}) => {
  const [fibra, papel] = useMemo(() => {
    const M = 70;
    const sup = arriba ? borde(ancho, `${semilla}-s`) : null;
    const inf = abajo ? borde(ancho, `${semilla}-i`) : null;
    const f1 = ruido(ancho, 36, `${semilla}-f`), f2 = ruido(ancho, 9, `${semilla}-g`);
    const fib = (x: number) => Math.max(5, 15 + f1(x) * 24 + f2(x) * 9);
    const xs: number[] = [];
    for (let x = 0; x <= ancho; x += 8) xs.push(x);
    const ruta = (desp: (x: number) => number) => {
      const a = xs.map((x) => [x, sup ? M + sup(x) - desp(x) : 0]);
      const b = [...xs].reverse().map((x) => [x, inf ? alto - M + inf(x) + desp(x) : alto]);
      return "M" + [...a, ...b].map((p) => `${p[0]} ${p[1].toFixed(1)}`).join("L") + "Z";
    };
    return [ruta(fib), ruta(() => 0)];
  }, [ancho, alto, arriba, abajo, semilla]);
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(0 18px 22px rgba(24,33,43,.28))", ...style }}>
      <path d={fibra} fill="#f4f1ea" />
      <path d={papel} fill={color} />
      <path d={papel} fill="#000" filter="url(#collage-grano)" />
    </svg>
  );
};

// Cortina entre escenas: una hoja rasgada cruza el cuadro de abajo hacia arriba y la escena cambia cuando lo tapa
const ALTO_CORTINA = 2700;
const Cortina: React.FC<{ t: number; medio: number; color: string; semilla: string }> = ({ t, medio, color, semilla }) => {
  const p = io(P(t, medio - 0.55, 1.1));
  if (p <= 0 || p >= 1) return null;
  const y = lerp(1960, -ALTO_CORTINA - 40, p);
  return <Hoja ancho={1300} alto={ALTO_CORTINA} color={color} arriba abajo semilla={semilla} style={{ left: -110, top: y, rotate: `${lerp(-4, 3, p)}deg` }} />;
};

const Filtros: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="collage-pegote" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={11} result="d" />
        <feTurbulence type="fractalNoise" baseFrequency={0.045} numOctaves={2} seed={5} result="n" />
        <feDisplacementMap in="d" in2="n" scale={12} xChannelSelector="R" yChannelSelector="G" result="dd" />
        <feFlood floodColor="#ffffff" result="w" />
        <feComposite in="w" in2="dd" operator="in" result="borde" />
        <feGaussianBlur in="dd" stdDeviation={9} result="b" />
        <feOffset in="b" dy={12} result="ob" />
        <feFlood floodColor={TINTA} floodOpacity={0.26} />
        <feComposite in2="ob" operator="in" result="sombra" />
        <feMerge>
          <feMergeNode in="sombra" />
          <feMergeNode in="borde" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="collage-grano" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={3} result="fino" />
        <feColorMatrix in="fino" type="matrix" values="0 0 0 0 0.30  0 0 0 0 0.28  0 0 0 0 0.22  0.22 0 0 0 -0.06" result="g" />
        <feComposite in="g" in2="SourceAlpha" operator="in" />
      </filter>
    </defs>
  </svg>
);

// ---------- estilos de letra
// ---------- estilos de letra: la familia de los afiches de comercio exterior (Saira Condensed, Piazzolla y Chivo Mono)
const TITULO: React.CSSProperties = { fontFamily: saira, fontSize: 62, fontWeight: 800, letterSpacing: -0.3, lineHeight: 1.05 };
const MONO: React.CSSProperties = { fontFamily: mono, fontWeight: 500, fontSize: 30, letterSpacing: 0.3 };
const ROTULO: React.CSSProperties = { fontFamily: saira, fontSize: 56, fontWeight: 900, letterSpacing: 1.5, textTransform: "uppercase", padding: "8px 30px 12px" };
const CIFRA: React.CSSProperties = { padding: "18px 40px 22px" };
const TARJETA: React.CSSProperties = { fontFamily: saira, whiteSpace: "normal", width: 860, textAlign: "center", fontSize: 44, fontWeight: 600, lineHeight: 1.2, color: BAJADA, padding: "24px 40px 28px" };
const CIFRAS = (v: number) => (pesos(v).match(/\d/g) ?? []).length;

// ---------- escena 0: la portada que provoca (pedido del autor del 21 de diciembre de 2026)
// "Mismo país, / CASI EL / TRIPLE / de sueldo", con un fajo de billetes de un lado y tres del otro. Las palabras salen de
// guion.pantalla (las mismas que dice la voz) y la cifra, de salarios.json.
const PORT = guion.pantalla.portada;
const PORT_FUERTE = PORT.b.split(" ");
const PORT_1 = PORT_FUERTE.slice(0, -1).join(" ");
const PORT_2 = PORT_FUERTE[PORT_FUERTE.length - 1];
const Portada: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Entra t={t} en={T.portada - 0.1} dy={36}>
      <Cursiva x={64} y={470} tam={124} color={CREMA}>
        {PORT.a}
      </Cursiva>
    </Entra>
    <Entra t={t} en={T.fuerte} dur={0.35} desdeEscala={1.2} origen="300px 640px">
      <Afiche x={58} y={690} tam={200} color={DATINA.sol}>
        {PORT_1}
      </Afiche>
    </Entra>
    <Entra t={t} en={T.fuerte + 0.12} dur={0.4} desdeEscala={1.25} origen="490px 900px">
      <Afiche x={52} y={1010} tam={360} ancho={876} color={DATINA.sol}>
        {PORT_2}
      </Afiche>
    </Entra>
    <Entra t={t} en={T.sueldo} dy={30}>
      <Cursiva x={64} y={1140} tam={120} color={CREMA}>
        {PORT.c}
      </Cursiva>
    </Entra>
    <Entra t={t} en={T.sueldo + 0.2} dy={14}>
      <div style={{ position: "absolute", left: 66, top: 1190, width: 840, fontFamily: mono, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: CREMA }}>
        {`Salario bruto promedio por mes de un empleo privado registrado, ${datos.mes}`}
      </div>
    </Entra>
    {/* un fajo contra tres */}
    <Pegote t={t} desde={T.sueldo + 0.45} x={230} y={1440} giro={-8} escala={0.62} />
    {[0, 1, 2].map((i) => (
      <Pegote key={i} t={t} desde={T.sueldo + 0.63 + i * 0.18} x={560 + i * 135} y={1440 + [6, -14, 4][i]} giro={[9, -5, 12][i]} escala={0.62} />
    ))}
  </AbsoluteFill>
);

// ---------- escena 1: la pregunta, como los afiches de comercio exterior
// La pregunta sale de salarios.json: lo que va antes de "gana más" en cursiva, "GANA MÁS" grande y el resto abajo.
const PARTES = datos.pregunta.match(/^(.*?)(gana más)(.*)$/i);
if (!PARTES) throw new Error(`La pregunta no dice "gana más": ${datos.pregunta}`);
const PREG_A = PARTES[1].trim();
const PALABRA = PARTES[2].toLocaleUpperCase("es");
const PREG_B = partir(PARTES[3].trim(), 19);
const Apertura: React.FC<{ t: number }> = ({ t }) => {
  // la pregunta se achica y sube a encabezado cuando entra el país
  const sube = vaivenSuave(avance(t, T.despeja, 0.7));
  const esc = lerp(1, 0.56, sube);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "64px 520px", transform: `translateY(${(-300 * sube).toFixed(1)}px) scale(${esc.toFixed(4)})` }}>
        <Entra t={t} en={T.abre} dy={36}>
          <Cursiva x={64} y={560} tam={118} color={CREMA}>
            {PREG_A}
          </Cursiva>
        </Entra>
        <Entra t={t} en={T.pregunta} dur={0.4} desdeEscala={1.16} origen="490px 720px">
          <Afiche x={58} y={830} tam={300} ancho={866} color={DATINA.sol}>
            {PALABRA}
          </Afiche>
        </Entra>
        {PREG_B.map((l, i) => (
          <Entra key={l} t={t} en={T.pregunta + 0.5 + i * 0.08} dy={30}>
            <Cursiva x={64} y={952 + i * 100} tam={92} color={CREMA}>
              {l}
            </Cursiva>
          </Entra>
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - avance(t, T.despeja, 0.25) }}>
        <Entra t={t} en={T.sub} dy={16}>
          <Mono x={66} y={1215} tam={30} peso={500} color={CREMA}>
            {`Salario bruto promedio, ${datos.mes}`}
          </Mono>
        </Entra>
      </div>
      <Tira t={t} desde={T.pais} x={50} y={800} ancla="izquierda" giro={-1.6} k={2} semilla="pais" fondo={DATINA.sol} style={ROTULO}>
        Todo el país
      </Tira>
      <Entra t={t} en={T.cifra} dy={60} dur={0.4} desdeEscala={0.96}>
        <div style={{ position: "absolute", left: 56, top: 866 }}>
          <Rodillo t={t} en={T.cifra + 0.08} valor={datos.pais} tam={184} color={CREMA} />
        </div>
      </Entra>
      <Entra t={t} en={T.unidad} dy={24}>
        <Cursiva x={66} y={1175} tam={72} color={CREMA}>
          {`por mes, ${datos.mes}`}
        </Cursiva>
      </Entra>
      <Pegote t={t} desde={T.unidad + 0.25} x={800} y={1390} giro={12} />
    </AbsoluteFill>
  );
};
const Pegote: React.FC<{ t: number; desde: number; x: number; y: number; giro: number; escala?: number }> = ({ t, desde, x, y, giro, escala = 1 }) => {
  const p = P(t, desde, 0.5);
  if (p <= 0) return null;
  const b = back(p, 1.6);
  return (
    <Img
      src={staticFile("collage/billetes.svg")}
      style={{ position: "absolute", left: x - 150 * escala, top: y - 150 * escala, width: 300 * escala, height: 300 * escala, filter: "url(#collage-pegote)", transform: `scale(${b}) rotate(${giro + 20 * (1 - b) + vaiven(t, 7)}deg)` }}
    />
  );
};

// ---------- escena 2: el mapa de papel
const MAPA = { ancho: 480, alto: 860 };
const proyeccion = geoTransverseMercator().rotate([65, 0]).fitExtent([[0, 0], [MAPA.ancho, MAPA.alto]], geo);
const camino = geoPath(proyeccion);
// Borde rasgado dibujado en la geometría y no con un filtro: los filtros de SVG con la cámara cerca rompían el
// cuadro en Chrome (el encabezado repetido en mosaico, 19 a 24 s del primer render). Cada tramo largo se parte en
// pedacitos y cada punto se corre un poco, siempre igual para la misma provincia.
const rasgar = (d: string, semilla: string) => {
  let k = 0;
  return d.replace(/M([^MZ]+)Z/g, (_, cuerpo: string) => {
    const pts = cuerpo.split("L").map((xy) => xy.split(",").map(Number) as [number, number]);
    const out: string[] = [];
    pts.forEach(([x, y], i) => {
      const [nx, ny] = pts[(i + 1) % pts.length];
      const largo = Math.hypot(nx - x, ny - y);
      const n = Math.max(1, Math.ceil(largo / 2.2));
      for (let j = 0; j < n; j++) {
        const f = j / n;
        const r = (random(`${semilla}-${k++}`) - 0.5) * 1.3;
        const px = x + (nx - x) * f - ((ny - y) / (largo || 1)) * r;
        const py = y + (ny - y) * f + ((nx - x) / (largo || 1)) * r;
        out.push(`${px.toFixed(2)},${py.toFixed(2)}`);
      }
    });
    return `M${out.join("L")}Z`;
  });
};
const PAPELES = ["#dcebf8", "#e6eff8", "#d1e4f5", "#eef3f8", "#e3ecf3", "#d8e6f2"];
const PIEZAS = (() => {
  const p = geo.features.map((f) => ({ cod: f.properties.codigo_indec, d: rasgar(camino(f) ?? "", `borde-${f.properties.codigo_indec}`), c: camino.centroid(f), caja: camino.bounds(f) }));
  const orden = [...p].sort((a, b) => a.c[1] - b.c[1]).map((x) => x.cod);
  const destacadas = [...CUATRO.map((x) => x.codigo), BAJA.codigo];
  return p
    .map((x) => ({ ...x, i: orden.indexOf(x.cod), base: PAPELES[Math.floor(random(`papel-${x.cod}`) * PAPELES.length)] }))
    .sort((a, b) => destacadas.indexOf(a.cod) - destacadas.indexOf(b.cod)); // las destacadas, arriba
})();
const pieza = (cod: string) => {
  const p = PIEZAS.find((x) => x.cod === cod);
  if (!p) throw new Error(`Falta la jurisdicción ${cod} en el mapa`);
  return p;
};
// Cada pieza del mapa es un recorte de la imagen satelital de la NASA (el tratamiento "Atlas" de los videos de lugares),
// reproyectada una vez con la misma proyección que dibuja las provincias, así los límites coinciden.
const SAT = "satelite-argentina" as const;
const NITIDEZ = 2;
let satCache: string | null = null; // se calcula una vez por pestaña del navegador
const useSatelite = () => {
  const [url, setUrl] = useState<string | null>(satCache);
  const [espera] = useState(() => (satCache ? null : delayRender("Satélite del mapa")));
  useEffect(() => {
    if (satCache || espera === null) return;
    const lim = LIMITES[SAT];
    if (!lim) throw new Error("Faltan los límites del satélite");
    const W = MAPA.ancho * NITIDEZ;
    const H = MAPA.alto * NITIDEZ;
    const proy = geoTransverseMercator().rotate([65, 0]).fitExtent([[0, 0], [W, H]], geo);
    const img = new Image();
    img.onload = () => {
      const f = document.createElement("canvas");
      f.width = img.width;
      f.height = img.height;
      const cf = f.getContext("2d", { willReadFrequently: true });
      const d = document.createElement("canvas");
      d.width = W;
      d.height = H;
      const cd = d.getContext("2d");
      if (!cf || !cd) throw new Error("Sin lienzo para el satélite");
      cf.drawImage(img, 0, 0);
      const o = cf.getImageData(0, 0, img.width, img.height).data;
      const sal = cd.createImageData(W, H);
      const gx = img.width / (lim.este - lim.oeste);
      const gy = img.height / (lim.norte - lim.sur);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const ll = proy.invert?.([x + 0.5, y + 0.5]);
          if (!ll) continue;
          const sx = Math.min(img.width - 1, Math.max(0, Math.round((ll[0] - lim.oeste) * gx)));
          const sy = Math.min(img.height - 1, Math.max(0, Math.round((lim.norte - ll[1]) * gy)));
          const a = (sy * img.width + sx) * 4;
          const b = (y * W + x) * 4;
          sal.data[b] = o[a];
          sal.data[b + 1] = o[a + 1];
          sal.data[b + 2] = o[a + 2];
          sal.data[b + 3] = 255;
        }
      }
      cd.putImageData(sal, 0, 0);
      satCache = d.toDataURL("image/jpeg", 0.92);
      setUrl(satCache);
      continueRender(espera);
    };
    img.onerror = () => {
      throw new Error("No se pudo cargar la imagen satelital");
    };
    img.src = staticFile(`imagenes/${IMAGENES[SAT].archivo}`);
  }, [espera]);
  return url;
};
type Cam = { fx: number; fy: number; s: number; sx: number; sy: number };
const CAM: Record<string, Cam> = {
  entero: { fx: MAPA.ancho / 2, fy: MAPA.alto / 2, s: 1.3, sx: 540, sy: 1030 },
  alta: { fx: pieza(ALTA.codigo).c[0], fy: pieza(ALTA.codigo).c[1], s: 2.6, sx: 540, sy: 1230 },
  // las cuatro más altas, de cerca: se ve la foto de cada una (entre y 900 y 1600 del cuadro)
  lejos: (() => {
    // Tierra del Fuego no cuenta en la caja (su pieza llega a la Antártida): se suma lo que baja la Isla Grande
    const cajas = CUATRO.filter((x) => x.codigo !== "94").map((x) => pieza(x.codigo).caja);
    const x0 = Math.min(...cajas.map((c) => c[0][0])), x1 = Math.max(...cajas.map((c) => c[1][0]));
    const y0 = Math.min(...cajas.map((c) => c[0][1])), y1 = Math.max(...cajas.map((c) => c[1][1])) * 1.06;
    return { fx: (x0 + x1) / 2, fy: (y0 + y1) / 2, s: Math.min(680 / (y1 - y0), 820 / (x1 - x0)), sx: 540, sy: 1250 };
  })(),
  baja: { fx: pieza(BAJA.codigo).c[0], fy: pieza(BAJA.codigo).c[1], s: 2.3, sx: 540, sy: 1240 },
};
const mezclar = (a: Cam, b: Cam, p: number): Cam => ({
  fx: lerp(a.fx, b.fx, p),
  fy: lerp(a.fy, b.fy, p),
  s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), p)),
  sx: lerp(a.sx, b.sx, p),
  sy: lerp(a.sy, b.sy, p),
});
const camara = (t: number): Cam => {
  const tramos: [number, Cam, Cam][] = [
    [T.aNeuquen, CAM.entero, CAM.alta],
    [T.aleja, CAM.alta, CAM.lejos],
    [T.aNorte, CAM.lejos, CAM.baja],
  ];
  let c = CAM.entero;
  for (const [desde, a, b] of tramos) if (t >= desde) c = mezclar(a, b, io(P(t, desde, 0.75)));
  return c;
};
// Sobre el satélite va una mano de color: blanca y suave en las que no se nombran, el color del dato en las que sí.
// La más baja queda sin lavar, a todo color, con su borde de tinta.
const LAVADO = (cod: string, t: number) => {
  const atenua = 0.42 + 0.18 * P(t, T.aNorte, 0.6); // cuando la cámara va a la más baja, las demás se apagan más
  const pinta = (desde: number, color: string) => {
    const p = P(t, desde, 0.3);
    return { color: interpolateColors(p, [0, 1], ["#ffffff", color]), op: lerp(atenua, 0.6, p) };
  };
  if (cod === ALTA.codigo) return pinta(T.neuquen, DATINA.sol);
  const k = CUATRO.findIndex((x) => x.codigo === cod);
  if (k > 0) return pinta(T.lista + k * 0.4, DATINA.celesteFuerte);
  if (cod === BAJA.codigo) return { color: "#ffffff", op: lerp(atenua, 0, P(t, T.baja, 0.35)) };
  return { color: "#ffffff", op: atenua };
};
// Una foto del lugar dentro de cada jurisdicción que se nombra (pedido del autor del 21 de diciembre de 2026: imágenes
// autóctonas adentro de cada provincia marcada), solo si está en el registro de licencias. Entra cuando se nombra.
const FOTO_EN: Record<string, keyof typeof IMAGENES> = {
  "58": "araucarias-neuquen",
  "78": "glaciar-perito-moreno",
  "26": "pinguino-peninsula-valdes",
  "94": "faro-les-eclaireurs",
  "86": "monte-santiago-del-estero",
};
const fotoDesde = (cod: string) => {
  if (cod === ALTA.codigo) return T.neuquen;
  const k = CUATRO.findIndex((x) => x.codigo === cod);
  if (k > 0) return T.lista + k * 0.4;
  if (cod === BAJA.codigo) return T.baja;
  return null;
};
const BORDE_FOTO = (cod: string) => (cod === ALTA.codigo ? DATINA.sol : cod === BAJA.codigo ? TINTA : DATINA.celesteFuerte);
const levanta = (cod: string, t: number) => {
  if (cod === ALTA.codigo) return back(P(t, T.neuquen, 0.45), 2);
  const k = CUATRO.findIndex((x) => x.codigo === cod);
  if (k > 0) return back(P(t, T.lista + k * 0.4, 0.45), 2) * 0.8;
  if (cod === BAJA.codigo) return back(P(t, T.baja, 0.45), 2);
  return 0;
};

const Mapa: React.FC<{ t: number }> = ({ t }) => {
  const c = camara(t);
  const sat = useSatelite();
  const px = (n: number) => n / c.s; // n píxeles del cuadro, en unidades del mapa
  return (
    // la sombra de todo el mapa, con CSS sobre una capa del tamaño del cuadro
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: "drop-shadow(0 5px 4px rgba(24,33,43,.22))" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          {sat ? <image id="collage-sat" href={sat} x={0} y={0} width={MAPA.ancho} height={MAPA.alto} preserveAspectRatio="none" /> : null}
          {PIEZAS.map((o) => (
            <clipPath key={o.cod} id={`collage-recorte-${o.cod}`}>
              <path d={o.d} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${c.sx - c.fx * c.s} ${c.sy - c.fy * c.s}) scale(${c.s})`}>
          {PIEZAS.map((o) => {
            const t0 = T.piezas + o.i * 0.05;
            const p = P(t, t0, 0.55);
            if (p <= 0) return null;
            const b = back(p, 1.3);
            const lev = levanta(o.cod, t);
            const sg = o.i % 2 ? 1 : -1;
            const dy = (1100 / c.s) * (1 - b) - lev * 6;
            const r = sg * (12 + ((o.i * 7) % 11)) * (1 - b) + vaiven(t, o.i, 0.3);
            const e = 1 + lev * 0.12;
            const ubica = `translate(${o.c[0]} ${o.c[1] + dy}) rotate(${r.toFixed(2)}) scale(${e.toFixed(4)}) translate(${-o.c[0]} ${-o.c[1]})`;
            const tinta = o.cod === BAJA.codigo ? P(t, T.baja, 0.3) : 0;
            const lav = LAVADO(o.cod, t);
            return (
              <g key={o.cod} transform={ubica}>
                {/* la pieza levantada hace sombra sobre las demás */}
                {lev > 0.01 ? <path d={o.d} fill={TINTA} opacity={0.2 * Math.min(1, lev)} transform={`translate(${px(3)} ${px(4 + 10 * lev)})`} /> : null}
                {/* el papel: borde blanco afuera y el color adentro */}
                <path d={o.d} fill={o.base} stroke="#ffffff" strokeWidth={px(5)} strokeLinejoin="round" paintOrder="stroke" />
                {sat ? <use href="#collage-sat" clipPath={`url(#collage-recorte-${o.cod})`} /> : null}
                <path d={o.d} fill={lav.color} opacity={lav.op} />
                {FOTO_EN[o.cod] && fotoDesde(o.cod) !== null && t >= (fotoDesde(o.cod) ?? 0) ? (
                  <g opacity={avance(t, (fotoDesde(o.cod) ?? 0) + 0.1, 0.45)}>
                    <image
                      href={staticFile(`imagenes/${IMAGENES[FOTO_EN[o.cod]].archivo}`)}
                      x={o.caja[0][0]}
                      y={o.caja[0][1]}
                      width={o.caja[1][0] - o.caja[0][0]}
                      height={o.caja[1][1] - o.caja[0][1]}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#collage-recorte-${o.cod})`}
                    />
                    <path d={o.d} fill="none" stroke={BORDE_FOTO(o.cod)} strokeWidth={px(6)} strokeLinejoin="round" />
                  </g>
                ) : null}
                {tinta > 0 ? <path d={o.d} fill="none" stroke={TINTA} strokeWidth={px(3.2) * tinta} strokeLinejoin="round" /> : null}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

const FRASE = partir(FRASE_VECES, 24);

const EscenaMapa: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Mapa t={t} />
    {/* el encabezado, en cursiva sobre el papel: se va cuando la cámara se acerca */}
    <div style={{ position: "absolute", inset: 0, opacity: 1 - avance(t, T.aNeuquen, 0.3) }}>
      <Entra t={t} en={T.w1 + 0.25} dy={30}>
        <Cursiva x={540} y={370} tam={100} ancla="middle" color={DATINA.celesteFuerte}>
          ¿Dónde se gana más?
        </Cursiva>
      </Entra>
    </div>
    {/* la más alta */}
    <Tira t={t} desde={T.neuquen - 0.2} x={540} y={385} giro={-1.1} k={1} dy={420} sale={T.aleja} semilla="alta-rotulo" fondo="#ffffff" style={{ ...TITULO, fontSize: 46 }}>
      Donde más se gana
    </Tira>
    <Tira t={t} desde={T.neuquen} x={540} y={490} giro={1.5} k={2} sale={T.aleja} semilla="alta-nombre" fondo={DATINA.sol} style={ROTULO}>
      {ALTA.nombre}
    </Tira>
    <Tira t={t} desde={T.neuquen + 0.15} x={540} y={645} giro={-1.2} k={3} dy={700} sale={T.aleja + 0.05} semilla="alta-cifra" fondo={CREMA} style={CIFRA}>
      <Rodillo t={t} en={T.neuquen + 0.3} valor={ALTA.valor} desde={datos.pais} tam={138} color={TINTA} />
    </Tira>
    <Tira t={t} desde={T.neuquen + 0.9} x={540} y={780} giro={0.8} k={4} dy={360} sale={T.aleja + 0.1} semilla="alta-unidad" style={MONO}>
      {`por mes, ${datos.mes}`}
    </Tira>
    <Tira t={t} desde={T.vecesPais} x={540} y={870} giro={-1} k={5} sale={T.aleja + 0.12} semilla="alta-veces" fondo={DATINA.celesteFuerte} style={{ ...TITULO, fontSize: 46, color: "#ffffff" }}>
      {guion.pantalla.vecesPais}
    </Tira>
    {/* las cuatro más altas */}
    {CUATRO.map((p, i) => (
      <Tira key={p.codigo} t={t} desde={T.lista + i * 0.4} x={170} y={470 + i * 88} ancla="izquierda" giro={[-1, 0.8, -0.6, 1.1][i]} k={i + 6} dy={500} sale={T.aNorte + i * 0.04} semilla={`lista${i}`} fondo={i % 2 ? "#ffffff" : CREMA} style={{ fontSize: 46, fontWeight: 800, display: "flex", alignItems: "center", gap: 22, padding: "8px 28px 12px" }}>
        <span style={{ width: 26, height: 26, borderRadius: 13, background: i === 0 ? DATINA.sol : DATINA.celesteFuerte, display: "inline-block" }} />
        <span style={{ width: 390 }}>{p.nombre}</span>
        <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 900 }}>{pesos(p.valor)}</span>
      </Tira>
    ))}
    {PATAGONICAS ? (
      <Tira t={t} desde={T.patagonia} x={540} y={830} giro={-1.3} k={11} sale={T.aNorte + 0.2} semilla="patagonia" fondo={DATINA.sol} style={{ ...TITULO, fontSize: 46 }}>
        Las cuatro más altas están en la Patagonia
      </Tira>
    ) : null}
    {/* la más baja */}
    <Tira t={t} desde={T.baja - 0.2} x={540} y={385} giro={1.1} k={1} dy={420} semilla="baja-rotulo" fondo={DATINA.sol} style={{ ...TITULO, fontSize: 46 }}>
      Donde menos se gana
    </Tira>
    <Tira t={t} desde={T.baja} x={540} y={490} giro={-1.4} k={2} semilla="baja-nombre" fondo={TINTA} style={{ ...ROTULO, color: CREMA }}>
      {BAJA.nombre}
    </Tira>
    <Tira t={t} desde={T.baja + 0.15} x={540} y={645} giro={1.2} k={3} dy={700} semilla="baja-cifra" fondo={CREMA} style={CIFRA}>
      <Rodillo t={t} en={T.baja + 0.3} valor={BAJA.valor} desde={ALTA.valor} tam={138} color={TINTA} />
    </Tira>
    {FRASE.map((l, i) => (
      <Tira key={l} t={t} desde={T.frase + i * 0.22} x={540 + [-14, 20, -6][i % 3]} y={790 + i * 84} giro={[1.2, -1, 0.8][i % 3]} k={i + 12} semilla={`frase${i}`} fondo={i === FRASE.length - 1 ? DATINA.sol : i % 2 ? CREMA : "#ffffff"} style={{ ...TITULO, fontSize: 56 }}>
        {l}
      </Tira>
    ))}
  </AbsoluteFill>
);

// ---------- escena 3: las 24 jurisdicciones en barras (pedido del autor del 21 de diciembre de 2026: en lugar de las
// pilas bajo el agua). Una barra por jurisdicción, de mayor a menor y desde cero, y la línea del promedio del país.
// Con la voz se encienden las que lo superan (las cinco de la Patagonia y CABA) y después las del norte, las que menos
// pagan. Qué códigos son cada grupo lo dice guion.pantalla, que arma el texto de la voz con los mismos datos.
const N_ENCIMA = guion.pantalla.encima.length;
const ENCIMA = new Set(guion.pantalla.encima);
const NORTE = new Set(guion.pantalla.norte);
const BAR = { x: 352, y: 668, ancho: 540, fila: 38, grueso: 27 };
const bx = (v: number) => BAR.x + (v / MAXIMO) * BAR.ancho;
const BASE = "#5b7fa3";
const APAGADA = "#3a4b5d";
const colorFila = (cod: string, sobre: number, norte: number) => {
  if (ENCIMA.has(cod)) return interpolateColors(sobre, [0, 1], [cod === ALTA.codigo ? DATINA.sol : BASE, PATAGONIA.has(cod) ? DATINA.sol : "#ffffff"]);
  const apagada = interpolateColors(sobre, [0, 1], [BASE, APAGADA]);
  return NORTE.has(cod) ? interpolateColors(norte, [0, 1], [apagada, DATINA.celeste]) : apagada;
};
// la llave de un grupo de filas, a la derecha, con su nombre de costado
const Llave: React.FC<{ desde: number; hasta: number; texto: string; color: string; op: number }> = ({ desde, hasta, texto, color, op }) => {
  const y0 = BAR.y + desde * BAR.fila - 4;
  const y1 = BAR.y + hasta * BAR.fila + BAR.grueso + 4;
  const x = 912;
  return (
    <g opacity={op}>
      <path d={`M${x - 10},${y0} H${x} V${y1} H${x - 10}`} fill="none" stroke={color} strokeWidth={3} />
      <text x={x + 30} y={(y0 + y1) / 2} transform={`rotate(-90 ${x + 30} ${(y0 + y1) / 2})`} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={22} letterSpacing={1} fill={color}>
        {texto}
      </text>
    </g>
  );
};
const EscenaBarras: React.FC<{ t: number }> = ({ t }) => {
  const titulo = 1 - avance(t, T.encima - 0.25, 0.25);
  const linea = avance(t, T.linea, 0.45);
  const sobre = avance(t, T.sobre, 0.35);
  const norte = avance(t, T.norte, 0.35);
  const xPais = bx(datos.pais);
  const fondoY = BAR.y + PROV.length * BAR.fila;
  const ultimas = PROV.length - NORTE.size;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: titulo }}>
        <Entra t={t} en={T.w2 + 0.25} dy={30}>
          <Cursiva x={64} y={330} tam={84} color={CREMA}>
            ¿Cómo quedan todas las
          </Cursiva>
        </Entra>
        <Entra t={t} en={T.w2 + 0.5} dur={0.4} desdeEscala={1.12} origen="480px 450px">
          <Afiche x={60} y={510} tam={196} ancho={860} color={DATINA.sol}>
            JURISDICCIONES?
          </Afiche>
        </Entra>
        <Entra t={t} en={T.w2 + 0.85} dy={14}>
          <Mono x={66} y={580} tam={25} peso={500} color={CREMA}>
            {`Salario bruto promedio por mes, ${datos.mes}`}
          </Mono>
        </Entra>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
        {PROV.map((p, i) => {
          const crece = salida(avance(t, T.barras + i * 0.06, 0.5));
          if (crece <= 0) return null;
          const y = BAR.y + i * BAR.fila;
          const color = colorFila(p.codigo, sobre, norte);
          const destaca = ENCIMA.has(p.codigo) ? sobre : NORTE.has(p.codigo) ? norte : 0;
          const ancho = (bx(p.valor) - BAR.x) * crece;
          return (
            <g key={p.codigo} opacity={cl(crece * 2)}>
              <text x={BAR.x - 14} y={y + BAR.grueso - 5} textAnchor="end" fontFamily={saira} fontWeight={destaca > 0.5 || p.codigo === ALTA.codigo || p.codigo === BAJA.codigo ? 800 : 600} fontSize={28} fill={CREMA} opacity={sobre > 0 && destaca < 0.5 ? lerp(1, 0.6, sobre) : 1}>
                {p.nombre}
              </text>
              <rect x={BAR.x} y={y} width={ancho} height={BAR.grueso} fill={color} />
              {p.codigo === ALTA.codigo ? (
                <text x={BAR.x + ancho - 10} y={y + BAR.grueso - 6} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={22} fill={TINTA} opacity={cl(crece * 3 - 2)}>
                  {pesos(p.valor)}
                </text>
              ) : null}
              {p.codigo === BAJA.codigo ? (
                <text x={BAR.x + ancho - 10} y={y + BAR.grueso - 6} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={22} fill={CREMA} opacity={cl(crece * 3 - 2)}>
                  {pesos(p.valor)}
                </text>
              ) : null}
            </g>
          );
        })}
        {/* el eje y la línea del promedio, que baja de arriba hacia abajo */}
        <line x1={BAR.x} x2={BAR.x} y1={BAR.y - 10} y2={fondoY} stroke={CREMA} strokeOpacity={0.5} strokeWidth={2} opacity={avance(t, T.barras, 0.3)} />
        {linea > 0 ? (
          <g>
            <line x1={xPais} x2={xPais} y1={BAR.y - 26} y2={lerp(BAR.y - 26, fondoY + 6, salida(linea))} stroke={CREMA} strokeWidth={3} strokeDasharray="9 7" />
            <text x={xPais} y={BAR.y - 36} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={22} letterSpacing={1} fill={DATINA.sol} opacity={linea}>
              {`PROMEDIO DEL PAÍS ${pesos(datos.pais)}`}
            </text>
          </g>
        ) : null}
        <Llave desde={0} hasta={N_ENCIMA - 1} texto="PATAGONIA Y CABA" color={DATINA.sol} op={sobre} />
        <Llave desde={ultimas} hasta={PROV.length - 1} texto="NORTE" color={DATINA.celeste} op={norte} />
      </svg>
      {/* la conclusión toma el lugar del título */}
      <Entra t={t} en={T.encima + 0.05} dy={30}>
        <Cursiva x={64} y={330} tam={78} color={CREMA}>
          Superan el promedio
        </Cursiva>
      </Entra>
      <Entra t={t} en={T.encima + 0.3} dur={0.4} desdeEscala={1.14} origen="400px 460px">
        <Afiche x={60} y={530} tam={210} color={DATINA.sol}>
          {`${N_ENCIMA} DE LAS ${PROV.length}`}
        </Afiche>
      </Entra>
    </AbsoluteFill>
  );
};

// ---------- escena 4: el salario descontada la inflación
const GRAF = { x: 180, y: 745, ancho: 700, alto: 330 };
const fecha = (iso: string) => +iso.slice(0, 4) + (+iso.slice(5, 7) - 1) / 12;
const X0 = fecha(SERIE[0].periodo);
const X1 = fecha(ULT.periodo);
const MAXY = Math.ceil(Math.max(...SERIE.map((s) => s.valor)) / 1e6) * 1e6;
const gx = (iso: string) => GRAF.x + ((fecha(iso) - X0) / (X1 - X0)) * GRAF.ancho;
const gy = (v: number) => GRAF.y + GRAF.alto - (v / MAXY) * GRAF.alto;
const RUTA = SERIE.map((s, i) => `${i ? "L" : "M"}${gx(s.periodo).toFixed(1)},${gy(s.valor).toFixed(1)}`).join("");
const ANIOS = Array.from({ length: Math.floor(X1) - Math.ceil(X0) + 1 }, (_, i) => Math.ceil(X0) + i).filter((a) => a % 5 === 0);
const EscenaTiempo: React.FC<{ t: number }> = ({ t }) => {
  const traza = io(P(t, T.traza, 1.8));
  const pc = P(t, T.carta, 0.55);
  const bc = back(pc);
  const puntos = back(P(t, T.puntos, 0.4), 2);
  const deja = io(P(t, T.publico - 0.2, 0.35)); // la escena baja y deja lugar al final
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - deja, transform: `translateY(${(deja * 260).toFixed(1)}px)` }}>
      <Entra t={t} en={T.w3 + 0.25} dy={30}>
        <Cursiva x={64} y={330} tam={92} color={TINTA}>
          ¿Se gana más
        </Cursiva>
      </Entra>
      <Entra t={t} en={T.w3 + 0.5} dur={0.4} desdeEscala={1.12} origen="480px 440px">
        <Afiche x={60} y={500} tam={180} ancho={860} color={TINTA}>
          QUE ANTES?
        </Afiche>
      </Entra>
      <Entra t={t} en={T.w3 + 0.85} dy={14}>
        <div style={{ position: "absolute", left: 66, top: 530, width: 850, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.3, color: TINTA }}>
          {`Salario promedio del país, descontada la inflación, en pesos de ${datos.mes}`}
        </div>
      </Entra>
      {pc > 0 ? (
        <div style={{ position: "absolute", left: GRAF.x - 50, top: GRAF.y - 115, transform: `translateY(${(800 * (1 - bc)).toFixed(1)}px) rotate(${(-0.6 + 8 * (1 - bc)).toFixed(2)}deg)`, filter: "drop-shadow(0 14px 12px rgba(24,33,43,.2))" }}>
          <div style={{ width: GRAF.ancho + 90, height: GRAF.alto + 275, clipPath: corte("carta", 30, 8), backgroundColor: CREMA, position: "relative" }}>
            <Grano />
          </div>
        </div>
      ) : null}
      {pc >= 1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
          {[1, 2, 3].filter((m) => m * 1e6 <= MAXY).map((m) => (
            <g key={m}>
              <line x1={GRAF.x} x2={GRAF.x + GRAF.ancho} y1={gy(m * 1e6)} y2={gy(m * 1e6)} stroke="#ddd3bb" strokeWidth={2} />
              <text x={GRAF.x - 10} y={gy(m * 1e6) + 8} textAnchor="end" fontFamily={mono} fontSize={22} fill="#56606c">{`${m} M`}</text>
            </g>
          ))}
          <line x1={GRAF.x} x2={GRAF.x + GRAF.ancho} y1={gy(0)} y2={gy(0)} stroke="#898676" strokeWidth={2.5} />
          {ANIOS.map((a) => (
            <text key={a} x={GRAF.x + ((a - X0) / (X1 - X0)) * GRAF.ancho} y={gy(0) + 36} textAnchor="middle" fontFamily={mono} fontSize={22} fill="#56606c">
              {a}
            </text>
          ))}
          <path d={RUTA} fill="none" stroke={DATINA.celesteFuerte} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - traza} />
          {puntos > 0
            ? [INI, ULT].map((s, i) => (
                <g key={s.periodo}>
                  <circle cx={gx(s.periodo)} cy={gy(s.valor)} r={13 * puntos} fill={DATINA.sol} stroke={TINTA} strokeWidth={3} />
                  <text x={gx(s.periodo) + (i ? -6 : 6)} y={gy(s.valor) - 62} textAnchor={i ? "end" : "start"} fontFamily={mono} fontWeight={700} fontSize={23} fill={TINTA} opacity={cl(puntos)}>
                    <tspan x={gx(s.periodo) + (i ? -6 : 6)}>{mesCorto(s.periodo)}</tspan>
                    <tspan x={gx(s.periodo) + (i ? -6 : 6)} dy={28}>{pesos(s.valor)}</tspan>
                  </text>
                </g>
              ))
            : null}
          {[MAX, MIN].map((s, i) => {
            const a = back(P(t, T.textos[i + 1], 0.4), 2);
            return a > 0 ? (
              <g key={s.periodo}>
                <circle cx={gx(s.periodo)} cy={gy(s.valor)} r={10 * a} fill={i ? "#ffffff" : DATINA.celesteFuerte} stroke={TINTA} strokeWidth={3} />
                <text x={gx(s.periodo)} y={gy(s.valor) + (i ? 44 : -24)} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={22} fill={TINTA} opacity={cl(a)}>
                  {s.periodo.slice(0, 4)}
                </text>
              </g>
            ) : null;
          })}
          <text fontFamily={mono} fontSize={19} fill="#56606c" opacity={cl(puntos)}>
            {partir(LARGO.nota, 62).map((r, i) => (
              <tspan key={r} x={GRAF.x - 22} y={gy(0) + 80 + i * 25}>
                {r}
              </tspan>
            ))}
          </text>
        </svg>
      ) : null}
      {TEXTOS_TIEMPO.map((txt, i) => (
        <Tira key={txt} t={t} desde={T.textos[i]} x={540} y={[1340, 1485, 1568][i]} giro={[-0.8, 1, -0.6][i]} k={i + 4} semilla={`tiempo${i}`} fondo={i === 0 ? TINTA : i === 1 ? "#ffffff" : CREMA} style={{ ...TARJETA, fontSize: i === 0 ? 44 : 38, color: i === 0 ? CREMA : TINTA, fontWeight: i === 0 ? 800 : 600, width: i === 0 ? 840 : undefined, whiteSpace: i === 0 ? "normal" : "nowrap", padding: i === 0 ? "22px 36px 26px" : "10px 30px 14px" }}>
          {txt}
        </Tira>
      ))}
      </div>
      <Tira t={t} desde={T.publico} x={540} y={760} giro={-1.2} k={8} semilla="publico" fondo={TINTA} style={{ ...TARJETA, color: CREMA, fontSize: 76, fontWeight: 800, width: 760, padding: "30px 44px 36px" }}>
        ¿Cuánto se gana en tu provincia?
      </Tira>
      <Tira t={t} desde={T.sitio} x={540} y={1000} giro={1} k={9} semilla="buscala" fondo="#ffffff" style={{ ...TITULO, fontSize: 50 }}>
        Buscala en
      </Tira>
      <Tira t={t} desde={T.sitio + marca("sitio", 2) - 0.1} x={540} y={1120} giro={-0.8} k={10} semilla="sitio" fondo={DATINA.celesteFuerte} style={{ ...TITULO, fontSize: 84, fontWeight: 900, color: "#ffffff", padding: "12px 40px 18px" }}>
        datina.com.ar
      </Tira>
    </AbsoluteFill>
  );
};

// Los colores de cada escena: la portada azul, el mapa sobre papel crema, las pilas de billetes de noche y el tiempo
// en el amarillo del sol
const FONDOS = [TINTA, DATINA.celesteFuerte, CREMA, TINTA, DATINA.sol];

// ---------- sonido
type Efecto = { archivo: string; desde: number; volumen: number };
const EFECTOS: Efecto[] = (() => {
  const e: Efecto[] = [];
  const pon = (archivo: string, seg: number, volumen: number) => e.push({ archivo, desde: Math.max(0, cuadro(seg)), volumen });
  const papel = (seg: number, v = 0.32) => pon("papel", seg + 0.22, v);
  // los clics del cuentakilómetros, cada vez más espaciados mientras frena, y la campanita cuando para
  const conteo = (desde: number, cifras: number) => {
    const c = clicsRodillo(desde, cifras);
    c.forEach((s, i) => pon("tick-dato", s, 0.34 - i * 0.02));
    pon("caja-campana", c[c.length - 1] + 0.12, 0.35);
  };
  pon("whoosh-camara", T.portada - 0.25, 0.6);
  pon("caja-golpe", T.fuerte + 0.04, 0.5);
  papel(T.sueldo, 0.3);
  [0, 1, 2, 3].forEach((i) => papel(T.sueldo + 0.45 + i * 0.18, 0.24));
  pon("whoosh-camara", T.abre, 0.7);
  pon("caja-golpe", T.pregunta + 0.04, 0.5);
  PREG_B.forEach((_, i) => papel(T.pregunta + 0.5 + i * 0.08 - 0.2, 0.2));
  for (let k = 0; k < 14; k++) pon("tecla", T.sub + 0.1 + k * 0.07, 0.18);
  pon("whoosh-camara", T.despeja, 0.8);
  papel(T.pais, 0.36);
  pon("caja-golpe", T.cifra + 0.05, 0.35);
  conteo(T.cifra + 0.08, CIFRAS(datos.pais));
  papel(T.unidad);
  pon("caja-pop", T.unidad + 0.4, 0.35);
  for (const w of [T.w0, T.w1, T.w2, T.w3]) pon("whoosh-camara", w - 0.4, 0.75);
  papel(T.w1 + 0.25, 0.22);
  for (let i = 0; i < 24; i += 3) papel(T.piezas + i * 0.05, 0.18);
  pon("whoosh-camara", T.aNeuquen, 0.6);
  pon("caja-pop", T.neuquen + 0.1, 0.35);
  papel(T.neuquen);
  conteo(T.neuquen + 0.3, CIFRAS(ALTA.valor));
  pon("sello", T.vecesPais + 0.25, 0.4);
  pon("whoosh-camara", T.aleja, 0.6);
  CUATRO.forEach((_, i) => {
    papel(T.lista + i * 0.4, 0.28);
    if (i > 0) pon("caja-pop", T.lista + i * 0.4 + 0.1, 0.25);
  });
  if (PATAGONICAS) pon("sello", T.patagonia + 0.25, 0.4);
  pon("whoosh-camara", T.aNorte, 0.6);
  pon("caja-pop", T.baja + 0.1, 0.35);
  papel(T.baja);
  conteo(T.baja + 0.3, CIFRAS(BAJA.valor));
  FRASE.forEach((_, i) => papel(T.frase + i * 0.22, 0.3));
  pon("sello", T.frase + FRASE.length * 0.22 + 0.15, 0.45);
  papel(T.w2 + 0.25, 0.22);
  pon("caja-golpe", T.w2 + 0.54, 0.45);
  for (let i = 0; i < PROV.length; i += 2) pon("tick-dato", T.barras + i * 0.06 + 0.15, 0.2);
  pon("caja-pop", T.barras + (PROV.length - 1) * 0.06 + 0.35, 0.35);
  pon("lapiz", T.linea, 0.3);
  pon("caja-golpe", T.encima + 0.34, 0.45);
  pon("sello", T.sobre + 0.1, 0.4);
  pon("sello", T.norte + 0.1, 0.4);
  papel(T.w3 + 0.25, 0.22);
  pon("caja-golpe", T.w3 + 0.54, 0.45);
  papel(T.carta, 0.36);
  pon("lapiz", T.traza, 0.3);
  pon("caja-pop", T.puntos, 0.3);
  T.textos.forEach((s, i) => papel(s, i ? 0.28 : 0.36));
  pon("sello", T.textos[0] + 0.3, 0.4);
  papel(T.publico, 0.36);
  papel(T.sitio, 0.3);
  pon("caja-golpe", T.sitio + marca("sitio", 2) - 0.05, 0.4);
  return e;
})();

export const SalariosCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = enPoses(frame, fps) / fps;
  const escena = t < T.w0 ? 0 : t < T.w1 ? 1 : t < T.w2 ? 2 : t < T.w3 ? 3 : 4;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const himnoDesde = cuadro(T.himno);
  const musicaDesde = cuadro(MUSICA.desde);
  const musicaFin = himnoDesde + 12;
  return (
    <AbsoluteFill style={{ fontFamily: saira }}>
      <Filtros />
      <FiltrosAfiche />
      {/* cada escena, un afiche de otro color */}
      <Fondo color={FONDOS[escena]} />
      {escena === 0 ? <Portada t={t} /> : null}
      {escena === 1 ? <Apertura t={t} /> : null}
      {escena === 2 ? <EscenaMapa t={t} /> : null}
      {escena === 3 ? <EscenaBarras t={t} /> : null}
      {escena === 4 ? <EscenaTiempo t={t} /> : null}
      <Cortina t={t} medio={T.w0} color={DATINA.celeste} semilla="cortina0" />
      <Cortina t={t} medio={T.w1} color={DATINA.sol} semilla="cortina1" />
      <Cortina t={t} medio={T.w2} color={DATINA.celeste} semilla="cortina2" />
      <Cortina t={t} medio={T.w3} color={DATINA.celesteFuerte} semilla="cortina3" />
      {frame < cuadro(T.cierre) + 40 ? <FirmaDatina zonaSegura color={escena === 0 || escena === 1 || escena === 3 ? CREMA : "#5d5b54"} /> : null}
      <Sequence from={cuadro(T.cierre)}>
        <CierreSol />
      </Sequence>
      {/* sonido: la música baja entra cuando se abre la bandera y le deja el lugar al Himno */}
      <Sequence from={musicaDesde} durationInFrames={musicaFin - musicaDesde} layout="none">
        <Audio
          src={staticFile(MUSICA.archivo)}
          loop
          volume={(c) => interpolate(c + musicaDesde, [musicaDesde, musicaDesde + 30, himnoDesde - 60, himnoDesde + 10], [0, 0.13, 0.13, 0], clamp)}
        />
      </Sequence>
      {/* la voz, frase por frase */}
      {vozFrases.frases.map((f) => (
        <Sequence key={f.id} from={cuadro(VOZ_EN[f.id])} durationInFrames={cuadro(f.hasta - f.desde) + 6} layout="none">
          <Audio src={staticFile(VOZ.archivo)} trimBefore={cuadro(f.desde)} trimAfter={cuadro(f.hasta)} volume={VOZ.volumen} />
        </Sequence>
      ))}
      {EFECTOS.map((e, i) => (
        <Sequence key={i} from={e.desde} layout="none">
          <Audio src={staticFile(`sonidos/${e.archivo}.wav`)} volume={e.volumen} />
        </Sequence>
      ))}
      <Sequence from={himnoDesde} durationInFrames={durationInFrames - himnoDesde} layout="none">
        <Audio src={staticFile(HIMNO.archivo)} volume={(c) => interpolate(c, [0, 30, cuadro(T.cierre) - himnoDesde, cuadro(T.cierre) - himnoDesde + 30], [0, 0.3, 0.3, 0.6], clamp)} />
      </Sequence>
    </AbsoluteFill>
  );
};
