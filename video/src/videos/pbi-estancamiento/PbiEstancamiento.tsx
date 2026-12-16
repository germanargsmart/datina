// ¿Por qué dejamos de crecer? (16 de diciembre de 2026). El video del estancamiento con la voz de Claudio Antoci
// (scripts/guion-voz-pbi-estancamiento.mjs, public/voz/pbi-estancamiento-40s-claudio-final.wav). Sobre papel claro,
// con la letra B y la fuente abajo de los videos de otros datos, a 12 poses. Una sola idea visual: la línea de lo que
// produce cada habitante. Cada momento va atado a la palabra que lo dice (cue()).
//
// Una serie por gráfico, la que hace cierta a la voz con las cifras que se ven:
//   - "menos que en 2011" y "casi lo mismo que a fines de la década de 2000": FMI, de 1980 al último año.
//   - desde "En medio siglo": Maddison 2023, del año de hace 50 al último (1972 a 2022). Con ella dan el +50% ("como
//     mucho, la mitad"), los 38 de 50 ("tres de cada cuatro"), las barras, el cruce con Chile y Uruguay y los 85 años
//     ("más de ochenta").
// Guyana no va en ninguna pantalla (pedido del autor): el video frena si aparece. Maddison no trae Surinam. La
// aclaración "Sin Guyana ni Surinam" de la fuente de las barras se sacó el 16/12/2026, también por pedido del autor.
// Sin imágenes: nada de public/local ni del video de la inflación. El título pregunta "por qué" y el video no da
// causas: ningún rótulo nombra crisis ni gobiernos.
import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { Cuadricula, PAPEL, Papel } from "../../estilo/papel";
import { enPoses } from "../../estilo/reloj";
import { n0, variacion } from "../../estilo/textos";
import { zonas } from "../../estilo/zonas";
import type { IdMusica } from "../../estilo/musicas";
import { Bajada, barraQueCrece, EncabezadoAnimado, tramo } from "../lugares/piezas";
import { ANTON, COURIER, FANTASMA, GRIS, Marcado, Palabra, PLAYFAIR, TINTA } from "../natalidad40/piezas";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { finPregunta, FuenteAbajo, pisoFuente } from "../otros-datos/fuente";
import { ConLetra, type Letra, useLetra } from "../otros-datos/letra";
import { duracionConCierre, type Efecto, enOrden, SonidoVox, tecleo, tiemposDeVoz } from "../otros-datos/voz";
import datos from "../../datos/pbi.json";
import guion from "../../datos/pbi-estancamiento-voz.json";
import vozClaudio from "../../datos/pbi-estancamiento-40s-claudio-palabras-final.json";

const VOZ = { archivo: "voz/pbi-estancamiento-40s-claudio-final.wav", palabras: vozClaudio as VozEditada };
const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
const TAMANO_PREGUNTA = 0.066; // la pregunta, en dos renglones
const LINEA = DATINA.celesteFuerte;
const BARRA_GRIS = "#bdb9aa";

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
type Serie = Record<string, number>;
type Punto = { a: number; v: number };
const D = datos as unknown as {
  ult: number;
  paises: Record<string, string>;
  indice: Record<string, Serie>;
  maddison: { ult: number };
  largo: { maddison: Record<string, Serie> };
};
const SIN = new Set(["GUY"]); // pedido del autor: "obviá a Guyana"
const puntos = (s: Serie, a0: number, a1: number): Punto[] =>
  Array.from({ length: a1 - a0 + 1 }, (_, i) => {
    const v = s[String(a0 + i)];
    if (v === undefined) throw new Error(`Falta el año ${a0 + i} en una serie del PBI por persona`);
    return { a: a0 + i, v };
  });

// FMI: la Argentina de 1980 al último año (PBI por persona a precios constantes, 1983 = 100)
const ULT = D.ult;
const FMI = puntos(D.indice.ARG, 1980, ULT);
const HOY = FMI[FMI.length - 1];
const PICO = FMI.reduce((m, p) => (p.v > m.v ? p : m));
const VS_PICO = (HOY.v / PICO.v - 1) * 100;
const ZOOM = 2000; // la primera ventana: de 2000 al último año
const PARECIDO = FMI.filter((p) => p.a >= 2006 && p.a <= 2009)
  .map((p) => ({ ...p, dif: (HOY.v / p.v - 1) * 100 }))
  .reduce((m, p) => (Math.abs(p.dif) < Math.abs(m.dif) ? p : m));

// Maddison: el medio siglo que termina en su último año
const MPD = D.largo.maddison;
const MPD_ULT = D.maddison.ult;
const MEDIO = 50;
const DESDE = MPD_ULT - MEDIO;
const ARG = puntos(MPD.ARG, DESDE, MPD_ULT);
const ARG_ULT = ARG[ARG.length - 1];
const CRECIO = (ARG_ULT.v / ARG[0].v - 1) * 100;
// Cada año con el más alto anterior (contando desde 1970): `bajo` si quedó debajo de alguno anterior
const RECORD = ARG.reduce<(Punto & { tope: number; bajo: boolean })[]>((o, p) => {
  const antes = o.length ? o[o.length - 1].tope : Math.max(...puntos(MPD.ARG, 1970, DESDE - 1).map((x) => x.v));
  o.push({ ...p, tope: Math.max(antes, p.v), bajo: p.v < antes });
  return o;
}, []);
const ANIOS_BAJO = RECORD.slice(1).filter((p) => p.bajo).length; // de los últimos 50
// Lo que creció cada país en ese medio siglo, de más a menos
const PAISES = Object.keys(MPD)
  .filter((c) => !SIN.has(c))
  .map((c) => ({ codigo: c, nombre: D.paises[c], crecio: (MPD[c][String(MPD_ULT)] / MPD[c][String(DESDE)] - 1) * 100 }))
  .sort((a, b) => b.crecio - a.crecio);
const CRECIERON_MENOS = PAISES.filter((p) => p.crecio < CRECIO).map((p) => p.codigo);
const PASARON = ["CHL", "URY"].map((c) => ({ codigo: c, nombre: D.paises[c], serie: puntos(MPD[c], DESDE, MPD_ULT) }));
// A ese ritmo, cuántos años para duplicar
const ANUAL = (ARG_ULT.v / ARG[0].v) ** (1 / MEDIO) - 1;
const DUPLICAR = Math.log(2) / Math.log(1 + ANUAL);
const ANIOS_DOBLE = Math.round(DUPLICAR);
const ANIO_DOBLE = MPD_ULT + ANIOS_DOBLE;

// Lo que creció cada país en medio siglo va sin decimal ("+50%", "−65%"): variacion() de textos.ts sobre el entero
const enteros = (v: number) => variacion(Math.round(v));

