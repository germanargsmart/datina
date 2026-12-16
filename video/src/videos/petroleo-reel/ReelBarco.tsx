// Reel del petróleo: "¿Quién compra el petróleo argentino?" (17 de diciembre de 2026).
// Pedido del autor: el video del petróleo en el formato de los últimos reels cortos (una sola tesis, título grande con
// una pregunta de gancho), sin la imagen satelital de la Argentina y con animaciones, "con el barco yendo de Argentina
// hacia dónde va, lo que exportamos". Los tres videos anteriores del petróleo quedan como estaban.
// Segunda versión, del mismo día: la portada empieza con una gota de petróleo que revienta, la pregunta es la de quién
// compra, la serie va desde el primer año de la tabla hasta lo que va del año en curso, se nombra a Neuquén y el cierre
// es más corto.
// Tercera versión, del mismo día: se suman los años en que se importó más de lo que se exportó y la línea de la
// producción, Neuquén está hecho de la foto de sus bardas (como en el video de las preguntas) y se fueron la línea de
// Neuquén a Bahía Blanca y la flecha a Chile, que al autor no le gustaron. La voz ya no dice los kilómetros: el barco
// viaja mientras nombra al comprador.
//
// Las escenas:
//   1. Portada: la gota cae hacia la pantalla, revienta y la cubre, y de ahí sale la pregunta, en claro. Después el
//      petróleo escurre y queda la pregunta en tinta sobre el papel, con el petrolero en collage (el recorte del
//      Standard Arrow, de licencias.ts) sobre un mar de papel.
//   2. El monto: lo exportado en lo que va del año, enorme, y una barra por año. La última, rayada, es el año sin
//      terminar, que ya pasa al último año completo.
//   3. Antes: el saldo de combustibles de cada año, hacia arriba cuando se exportó más y hacia abajo cuando se importó
//      más, y encima la línea de la producción de petróleo.
//   4. El mapa: muy de cerca, Neuquén hecho de foto con su parte de lo exportado en combustibles y energía. La cámara
//      va a Bahía Blanca, el barco zarpa y lo sigue hasta Houston mientras corren los kilómetros. Al llegar se aleja:
//      Estados Unidos en sol con su parte de los dólares. Después Chile, en azul, y diez monedas.
// El sistema visual es el de los reels del PBI (../pbi-reels/sistema.tsx, sin tocarlo). Van con el cuadro real, y no en
// las 24 poses de los reels, la cámara del mapa y el viaje del barco (un paneo continuo de mapa, estilo/01-base.md) y la
// gota de la portada, que el autor pidió "de cine": un líquido en poses se ve entrecortado.
// La voz no está grabada: los momentos salen de unos tiempos de borrador (scripts/guion-voz-petroleo-reel.mjs).
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
} from "remotion";
import { geoArea, geoCentroid, geoMercator, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { credito, IMAGENES } from "../../estilo/licencias";
import { n0, pct, variacion } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import { type VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { BarcoCollage } from "../petroleo-viaje/collage";
import guion from "../../datos/petroleo-reel-voz.json";
import tiempos from "../../datos/petroleo-reel-40s-grave-palabras-final.json";
import {
  ANIO,
  BALANZA,
  BARCO,
  DE_10,
  DESDE,
  EN_MAPA,
  NEUQUEN,
  NEUQUEN_FORMA,
  OTROS,
  PAISES,
  PARCIAL,
  PRIMERO,
  PRODUCCION,
  SEGUNDO,
  SERIE,
  SUMA,
  ULT,
} from "./datos";
import {
  CierrePregunta,
  CierreReel,
  clamp,
  duracionReel,
  Encabezado,
  ENTRA_PEDIDO,
  Entra,
  entre,
  FirmaReel,
  FondoReel,
  FuenteReel,
  golpe,
  letra,
  REEL,
  type Renglon,
  Resalte,
  sale,
  SonidoReel,
  suave,
  tramo,
  useReel,
} from "../pbi-reels/sistema";

// Con la voz grabada: archivo "voz/petroleo-reel-40s-grave-final.wav" y sus tiempos de verdad
const VOZ: { archivo: string | null; palabras: VozEditada } = {
  archivo: "voz/petroleo-reel-40s-grave-final.wav",
  palabras: tiempos as VozEditada,
};

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
const PROD_DICHO = `${Math.round(PRODUCCION.pct)}%`;
const SALDO = new Map(BALANZA.serie.map((s) => [s.anio, s.saldo]));
const importoMas = (anio: number) => (SALDO.get(anio) ?? 0) < 0;
if (
  !fraseDe("monto.total").includes(`En ${PARCIAL.anio}, el crudo`) ||
  !fraseDe("monto.total").includes(`superó a todo ${ULT.anio}`) ||
  PARCIAL.musd <= ULT.musd ||
  !fraseDe("saldo.antes").includes(
    `De ${BALANZA.desde} a ${BALANZA.hasta} las importaciones`,
  ) ||
  !fraseDe("saldo.antes").includes(`salvo ${BALANZA.salvo[0]}`) ||
  BALANZA.salvo.length !== 1 ||
  BALANZA.serie.some(
    (s) =>
      importoMas(s.anio) !==
      (s.anio >= BALANZA.desde &&
        s.anio <= BALANZA.hasta &&
        s.anio !== BALANZA.salvo[0]),
  ) ||
  BALANZA.serie.some((s) => Math.abs(s.expo - s.impo - s.saldo) > 0.2) ||
  !fraseDe("monto.produccion").includes(
    `Desde ${PRODUCCION.piso}, la producción de petróleo creció ${PROD_DICHO}`,
  ) ||
  !fraseDe("neuquen.origen").includes("Neuquén") ||
  !fraseDe("neuquen.origen").includes("Más de la mitad") ||
  NEUQUEN.pct <= 50 ||
  NEUQUEN.anio !== ANIO ||
  !fraseDe("barco.comprador").includes(PRIMERO.nombre) ||
  !fraseDe("barco.comprador").includes(String(ANIO)) ||
  !fraseDe("chile.tercio").includes(SEGUNDO.nombre) ||
  SEGUNDO.pct < 30 ||
  SEGUNDO.pct >= 100 / 3 ||
  !fraseDe("chile.suma").includes("9 de cada 10") ||
  DE_10.primero + DE_10.segundo !== 9 ||
  fraseDe("cierre.pregunta") !==
    `${guion.cierre.antes} ${guion.cierre.pregunta.replace("¿P", "¿p")}`
) {
  throw new Error(
    "La voz del reel del petróleo dice otra cosa que los datos: node scripts/guion-voz-petroleo-reel.mjs",
  );
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(
  guion.frases,
  VOZ.palabras,
  "guiones/petroleo-reel-voz.md",
);
const M = {
  de: cue("saldo.antes", "De"),
  importamos: cue("saldo.antes", "importaciones"),
  salvo: cue("saldo.antes", "salvo"),
  la: cue("monto.produccion", "Desde"),
  crecio: cue("monto.produccion", "creció"),
  enCrudo: cue("monto.total", "En"),
  supero: cue("monto.total", "superó"),
  mas: cue("neuquen.origen", "Más"),
  enAnio: cue("barco.comprador", "En"),
  estados: cue("barco.comprador", "Estados"),
  casi: cue("chile.tercio", "Casi"),
  entre: cue("chile.suma", "Juntos,"),
  de10: cue("chile.suma", "9"),
  pregunta: cue("cierre.pregunta", "Con"),
  leemos: cue("cierre.leemos", "Te"),
  datina: cue("cierre.datina", "Datina."),
};
const CORTE = M.de - 6; // de la portada al gráfico
const CRUDO = M.enCrudo - 2; // el gráfico pasa a mostrar el crudo
const CORTE_MAPA = M.mas - 6;
const ACERCA = M.enAnio - 6; // la cámara va de Neuquén a Bahía Blanca
const ZARPA = ACERCA + 30;
const LLEGA = M.casi - 12;
const CORTE_CIERRE = M.pregunta - 8;
const OUTRO = M.datina;

// La gota de la portada, en cuadros
const GOTA = {
  impacto: 12,
  titulo: 26,
  cubre: 32,
  escurre: 64,
  escurrido: 86,
  x: 540,
  y: 860,
  radio: 190,
};

enOrden([
  GOTA.escurrido,
  CORTE,
  M.importamos,
  M.salvo,
  M.la,
  M.crecio,
  CRUDO,
  M.supero,
  CORTE_MAPA,
  ACERCA,
  ZARPA,
  M.estados,
  LLEGA,
  M.casi,
  M.entre,
  M.de10,
  CORTE_CIERRE,
  M.pregunta,
  M.leemos,
  OUTRO,
]);
if (CORTE - GOTA.escurrido < 12)
  throw new Error("La portada en claro dura menos de 0,4 s después de la gota");
if (M.la - (M.importamos + 12) < 36)
  throw new Error(
    "Los años en que se importó más no se ven enteros 1,2 s antes de la producción",
  );
if (CRUDO - (M.crecio + 16) < 36)
  throw new Error("La producción no se ve entera 1,2 s antes del crudo");
if (CORTE_MAPA - (M.supero + 18) < 36)
  throw new Error(
    "El crudo del año en curso no se ve entero 1,2 s antes del mapa",
  );
if (ACERCA - (M.mas + 16) < 36)
  throw new Error(
    "Neuquén y su parte no se ven enteros 1,2 s antes de ir al puerto",
  );
if (LLEGA - ZARPA < 80)
  throw new Error(
    "El viaje del barco dura menos de 2,7 s: no se llega a seguir",
  );
if (M.entre - LLEGA < 36)
  throw new Error(
    "Los kilómetros del viaje entero y la parte del primer comprador no se ven 1,2 s",
  );
if (M.entre - (M.casi + 14) < 36)
  throw new Error("La parte de Chile no se ve entera 1,2 s");
if (CORTE_CIERRE - (M.de10 + 20) < 36)
  throw new Error("Las diez monedas no se ven enteras 1,2 s antes del cierre");
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 36)
  throw new Error(
    "El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol",
  );

export const DURACION_REEL_PETROLEO = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelPetroleo: Marcas = {
  escenas: [
    0,
    CORTE,
    M.salvo + 12,
    M.crecio + 18,
    M.supero + 20,
    CORTE_MAPA,
    M.mas + 20,
    ZARPA + 6,
    Math.round((ZARPA + LLEGA) / 2),
    LLEGA + 4,
    M.casi + 16,
    M.de10 + 24,
    CORTE_CIERRE,
  ],
  cierre: OUTRO,
};

// ─── El mar ─────────────────────────────────────────────────────────────────────────────────────────────────────
const MAR = REEL.celesteSuave;
const TAU = 2 * Math.PI;
// Una franja de mar: el filo de arriba es una ola que avanza, y baja hasta `fondo`
const ola = (
  W: number,
  y: number,
  amp: number,
  largo: number,
  fase: number,
) => {
  const pts: string[] = [];
  const pasos = 54;
  for (let i = 0; i <= pasos; i++) {
    const x = (i / pasos) * W;
    pts.push(
      `${x.toFixed(1)} ${(y + amp * Math.sin((x / largo) * TAU + fase) + 0.38 * amp * Math.sin((x / (largo * 0.41)) * TAU + fase * 1.7)).toFixed(1)}`,
    );
  }
  return pts;
};
const franja = (
  W: number,
  y: number,
  amp: number,
  largo: number,
  fase: number,
  fondo: number,
) => `M0 ${fondo} L${ola(W, y, amp, largo, fase).join(" L")} L${W} ${fondo} Z`;
const filo = (W: number, y: number, amp: number, largo: number, fase: number) =>
  `M${ola(W, y, amp, largo, fase).join(" L")}`;

// ─── 1. La portada ──────────────────────────────────────────────────────────────────────────────────────────────
// La pregunta elegida y las otras dos que se pensaron: `portada` las muestra para comparar (solo cambia el titular)
export type VariantePortada = "quien" | "adonde" | "exportamos";
const PORTADAS: Record<
  VariantePortada,
  { titulo: string; tamano: number; renglones: Renglon[] }
> = {
  quien: {
    titulo: guion.titulo,
    tamano: 112,
    renglones: [
      { texto: "¿Quién compra" },
      { texto: "el petróleo", resalte: true },
      { texto: "argentino?", color: REEL.azul },
    ],
  },
  adonde: {
    titulo: guion.otrasPortadas[0],
    tamano: 116,
    renglones: [
      { texto: "¿Adónde va" },
      { texto: "el petróleo", resalte: true },
      { texto: "que exporta" },
      { texto: "la Argentina?", color: REEL.azul },
    ],
  },
  exportamos: {
    titulo: guion.otrasPortadas[1],
    tamano: 96,
    renglones: [
      { texto: "¿Adónde va" },
      { texto: "el petróleo", resalte: true },
      { texto: "que exportamos?", color: REEL.azul },
    ],
  },
};
for (const p of Object.values(PORTADAS)) {
  if (p.renglones.map((x) => x.texto).join(" ") !== p.titulo)
    throw new Error(`La portada no dice el título del guion: ${p.titulo}`);
}

// La gota (pedido del autor del 17 de diciembre de 2026, "a otro nivel, de cine"). Todo dibujado, sin filmación:
// - la gota viene hacia la pantalla con su brillo, su reflejo cálido y una estela,
// - al chocar revienta: una masa que crece, dedos que se adelantan y gotas que salen despedidas y caen. Un filtro las
//   funde entre sí como un líquido (desenfoque y umbral) y les pone brillo en los bordes (luz especular),
// - cubierta la pantalla, una luz barre el petróleo y sale la pregunta,
// - y escurre hacia abajo dejando hilos que tardan en caer, como algo espeso.
const ACEITE = "#0b0c0e";
const DEDOS = Array.from({ length: 26 }, (_, i) => ({
  angulo: ((i + random(`dedo-a-${i}`) * 0.7) / 26) * TAU,
  velocidad: 0.1 + random(`dedo-v-${i}`) * 0.34,
  radio: 62 + random(`dedo-r-${i}`) * 72,
}));
const SALPICADURAS = Array.from({ length: 46 }, (_, i) => ({
  angulo: random(`gota-a-${i}`) * TAU,
  lejos: 0.55 + random(`gota-l-${i}`) * 0.85,
  radio: 10 + random(`gota-r-${i}`) * 26,
  peso: 0.5 + random(`gota-p-${i}`),
}));
const HILOS = Array.from({ length: 9 }, (_, i) => ({
  x: (i + 0.15 + random(`hilo-x-${i}`) * 0.7) / 9,
  largo: 170 + random(`hilo-l-${i}`) * 330,
  ancho: 20 + random(`hilo-w-${i}`) * 34,
}));
const FORMA_GOTA =
  "M0 -2.5 C0.22 -1.6 1 -0.8 1 0 A1 1 0 1 1 -1 0 C-1 -0.8 -0.22 -1.6 0 -2.5 Z";

const TituloPortada: React.FC<{
  f: number;
  variante: VariantePortada;
  claro: boolean;
  desde: number;
}> = ({ f, variante, claro, desde }) => {
  const { u } = useReel();
  const p = PORTADAS[variante];
  return (
    <>
      <div
        style={{
          ...letra(46 * u, 900, 86),
          color: claro ? REEL.celeste : REEL.azul,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          marginBottom: 22 * u,
        }}
      >
        Comercio exterior
      </div>
      <div
        style={{
          ...letra(p.tamano * u, 900, 72),
          lineHeight: 0.97,
          textTransform: "uppercase",
          letterSpacing: "-0.005em",
        }}
      >
        {p.renglones.map((r, i) => (
          <div
            key={i}
            style={{
              color: r.resalte
                ? REEL.tinta
                : claro
                  ? r.color
                    ? REEL.celeste
                    : REEL.fondo
                  : (r.color ?? REEL.tinta),
              whiteSpace: "nowrap",
            }}
          >
            {r.resalte ? (
              <Resalte k={tramo(f, desde, 8, suave)}>{r.texto}</Resalte>
            ) : (
              r.texto
            )}
          </div>
        ))}
      </div>
      <div
        style={{
          ...letra(40 * u, 560),
          color: claro ? "rgba(246,244,238,0.86)" : REEL.grafito,
          marginTop: 34 * u,
          lineHeight: 1.15,
        }}
      >
        {guion.bajada}
      </div>
    </>
  );
};

const Portada: React.FC<{
  f: number;
  frame: number;
  variante: VariantePortada;
}> = ({ f, frame, variante }) => {
  const { u, W, H, izq, ancho } = useReel();
  const k = tramo(f, CORTE, 7, suave);
  if (k >= 1) return null;
  // el mar y el barco, en las poses de los reels: avanzan parejo, como el empuje lento de estilo/02-movimiento.md
  const t = f / 30;
  const acerca = 1 + 0.02 * interpolate(f, [0, CORTE], [0, 1], clamp);
  const x =
    interpolate(f, [0, CORTE + 10], [400, 640], {
      extrapolateLeft: "clamp",
      extrapolateRight: "extend",
    }) * u;
  const flota = 1282 * u;

  // la gota cae acelerando y se agranda, como si viniera hacia la pantalla
  const cae = interpolate(frame, [0, GOTA.impacto], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const gx = GOTA.x * u;
  const gy = entre(140, GOTA.y, cae) * u;
  const gr = GOTA.radio * entre(0.5, 1.3, cae) * u;
  // revienta
  const te = frame - GOTA.impacto;
  const kr = interpolate(frame, [GOTA.impacto, GOTA.cubre], [0, 1], clamp);
  // crece parejo y se acelera un poco: así se llega a ver el borde con sus dedos antes de que tape todo
  const crece = (v: number) => v * (0.6 + 0.4 * v);
  const masa = entre(GOTA.radio * 1.25, 1560, crece(kr)) * u;
  const frente =
    entre(GOTA.radio * 1.25, 1560, crece(Math.min(1, kr * 1.25))) * u;
  const tiembla = te >= 0 && te < 10 ? 15 * u * (1 - te / 10) : 0;
  const dx = tiembla * (random(`tiembla-x-${frame}`) - 0.5) * 2;
  const dy = tiembla * (random(`tiembla-y-${frame}`) - 0.5) * 2;
  // escurre: el filo de arriba baja, y los hilos se quedan atrás y lo alcanzan al final
  const cubierto = frame >= GOTA.cubre;
  const kEscurre = interpolate(frame, [GOTA.escurre, GOTA.escurrido], [0, 1], {
    ...clamp,
    easing: suave,
  });
  const yFilo = entre(-140 * u, H + 140 * u, kEscurre);
  const atras = Math.sin(Math.PI * kEscurre);
  const puntos: [number, number][] = [];
  for (let i = 0; i <= 90; i++) {
    const px = (i / 90) * W;
    let py =
      yFilo +
      26 * u * Math.sin((px / (520 * u)) * TAU + frame * 0.05) +
      10 * u * Math.sin((px / (170 * u)) * TAU + 1.3);
    for (const h of HILOS)
      py -=
        h.largo *
        u *
        atras *
        Math.exp(-(((px - h.x * W) / (h.ancho * u)) ** 2));
    puntos.push([px, py]);
  }
  const borde = puntos.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
  const lamina = `M0 ${H + 300 * u} L${borde.join(" L")} L${W} ${H + 300 * u} Z`;
  const barre = interpolate(
    frame,
    [GOTA.titulo, GOTA.titulo + 30],
    [-0.5, 1.5],
    clamp,
  );
  const kTitulo = interpolate(frame, [GOTA.titulo, GOTA.titulo + 9], [0, 1], {
    ...clamp,
    easing: golpe,
  });
  const caja: React.CSSProperties = {
    position: "absolute",
    left: izq,
    top: 318 * u,
    width: ancho,
    translate: `0px ${-k * 70 * u}px`,
    transformOrigin: "0% 40%",
  };
  return (
    <AbsoluteFill style={{ translate: `${dx}px ${dy}px` }}>
      {cubierto ? (
        <svg
          width={W}
          height={H}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            translate: `0px ${k * 560 * u}px`,
          }}
        >
          <defs>
            <pattern
              id="portada-puntos"
              width={26 * u}
              height={26 * u}
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx={13 * u}
                cy={13 * u}
                r={2.6 * u}
                fill="#ffffff"
                opacity={0.2}
              />
            </pattern>
          </defs>
          {/* el mar del fondo, el barco y dos franjas adelante: el agua tapa la línea de flotación */}
          <path
            d={franja(W, 1196 * u, 13 * u, 620 * u, -t * 0.9, H)}
            fill="#b4d3ee"
          />
          <path
            d={filo(W, 1196 * u, 13 * u, 620 * u, -t * 0.9)}
            fill="none"
            stroke="#ffffff"
            strokeWidth={5 * u}
            opacity={0.8}
          />
          <BarcoCollage
            id="portada-barco"
            x={x}
            y={flota}
            ancho={860 * u}
            f={f}
            lado={1}
          />
          <path
            d={franja(W, 1284 * u, 16 * u, 480 * u, -t * 1.5 + 1, H)}
            fill={REEL.celeste}
          />
          <path
            d={filo(W, 1284 * u, 16 * u, 480 * u, -t * 1.5 + 1)}
            fill="none"
            stroke="#ffffff"
            strokeWidth={6 * u}
            opacity={0.85}
          />
          <path
            d={franja(W, 1440 * u, 20 * u, 700 * u, -t * 2.1 + 2.4, H)}
            fill={REEL.azul}
          />
          <path
            d={franja(W, 1440 * u, 20 * u, 700 * u, -t * 2.1 + 2.4, H)}
            fill="url(#portada-puntos)"
          />
          <path
            d={filo(W, 1440 * u, 20 * u, 700 * u, -t * 2.1 + 2.4)}
            fill="none"
            stroke="#ffffff"
            strokeWidth={5 * u}
            opacity={0.55}
          />
        </svg>
      ) : null}
      {/* la pregunta en tinta, sobre el papel: la tapa el petróleo hasta que escurre */}
      {cubierto ? (
        <div style={{ ...caja, opacity: 1 - k, scale: String(acerca) }}>
          <TituloPortada f={f} variante={variante} claro={false} desde={0} />
        </div>
      ) : null}
      {kEscurre < 1 ? (
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          <defs>
            <radialGradient id="gota-cuerpo" cx="36%" cy="66%" r="78%">
              <stop offset="0" stopColor="#5b3d22" />
              <stop offset="0.32" stopColor="#2a1c10" />
              <stop offset="0.7" stopColor="#0c0a08" />
              <stop offset="1" stopColor="#000000" />
            </radialGradient>
            <linearGradient id="gota-canto" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffe7bd" stopOpacity={0.9} />
              <stop offset="0.5" stopColor="#c98a3a" stopOpacity={0.1} />
              <stop offset="1" stopColor="#e0a352" stopOpacity={0.75} />
            </linearGradient>
            <radialGradient
              id="aceite-brillo"
              gradientUnits="userSpaceOnUse"
              cx={W * 0.22}
              cy={H * 0.16}
              r={H * 0.75}
            >
              <stop offset="0" stopColor="#a8732e" stopOpacity={0.4} />
              <stop offset="0.5" stopColor="#5a3c1a" stopOpacity={0.13} />
              <stop offset="1" stopColor="#000000" stopOpacity={0} />
            </radialGradient>
            <linearGradient
              id="aceite-barrido"
              gradientUnits="userSpaceOnUse"
              x1={(barre - 0.22) * W}
              y1={0}
              x2={(barre + 0.22) * W}
              y2={H * 0.35}
            >
              <stop offset="0" stopColor="#ffe9c4" stopOpacity={0} />
              <stop offset="0.5" stopColor="#ffe9c4" stopOpacity={0.2} />
              <stop offset="1" stopColor="#ffe9c4" stopOpacity={0} />
            </linearGradient>
            <filter
              id="gota-difuso"
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <feGaussianBlur stdDeviation={0.09} />
            </filter>
            <filter
              id="gota-sombra"
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <feGaussianBlur stdDeviation={26 * u} />
            </filter>
            {/* el líquido: lo que está cerca se funde, y los bordes brillan */}
            <filter
              id="gota-liquido"
              filterUnits="userSpaceOnUse"
              x={-300 * u}
              y={-300 * u}
              width={W + 600 * u}
              height={H + 600 * u}
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={15 * u}
                result="borroso"
              />
              <feColorMatrix
                in="borroso"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"
                result="liquido"
              />
              <feGaussianBlur
                in="liquido"
                stdDeviation={5 * u}
                result="relieve"
              />
              <feSpecularLighting
                in="relieve"
                surfaceScale={8}
                specularConstant={0.95}
                specularExponent={30}
                lightingColor="#ffdca8"
                result="luz"
              >
                <feDistantLight azimuth={232} elevation={56} />
              </feSpecularLighting>
              {/* una superficie lisa también refleja algo: se le resta, así el petróleo queda negro y brilla solo en los bordes */}
              <feComponentTransfer in="luz" result="luz-bordes">
                <feFuncR type="linear" slope={1.7} intercept={-0.5} />
                <feFuncG type="linear" slope={1.7} intercept={-0.5} />
                <feFuncB type="linear" slope={1.7} intercept={-0.5} />
                <feFuncA type="linear" slope={1.7} intercept={-0.5} />
              </feComponentTransfer>
              <feComposite
                in="luz-bordes"
                in2="liquido"
                operator="in"
                result="luz-adentro"
              />
              <feMerge>
                <feMergeNode in="liquido" />
                <feMergeNode in="luz-adentro" />
              </feMerge>
            </filter>
            <clipPath id="aceite-recorte">
              <path d={lamina} />
            </clipPath>
          </defs>
          {frame < GOTA.impacto ? (
            <>
              {/* la sombra que se junta donde va a pegar */}
              <ellipse
                cx={gx}
                cy={GOTA.y * u}
                rx={entre(520, 300, cae) * u}
                ry={entre(420, 250, cae) * u}
                fill="#3a2a1c"
                opacity={0.05 + 0.2 * cae}
                filter="url(#gota-sombra)"
              />
              <g
                transform={`translate(${gx} ${gy}) scale(${gr * (1 + 0.035 * Math.sin(frame * 1.7))} ${gr * entre(1.24, 1.03, cae)})`}
              >
                {/* la estela, la gotita que la sigue y la gota con sus brillos */}
                <path
                  d={FORMA_GOTA}
                  fill={ACEITE}
                  opacity={0.16}
                  transform="translate(0 -0.75) scale(0.82 1.5)"
                  filter="url(#gota-difuso)"
                />
                <circle
                  cx={0.06}
                  cy={-3.25 - 0.5 * cae}
                  r={0.13}
                  fill="#14100c"
                />
                <circle
                  cx={-0.05}
                  cy={-3.9 - 1.1 * cae}
                  r={0.07}
                  fill="#14100c"
                />
                <path d={FORMA_GOTA} fill="url(#gota-cuerpo)" />
                <path
                  d={FORMA_GOTA}
                  fill="none"
                  stroke="url(#gota-canto)"
                  strokeWidth={0.03}
                />
                <ellipse
                  cx={0.4}
                  cy={0.5}
                  rx={0.36}
                  ry={0.2}
                  fill="#e3a655"
                  opacity={0.3}
                  transform="rotate(-35 0.4 0.5)"
                  filter="url(#gota-difuso)"
                />
                <path
                  d="M-0.64 -0.6 C-0.84 -0.1 -0.76 0.42 -0.44 0.72 C-0.68 0.3 -0.7 -0.12 -0.5 -0.55 Z"
                  fill="#ffffff"
                  opacity={0.9}
                />
                <ellipse
                  cx={-0.2}
                  cy={-1.3}
                  rx={0.06}
                  ry={0.32}
                  fill="#ffffff"
                  opacity={0.65}
                  transform="rotate(11 -0.2 -1.3)"
                />
                <circle
                  cx={-0.3}
                  cy={0.86}
                  r={0.05}
                  fill="#ffffff"
                  opacity={0.7}
                />
              </g>
            </>
          ) : !cubierto ? (
            <>
              <g filter="url(#gota-liquido)">
                <circle cx={gx} cy={GOTA.y * u} r={masa} fill={ACEITE} />
                {DEDOS.map((d, i) => {
                  const lejos = frente * (1 + d.velocidad);
                  return (
                    <circle
                      key={i}
                      cx={gx + lejos * Math.cos(d.angulo)}
                      cy={GOTA.y * u + lejos * Math.sin(d.angulo)}
                      r={d.radio * u * (1 + 0.5 * kr)}
                      fill={ACEITE}
                    />
                  );
                })}
                {SALPICADURAS.map((s, i) => {
                  const lejos =
                    entre(GOTA.radio, 2500, sale(Math.min(1, kr * 1.3))) *
                    u *
                    s.lejos;
                  return (
                    <circle
                      key={i}
                      cx={gx + lejos * Math.cos(s.angulo)}
                      cy={
                        GOTA.y * u +
                        lejos * Math.sin(s.angulo) +
                        330 * u * s.peso * kr * kr
                      }
                      r={s.radio * u * (1 + 0.4 * kr)}
                      fill={ACEITE}
                    />
                  );
                })}
              </g>
              <circle
                cx={gx}
                cy={GOTA.y * u}
                r={masa}
                fill="url(#aceite-brillo)"
                opacity={kr}
              />
            </>
          ) : (
            <>
              <path d={lamina} fill={ACEITE} />
              <path d={lamina} fill="url(#aceite-brillo)" />
              <rect
                width={W}
                height={H}
                fill="url(#aceite-barrido)"
                clipPath="url(#aceite-recorte)"
              />
              {/* el canto del petróleo que escurre: un filo cálido y un brillo fino */}
              <path
                d={`M${borde.join(" L")}`}
                fill="none"
                stroke="#7a5324"
                strokeOpacity={0.7}
                strokeWidth={9 * u}
                strokeLinejoin="round"
              />
              <path
                d={`M${borde.join(" L")}`}
                fill="none"
                stroke="#ffe4b8"
                strokeOpacity={0.55}
                strokeWidth={2.5 * u}
                strokeLinejoin="round"
                transform={`translate(0 ${5 * u})`}
              />
            </>
          )}
        </svg>
      ) : null}
      {/* la misma pregunta en claro, solo donde todavía hay petróleo */}
      {frame >= GOTA.titulo && kEscurre < 1 ? (
        <AbsoluteFill
          style={{
            clipPath: cubierto
              ? `polygon(${puntos.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(", ")}, ${W}px ${H + 300 * u}px, 0px ${H + 300 * u}px)`
              : undefined,
          }}
        >
          <div
            style={{
              ...caja,
              opacity: interpolate(
                frame,
                [GOTA.titulo, GOTA.titulo + 3],
                [0, 1],
                clamp,
              ),
              scale: String(acerca * entre(1.2, 1, kTitulo)),
            }}
          >
            <TituloPortada
              f={frame}
              variante={variante}
              claro
              desde={GOTA.titulo - 7}
            />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ─── 2. Un solo gráfico ─────────────────────────────────────────────────────────────────────────────────────────
// Pedido del autor del 17 de diciembre de 2026: "unificar todo en un gráfico", porque el monto, el saldo y la producción
// en tres gráficos eran "demasiada información fragmentada". Es un gráfico que no se va y cambia con la voz:
//   a. por año, lo exportado en combustibles y energía hacia arriba y lo importado hacia abajo (INDEC, en dólares), con
//      una franja en los años en que se importó más,
//   b. encima, la línea de la producción de petróleo (Secretaría de Energía, en barriles: no comparte eje con las
//      barras y por eso lleva escritas sus dos cifras),
//   c. dentro de lo exportado se pinta la parte del petróleo crudo (la tabla por subrubro, desde 2015) y entra la barra
//      rayada del año en curso, que es solo crudo y solo los meses que hay.
const ANIOS = BALANZA.serie.map((s) => s.anio);
const CRUDO_DE = new Map(SERIE.map((s) => [s.anio, s.musd]));
if (BALANZA.serie.some((s) => (CRUDO_DE.get(s.anio) ?? 0) > s.expo))
  throw new Error(
    "El crudo no entra en lo exportado en combustibles y energía",
  );
const TOPE_EXPO = Math.max(...BALANZA.serie.map((s) => s.expo));
const TOPE_IMPO = Math.max(...BALANZA.serie.map((s) => s.impo));
const PROD = PRODUCCION.serie;
const PROD_PISO = PROD.find((s) => s.anio === PRODUCCION.piso);
const PROD_ULT = PROD[PROD.length - 1];
if (!PROD_PISO || PROD[0].anio < ANIOS[0])
  throw new Error("La producción no entra en los años del gráfico");
const TOPE_PROD = Math.max(...PROD.map((s) => s.kbd));
const SUBE_BARRAS = 1; // cuadros entre una barra y la siguiente
const MESES_CORTOS = `ene-${PARCIAL.hasta.slice(0, 3)}`;

const Grafico: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const S = CORTE;
  const caja = { x0: izq + 8 * u, x1: 892 * u, y0: 820 * u, y1: 1400 * u };
  const paso = (caja.x1 - caja.x0) / (ANIOS.length + 1); // un lugar más, para el año en curso
  const anchoBarra = paso * 0.72;
  const escala = (caja.y1 - caja.y0) / (TOPE_EXPO + TOPE_IMPO);
  const cero = caja.y0 + TOPE_EXPO * escala;
  const iDe = (anio: number) => anio - ANIOS[0];
  const xDe = (anio: number) =>
    caja.x0 + iDe(anio) * paso + (paso - anchoBarra) / 2;
  const medio = (anio: number) => caja.x0 + (iDe(anio) + 0.5) * paso;
  const yProd = (v: number) => caja.y1 - (v / TOPE_PROD) * (caja.y1 - caja.y0);
  const linea = `M${PROD.map((s) => `${medio(s.anio).toFixed(1)} ${yProd(s.kbd).toFixed(1)}`).join(" L")}`;
  // los tres momentos: a (se importó más), b (la producción) y c (el crudo)
  const kB = tramo(f, M.la, 8, suave);
  const kC = tramo(f, CRUDO, 8, suave);
  const soloA = 1 - kB;
  const soloB = kB * (1 - kC);
  const kBanda = tramo(f, M.importamos - 2, 12, sale);
  const kLinea = tramo(f, M.la + 2, 26, suave);
  const kFin = tramo(f, M.crecio + 6, 8, golpe);
  const kParcial = tramo(f, CRUDO + 6, 12, sale);
  const kYa = tramo(f, M.supero, 10, suave);
  const cuenta = tramo(f, CRUDO + 2, 16, sale);
  const yAntes = cero - ULT.musd * escala;
  const halo = `0 0 ${8 * u}px ${REEL.fondo}, 0 0 ${8 * u}px ${REEL.fondo}, 0 0 ${14 * u}px ${REEL.fondo}`;
  const rotulos = [
    { anio: ANIOS[0], k: 1 },
    { anio: BALANZA.desde, k: soloA },
    { anio: BALANZA.hasta, k: soloA },
    { anio: PRODUCCION.piso, k: soloB },
    { anio: ANIO, k: soloB },
    { anio: DESDE, k: kC },
  ];
  const leyenda = [
    { color: REEL.azul, texto: "exportado", k: 1 - kC },
    { color: REEL.azul, texto: "petróleo crudo", k: kC },
    { color: REEL.celeste, texto: "otros combustibles", k: kC },
    { color: REEL.grisMedio, texto: "importado", k: 1 },
  ];
  return (
    <>
      <Encabezado
        f={f}
        desde={S + 2}
        sobre={`Combustibles y energía · ${ANIOS[0]} a ${PARCIAL.anio}`}
      />
      {/* arriba, lo que dice cada momento: el mismo lugar, uno por vez */}
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 330 * u,
          width: ancho,
          opacity: soloA,
        }}
      >
        <Entra f={f} desde={S + 3} duracion={10} sube={26 * u} conGolpe>
          <div
            style={{
              ...letra(150 * u, 1000, 72),
              color: REEL.tinta,
              lineHeight: 0.9,
              letterSpacing: "-0.015em",
              whiteSpace: "nowrap",
            }}
          >
            {BALANZA.desde} a {BALANZA.hasta}
          </div>
          <div
            style={{
              ...letra(62 * u, 880, 80),
              lineHeight: 1.04,
              marginTop: 16 * u,
            }}
          >
            se{" "}
            <Resalte k={tramo(f, M.importamos, 8, suave)}>importó más</Resalte>
            <br />
            de lo que se exportó
          </div>
          <div
            style={{
              ...letra(38 * u, 560),
              color: REEL.grafito,
              marginTop: 14 * u,
            }}
          >
            En dólares de cada año. Salvo {BALANZA.salvo[0]}
          </div>
        </Entra>
      </div>
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 330 * u,
          width: ancho,
          opacity: soloB,
        }}
      >
        <Entra f={f} desde={M.la} duracion={10} sube={26 * u} conGolpe>
          <div style={{ ...letra(54 * u, 850, 86) }}>
            Producción de petróleo
          </div>
          <div
            style={{
              ...letra(190 * u, 1000, 72),
              color: REEL.azul,
              lineHeight: 0.92,
              letterSpacing: "-0.015em",
              whiteSpace: "nowrap",
              marginTop: 6 * u,
            }}
          >
            {variacion(PRODUCCION.pct)}
          </div>
          <div
            style={{
              ...letra(46 * u, 700),
              color: REEL.grafito,
              marginTop: 10 * u,
            }}
          >
            de {PRODUCCION.piso} a {ANIO}, en barriles por día
          </div>
        </Entra>
      </div>
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 330 * u,
          width: ancho,
          opacity: kC,
        }}
      >
        <Entra f={f} desde={CRUDO} duracion={10} sube={26 * u} conGolpe>
          <div style={{ ...letra(54 * u, 850, 86) }}>
            Petróleo crudo exportado
          </div>
          <div
            style={{
              ...letra(190 * u, 1000, 72),
              color: REEL.azul,
              lineHeight: 0.92,
              letterSpacing: "-0.015em",
              whiteSpace: "nowrap",
              marginTop: 6 * u,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {n0(PARCIAL.musd * cuenta)}
          </div>
          <div
            style={{
              ...letra(38 * u, 700),
              color: REEL.grafito,
              marginTop: 8 * u,
              whiteSpace: "nowrap",
            }}
          >
            millones de dólares · enero a {PARCIAL.hasta} de {PARCIAL.anio}
          </div>
          <div
            style={{
              ...letra(46 * u, 900, 80),
              marginTop: 8 * u,
              opacity: tramo(f, M.supero, 4),
            }}
          >
            <Resalte k={tramo(f, M.supero + 2, 8, suave)}>
              Más que todo {ANIO}
            </Resalte>
            <span style={{ ...letra(36 * u, 600), color: REEL.grafito }}>
              {" "}
              ({n0(ULT.musd)})
            </span>
          </div>
        </Entra>
      </div>
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
        }}
      >
        <defs>
          <pattern
            id="monto-rayas"
            width={12 * u}
            height={12 * u}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width={12 * u} height={12 * u} fill={REEL.azul} />
            <rect width={4.5 * u} height={12 * u} fill={REEL.celeste} />
          </pattern>
        </defs>
        {/* la franja de los años en que se importó más */}
        <rect
          x={xDe(BALANZA.desde) - 6 * u}
          y={caja.y0}
          width={
            (xDe(BALANZA.hasta) +
              anchoBarra +
              6 * u -
              (xDe(BALANZA.desde) - 6 * u)) *
            kBanda
          }
          height={caja.y1 - caja.y0}
          rx={8 * u}
          fill={REEL.sol}
          opacity={0.3 * soloA}
        />
        <g opacity={1 - 0.7 * soloB}>
          {BALANZA.serie.map((s, i) => {
            const k = tramo(f, S + 6 + i * SUBE_BARRAS, 12, sale);
            const crudo = CRUDO_DE.get(s.anio);
            const hExpo = s.expo * escala * k;
            const hCrudo = (crudo ?? 0) * escala;
            return (
              <React.Fragment key={s.anio}>
                <rect
                  x={xDe(s.anio)}
                  y={cero - hExpo}
                  width={anchoBarra}
                  height={hExpo}
                  rx={3 * u}
                  fill={REEL.azul}
                />
                {/* lo exportado que no es crudo se aclara (antes del primer año de la tabla del crudo, la barra entera) */}
                <rect
                  x={xDe(s.anio)}
                  y={cero - hExpo}
                  width={anchoBarra}
                  height={Math.max(0, hExpo - hCrudo)}
                  rx={3 * u}
                  fill={REEL.celeste}
                  opacity={kC}
                />
                <rect
                  x={xDe(s.anio)}
                  y={cero}
                  width={anchoBarra}
                  height={s.impo * escala * k}
                  rx={3 * u}
                  fill={importoMas(s.anio) ? REEL.tinta : REEL.grisMedio}
                  opacity={1 - 0.55 * kC}
                />
              </React.Fragment>
            );
          })}
          {/* el año en curso: solo crudo y solo los meses que hay */}
          <rect
            x={xDe(PARCIAL.anio)}
            y={cero - PARCIAL.musd * escala * kParcial}
            width={anchoBarra}
            height={PARCIAL.musd * escala * kParcial}
            rx={3 * u}
            fill="url(#monto-rayas)"
            stroke={REEL.azul}
            strokeWidth={2.5 * u}
            opacity={kParcial > 0 ? 1 : 0}
          />
        </g>
        <line
          x1={caja.x0}
          x2={caja.x1}
          y1={cero}
          y2={cero}
          stroke={REEL.tinta}
          strokeWidth={2.5 * u}
          opacity={0.55 * tramo(f, S + 4, 8)}
        />
        {/* el alto del crudo del último año completo, llevado hasta el año en curso, que lo pasa */}
        <line
          x1={xDe(ANIO)}
          x2={entre(xDe(ANIO), xDe(PARCIAL.anio) + anchoBarra + 8 * u, kYa)}
          y1={yAntes}
          y2={yAntes}
          stroke={REEL.tinta}
          strokeWidth={3.5 * u}
          strokeDasharray={`${8 * u} ${6 * u}`}
          opacity={kYa > 0 ? 0.9 : 0}
        />
        <rect
          x={xDe(PARCIAL.anio) - 5 * u}
          y={cero - PARCIAL.musd * escala - 5 * u}
          width={anchoBarra + 10 * u}
          height={(PARCIAL.musd - ULT.musd) * escala * kYa + 5 * u}
          rx={6 * u}
          fill="none"
          stroke={REEL.sol}
          strokeWidth={6 * u}
          opacity={kYa > 0 ? 1 : 0}
        />
        {/* la producción: con borde de papel para que se despegue de las barras */}
        <g opacity={(kLinea > 0 ? 1 : 0) * (1 - kC)}>
          <path
            d={linea}
            fill="none"
            stroke={REEL.fondo}
            strokeWidth={17 * u}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${kLinea} 1`}
          />
          <path
            d={linea}
            fill="none"
            stroke={REEL.tinta}
            strokeWidth={11 * u}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${kLinea} 1`}
          />
          <path
            d={linea}
            fill="none"
            stroke={REEL.sol}
            strokeWidth={6 * u}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${kLinea} 1`}
          />
          {[PROD_PISO, PROD_ULT].map((s, i) => (
            <circle
              key={s.anio}
              cx={medio(s.anio)}
              cy={yProd(s.kbd)}
              r={13 * u * (i === 0 ? tramo(f, M.la + 16, 6, golpe) : kFin)}
              fill={REEL.sol}
              stroke={REEL.tinta}
              strokeWidth={5 * u}
            />
          ))}
        </g>
      </svg>
      {/* los años del eje: los de cada momento */}
      {rotulos.map(({ anio, k }, i) => (
        <div
          key={`${anio}-${i}`}
          style={{
            position: "absolute",
            left: medio(anio) - 60 * u,
            width: 120 * u,
            top: caja.y1 + 14 * u,
            textAlign: "center",
            opacity: tramo(f, S + 8 + i * 3, 8) * k,
            ...letra(30 * u, 750),
            color: REEL.tinta,
          }}
        >
          {anio}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: medio(PARCIAL.anio) - 70 * u,
          width: 140 * u,
          top: caja.y1 + 14 * u,
          textAlign: "center",
          opacity: kParcial,
        }}
      >
        <div style={{ ...letra(30 * u, 800), color: REEL.tinta }}>
          {PARCIAL.anio}
        </div>
        <div
          style={{
            ...letra(24 * u, 650),
            color: REEL.azul,
            marginTop: 2 * u,
            whiteSpace: "nowrap",
          }}
        >
          {MESES_CORTOS}
        </div>
      </div>
      {/* las dos cifras de la producción */}
      <div
        style={{
          position: "absolute",
          left: medio(PROD_PISO.anio) - 110 * u,
          width: 220 * u,
          top: yProd(PROD_PISO.kbd) + 24 * u,
          textAlign: "center",
          opacity: tramo(f, M.la + 16, 6) * (1 - kC),
          ...letra(40 * u, 900, 86),
          textShadow: halo,
        }}
      >
        {n0(PROD_PISO.kbd)} mil
      </div>
      <div
        style={{
          position: "absolute",
          right: `calc(100% - ${caja.x1}px)`,
          top: yProd(PROD_ULT.kbd) - 78 * u,
          textAlign: "right",
          opacity: (kFin > 0 ? 1 : 0) * (1 - kC),
          scale: String(entre(0.7, 1, kFin)),
          transformOrigin: "100% 100%",
          ...letra(44 * u, 950, 84),
          whiteSpace: "nowrap",
          textShadow: halo,
        }}
      >
        {n0(PROD_ULT.kbd)} mil barriles por día
      </div>
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 716 * u,
          height: 40 * u,
          width: ancho,
          opacity: tramo(f, S + 10, 8) * (1 - soloB),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            display: "flex",
            gap: 26 * u,
            whiteSpace: "nowrap",
          }}
        >
          {leyenda.map((l) => (
            <div
              key={l.texto}
              style={{
                display: l.k > 0.5 ? "flex" : "none",
                alignItems: "center",
                gap: 9 * u,
                ...letra(29 * u, 650),
                color: REEL.grafito,
              }}
            >
              <span
                style={{
                  width: 22 * u,
                  height: 22 * u,
                  borderRadius: 5 * u,
                  backgroundColor: l.color,
                }}
              />
              {l.texto}
            </div>
          ))}
        </div>
      </div>
      <FuenteReel
        f={f}
        desde={S + 8}
        texto={`Fuentes: ${BALANZA.fuente}, millones de dólares de cada año. ${PRODUCCION.fuente}, producción`}
      />
    </>
  );
};

// ─── 4. El mapa y el barco ──────────────────────────────────────────────────────────────────────────────────────
// Un polígono con más de media esfera está dado vuelta (el redondeo de preparar-petroleo-viaje.mjs puede invertir el
// sentido de un anillo): d3 lo pintaría como todo el mundo menos el país. Se dan vuelta sus anillos.
const derecho = (g: Geometry): Geometry => {
  if (g.type !== "MultiPolygon" && g.type !== "Polygon") return g;
  const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return {
    type: "MultiPolygon",
    coordinates: poligonos.map((anillos) =>
      geoArea({ type: "Polygon", coordinates: anillos }) > TAU
        ? anillos.map((a) => [...a].reverse())
        : anillos,
    ),
  };
};
// El recorrido viene en 41 puntos con esquinas: tres pasadas de Chaikin, sin mover los puertos
const chaikin = (pts: [number, number][], pasadas = 3): [number, number][] => {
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
const LINEA = BARCO.linea;
const SALIDA = LINEA[0];
const LLEGADA = LINEA[LINEA.length - 1];

// Mercator, en px del diseño de 1080: Houston arriba, Bahía Blanca abajo y el punto del recorrido más al este (frente
// a Brasil) cerca del margen derecho. Así el Pacífico y el Atlántico norte quedan libres para los textos.
// zoomNqn y enNqn: la primera vista, muy cerca, con Neuquén en ese lugar de la pantalla (debajo de su tarjeta).
const MAPA = {
  yLlegada: 640,
  ySalida: 1400,
  xEste: 846,
  foco: { x: 500, y: 1000 },
  zoom: 2.05,
  zoomNqn: 9.5,
  enNqn: { x: 560, y: 1200 },
};
const FOTO_NQN = IMAGENES["anelo-bardas"];

const useAmerica = (u: number) =>
  useMemo(() => {
    const s =
      ((MAPA.ySalida - MAPA.yLlegada) * u) /
      (merc(LLEGADA[1]) - merc(SALIDA[1]));
    const lonEste = Math.max(...LINEA.map((p) => p[0]));
    const proy = geoMercator()
      .rotate([-lonEste, 0])
      .scale(s)
      .translate([MAPA.xEste * u, MAPA.yLlegada * u + s * merc(LLEGADA[1])]);
    const camino = geoPath(proy);
    const forma = (g: Geometry) =>
      ({ type: "Feature", geometry: derecho(g), properties: {} }) as Feature;
    const paises = PAISES.map((p) => ({
      ...p,
      d: camino(forma(p.geometria)) ?? "",
    }));
    const [[x0, y0], [x1, y1]] = camino.bounds(forma(NEUQUEN_FORMA));
    const neuquen = {
      d: camino(forma(NEUQUEN_FORMA)) ?? "",
      centro: proy(geoCentroid(forma(NEUQUEN_FORMA))) as [number, number],
      x0,
      y0,
      ancho: x1 - x0,
      alto: y1 - y0,
    };
    const pts = chaikin(LINEA).map((p) => proy(p) as [number, number]);
    // el largo recorrido hasta cada punto, de 0 a 1
    const largos = [0];
    for (let i = 1; i < pts.length; i++)
      largos.push(
        largos[i - 1] +
          Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
      );
    const total = largos[largos.length - 1];
    const parte = largos.map((l) => l / total);
    // dónde está el barco con una parte `p` del recorrido hecha, y el recorrido hasta ahí
    const en = (p: number) => {
      let i = 1;
      while (i < parte.length - 1 && parte[i] < p) i++;
      const k = (p - parte[i - 1]) / (parte[i] - parte[i - 1] || 1);
      return {
        i,
        punto: [
          entre(pts[i - 1][0], pts[i][0], k),
          entre(pts[i - 1][1], pts[i][1], k),
        ] as [number, number],
      };
    };
    // donde el recorrido deja de ir hacia el este (al doblar el noreste de Brasil): ahí el barco se da vuelta
    const iEste = pts.reduce((m, q, i) => (q[0] > pts[m][0] ? i : m), 0);
    return { proy, paises, neuquen, pts, en, vuelta: parte[iEste] };
  }, [u]);

// Olitas quietas en el mar, con semilla: se prenden y se apagan despacio
const OLITAS = Array.from({ length: 46 }, (_, i) => ({
  x: random(`olita-x-${i}`) * 1080,
  y: 420 + random(`olita-y-${i}`) * 1240,
  fase: random(`olita-f-${i}`) * TAU,
  largo: 26 + random(`olita-l-${i}`) * 20,
}));

const navega = Easing.inOut(Easing.quad);

const Mapa: React.FC<{ f: number; frame: number }> = ({ f, frame }) => {
  const { u, W, H, izq, abajo } = useReel();
  const { proy, paises, neuquen, pts, en, vuelta } = useAmerica(u);
  const S = CORTE_MAPA;
  const entra = tramo(f, S + 1, 8, sale);
  const salida = proy(SALIDA) as [number, number];
  const llegada = proy(LLEGADA) as [number, number];
  // la cámara y el viaje, con el cuadro real: empieza pegada a Neuquén, va a Bahía Blanca y sigue al barco
  const p = interpolate(frame, [ZARPA, LLEGA], [0, 1], {
    ...clamp,
    easing: navega,
  });
  const aPuerto = interpolate(frame, [ACERCA, ACERCA + 26], [0, 1], {
    ...clamp,
    easing: suave,
  });
  const kNqn = 1 - aPuerto;
  const kz =
    aPuerto *
    (1 -
      interpolate(frame, [LLEGA - 34, LLEGA], [0, 1], {
        ...clamp,
        easing: suave,
      }));
  const z = 1 + (MAPA.zoomNqn - 1) * kNqn + (MAPA.zoom - 1) * kz;
  const { i: hecho, punto: barco } = en(p);
  const C = { x: MAPA.foco.x * u, y: MAPA.foco.y * u };
  // el punto del mapa que va al foco para que Neuquén quede en `enNqn`
  const focoNqn = {
    x: neuquen.centro[0] - ((MAPA.enNqn.x - MAPA.foco.x) * u) / MAPA.zoomNqn,
    y: neuquen.centro[1] - ((MAPA.enNqn.y - MAPA.foco.y) * u) / MAPA.zoomNqn,
  };
  const c = {
    x: C.x + (focoNqn.x - C.x) * kNqn + (barco[0] - C.x) * kz,
    y: C.y + (focoNqn.y - C.y) * kNqn + (barco[1] - C.y) * kz,
  };
  const camara = `translate(${C.x} ${C.y}) scale(${z}) translate(${-c.x} ${-c.y})`;
  const aPantalla = (q: [number, number]) =>
    [C.x + (q[0] - c.x) * z, C.y + (q[1] - c.y) * z] as [number, number];
  const enPantalla = aPantalla(barco);
  const lado = interpolate(p, [vuelta - 0.03, vuelta + 0.03], [1, -1], clamp);
  const kBarco = tramo(frame, ACERCA + 12, 10, golpe);
  const recorrido = `M${[...pts.slice(0, hecho), barco].map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L")}`;
  const entero = `M${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L")}`;
  // los momentos de cada pieza
  const kFoto = tramo(f, S + 4, 14, sale);
  const kPrimero = tramo(f, M.estados - 2, 10, sale);
  const kRuta = tramo(f, ACERCA + 8, 10, sale);
  const kSegundo = tramo(f, M.casi + 2, 10, sale);
  const kSuma = tramo(f, M.entre, 9, suave);
  const halo = `0 0 ${6 * u}px ${MAR}, 0 0 ${6 * u}px ${MAR}, 0 0 ${12 * u}px ${MAR}, 0 0 ${12 * u}px ${MAR}`;
  const papel: React.CSSProperties = {
    backgroundColor: REEL.fondo,
    borderRadius: 14 * u,
    boxShadow: `0 ${6 * u}px ${18 * u}px rgba(24,33,43,0.16)`,
  };
  const t = frame / 30;
  const puertos = [
    {
      nombre: BARCO.salida,
      q: salida,
      k: tramo(f, ACERCA + 6, 8),
      dx: 18,
      dy: 6,
      ancla: "0%",
    },
    {
      nombre: BARCO.puerto,
      q: llegada,
      k: tramo(f, M.estados + 4, 8),
      dx: -6,
      dy: 22,
      ancla: "-100%",
    },
  ];
  // la foto, sin el cielo: la franja de las bardas (del 35% al 95% de su altura) cubre la provincia
  const altoFoto = neuquen.alto / 0.6;
  const anchoFoto = Math.max(altoFoto * 1.5, neuquen.ancho);
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      <AbsoluteFill style={{ backgroundColor: MAR }} />
      <AbsoluteFill>
        <svg
          width={W}
          height={H}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 1 - 0.8 * kSuma,
          }}
        >
          <defs>
            {/* el mapa se apaga hacia arriba, debajo del encabezado */}
            <linearGradient id="mapa-apaga" x1="0" y1="0" x2="0" y2="1">
              <stop offset={0.15} stopColor="#000" />
              <stop offset={0.215} stopColor="#fff" />
            </linearGradient>
            <mask id="mapa-mascara">
              <rect width={W} height={H} fill="url(#mapa-apaga)" />
            </mask>
          </defs>
          <g mask="url(#mapa-mascara)">
            <g transform={camara}>
              {OLITAS.map((o, i) => (
                <path
                  key={i}
                  d={`M${o.x * u} ${o.y * u} q${(o.largo / 4) * u} ${-7 * u} ${(o.largo / 2) * u} 0 t${(o.largo / 2) * u} 0`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={(3.2 * u) / z}
                  strokeLinecap="round"
                  opacity={0.35 + 0.5 * Math.sin(t * 1.6 + o.fase)}
                />
              ))}
              {paises.map((pais) => {
                const esPrimero = pais.nombre === EN_MAPA.primero;
                const esSegundo = pais.nombre === EN_MAPA.segundo;
                return (
                  <React.Fragment key={pais.nombre}>
                    <path
                      d={pais.d}
                      fill={pais.argentina ? REEL.celeste : REEL.fondo}
                      stroke={pais.argentina ? REEL.azul : "rgba(24,33,43,0.3)"}
                      strokeWidth={((pais.argentina ? 3 : 1.6) * u) / z}
                      strokeLinejoin="round"
                    />
                    {esPrimero || esSegundo ? (
                      <path
                        d={pais.d}
                        fill={esPrimero ? REEL.sol : REEL.azul}
                        opacity={esPrimero ? kPrimero : kSegundo}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </g>
          </g>
        </svg>
        {/* Neuquén hecho de la foto de sus bardas, que se barre de izquierda a derecha: va con la cámara del mapa */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: W,
            height: H,
            transformOrigin: "0 0",
            transform: `translate(${C.x}px, ${C.y}px) scale(${z}) translate(${-c.x}px, ${-c.y}px)`,
            opacity: (kFoto > 0 ? 1 : 0) * (1 - 0.8 * kSuma),
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: W,
              height: H,
              clipPath: `path('${neuquen.d}')`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: neuquen.x0,
                top: neuquen.y0,
                width: neuquen.ancho,
                height: neuquen.alto,
                overflow: "hidden",
                clipPath:
                  kFoto < 1 ? `inset(0 ${(1 - kFoto) * 100}% 0 0)` : undefined,
              }}
            >
              <Img
                src={staticFile(`imagenes/${FOTO_NQN.archivo}`)}
                style={{
                  position: "absolute",
                  left: neuquen.ancho / 2 - anchoFoto / 2,
                  top: -0.35 * altoFoto,
                  width: anchoFoto,
                  height: altoFoto,
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
        </div>
        <svg
          width={W}
          height={H}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 1 - 0.8 * kSuma,
          }}
        >
          <g transform={camara}>
            <path
              d={neuquen.d}
              fill="none"
              stroke={REEL.tinta}
              strokeWidth={(3.5 * u) / z}
              strokeLinejoin="round"
              opacity={kFoto}
            />
            {/* el recorrido entero, punteado, y lo navegado, lleno */}
            <path
              d={entero}
              fill="none"
              stroke={REEL.tinta}
              strokeWidth={(3 * u) / z}
              strokeDasharray={`${(2 * u) / z} ${(11 * u) / z}`}
              strokeLinecap="round"
              opacity={0.45 * kRuta}
            />
            <path
              d={recorrido}
              fill="none"
              stroke={REEL.tinta}
              strokeWidth={(5.5 * u) / z}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={p > 0 ? 1 : 0}
            />
            {puertos.map((x) => (
              <circle
                key={x.nombre}
                cx={x.q[0]}
                cy={x.q[1]}
                r={(11 * u * x.k) / z}
                fill={REEL.fondo}
                stroke={REEL.tinta}
                strokeWidth={(5 * u) / z}
              />
            ))}
          </g>
          {/* el barco, en la pantalla: no se agranda con el mapa más que lo que se le pide */}
          <g
            opacity={kBarco > 0 ? 1 : 0}
            transform={`translate(${enPantalla[0]} ${enPantalla[1]}) scale(${entre(0.4, 1, kBarco)}) translate(${-enPantalla[0]} ${-enPantalla[1]})`}
          >
            <BarcoCollage
              id="mapa-barco"
              x={enPantalla[0]}
              y={enPantalla[1]}
              ancho={entre(150, 300, kz) * u}
              f={frame}
              lado={Math.abs(lado) < 0.1 ? 0.1 * Math.sign(lado || 1) : lado}
            />
          </g>
        </svg>
        <AbsoluteFill style={{ opacity: 1 - kSuma }}>
          {puertos.map((x) => {
            const q = aPantalla(x.q);
            return (
              <div
                key={x.nombre}
                style={{
                  position: "absolute",
                  left: q[0] + x.dx * u,
                  top: q[1] + x.dy * u,
                  translate: `${x.ancla} 0%`,
                  opacity: x.k,
                  ...letra(36 * u, 800, 90),
                  textShadow: halo,
                  whiteSpace: "nowrap",
                }}
              >
                {x.nombre}
              </div>
            );
          })}
          {/* de dónde sale: Neuquén, en una tarjeta de papel mientras la cámara está cerca */}
          <div
            style={{
              position: "absolute",
              left: izq,
              top: 400 * u,
              opacity: tramo(f, M.mas + 2, 4) * (1 - tramo(f, ACERCA - 2, 6)),
              ...papel,
              padding: `${18 * u}px ${26 * u}px ${20 * u}px`,
            }}
          >
            <Entra f={f} desde={M.mas + 2} duracion={10} sube={20 * u} conGolpe>
              <div style={{ ...letra(56 * u, 900, 88) }}>Neuquén</div>
              <div
                style={{
                  ...letra(150 * u, 1000, 72),
                  lineHeight: 0.92,
                  letterSpacing: "-0.015em",
                  marginTop: 6 * u,
                }}
              >
                <Resalte k={tramo(f, M.mas + 6, 8, suave)}>
                  {pct(NEUQUEN.pct)}
                </Resalte>
              </div>
              <div
                style={{
                  ...letra(36 * u, 600),
                  color: REEL.grafito,
                  marginTop: 10 * u,
                  lineHeight: 1.15,
                }}
              >
                de lo exportado en combustibles
                <br />y energía, {NEUQUEN.anio}
              </div>
            </Entra>
          </div>
          {/* el primer comprador, en el Atlántico norte: aparece cuando la cámara se aleja al llegar */}
          <div
            style={{
              position: "absolute",
              left: 452 * u,
              top: 404 * u,
              width: 470 * u,
              opacity: (1 - kz) * (1 - kNqn),
            }}
          >
            <Entra
              f={f}
              desde={M.estados - 2}
              duracion={10}
              sube={22 * u}
              conGolpe
            >
              <div style={{ ...letra(46 * u, 850, 88), textShadow: halo }}>
                {PRIMERO.nombre}
              </div>
              <div
                style={{
                  ...letra(150 * u, 1000, 72),
                  lineHeight: 0.9,
                  letterSpacing: "-0.015em",
                  textShadow: halo,
                  marginTop: 4 * u,
                }}
              >
                <Resalte k={tramo(f, LLEGA - 12, 8, suave)}>
                  {pct(PRIMERO.pct)}
                </Resalte>
              </div>
              <div
                style={{
                  ...letra(36 * u, 600),
                  color: REEL.grafito,
                  textShadow: halo,
                  marginTop: 8 * u,
                }}
              >
                de los dólares, {ANIO}
              </div>
            </Entra>
          </div>
          {/* los kilómetros, que corren con el barco */}
          <div
            style={{
              position: "absolute",
              left: izq,
              top: entre(836, 640, kz) * u,
              opacity: tramo(f, ZARPA - 4, 8),
              ...papel,
              padding: `${16 * u}px ${24 * u}px ${18 * u}px`,
            }}
          >
            <div
              style={{
                ...letra(72 * u, 950, 78),
                whiteSpace: "nowrap",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {n0(BARCO.km * p)} km
            </div>
            <div
              style={{
                ...letra(32 * u, 600),
                color: REEL.grafito,
                marginTop: 4 * u,
              }}
            >
              en barco · recorrido estimado
            </div>
          </div>
          {/* el segundo, en el Pacífico */}
          <div
            style={{
              position: "absolute",
              left: izq,
              top: 1016 * u,
              width: 300 * u,
            }}
          >
            <Entra
              f={f}
              desde={M.casi + 2}
              duracion={10}
              sube={22 * u}
              conGolpe
            >
              <div style={{ ...letra(46 * u, 850, 88), textShadow: halo }}>
                {SEGUNDO.nombre}
              </div>
              <div
                style={{
                  ...letra(124 * u, 1000, 72),
                  color: REEL.azul,
                  lineHeight: 0.9,
                  letterSpacing: "-0.015em",
                  textShadow: halo,
                  marginTop: 4 * u,
                }}
              >
                {pct(SEGUNDO.pct)}
              </div>
              <div
                style={{
                  ...letra(36 * u, 600),
                  color: REEL.grafito,
                  textShadow: halo,
                  marginTop: 8 * u,
                }}
              >
                de los dólares,
                <br />
                por tierra
              </div>
            </Entra>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Encabezado f={f} desde={S + 2} sobre={`Petróleo argentino · ${ANIO}`} />
      {/* las diez monedas */}
      {kSuma > 0 ? <Suma f={f} /> : null}
      {/* abajo: primero el crédito de la foto y la fuente de Neuquén, después la fuente de los compradores */}
      <div
        style={{
          position: "absolute",
          left: izq,
          bottom: H - abajo,
          width: 780 * u,
          opacity: tramo(f, S + 8, 8) * (1 - tramo(f, ACERCA - 2, 6)),
          ...letra(25 * u, 500),
          color: REEL.grafito,
          textShadow: halo,
          lineHeight: 1.25,
        }}
      >
        Fuente: {NEUQUEN.fuente} ({NEUQUEN.anio})
        <br />
        Foto: {credito(FOTO_NQN)}
      </div>
      <div
        style={{
          position: "absolute",
          left: izq,
          bottom: H - abajo,
          opacity: tramo(f, LLEGA - 10, 8) * (1 - kz),
          ...letra(25 * u, 500),
          color: REEL.grafito,
          textShadow: halo,
        }}
      >
        Fuente: INDEC ({ANIO})
      </div>
    </AbsoluteFill>
  );
};

const MONEDAS = [
  ...Array(DE_10.primero).fill("primero"),
  ...Array(DE_10.segundo).fill("segundo"),
  ...Array(DE_10.otros).fill("otros"),
] as ("primero" | "segundo" | "otros")[];
const COLOR_MONEDA = {
  primero: { fondo: REEL.sol, borde: "#b27a00", letra: REEL.tinta },
  segundo: { fondo: REEL.azul, borde: "#1d548a", letra: "#ffffff" },
  otros: { fondo: REEL.grisSuave, borde: REEL.grisMedio, letra: REEL.gris },
};

const Suma: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const lado = 72 * u;
  const hueco = (ancho - 10 * lado) / 9;
  const leyenda = [
    {
      clave: "primero" as const,
      texto: `${PRIMERO.nombre} ${pct(PRIMERO.pct)}`,
    },
    {
      clave: "segundo" as const,
      texto: `${SEGUNDO.nombre} ${pct(SEGUNDO.pct)}`,
    },
    { clave: "otros" as const, texto: `Otros ${pct(OTROS)}` },
  ];
  return (
    <div
      style={{ position: "absolute", left: izq, top: 700 * u, width: ancho }}
    >
      <Entra f={f} desde={M.entre} duracion={8} sube={18 * u}>
        <div style={{ ...letra(46 * u, 750), color: REEL.grafito }}>
          {PRIMERO.nombre} y {SEGUNDO.nombre}, {ANIO}
        </div>
      </Entra>
      <div
        style={{
          scale: String(
            interpolate(f, [M.de10, M.de10 + 5, M.de10 + 12], [0.6, 1.1, 1], {
              ...clamp,
              easing: suave,
            }),
          ),
          opacity: tramo(f, M.de10, 4),
          transformOrigin: "0% 70%",
          marginTop: 14 * u,
        }}
      >
        <div
          style={{
            ...letra(142 * u, 1000, 70),
            color: REEL.azul,
            lineHeight: 0.88,
            letterSpacing: "-0.015em",
            whiteSpace: "nowrap",
          }}
        >
          {DE_10.primero + DE_10.segundo} de cada 10
        </div>
        <div style={{ ...letra(84 * u, 880, 80), marginTop: 6 * u }}>
          dólares
        </div>
      </div>
      <div style={{ display: "flex", gap: hueco, marginTop: 44 * u }}>
        {MONEDAS.map((m, i) => {
          const k = tramo(f, M.de10 + 4 + i, 7, golpe);
          const col = COLOR_MONEDA[m];
          return (
            <div
              key={i}
              style={{
                width: lado,
                height: lado,
                borderRadius: 999,
                backgroundColor: col.fondo,
                border: `${5 * u}px solid ${col.borde}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                scale: String(k),
                opacity: Math.min(1, k * 2),
                ...letra(40 * u, 900),
                color: col.letra,
              }}
            >
              $
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10 * u,
          marginTop: 34 * u,
          opacity: tramo(f, M.de10 + 12, 8),
        }}
      >
        {leyenda.map((l) => (
          <div
            key={l.clave}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14 * u,
              ...letra(40 * u, 700),
              color: REEL.tinta,
            }}
          >
            <span
              style={{
                width: 30 * u,
                height: 30 * u,
                borderRadius: 999,
                backgroundColor: COLOR_MONEDA[l.clave].fondo,
                border: `${4 * u}px solid ${COLOR_MONEDA[l.clave].borde}`,
                boxSizing: "border-box",
                flex: "none",
              }}
            />
            {l.texto}
          </div>
        ))}
      </div>
    </div>
  );
};
if (Math.abs(SUMA + OTROS - 100) > 1e-6)
  throw new Error("Las partes de los compradores no suman 100");

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
const Escena: React.FC<{ portada: VariantePortada }> = ({ portada }) => {
  const { f, frame, u } = useReel();
  const enGrafico = frame >= CORTE + 7 && frame < CORTE_MAPA;
  const enMapa = frame >= CORTE_MAPA && frame < CORTE_CIERRE;
  const enCierre = frame >= CORTE_CIERRE;
  return (
    <AbsoluteFill>
      <FondoReel />
      <Portada f={f} frame={frame} variante={portada} />
      {enGrafico ? (
        <Entra
          f={f}
          desde={CORTE + 1}
          duracion={8}
          sube={36 * u}
          escala={0.985}
          origen="50% 50%"
          style={{ position: "absolute", inset: 0 }}
        >
          <Grafico f={f} />
        </Entra>
      ) : null}
      {enMapa ? <Mapa f={f} frame={frame} /> : null}
      {enCierre ? (
        <Entra
          f={f}
          desde={CORTE_CIERRE + 1}
          duracion={8}
          sube={36 * u}
          escala={0.985}
          origen="50% 50%"
          style={{ position: "absolute", inset: 0 }}
        >
          <CierrePregunta
            estilo="marcador"
            f={f}
            desde={CORTE_CIERRE + 2}
            antes={guion.cierre.antes}
            leemos={M.leemos}
            pedido={guion.cierre.leemos}
            pregunta={guion.cierre.pregunta}
            tamano={118}
          />
        </Entra>
      ) : null}
      <FirmaReel />
      <CierreReel desde={OUTRO} />
    </AbsoluteFill>
  );
};

const golpeDato = (desde: number, volumen = 0.3): Efecto => ({
  archivo: "caja-dato",
  desde,
  volumen,
});
const tic = (desde: number, volumen = 0.26): Efecto => ({
  archivo: "tick-dato",
  desde,
  volumen,
});
const camara = (desde: number, volumen = 0.26): Efecto => ({
  archivo: "whoosh-camara",
  desde,
  volumen,
});
const EFECTOS: Efecto[] = [
  camara(1, 0.22),
  golpeDato(GOTA.impacto, 0.45),
  camara(GOTA.impacto, 0.32),
  camara(GOTA.escurre, 0.22),
  camara(CORTE),
  golpeDato(CORTE + 3, 0.32),
  ...ANIOS.filter((_, i) => i % 2 === 0).map((_, i) =>
    tic(CORTE + 6 + i * 2 * SUBE_BARRAS, 0.12),
  ),
  golpeDato(M.importamos, 0.3),
  tic(M.salvo, 0.24),
  camara(M.la, 0.2),
  golpeDato(M.crecio + 6, 0.34),
  camara(CRUDO, 0.22),
  golpeDato(CRUDO + 3, 0.32),
  golpeDato(M.supero, 0.3),
  camara(CORTE_MAPA),
  golpeDato(M.mas + 2, 0.32),
  camara(ACERCA, 0.3),
  tic(ZARPA, 0.3),
  camara(LLEGA - 34, 0.22),
  golpeDato(LLEGA - 12, 0.34),
  golpeDato(M.casi + 2, 0.3),
  camara(M.entre, 0.2),
  golpeDato(M.de10, 0.36),
  ...MONEDAS.map((_, i) => tic(M.de10 + 4 + i, 0.14)),
  camara(CORTE_CIERRE),
  golpeDato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa. portada: las otras preguntas, solo para comparar
export const ReelPetroleo: React.FC<{
  musica?: IdMusica | null;
  marcas?: Marcas;
  portada?: VariantePortada;
}> = ({ musica = null, portada = "quien" }) => (
  <AbsoluteFill>
    <Escena portada={portada} />
    <SonidoReel
      voz={VOZ.archivo}
      tiempos={VOZ.palabras}
      musica={musica}
      efectos={EFECTOS}
    />
  </AbsoluteFill>
);