// ─── Lo que leyó la voz tiene que ser lo que dan los datos de hoy ───────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (
  PICO.a !== guion.pico ||
  !fraseDe("y.2011").includes(`menos que en ${PICO.a}`) ||
  VS_PICO >= 0 ||
  PARECIDO.a !== guion.parecido ||
  Math.abs(PARECIDO.dif) > 3 ||
  !fraseDe("y.2000").includes("fines de la década de 2000") ||
  // "creció, como mucho, la mitad"
  !fraseDe("pero.mitad").includes("la mitad") ||
  CRECIO <= 0 ||
  Math.round(CRECIO) > 50 ||
  // "Tres de cada cuatro de esos años"
  !fraseDe("pero.record").startsWith("Tres de cada cuatro") ||
  Math.abs(ANIOS_BAJO / MEDIO - 0.75) > 0.08 ||
  // "casi toda Sudamérica creció a mayor ritmo": solo Venezuela creció menos
  CRECIERON_MENOS.join() !== "VEN" ||
  // "Chile y Uruguay, que estaban atrás, hoy nos superan"
  !fraseDe("pero.pasaron").startsWith("Chile y Uruguay") ||
  PASARON.some((p) => p.serie[0].v >= ARG[0].v || p.serie[p.serie.length - 1].v <= ARG_ULT.v) ||
  // "más de ochenta años"
  !fraseDe("entonces.ochenta").includes("más de ochenta") ||
  Math.floor(DUPLICAR / 10) !== 8
) {
  throw new Error("La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-pbi-estancamiento.mjs y volver a leer la voz");
}
if ([...PAISES.map((p) => p.codigo), ...PASARON.map((p) => p.codigo)].some((c) => SIN.has(c))) throw new Error("Guyana quedó en una pantalla");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue, enPregunta } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/pbi-estancamiento-voz.md");
const PREGUNTA = guion.pregunta;
const COMENTARIOS = fraseDe("cierre.causa");
const M = {
  palabras: enPregunta("gancho.pregunta", PREGUNTA),
  // 1. hoy (FMI)
  hoy: cue("y.2011", "Hoy,"),
  produce: cue("y.2011", "produce"),
  menos: cue("y.2011", "menos"),
  casi: cue("y.2000", "casi"),
  mismo: cue("y.2000", "mismo"),
  pero: cue("pero.nuevo", "Pero"),
  // 2. el medio siglo (Maddison)
  corteSiglo: cue("pero.mitad", "En"),
  crecio: cue("pero.mitad", "creció,"),
  mitad: cue("pero.mitad", "mitad."),
  tres: cue("pero.record", "Tres"),
  crecemos: cue("pero.serrucho", "Crecemos,"),
  caemos: cue("pero.serrucho", "caemos"),
  volvemos: cue("pero.serrucho", "y"),
  // 3. Sudamérica
  corteRegion: cue("pero.venezuela", "En"),
  mayor: cue("pero.venezuela", "mayor"),
  // 4. Chile y Uruguay
  corteCruce: cue("pero.pasaron", "Chile"),
  atras: cue("pero.pasaron", "atrás,"),
  hoyNos: cue("pero.pasaron", "hoy"),
  // 5. Entonces
  corteEntonces: cue("entonces.ochenta", "Entonces,"),
  ritmo: cue("entonces.ochenta", "ritmo,"),
  duplicar: cue("entonces.ochenta", "duplicar"),
  ochenta: cue("entonces.ochenta", "ochenta"),
  // 6. los comentarios
  corteCierre: cue("cierre.causa", "¿Qué"),
  palabrasCierre: enPregunta("cierre.causa", COMENTARIOS),
  leemos: cue("cierre.leemos", "Te"),
  datina: cue("cierre.datina", "Datina."),
};
enOrden([
  ...M.palabras,
  M.hoy,
  M.produce,
  M.menos,
  M.casi,
  M.mismo,
  M.pero,
  M.corteSiglo,
  M.crecio,
  M.mitad,
  M.tres,
  M.crecemos,
  M.caemos,
  M.volvemos,
  M.corteRegion,
  M.mayor,
  M.corteCruce,
  M.atras,
  M.hoyNos,
  M.corteEntonces,
  M.ritmo,
  M.duplicar,
  M.ochenta,
  ...M.palabrasCierre, // la primera es el corte
  M.leemos,
  M.datina,
]);

// Lo que tarda cada cosa en quedar entera. Cada rótulo se ve entero 1,2 s (36 cuadros) antes de su corte (REGLAS.md)
const ENTRA = 10; // Bajada
const MARCADOR = 6; // Marcado
const DIBUJO_HOY = 26; // la línea de 2000 a hoy
const DIBUJO_SIGLO = 56; // la línea del medio siglo
const DIBUJO_RECORD = 44; // los años debajo de alguno anterior, de izquierda a derecha
const ESCALON_BARRAS = 3;
const DURACION_BARRA = 28; // barraQueCrece, 11 poses
const BARRAS_DESDE = 6; // después del corte
const VALOR_BARRA = 18; // la cifra de cada barra, después de que arranca
const DIBUJO_CRUCE = 30;
// La montaña rusa del serrucho (pedido del autor del 16/12/2026): con "Crecemos" la cámara se acerca a la línea, que pasa
// a ser una vía con sus pilares, y un carrito la recorre entera. Tarda más en subir que en bajar: cada año pesa según
// cuánto cambió (de 0,4 en las caídas más fuertes a 1,9 en las subidas), así que el movimiento no es parejo
const ZOOM_RUSA = 1.8;
const SUBE_CAMARA = 10;
const VIAJE_DESDE = M.crecemos + 4;
const VIAJE_HASTA = M.corteRegion - 24;
const RANGO_ARG = Math.max(...ARG.map((p) => p.v)) - Math.min(...ARG.map((p) => p.v));
const PESOS = ARG.slice(1).map((p, i) => Math.min(1.9, Math.max(0.4, 1 + (8 * (p.v - ARG[i].v)) / RANGO_ARG)));
const ACUMULADO = PESOS.reduce<number[]>((o, w) => [...o, o[o.length - 1] + w], [0]);
// en qué año va el carrito (con decimales, contando desde el primero) cuando hizo la parte k del viaje
const enViaje = (k: number) => {
  const t = k * ACUMULADO[MEDIO];
  let i = 0;
  while (i < MEDIO - 1 && ACUMULADO[i + 1] < t) i++;
  return i + (t - ACUMULADO[i]) / PESOS[i];
};
const entre = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));
const barrasEnteras = M.corteRegion + BARRAS_DESDE + ESCALON_BARRAS * (PAISES.length - 1) + Math.max(DURACION_BARRA, VALOR_BARRA + ENTRA);
for (const [rotulo, entero, corte] of [
  ["casi lo mismo que en el año parecido", M.mismo + 8 + MARCADOR, M.corteSiglo],
  ["lo que creció en medio siglo", M.mitad + ENTRA, M.corteRegion],
  ["los años debajo de alguno anterior", M.tres + DIBUJO_RECORD, M.corteRegion],
  ["volvemos a empezar", M.volvemos + ENTRA, M.corteRegion],
  ["las barras de Sudamérica", barrasEnteras, M.corteCruce],
  ["la Argentina resaltada entre las barras", M.mayor + MARCADOR, M.corteCruce],
  ["los nombres de Chile y Uruguay", M.atras + ENTRA, M.corteEntonces],
  ["Chile y Uruguay resaltados", M.hoyNos + MARCADOR, M.corteEntonces],
  ["el ritmo por año", M.ritmo + 6 + MARCADOR, M.corteCierre],
  ["los años para duplicar", M.ochenta + ENTRA, M.corteCierre],
  ["el año en que se duplicaría", M.ochenta - 4, M.corteCierre],
  ["el pedido de comentarios", M.leemos + 6 + MARCADOR, M.datina],
] as const) {
  if (corte - entero < 36) throw new Error(`${rotulo} no se ve entero 1,2 s antes del corte (${corte - entero} cuadros)`);
}
if (M.crecio < M.corteSiglo + 6 + DIBUJO_SIGLO - 6) throw new Error("La cifra del medio siglo sale antes de que la línea llegue al final");
if (VIAJE_HASTA - VIAJE_DESDE < 60) throw new Error("El carrito no tiene 2 s para recorrer la vía");
if (M.atras < M.corteCruce + 6 + DIBUJO_CRUCE) throw new Error("Los nombres de Chile y Uruguay salen antes de que lleguen sus líneas");

export const DURACION_PBI_ESTANCAMIENTO = duracionConCierre(VOZ.palabras, M.datina, VELOCIDAD_CIERRE);
// Para la hoja de contacto
export const marcasPbiEstancamiento: Marcas = {
  escenas: [0, M.pero, M.corteSiglo, M.tres, M.crecemos, M.corteRegion, M.corteCruce, M.corteEntonces, M.corteCierre],
  cierre: M.datina,
};

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const camino = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
const suave = Easing.inOut(Easing.quad);
const salto = Easing.out(Easing.back(2));

// La caja útil y las medidas de siempre
const useCaja = () => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zonas(W, H);
  if (!z) throw new Error("PbiEstancamiento es un video vertical");
  const L = Math.min(W, H);
  return { W, H, L, fps, izq: z.left, der: W - z.right, ancho: W - z.left - z.right, bajoPregunta: finPregunta(2, true, W, H, TAMANO_PREGUNTA) };
};

// Cada escena nueva sube un poco y se asienta
const Asienta: React.FC<{ f: number; desde: number; children: React.ReactNode }> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 12, Easing.out(Easing.cubic));
  return <AbsoluteFill style={k < 1 ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` } : undefined}>{children}</AbsoluteFill>;
};

// Qué mide el gráfico, arriba de él
const Rotulo: React.FC<{ f: number; desde: number; top: number; texto: string; nota?: string }> = ({ f, desde, top, texto, nota }) => {
  const { H, L, izq, ancho } = useCaja();
  const T = useLetra();
  return (
    <Bajada f={f} desde={desde} L={L} H={H} style={{ position: "absolute", left: izq, top, width: ancho, fontFamily: COURIER, lineHeight: 1.22, color: TINTA }}>
      <div style={{ fontWeight: 700, fontSize: T.nombre * L }}>{texto}</div>
      {nota ? <div style={{ fontSize: T.nota * L, color: GRIS }}>{nota}</div> : null}
    </Bajada>
  );
};

// La cifra grande con lo que mide al lado
const Titular: React.FC<{ f: number; desde: number; top: number; cifra: string; tam?: number; children: React.ReactNode }> = ({
  f,
  desde,
  top,
  cifra,
  tam = 0.17,
  children,
}) => {
  const { H, L, izq, ancho } = useCaja();
  const T = useLetra();
  return (
    <Bajada f={f} desde={desde} L={L} H={H} style={{ position: "absolute", left: izq, top, width: ancho, display: "flex", alignItems: "center", gap: 0.03 * L }}>
      <span style={{ fontFamily: ANTON, fontSize: tam * L, lineHeight: 1, color: TINTA, whiteSpace: "nowrap" }}>{cifra}</span>
      <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.22, color: TINTA }}>{children}</span>
    </Bajada>
  );
};

// Algo centrado en una altura (el nombre de una barra o de una línea), que entra como una Bajada. La caja de afuera lo
// centra: Bajada usa `translate` para subir y lo suelta al terminar
const EnAltura: React.FC<{ f: number; desde: number; left: number; y: number; width?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  f,
  desde,
  left,
  y,
  width,
  style = {},
  children,
}) => {
  const { H, L } = useCaja();
  return (
    <div style={{ position: "absolute", left, top: y, width, translate: "0 -50%" }}>
      <Bajada f={f} desde={desde} L={L} H={H} style={style}>
        {children}
      </Bajada>
    </div>
  );
};

// Un punto sobre la línea, que salta al entrar
const Punto: React.FC<{ f: number; desde: number; x: number; y: number; relleno?: string }> = ({ f, desde, x, y, relleno = "#f9f7e7" }) => {
  const { L } = useCaja();
  if (f < desde) return null;
  return <circle cx={x} cy={y} r={0.011 * L * tramo(f, desde, 6, salto)} fill={relleno} stroke={TINTA} strokeWidth={0.004 * L} />;
};

// El eje de los años: la línea de base y cada año que entra en la caja
const Eje: React.FC<{ anios: number[]; X: (a: number) => number; x0: number; x1: number; y: number; k: number }> = ({ anios, X, x0, x1, y, k }) => {
  const { L } = useCaja();
  const T = useLetra();
  return (
    <g opacity={k}>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke={TINTA} strokeWidth={0.003 * L} />
      {anios
        .filter((a) => X(a) >= x0 - 1 && X(a) <= x1 + 1)
        .map((a) => (
          <g key={a}>
            <line x1={X(a)} x2={X(a)} y1={y} y2={y + 0.008 * L} stroke={TINTA} strokeWidth={0.003 * L} />
            <text x={X(a)} y={y + 0.048 * L} textAnchor="middle" fontFamily={COURIER} fontSize={T.nota * L} fill={GRIS}>
              {a}
            </text>
          </g>
        ))}
    </g>
  );
};

const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { W, H } = useCaja();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {children}
    </svg>
  );
};

// ─── 1. Hoy: menos que en 2011, y casi lo mismo que a fines de la década de 2000 (FMI) ────────────────────────────
const FUENTE_FMI = `Fuente: FMI (${FMI[0].a} a ${ULT})`;
const Hoy: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, izq, der, ancho } = useCaja();
  const T = useLetra();
  const x0 = izq + 0.04 * W;
  const x1 = der - 0.115 * W;
  const y0 = 0.475 * H;
  const y1 = 0.755 * H;
  // con "Pero", la ventana se abre de 2000 a 1980
  const kz = tramo(f, M.pero, 18, Easing.inOut(Easing.cubic));
  const a0 = ZOOM - kz * (ZOOM - FMI[0].a);
  const dom = (desde: number) => {
    const vs = FMI.filter((p) => p.a >= desde).map((p) => p.v);
    return [Math.min(...vs), Math.max(...vs)];
  };
  const [bajo0, alto0] = dom(ZOOM);
  const [bajo1, alto1] = dom(FMI[0].a);
  const bajo = bajo0 + kz * (bajo1 - bajo0);
  const alto = alto0 + kz * (alto1 - alto0);
  const lo = bajo - 0.1 * (alto - bajo);
  const hi = alto + 0.22 * (alto - bajo);
  const X = (a: number) => x0 + ((a - a0) / (ULT - a0)) * (x1 - x0);
  const Y = (v: number) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const xy = (p: Punto) => ({ x: X(p.a), y: Y(p.v) });
  const antes = camino(FMI.filter((p) => p.a <= ZOOM).map(xy));
  const reciente = camino(FMI.filter((p) => p.a >= ZOOM).map(xy));
  const kLinea = tramo(f, M.hoy, DIBUJO_HOY, suave);
  const kCaida = tramo(f, M.menos, 8, Easing.out(Easing.cubic));
  const kRegla = tramo(f, M.casi, 10, Easing.out(Easing.cubic));
  const fin = M.hoy + DIBUJO_HOY;
  const grosor = 0.009 * L;
  return (
    <>
      <Titular f={f} desde={M.menos} top={0.215 * H} cifra={variacion(VS_PICO)}>
        frente a {PICO.a}
        <div style={{ fontWeight: 400, fontSize: T.nota * L, color: GRIS }}>lo que produce cada habitante, en {ULT}</div>
      </Titular>
      <Bajada
        f={f}
        desde={M.mismo}
        L={L}
        H={H}
        style={{ position: "absolute", left: izq, top: 0.325 * H, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: 1.3, color: TINTA }}
      >
        Y casi lo mismo que en{" "}
        <Marcado f={f} desde={M.mismo + 8} L={L}>
          {PARECIDO.a}
        </Marcado>{" "}
        <span style={{ fontWeight: 400, fontSize: T.nota * L, color: GRIS }}>({variacion(PARECIDO.dif)})</span>
      </Bajada>
      <Rotulo f={f} desde={2} top={0.4 * H} texto="PBI por persona de la Argentina" nota="a precios constantes" />
      <Lienzo>
        <defs>
          <clipPath id="caja-hoy">
            <rect x={x0 - grosor} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <Eje anios={[1980, 1990, 2000, 2010, 2020]} X={X} x0={x0} x1={x1} y={y1} k={tramo(f, 2, 8, Easing.out(Easing.quad))} />
        <g clipPath="url(#caja-hoy)" fill="none" strokeLinejoin="round" strokeLinecap="round">
          {/* desde el primer cuadro, la línea en lápiz: después se entinta */}
          <path d={reciente} stroke={FANTASMA} strokeWidth={0.004 * L} opacity={0.55 * tramo(f, 3, 8, Easing.out(Easing.quad))} />
          {kz > 0 ? <path d={antes} stroke={LINEA} strokeWidth={grosor} /> : null}
          {kLinea > 0 ? <path d={reciente} stroke={LINEA} strokeWidth={grosor} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kLinea} /> : null}
        </g>
        {/* del pico a hoy: la línea punteada y lo que falta */}
        {kCaida > 0 ? (
          <g stroke={TINTA} strokeWidth={0.003 * L} fill="none">
            <line x1={X(PICO.a)} x2={X(PICO.a) + kCaida * (X(ULT) - X(PICO.a))} y1={Y(PICO.v)} y2={Y(PICO.v)} strokeDasharray={`${0.008 * L} ${0.008 * L}`} />
            {kCaida >= 1 ? (
              <>
                <line x1={X(ULT)} x2={X(ULT)} y1={Y(PICO.v)} y2={Y(HOY.v) - 0.02 * L} />
                <path d={`M${X(ULT) - 0.01 * L} ${Y(HOY.v) - 0.032 * L} L${X(ULT)} ${Y(HOY.v) - 0.016 * L} L${X(ULT) + 0.01 * L} ${Y(HOY.v) - 0.032 * L}`} />
              </>
            ) : null}
          </g>
        ) : null}
        {/* desde hoy hacia atrás, hasta el año parecido */}
        {kRegla > 0 ? (
          <line
            x1={X(ULT)}
            x2={X(ULT) - kRegla * (X(ULT) - X(PARECIDO.a))}
            y1={Y(HOY.v)}
            y2={Y(HOY.v)}
            stroke={TINTA}
            strokeWidth={0.003 * L}
            strokeDasharray={`${0.008 * L} ${0.008 * L}`}
          />
        ) : null}
        <Punto f={f} desde={M.produce} x={X(PICO.a)} y={Y(PICO.v)} />
        <Punto f={f} desde={fin} x={X(ULT)} y={Y(HOY.v)} relleno={DATINA.sol} />
        <Punto f={f} desde={M.mismo} x={X(PARECIDO.a)} y={Y(PARECIDO.v)} />
        <g fontFamily={COURIER} fontWeight={700} fontSize={T.nota * L} fill={TINTA}>
          {f >= M.produce ? (
            <text x={X(PICO.a)} y={Y(PICO.v) - 0.026 * L} textAnchor="middle">
              {PICO.a}
            </text>
          ) : null}
          {f >= fin ? (
            <text x={X(ULT) + 0.02 * L} y={Y(HOY.v) + 0.012 * L}>
              {ULT}
            </text>
          ) : null}
          {f >= M.mismo ? (
            <text x={X(PARECIDO.a) - 0.022 * L} y={Y(PARECIDO.v) - 0.012 * L} textAnchor="end">
              {PARECIDO.a}
            </text>
          ) : null}
        </g>
      </Lienzo>
    </>
  );
};

// ─── 2. El medio siglo: creció la mitad, y tres de cada cuatro años quedó debajo de alguno anterior (Maddison) ────
const FUENTE_MPD = `Fuente: Maddison Project (${DESDE} a ${MPD_ULT})`;
const DECADAS = Array.from({ length: MEDIO / 10 + 1 }, (_, i) => DESDE + 10 * i);
const Siglo: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, izq, der, ancho } = useCaja();
  const T = useLetra();
  const S = M.corteSiglo;
  const x0 = izq + 0.04 * W;
  const x1 = der - 0.1 * W;
  const y0 = 0.49 * H;
  const y1 = 0.7 * H;
  const bajo = Math.min(...ARG.map((p) => p.v));
  const alto = Math.max(...ARG.map((p) => p.v));
  const lo = bajo - 0.12 * (alto - bajo);
  const hi = alto + 0.12 * (alto - bajo);
  const X = (a: number) => x0 + ((a - DESDE) / MEDIO) * (x1 - x0);
  const Y = (v: number) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const linea = camino(ARG.map((p) => ({ x: X(p.a), y: Y(p.v) })));
  const tope = RECORD.map((p) => ({ x: X(p.a), y: Y(p.tope) }));
  const hueco = `${camino(tope)} ${[...ARG]
    .reverse()
    .map((p) => `L${X(p.a).toFixed(1)} ${Y(p.v).toFixed(1)}`)
    .join(" ")} Z`;
  const caidas = ARG.slice(1)
    .map((p, i) => (p.v < ARG[i].v ? `M${X(ARG[i].a).toFixed(1)} ${Y(ARG[i].v).toFixed(1)} L${X(p.a).toFixed(1)} ${Y(p.v).toFixed(1)}` : ""))
    .join(" ");
  const kLinea = tramo(f, S + 6, DIBUJO_SIGLO, suave);
  const kSube = tramo(f, M.mitad, 8, Easing.out(Easing.cubic));
  const kRecord = tramo(f, M.tres, DIBUJO_RECORD, suave);
  const hasta = x0 + kRecord * (x1 - x0);
  const pintados = RECORD.slice(1).filter((p) => kRecord > 0 && X(p.a) <= hasta + 0.5);
  const lado = (x1 - x0) / MEDIO;
  const grosor = 0.009 * L;
  // la montaña rusa: el carrito que recorre la vía con "Crecemos, caemos y volvemos a empezar"
  const viaje = enViaje(tramo(f, VIAJE_DESDE, VIAJE_HASTA - VIAJE_DESDE, suave));
  const i = Math.min(MEDIO - 1, Math.floor(viaje));
  const carro = { x: X(DESDE + viaje), y: Y(ARG[i].v + (viaje - i) * (ARG[i + 1].v - ARG[i].v)) };
  const giro = (Math.atan2(Y(ARG[i + 1].v) - Y(ARG[i].v), X(ARG[i + 1].a) - X(ARG[i].a)) * 180) / Math.PI;
  const kCarro = tramo(f, M.crecemos, 6, salto);
  // la cámara: se acerca en 10 cuadros y sigue al carrito sin salirse del gráfico
  const kCam = tramo(f, M.crecemos, SUBE_CAMARA, Easing.inOut(Easing.cubic));
  const Z = 1 + (ZOOM_RUSA - 1) * kCam;
  const panel = { arriba: 0.462 * H, abajo: 0.762 * H };
  const medio = (panel.arriba + panel.abajo) / 2;
  const semi = (panel.abajo - panel.arriba) / 2;
  const camX = W / 2 + kCam * (entre(carro.x, W / 2 / Z + 0.02 * W, W - W / 2 / Z - 0.02 * W) - W / 2);
  const camY = medio + kCam * (entre(carro.y - 0.01 * H, y0 - 0.02 * H + semi / Z, y1 + 0.027 * H - semi / Z) - medio);
  // los pilares de la vía, uno cada dos años, con una diagonal al pie del siguiente
  const base = y1 + 0.004 * H;
  const kPilares = tramo(f, M.crecemos, 10, Easing.out(Easing.cubic));
  const pilares = ARG.filter((_, j) => j % 2 === 0).map((p) => ({ x: X(p.a), y: base - kPilares * (base - Y(p.v)) }));
  const estructura = pilares
    .map((p, j) => `M${p.x.toFixed(1)} ${base.toFixed(1)} L${p.x.toFixed(1)} ${p.y.toFixed(1)}${j < pilares.length - 1 ? ` L${pilares[j + 1].x.toFixed(1)} ${base.toFixed(1)}` : ""}`)
    .join(" ");
  // el carrito, con los colores de la bandera: mide 0,042 L de largo antes de acercar la cámara
  const largo = 0.042 * L;
  const rueda = 0.15 * largo;
  const caja = 0.5 * largo;
  const palabras: [string, number][] = [
    ["Crecemos,", M.crecemos],
    ["caemos", M.caemos],
    ["y volvemos a empezar", M.volvemos],
  ];
  return (
    <>
      <Titular f={f} desde={M.crecio} top={0.215 * H} cifra={enteros(CRECIO)}>
        <Marcado f={f} desde={M.mitad} L={L}>
          en medio siglo
        </Marcado>
        <div style={{ fontWeight: 400, fontSize: T.nota * L, color: GRIS }}>
          lo producido por persona, de {DESDE} a {MPD_ULT}
        </div>
      </Titular>
      <Titular f={f} desde={M.tres} top={0.325 * H} tam={0.105} cifra={`${pintados.filter((p) => p.bajo).length} de ${MEDIO}`}>
        años{" "}
        <span style={{ display: "inline-block", width: 0.028 * L, height: 0.028 * L, background: DATINA.sol, verticalAlign: "-8%" }} /> debajo de alguno anterior
      </Titular>
      <Rotulo f={f} desde={S + 4} top={0.405 * H} texto="PBI por persona de la Argentina" nota="a igual poder de compra" />
      <Lienzo>
        <defs>
          <clipPath id="caja-record">
            <rect x={0} y={0} width={hasta} height={H} />
          </clipPath>
          <clipPath id="panel-rusa">
            <rect x={0} y={panel.arriba} width={W} height={panel.abajo - panel.arriba} />
          </clipPath>
          <linearGradient id="borde-rusa" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={PAPEL} stopOpacity={1} />
            <stop offset="1" stopColor={PAPEL} stopOpacity={0} />
          </linearGradient>
        </defs>
        <g clipPath={kCam > 0 ? "url(#panel-rusa)" : undefined}>
        <g transform={kCam > 0 ? `translate(${W / 2} ${medio}) scale(${Z}) translate(${-camX} ${-camY})` : undefined}>
        {kPilares > 0 ? <path d={estructura} fill="none" stroke={GRIS} strokeWidth={0.002 * L} strokeLinejoin="round" opacity={0.7} /> : null}
        <Eje anios={DECADAS} X={X} x0={x0} x1={x1} y={y1 + 0.03 * H} k={1 - kCam} />
        {/* lo que faltó cada año para llegar al más alto anterior */}
        <g clipPath="url(#caja-record)">
          <path d={hueco} fill={DATINA.sol} opacity={0.5} />
          <path
            d={camino(tope)}
            fill="none"
            stroke={TINTA}
            strokeWidth={(f >= M.volvemos ? 0.005 : 0.003) * L}
            strokeDasharray={`${0.008 * L} ${0.008 * L}`}
            opacity={f >= M.volvemos ? 1 : 0.6}
          />
        </g>
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {kLinea > 0 ? <path d={linea} stroke={LINEA} strokeWidth={grosor} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kLinea} /> : null}
          {f >= M.caemos ? <path d={caidas} stroke={TINTA} strokeWidth={grosor} opacity={tramo(f, M.caemos, 6, Easing.out(Easing.quad))} /> : null}
          {/* los durmientes de la vía */}
          {kPilares > 0 ? <path d={linea} stroke={PAPEL} strokeWidth={0.4 * grosor} strokeLinecap="butt" strokeDasharray={`${0.003 * L} ${0.009 * L}`} opacity={kPilares} /> : null}
        </g>
        {/* de dónde salió y adónde llegó */}
        {kSube > 0 ? (
          <g stroke={TINTA} strokeWidth={0.003 * L} fill="none">
            <line x1={x0} x2={x0 + kSube * (x1 + 0.03 * W - x0)} y1={Y(ARG[0].v)} y2={Y(ARG[0].v)} strokeDasharray={`${0.008 * L} ${0.008 * L}`} />
            {kSube >= 1 ? (
              <>
                <line x1={x1 + 0.03 * W} x2={x1 + 0.03 * W} y1={Y(ARG[0].v)} y2={Y(ARG_ULT.v) + 0.008 * L} />
                <path d={`M${x1 + 0.03 * W - 0.01 * L} ${Y(ARG_ULT.v) + 0.02 * L} L${x1 + 0.03 * W} ${Y(ARG_ULT.v) + 0.004 * L} L${x1 + 0.03 * W + 0.01 * L} ${Y(ARG_ULT.v) + 0.02 * L}`} />
              </>
            ) : null}
          </g>
        ) : null}
        <Punto f={f} desde={S + 6} x={X(DESDE)} y={Y(ARG[0].v)} />
        <Punto f={f} desde={S + 6 + DIBUJO_SIGLO} x={X(MPD_ULT)} y={Y(ARG_ULT.v)} />
        {/* un cuadrito por año: en sol, los que quedaron debajo de alguno anterior */}
        {pintados.map((p) => (
          <rect key={p.a} x={X(p.a) - lado / 2 + 1.5} y={y1 + 0.008 * H} width={lado - 3} height={0.014 * H} fill={p.bajo ? DATINA.sol : LINEA} />
        ))}
        {f >= M.crecemos ? (
          <g transform={`translate(${carro.x.toFixed(1)} ${carro.y.toFixed(1)}) rotate(${giro.toFixed(1)}) scale(${kCarro})`}>
            <rect x={-largo / 2} y={-2 * rueda - caja} width={largo} height={caja} rx={0.2 * caja} fill={DATINA.celeste} />
            <rect x={-largo / 2} y={-2 * rueda - (2 * caja) / 3} width={largo} height={caja / 3} fill="#ffffff" />
            <circle cx={0} cy={-2 * rueda - caja / 2} r={0.13 * caja} fill={DATINA.sol} />
            <rect x={-largo / 2} y={-2 * rueda - caja} width={largo} height={caja} rx={0.2 * caja} fill="none" stroke={TINTA} strokeWidth={0.003 * L} />
            <circle cx={-0.28 * largo} cy={-rueda} r={rueda} fill={TINTA} />
            <circle cx={0.28 * largo} cy={-rueda} r={rueda} fill={TINTA} />
          </g>
        ) : null}
        </g>
        </g>
        {/* los bordes del recuadro, esfumados, mientras la cámara está cerca */}
        {kCam > 0 ? (
          <g opacity={kCam}>
            <rect x={0} y={panel.arriba - 1} width={W} height={0.014 * H} fill="url(#borde-rusa)" />
            <rect x={0} y={panel.abajo - 0.014 * H + 1} width={W} height={0.014 * H} fill="url(#borde-rusa)" transform={`rotate(180 ${W / 2} ${panel.abajo - 0.007 * H + 1})`} />
          </g>
        ) : null}
      </Lienzo>
      <div style={{ position: "absolute", left: izq, top: y1 + 0.066 * H, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.034 * L, color: TINTA, whiteSpace: "nowrap" }}>
        {palabras.map(([texto, t]) => (
          <Bajada key={texto} f={f} desde={t} L={L} H={H} style={{ display: "inline-block", marginRight: 0.004 * L }}>
            <Marcado f={f} desde={t + 4} L={L}>
              {texto}
            </Marcado>
          </Bajada>
        ))}
      </div>
    </>
  );
};

// ─── 3. Sudamérica: lo que creció cada país en ese medio siglo (Maddison) ─────────────────────────────────────────
// Sin la aclaración "Sin Guyana ni Surinam": el autor pidió sacarla (16/12/2026). Qué países entran va en la descripción
const FUENTE_REGION = FUENTE_MPD;
const Region: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, fps, izq, der } = useCaja();
  const T = useLetra();
  const S = M.corteRegion;
  const arriba = 0.285 * H;
  const fila = (pisoFuente(FUENTE_REGION, W, H) - arriba) / PAISES.length;
  const cero = izq + 0.235 * W;
  const escala = (der - 0.17 * W - cero) / Math.max(...PAISES.map((p) => p.crecio));
  const alto = 0.024 * H;
  return (
    <>
      <Rotulo f={f} desde={S + 4} top={0.215 * H} texto="Cuánto creció el PBI por persona" nota={`de ${DESDE} a ${MPD_ULT}, a igual poder de compra`} />
      <div style={{ position: "absolute", left: cero - 0.0015 * L, top: arriba, width: 0.003 * L, height: fila * PAISES.length, background: TINTA, opacity: tramo(f, S + 4, 8, Easing.out(Easing.quad)) }} />
      {PAISES.map((p, i) => {
        const t = S + BARRAS_DESDE + ESCALON_BARRAS * i;
        const largo = Math.abs(p.crecio) * escala * barraQueCrece(f, t, fps);
        const esArg = p.codigo === "ARG";
        const nombre = (
          <span style={{ fontFamily: COURIER, fontWeight: esArg ? 700 : 400, fontSize: T.nombre * L, color: TINTA, whiteSpace: "nowrap" }}>
            {esArg ? (
              <Marcado f={f} desde={M.mayor} L={L}>
                {p.nombre}
              </Marcado>
            ) : (
              p.nombre
            )}
          </span>
        );
        const valor = <span style={{ fontFamily: ANTON, fontSize: T.cifraChica * L, lineHeight: 1, color: TINTA, whiteSpace: "nowrap", display: "block" }}>{enteros(p.crecio)}</span>;
        const medio = arriba + fila * (i + 0.5);
        return (
          <React.Fragment key={p.codigo}>
            <div
              style={{
                position: "absolute",
                left: p.crecio < 0 ? cero - largo : cero,
                top: medio - alto / 2,
                width: largo,
                height: alto,
                background: esArg ? LINEA : BARRA_GRIS,
              }}
            />
            {p.crecio < 0 ? (
              // el que cayó: el nombre y la cifra del otro lado del cero
              <EnAltura f={f} desde={t + VALOR_BARRA} left={cero + 0.014 * W} y={medio} style={{ display: "flex", alignItems: "center", gap: 0.02 * L }}>
                {nombre}
                {valor}
              </EnAltura>
            ) : (
              <>
                <EnAltura f={f} desde={t} left={izq} y={medio} width={cero - 0.014 * W - izq} style={{ textAlign: "right" }}>
                  {nombre}
                </EnAltura>
                <EnAltura f={f} desde={t + VALOR_BARRA} left={cero + p.crecio * escala + 0.012 * W} y={medio}>
                  {valor}
                </EnAltura>
              </>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ─── 4. Chile y Uruguay, que estaban atrás, hoy nos superan (Maddison) ────────────────────────────────────────────
const Cruce: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, izq } = useCaja();
  const T = useLetra();
  const S = M.corteCruce;
  const x0 = izq + 0.04 * W;
  const x1 = x0 + 0.53 * W;
  const y0 = 0.33 * H;
  const y1 = 0.73 * H;
  const series = [
    ...PASARON.map((p, i) => ({ ...p, color: i ? GRIS : TINTA, grosor: 0.005, trazo: i ? `${0.014 * L} ${0.01 * L}` : undefined, marca: true })),
    { codigo: "ARG", nombre: D.paises.ARG, serie: ARG, color: LINEA, grosor: 0.009, trazo: undefined, marca: false },
  ];
  const todos = series.flatMap((s) => s.serie.map((p) => p.v));
  const bajo = Math.min(...todos);
  const alto = Math.max(...todos);
  const lo = bajo - 0.06 * (alto - bajo);
  const hi = alto + 0.06 * (alto - bajo);
  const X = (a: number) => x0 + ((a - DESDE) / MEDIO) * (x1 - x0);
  const Y = (v: number) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const kLinea = tramo(f, S + 6, DIBUJO_CRUCE, suave);
  // los nombres, al final de cada línea y sin pisarse
  const separa = 1.3 * T.nombre * L;
  const nombres = series
    .map((s) => ({ ...s, y: Y(s.serie[s.serie.length - 1].v) }))
    .sort((a, b) => a.y - b.y)
    .reduce<(typeof series[number] & { y: number })[]>((o, s) => {
      o.push({ ...s, y: o.length ? Math.max(s.y, o[o.length - 1].y + separa) : s.y });
      return o;
    }, []);
  return (
    <>
      <Rotulo f={f} desde={S + 4} top={0.215 * H} texto="PBI por persona" nota={`en dólares de 2011 a igual poder de compra, de ${DESDE} a ${MPD_ULT}`} />
      <Lienzo>
        <defs>
          <clipPath id="caja-cruce">
            <rect x={0} y={0} width={x0 + kLinea * (x1 - x0) + 0.006 * L} height={H} />
          </clipPath>
        </defs>
        <Eje anios={DECADAS} X={X} x0={x0} x1={x1} y={y1} k={tramo(f, S + 2, 8, Easing.out(Easing.quad))} />
        <g clipPath="url(#caja-cruce)" fill="none" strokeLinejoin="round" strokeLinecap="round">
          {series.map((s) => (
            <path key={s.codigo} d={camino(s.serie.map((p) => ({ x: X(p.a), y: Y(p.v) })))} stroke={s.color} strokeWidth={s.grosor * L} strokeDasharray={s.trazo} />
          ))}
        </g>
        {series.map((s) => (
          <React.Fragment key={s.codigo}>
            <Punto f={f} desde={S + 6} x={X(DESDE)} y={Y(s.serie[0].v)} />
            <Punto f={f} desde={S + 6 + DIBUJO_CRUCE} x={X(MPD_ULT)} y={Y(s.serie[s.serie.length - 1].v)} />
          </React.Fragment>
        ))}
      </Lienzo>
      {nombres.map((s) => (
        <EnAltura
          key={s.codigo}
          f={f}
          desde={M.atras}
          left={x1 + 0.022 * W}
          y={s.y}
          style={{ fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, color: s.codigo === "ARG" ? LINEA : TINTA, whiteSpace: "nowrap" }}
        >
          {s.marca ? (
            <Marcado f={f} desde={M.hoyNos} L={L}>
              {s.nombre}
            </Marcado>
          ) : (
            s.nombre
          )}
        </EnAltura>
      ))}
    </>
  );
};

// El contador de años (pedido del autor del 16/12/2026): un cuentakilómetros de cuatro cifras que acompaña la punta de
// la línea punteada. Cada rueda gira mientras las de su derecha pasan del 9 al 0, como en uno de verdad. `valor` es el
// año con decimales. Es un año, no una cifra de los datos: va sin punto de miles, como en el eje
const Cuentakm: React.FC<{ valor: number; x: number; y: number; k: number }> = ({ valor, x, y, k }) => {
  const { L } = useCaja();
  const T = useLetra();
  const ancho = 0.031 * L;
  const alto = 0.05 * L;
  const hueco = 0.004 * L;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -100%", display: "flex", gap: hueco, opacity: k, scale: String(0.8 + 0.2 * k) }}>
      {[1000, 100, 10, 1].map((base) => {
        const cifra = Math.floor(valor / base) % 10;
        const gira = Math.max(0, (valor % base) - (base - 1));
        return (
          <div key={base} style={{ width: ancho, height: alto, overflow: "hidden", background: TINTA, borderRadius: 0.004 * L }}>
            <div style={{ translate: `0 ${-gira * alto}px`, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, lineHeight: `${alto}px`, color: PAPEL, textAlign: "center" }}>
              <div style={{ height: alto }}>{cifra}</div>
              <div style={{ height: alto }}>{(cifra + 1) % 10}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── 5. Entonces: a este ritmo, duplicar llevaría más de ochenta años (Maddison) ──────────────────────────────────
const Entonces: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, izq, der, bajoPregunta } = useCaja();
  const T = useLetra();
  const S = M.corteEntonces;
  const x0 = izq + 0.04 * W;
  const x1 = der - 0.1 * W;
  const y0 = 0.51 * H;
  const y1 = 0.755 * H;
  const fin = MPD_ULT + DUPLICAR;
  const doble = 2 * ARG_ULT.v;
  const lo = Math.min(...ARG.map((p) => p.v)) * 0.8;
  const hi = doble * 1.1;
  const X = (a: number) => x0 + ((a - DESDE) / (fin - DESDE)) * (x1 - x0);
  const Y = (v: number) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);
  const linea = camino(ARG.map((p) => ({ x: X(p.a), y: Y(p.v) })));
  const pasos = 40;
  const futuro = camino(Array.from({ length: pasos + 1 }, (_, i) => ({ x: X(MPD_ULT + (DUPLICAR * i) / pasos), y: Y(ARG_ULT.v * (1 + ANUAL) ** ((DUPLICAR * i) / pasos)) })));
  const kLinea = tramo(f, S + 4, 14, suave);
  const kFuturo = tramo(f, M.ritmo, M.ochenta - M.ritmo - 4, suave);
  const kDoble = tramo(f, M.duplicar, 10, Easing.out(Easing.cubic));
  // el año que corre sobre la punta de la línea punteada, de 2022 al año en que se duplicaría
  const corre = kFuturo * ANIOS_DOBLE;
  const punta = { x: X(MPD_ULT + kFuturo * DUPLICAR), y: Y(ARG_ULT.v * (1 + ANUAL) ** (kFuturo * DUPLICAR)) };
  const mitadContador = (4 * 0.031 * L + 3 * 0.004 * L) / 2;
  return (
    <>
      <Bajada f={f} desde={S + 2} L={L} H={H} style={{ position: "absolute", left: izq, top: bajoPregunta + 0.012 * H, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, color: LINEA }}>
        Entonces
      </Bajada>
      <Bajada f={f} desde={M.ritmo} L={L} H={H} style={{ position: "absolute", left: izq, top: bajoPregunta + 0.045 * H, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, color: TINTA, whiteSpace: "nowrap" }}>
        A este ritmo:{" "}
        <Marcado f={f} desde={M.ritmo + 6} L={L}>
          {variacion(ANUAL * 100)} por año
        </Marcado>
      </Bajada>
      <Titular f={f} desde={M.ochenta} top={0.298 * H} cifra={n0(ANIOS_DOBLE)}>
        años para duplicar lo de {MPD_ULT}
        <div style={{ fontWeight: 400, fontSize: T.nota * L, color: GRIS }}>
          al ritmo de {DESDE} a {MPD_ULT}
        </div>
      </Titular>
      <Rotulo f={f} desde={S + 4} top={0.415 * H} texto="PBI por persona de la Argentina" nota="a igual poder de compra" />
      <Lienzo>
        <defs>
          <clipPath id="caja-futuro">
            <rect x={X(MPD_ULT)} y={0} width={kFuturo * (x1 - X(MPD_ULT)) + 0.004 * L} height={H} />
          </clipPath>
        </defs>
        <Eje anios={[DESDE, MPD_ULT, ANIO_DOBLE]} X={X} x0={x0} x1={x1} y={y1} k={tramo(f, S + 2, 8, Easing.out(Easing.quad))} />
        {kDoble > 0 ? (
          <line x1={x0} x2={x0 + kDoble * (x1 - x0)} y1={Y(doble)} y2={Y(doble)} stroke={TINTA} strokeWidth={0.003 * L} strokeDasharray={`${0.008 * L} ${0.008 * L}`} />
        ) : null}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round" stroke={LINEA} strokeWidth={0.009 * L}>
          {kLinea > 0 ? <path d={linea} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kLinea} /> : null}
          <g clipPath="url(#caja-futuro)">
            <path d={futuro} strokeWidth={0.007 * L} strokeDasharray={`${0.006 * L} ${0.018 * L}`} />
          </g>
        </g>
        <Punto f={f} desde={S + 18} x={X(MPD_ULT)} y={Y(ARG_ULT.v)} />
        <Punto f={f} desde={M.ochenta} x={X(fin)} y={Y(doble)} relleno={DATINA.sol} />
      </Lienzo>
      <Bajada f={f} desde={M.duplicar} L={L} H={H} style={{ position: "absolute", left: x0, top: Y(doble) - 0.036 * H, fontFamily: COURIER, fontWeight: 700, fontSize: T.nota * L, color: TINTA, whiteSpace: "nowrap" }}>
        el doble de {MPD_ULT}
      </Bajada>
      {f >= M.ritmo ? <Cuentakm valor={MPD_ULT + corre} x={Math.min(punta.x, der - mitadContador)} y={punta.y - 0.014 * H} k={tramo(f, M.ritmo, 6, Easing.out(Easing.cubic))} /> : null}
    </>
  );
};

// ─── 6. ¿Qué creés que nos frena? ─────────────────────────────────────────────────────────────────────────────────
const Cierre: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, izq, der, ancho } = useCaja();
  const T = useLetra();
  const S = M.corteCierre;
  const y0 = 0.56 * H;
  const y1 = 0.76 * H;
  const bajo = Math.min(...ARG.map((p) => p.v));
  const alto = Math.max(...ARG.map((p) => p.v));
  const linea = camino(ARG.map((p) => ({ x: izq + ((p.a - DESDE) / MEDIO) * (der - izq), y: y1 - ((p.v - bajo) / (alto - bajo)) * (y1 - y0) })));
  return (
    <>
      <Lienzo>
        <path d={linea} fill="none" stroke={DATINA.celeste} strokeWidth={0.012 * L} strokeLinejoin="round" strokeLinecap="round" opacity={0.45} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tramo(f, S + 2, 20, suave)} />
      </Lienzo>
      <div style={{ position: "absolute", left: izq, top: 0.25 * H, width: ancho, fontFamily: PLAYFAIR, fontStyle: "italic", fontWeight: 800, fontSize: 0.092 * L, lineHeight: 1.1, color: TINTA }}>
        {COMENTARIOS.split(" ").map((p, i) => (
          <React.Fragment key={i}>
            {i ? " " : null}
            <Palabra f={f} desde={M.palabrasCierre[i]} L={L}>
              {p}
            </Palabra>
          </React.Fragment>
        ))}
      </div>
      <Bajada f={f} desde={M.leemos} L={L} H={H} style={{ position: "absolute", left: izq, top: 0.4 * H, width: W - izq, fontFamily: COURIER, fontWeight: 700, fontSize: T.nombre * L, color: TINTA }}>
        <Marcado f={f} desde={M.leemos + 6} L={L}>
          {fraseDe("cierre.leemos")}
        </Marcado>
      </Bajada>
    </>
  );
};

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
const Escena: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  const [escena, desde, fuente] =
    frame < M.corteSiglo
      ? ([<Hoy key="hoy" f={f} />, 0, FUENTE_FMI] as const)
      : frame < M.corteRegion
        ? ([<Siglo key="siglo" f={f} />, M.corteSiglo, FUENTE_MPD] as const)
        : frame < M.corteCruce
          ? ([<Region key="region" f={f} />, M.corteRegion, FUENTE_REGION] as const)
          : frame < M.corteEntonces
            ? ([<Cruce key="cruce" f={f} />, M.corteCruce, FUENTE_MPD] as const)
            : frame < M.corteCierre
              ? ([<Entonces key="entonces" f={f} />, M.corteEntonces, FUENTE_MPD] as const)
              : ([<Cierre key="cierre" f={f} />, M.corteCierre, null] as const);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {desde ? (
        <Asienta f={f} desde={desde}>
          {escena}
        </Asienta>
      ) : (
        escena
      )}
      {fuente ? <FuenteAbajo f={f} desde={desde + 6} texto={fuente} /> : null}
      {/* la pregunta, en su hoja, todo el video */}
      <EncabezadoAnimado f={f} desde={M.palabras[0]} pregunta={PREGUNTA} papel tiempos={M.palabras} tamano={TAMANO_PREGUNTA} />
      <FirmaDatina zonaSegura />
      <Sequence from={M.datina} durationInFrames={Math.max(1, durationInFrames - M.datina)} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};

// Los sonidos: la tecla en cada palabra de las preguntas, el papel en cada corte, el lápiz con cada línea, la marimba
// con cada cifra grande y el tic con lo que entra de a uno
const marimba = (desde: number): Efecto => ({ archivo: "caja-dato", desde, volumen: 0.35 });
const tic = (desde: number, volumen = 0.3): Efecto => ({ archivo: "tick-dato", desde, volumen });
const papel = (desde: number): Efecto => ({ archivo: "papel", desde, volumen: 0.3 });
const lapiz = (desde: number): Efecto => ({ archivo: "lapiz", desde, volumen: 0.2 });
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabras),
  lapiz(M.hoy),
  tic(M.produce),
  marimba(M.menos),
  lapiz(M.casi),
  tic(M.mismo),
  { archivo: "whoosh-camara", desde: M.pero, volumen: 0.25 },
  papel(M.corteSiglo),
  lapiz(M.corteSiglo + 6),
  marimba(M.crecio),
  tic(M.mitad),
  lapiz(M.tres),
  { archivo: "whoosh-camara", desde: M.crecemos, volumen: 0.3 },
  tic(M.caemos),
  tic(M.volvemos),
  papel(M.corteRegion),
  marimba(M.mayor),
  papel(M.corteCruce),
  lapiz(M.corteCruce + 6),
  tic(M.atras),
  marimba(M.hoyNos),
  papel(M.corteEntonces),
  lapiz(M.ritmo),
  // el contador de años, que suena como una máquina de escribir mientras corre
  ...tecleo(Array.from({ length: Math.floor((M.ochenta - M.ritmo - 12) / 5) }, (_, i) => M.ritmo + 8 + 5 * i)).map((e) => ({ ...e, volumen: 0.12 })),
  tic(M.duplicar),
  marimba(M.ochenta),
  papel(M.corteCierre),
  ...tecleo(M.palabrasCierre.slice(1)).map((e) => ({ ...e, volumen: 0.2 })),
  tic(M.leemos),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const PbiEstancamiento: React.FC<{ musica?: IdMusica | null; marcas?: Marcas; letra?: Letra }> = ({ musica = null, letra = "b" }) => (
  <AbsoluteFill>
    <ConLetra letra={letra}>
      <Escena />
    </ConLetra>
    <SonidoVox archivo={VOZ.archivo} voz={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
