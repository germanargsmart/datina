// Reel 1 de la inflación: "¿Cuántos ceros le sacó la Argentina a su moneda?" (16 de diciembre de 2026). Sale de partir
// en dos el video de los ceros (../inflacion-ceros/), por pedido del autor, sin las conversiones de 1983 (el peso de
// hoy, los 416, los 6.600 y el colectivo). Primero se armó sobre fondo claro. El autor lo vio y pidió "el fondo color
// negro como en el primer video largo", con el Banco Central "mucho más nítido atrás" y lluvia de billetes: el sistema
// visual es el oscuro de esta carpeta (./sistema.tsx).
// Cuatro bloques: la portada con el Banco Central y los 13 ceros, las cuatro monedas con su billete, la línea de la
// inflación de cada año con su eje (casi 8 de cada 10 años y el pico de 1989, que no entra hasta que el gráfico se
// aleja) y los precios en democracia. El cierre es el de siempre ("el final es con himno y comentario"): la voz lee
// la pregunta, pide los comentarios y nombra a Datina sobre la frase del Himno, con el cierre del sol.
// Los momentos salen de los tiempos de la voz grabada (scripts/guion-voz-inflacion-reels.mjs y pausar-voz.py).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { n0, pct } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import guion from "../../datos/inflacion-reel1-voz.json";
import tiempos from "../../datos/inflacion-reel1-40s-grave-palabras-final.json";
import {
  caminoHasta,
  type Caja,
  CierrePregunta,
  CierreReel,
  CifraGigante,
  clamp,
  duracionReel,
  EjeX,
  Encabezado,
  Entra,
  entre,
  Etiqueta,
  FirmaReel,
  FuenteReel,
  golpe,
  letra,
  REEL,
  sale,
  SonidoReel,
  suave,
  tramo,
  useReel,
  valorEn,
} from "./sistema";
import {
  ANIO_INI,
  ANIO_MIDE,
  ANIO_ULT,
  CON_DOS,
  DEMO,
  DEMOCRACIA_DESDE,
  DESDE,
  HASTA,
  HIPER,
  MIL,
  MONEDAS,
  MULT_MILLONES,
  RECORD,
  SERIE,
  TOTAL,
  UMBRAL,
} from "./datos";
import {
  Billete,
  EjeVivo,
  FondoBanco,
  FotoArchivo,
  Golpe,
  LluviaBilletes,
  Velo,
} from "./piezas";

// La voz: "Datina - voz grave" a 1,12 y estabilidad 0,3, grabada el 17/12/2026 ("usá la nueva voz para los dos videos"). La de Claudio del 16/12 queda en public/voz
const VOZ: { archivo: string | null; palabras: VozEditada } = {
  archivo: "voz/inflacion-reel1-40s-grave-final.wav",
  palabras: tiempos as VozEditada,
};

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
const deCada10 = (CON_DOS / SERIE.length) * 10;
if (
  !fraseDe("gancho.respuesta").includes(`${TOTAL} ceros`) ||
  !fraseDe("gancho.respuesta").includes(String(DESDE)) ||
  !fraseDe("gancho.democracia").includes(`Y ${DEMO} `) ||
  MONEDAS.length !== 4 ||
  !fraseDe("fondo.cambios").startsWith("Cuatro") ||
  !fraseDe("fondo.vivimos").includes(String(ANIO_MIDE)) ||
  !(deCada10 >= 7.5 && deCada10 < 8) ||
  !fraseDe("fondo.vivimos").includes("casi 8 de cada 10") ||
  !fraseDe("giro.pico").includes(String(RECORD.anio)) ||
  !(RECORD.valor >= 4750 && RECORD.valor < 5000) ||
  !fraseDe("giro.pico").includes(`cerca de ${n0(5000)}`) ||
  !fraseDe("entonces.hoy").includes(`más de ${n0(MULT_MILLONES)} millones`)
) {
  throw new Error(
    "La voz del reel de los ceros dice otra cosa que los datos: node scripts/guion-voz-inflacion-reels.mjs",
  );
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(
  guion.frases,
  VOZ.palabras,
  "guiones/inflacion-reels-voz.md",
);
const M = {
  trece: cue("gancho.respuesta", String(TOTAL)),
  siete: cue("gancho.democracia", String(DEMO)),
  cuatro: cue("fondo.cambios", "Cuatro"),
  borrar: cue("fondo.cambios", "borrar"),
  desde: cue("fondo.vivimos", "Desde"),
  ocho: cue("fondo.vivimos", "8"),
  pico: cue("giro.pico", "El"),
  hiper: cue("giro.pico", "hiperinflación"),
  cerca: cue("giro.pico", "cerca"),
  enDemocracia: cue("entonces.hoy", "en"),
  mult: cue("entonces.hoy", n0(MULT_MILLONES)),
  pregunta: cue("cierre.pregunta", guion.cierre.pregunta.split(" ")[0]),
  leemos: cue("cierre.leemos", guion.cierre.leemos.split(" ")[0]),
  datina: cue("cierre.datina", "Datina."),
};
// La línea de la inflación, en rojo: el autor volvió a pedir la "montaña rusa roja" para este reel (16/12/2026).
// Sobre el negro va el rojo aclarado del sistema
const ROJO = REEL.rojo;

const CORTE_MONEDAS = M.cuatro - 8;
const PASO_MONEDA = 15; // de una moneda a la siguiente
const SUMA = Math.max(M.borrar, M.cuatro + 4 * PASO_MONEDA + 6);
const CORTE_CURVA = M.desde - 8;
const INICIO_LINEA = CORTE_CURVA + 8;
const FIN_LINEA = M.ocho + 10; // la línea llega al último año cuando la voz dice "8 de cada 10"
const SE_VA_OCHO = M.pico - 2;
const ALEJA = M.hiper - 6; // el gráfico se aleja hasta que entra 1989
const FIN_ALEJA = ALEJA + 24;
const GOLPE_PICO = M.cerca - 2;
const CORTE_MULT = M.enDemocracia - 6;
const CORTE_CIERRE = M.pregunta - 8; // la pregunta entra cuando la voz empieza a leerla
const OUTRO = M.datina; // el cierre del sol
enOrden([
  M.trece,
  M.siete,
  CORTE_MONEDAS,
  M.cuatro,
  SUMA,
  CORTE_CURVA,
  INICIO_LINEA,
  M.ocho,
  FIN_LINEA,
  SE_VA_OCHO,
  ALEJA,
  GOLPE_PICO,
  CORTE_MULT,
  M.mult,
  CORTE_CIERRE,
  M.pregunta,
  M.leemos,
  OUTRO,
]);
if (OUTRO - (M.leemos + 8) < 36)
  throw new Error(
    "El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol",
  );
// Cada rótulo, entero 1,2 s antes de su corte
const ENTERO = 36;
for (const [que, listo, corte] of [
  ["los 7 de la democracia", M.siete + 10, CORTE_MONEDAS],
  ["la suma de los ceros", SUMA + 10, CORTE_CURVA],
  ["casi 8 de cada 10", M.ocho + 12, SE_VA_OCHO],
  ["el pico de 1989", GOLPE_PICO + 12, CORTE_MULT],
  ["los precios en democracia", M.mult + 12, CORTE_CIERRE],
] as const) {
  if (corte - listo < ENTERO)
    throw new Error(
      `El rótulo de ${que} se ve entero ${corte - listo} cuadros antes de su corte: hacen falta ${ENTERO}`,
    );
}

export const DURACION_REEL_CEROS = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelCeros: Marcas = {
  escenas: [
    0,
    M.trece,
    M.siete,
    CORTE_MONEDAS,
    SUMA,
    CORTE_CURVA,
    M.ocho,
    ALEJA,
    GOLPE_PICO,
    CORTE_MULT,
    M.mult,
    CORTE_CIERRE,
  ],
  cierre: OUTRO,
};

// ─── La portada ──────────────────────────────────────────────────────────────────────────────────────────────
// El Banco Central, nítido y a cuadro entero (va en el fondo de la escena), con la lluvia de billetes por delante. La
// pregunta gigante está entera en el cuadro 0, sobre el negro de abajo. Cuando la voz dice "13", la pregunta se
// achica y la respuesta ocupa su lugar.
const Portada: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const k = tramo(f, CORTE_MONEDAS, 7, suave);
  if (k >= 1) return null;
  const achica = tramo(f, M.trece - 5, 9, suave);
  const k7 = tramo(f, M.siete - 2, 8, sale);
  return (
    <AbsoluteFill style={{ opacity: 1 - k, translate: `0px ${-k * 70 * u}px` }}>
      <div
        style={{ position: "absolute", left: izq, top: 1010 * u, width: ancho }}
      >
        <div
          style={{
            ...letra(128 * u, 900, 72),
            lineHeight: 0.97,
            textTransform: "uppercase",
            letterSpacing: "-0.005em",
            textWrap: "balance",
            scale: String(entre(1, 0.3, achica)),
            transformOrigin: "0% 0%",
            color: achica > 0.5 ? REEL.grafito : REEL.tinta,
            textShadow: `0 ${4 * u}px ${24 * u}px rgba(0,0,0,0.75)`,
          }}
        >
          {guion.pregunta}
        </div>
      </div>
      <div
        style={{ position: "absolute", left: izq, top: 1186 * u, width: ancho }}
      >
        <Golpe
          f={f}
          desde={M.trece}
          style={{ display: "flex", alignItems: "baseline", gap: 22 * u }}
        >
          <span
            style={{
              ...letra(370 * u, 1000, 72),
              color: REEL.sol,
              lineHeight: 0.8,
              letterSpacing: "-0.02em",
            }}
          >
            {n0(TOTAL)}
          </span>
          <span style={{ ...letra(138 * u, 900, 72), lineHeight: 0.8 }}>
            CEROS
          </span>
        </Golpe>
        <div
          style={{
            ...letra(50 * u, 650),
            marginTop: 30 * u,
            opacity: tramo(f, M.trece + 8, 8),
            whiteSpace: "nowrap",
          }}
        >
          {`desde ${DESDE}`}
          <span style={{ opacity: k7 }}>
            {" · "}
            <span
              style={{
                backgroundColor: REEL.sol,
                color: REEL.sobreSol,
                borderRadius: 8 * u,
                padding: `0 ${10 * u}px`,
                fontWeight: 850,
              }}
            >{`${n0(DEMO)} en democracia`}</span>
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Las cuatro monedas ─────────────────────────────────────────────────────────────────────────────────────────
// El billete de cada una: los que pasó el autor (el de pesos argentinos, el de 5.000 que mandó después)
const BILLETE_DE = [
  "peso-ley-1.png",
  "peso-argentino.png",
  "austral-10000.png",
  "peso-hoy-10000.png",
];
const Monedas: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const S = CORTE_MONEDAS;
  const ALTO = 222;
  return (
    <>
      <Encabezado
        f={f}
        desde={S + 2}
        sobre={`De ${DESDE} a ${MONEDAS[MONEDAS.length - 1].anio}`}
        titulo="Cuatro cambios de moneda"
      />
      {MONEDAS.map((m, i) => {
        const t0 = M.cuatro + i * PASO_MONEDA;
        return (
          <Entra
            key={m.nombre}
            f={f}
            desde={t0}
            duracion={9}
            sube={30 * u}
            style={{
              position: "absolute",
              left: izq,
              top: (468 + i * ALTO) * u,
              width: ancho,
              height: ALTO * u,
              display: "flex",
              alignItems: "center",
              gap: 30 * u,
            }}
          >
            <div
              style={{
                width: 330 * u,
                rotate: `${[-3, 2.5, -2, 3][i]}deg`,
                flexShrink: 0,
              }}
            >
              <Billete
                archivo={BILLETE_DE[i]}
                ancho={330 * u}
                semilla={`moneda-${i}`}
                que={`Billete de ${m.nombre.toLowerCase()}`}
              />
            </div>
            <div>
              <div
                style={{
                  ...letra(40 * u, 750, 88),
                  color: REEL.grafito,
                  whiteSpace: "nowrap",
                }}
              >{`${m.nombre} · ${m.anio}`}</div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 14 * u,
                  scale: String(entre(0.7, 1, tramo(f, t0 + 4, 9, golpe))),
                  transformOrigin: "0% 80%",
                }}
              >
                <span
                  style={{
                    ...letra(118 * u, 1000, 76),
                    color: REEL.azul,
                    lineHeight: 0.95,
                  }}
                >{`−${n0(m.ceros)}`}</span>
                <span style={{ ...letra(62 * u, 850, 80) }}>ceros</span>
              </div>
            </div>
          </Entra>
        );
      })}
      <Entra
        f={f}
        desde={SUMA}
        duracion={9}
        sube={20 * u}
        conGolpe
        style={{ position: "absolute", left: izq, top: 1386 * u, width: ancho }}
      >
        <span style={{ ...letra(58 * u, 800, 84), whiteSpace: "nowrap" }}>
          {`${MONEDAS.map((m) => n0(m.ceros)).join(" + ")} = `}
          <span
            style={{
              backgroundColor: REEL.sol,
              color: REEL.sobreSol,
              borderRadius: 10 * u,
              padding: `0 ${14 * u}px`,
              fontWeight: 950,
            }}
          >{`${n0(TOTAL)} ceros`}</span>
        </span>
      </Entra>
      <FuenteReel
        f={f}
        desde={S + 8}
        texto="Fuente: BCRA y la norma de cada moneda"
      />
    </>
  );
};

// ─── La línea de la inflación ───────────────────────────────────────────────────────────────────────────────────
// El techo del gráfico: arranca en 130% (se leen los años comunes), sube cuando la línea llega a los años de tres
// cifras y, cuando la voz nombra la hiperinflación, se aleja hasta que entra 1989.
const TECHO_INICIO = 130;
const SALTO = SERIE.find((p) => p.v > TECHO_INICIO)!.a; // el primer año que no entra
const TECHO_MEDIO =
  1.1 * Math.max(...SERIE.filter((p) => p.v < MIL).map((p) => p.v));
const TECHO_FINAL = 1.08 * RECORD.valor;
const MARCAS = [25, 50, 100, 250, 500, 1000, 2000, 3000, 4000, 5000];
const cuadroDe = (a: number) =>
  INICIO_LINEA +
  ((a - ANIO_INI) / (ANIO_ULT - ANIO_INI)) * (FIN_LINEA - INICIO_LINEA);
const Curva: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, der, ancho } = useReel();
  const S = CORTE_CURVA;
  const caja: Caja = {
    x0: izq + 118 * u,
    x1: der - 14 * u,
    y0: 770 * u,
    y1: 1320 * u,
  };
  const hasta = interpolate(
    f,
    [INICIO_LINEA, FIN_LINEA],
    [ANIO_INI, ANIO_ULT],
    clamp,
  ); // paso parejo: es una línea que se dibuja
  const sube = tramo(f, cuadroDe(SALTO - 2.5), 12, suave);
  const aleja = interpolate(f, [ALEJA, FIN_ALEJA], [0, 1], {
    ...clamp,
    easing: suave,
  });
  const techo =
    TECHO_INICIO *
    (TECHO_MEDIO / TECHO_INICIO) ** sube *
    (TECHO_FINAL / TECHO_MEDIO) ** aleja;
  const X = (a: number) =>
    caja.x0 + ((a - ANIO_INI) / (ANIO_ULT - ANIO_INI)) * (caja.x1 - caja.x0);
  const Y = (v: number) => caja.y1 - (v / techo) * (caja.y1 - caja.y0);
  const linea = caminoHasta(SERIE, hasta, X, Y);
  const punta = { x: X(hasta), y: Math.max(caja.y0, Y(valorEn(SERIE, hasta))) };
  const paso = (caja.x1 - caja.x0) / (SERIE.length - 1);
  const pintados = SERIE.filter((p) => p.a <= hasta && p.v >= UMBRAL).length;
  const noEntran =
    tramo(f, cuadroDe(HIPER[0].a) + 2, 6) * (1 - tramo(f, ALEJA, 6));
  const kPico = tramo(f, FIN_ALEJA - 6, 8, golpe);
  const kOcho = tramo(f, M.ocho, 6) * (1 - tramo(f, SE_VA_OCHO, 6));
  return (
    <>
      <Encabezado
        f={f}
        desde={S + 2}
        sobre={`Inflación de cada año (dic. a dic.), ${ANIO_INI} a ${ANIO_ULT}`}
      />
      {/* casi 8 de cada 10 años */}
      <div
        style={{ position: "absolute", left: izq, top: 338 * u, width: ancho }}
      >
        <Golpe f={f} desde={M.ocho} sale={SE_VA_OCHO}>
          <div
            style={{
              ...letra(126 * u, 1000, 72),
              lineHeight: 0.9,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            <div>
              {"Casi "}
              <span style={{ color: REEL.azul }}>8</span>
              {" de"}
            </div>
            <div>
              {"cada "}
              <span style={{ color: REEL.azul }}>10</span>
              {" años"}
            </div>
          </div>
        </Golpe>
        <div
          style={{
            ...letra(40 * u, 600),
            color: REEL.grafito,
            marginTop: 20 * u,
            opacity: kOcho * tramo(f, M.ocho + 6, 8),
          }}
        >
          <span
            style={{
              backgroundColor: REEL.sol,
              borderRadius: 8 * u,
              padding: `0 ${10 * u}px`,
              fontWeight: 850,
              color: REEL.sobreSol,
            }}
          >{`${n0(CON_DOS)} de ${n0(SERIE.length)} años`}</span>
          {` con inflación de ${pct(UMBRAL)} o más`}
        </div>
      </div>
      {/* el pico */}
      <CifraGigante
        f={f}
        desde={GOLPE_PICO}
        top={338}
        cifra={pct(RECORD.valor)}
        tamano={182}
        color={ROJO}
        nota={`Inflación de ${RECORD.anio}, de diciembre a diciembre`}
      />

      <EjeVivo
        caja={caja}
        techo={techo}
        marcas={MARCAS}
        umbral={UMBRAL}
        k={tramo(f, S + 4, 8)}
      />
      <EjeX
        caja={caja}
        d={{ a0: ANIO_INI, a1: ANIO_ULT, v0: 0, v1: techo }}
        anios={[1950, 1970, 1990, 2010]}
        k={tramo(f, S + 4, 8)}
      />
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
          <clipPath id="curva-caja">
            <rect
              x={caja.x0 - 20 * u}
              y={caja.y0}
              width={caja.x1 - caja.x0 + 40 * u}
              height={caja.y1 - caja.y0 + 10 * u}
            />
          </clipPath>
        </defs>
        <g clipPath="url(#curva-caja)">
          <path
            d={`${linea} L${punta.x.toFixed(1)} ${caja.y1} L${caja.x0} ${caja.y1} Z`}
            fill={ROJO}
            opacity={0.24}
          />
          <path
            d={linea}
            fill="none"
            stroke={ROJO}
            strokeWidth={8 * u}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
        {hasta < ANIO_ULT ? (
          <circle
            cx={punta.x}
            cy={punta.y}
            r={10 * u}
            fill={ROJO}
            stroke={REEL.papel}
            strokeWidth={3 * u}
          />
        ) : null}
        {/* un casillero por año: lleno si la inflación fue de 10% o más */}
        {SERIE.map((p) => {
          const lleno = p.v >= UMBRAL && p.a <= hasta;
          return (
            <rect
              key={p.a}
              x={X(p.a) - paso * 0.38}
              y={caja.y1 + 72 * u}
              width={paso * 0.76}
              height={22 * u}
              rx={2 * u}
              fill={lleno ? REEL.azul : REEL.grisSuave}
              opacity={tramo(f, S + 6, 8)}
            />
          );
        })}
        {/* el pico, cuando ya entra */}
        <circle
          cx={X(RECORD.anio)}
          cy={Y(RECORD.valor)}
          r={13 * u * kPico}
          fill={REEL.sol}
          stroke={REEL.fondo}
          strokeWidth={3 * u}
          opacity={kPico}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: caja.x0,
          top: caja.y1 + 104 * u,
          ...letra(25 * u, 600),
          color: REEL.gris,
          opacity: tramo(f, S + 10, 8),
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 16 * u,
            height: 16 * u,
            borderRadius: 2 * u,
            backgroundColor: REEL.azul,
            marginRight: 8 * u,
          }}
        />
        {`años con ${pct(UMBRAL)} o más: `}
        <span style={{ ...letra(27 * u, 850), color: REEL.tinta }}>
          {n0(pintados)}
        </span>
      </div>
      <Etiqueta
        x={X(HIPER[0].a) - 18 * u}
        y={caja.y0 + 34 * u}
        k={noEntran}
        ancla="derecha"
        tamano={34}
        peso={800}
      >
        {`${HIPER.map((p) => p.a).join(" y ")}: no entran`}
      </Etiqueta>
      <Etiqueta
        x={X(RECORD.anio) + 26 * u}
        y={Y(RECORD.valor) + 8 * u}
        k={kPico}
        tamano={36}
        peso={850}
      >
        {RECORD.anio}
      </Etiqueta>
      {/* la foto de la época, en el hueco que deja el gráfico cuando se aleja */}
      <Entra
        f={f}
        desde={FIN_ALEJA - 4}
        duracion={10}
        sube={30 * u}
        conGolpe
        origen="50% 50%"
        style={{
          position: "absolute",
          left: caja.x0 + 8 * u,
          top: caja.y0 + 24 * u,
        }}
      >
        <FotoArchivo
          id="hiperinflacion-1989"
          etiqueta={`${RECORD.anio} · Hiperinflación`}
          ancho={370 * u}
        />
      </Entra>
      <FuenteReel
        f={f}
        desde={S + 8}
        texto="Fuente: INDEC, con el IPC de San Luis de 2007 a 2016"
      />
    </>
  );
};

// ─── Los precios en democracia ──────────────────────────────────────────────────────────────────────────────────
const Multiplico: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const S = CORTE_MULT;
  return (
    <>
      <div
        style={{ position: "absolute", left: izq, top: 560 * u, width: ancho }}
      >
        <Entra f={f} desde={S + 2} duracion={9} sube={24 * u}>
          <div
            style={{
              ...letra(34 * u, 700),
              color: REEL.azul,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            En democracia
          </div>
          <div
            style={{
              ...letra(78 * u, 850, 82),
              marginTop: 12 * u,
              textWrap: "balance",
              textShadow: `0 0 ${14 * u}px ${REEL.fondo}, 0 0 ${14 * u}px ${REEL.fondo}`,
            }}
          >
            Los precios se multiplicaron por más de
          </div>
        </Entra>
      </div>
      <div
        style={{ position: "absolute", left: izq, top: 850 * u, width: ancho }}
      >
        <Golpe f={f} desde={M.mult}>
          <div
            style={{
              ...letra(268 * u, 1000, 72),
              color: REEL.azul,
              lineHeight: 0.84,
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
              textShadow: `0 0 ${18 * u}px ${REEL.fondo}`,
            }}
          >
            <svg
              viewBox="0 0 100 100"
              style={{
                width: "0.42em",
                height: "0.42em",
                marginRight: "0.05em",
                overflow: "visible",
              }}
            >
              <path
                d="M12 12 L88 88 M88 12 L12 88"
                stroke={REEL.azul}
                strokeWidth={26}
                strokeLinecap="round"
              />
            </svg>
            {n0(MULT_MILLONES)}
          </div>
          <div
            style={{
              ...letra(170 * u, 950, 72),
              lineHeight: 0.9,
              marginTop: 8 * u,
            }}
          >
            <span
              style={{
                backgroundColor: REEL.sol,
                color: REEL.sobreSol,
                borderRadius: 14 * u,
                padding: `0 ${16 * u}px`,
              }}
            >
              MILLONES
            </span>
          </div>
        </Golpe>
        <div
          style={{
            ...letra(42 * u, 600),
            color: REEL.grafito,
            marginTop: 34 * u,
            lineHeight: 1.16,
            opacity: tramo(f, M.mult + 8, 8),
            textShadow: `0 0 ${10 * u}px ${REEL.fondo}, 0 0 ${10 * u}px ${REEL.fondo}`,
          }}
        >
          {`De ${DEMOCRACIA_DESDE} a ${HASTA}`}
        </div>
      </div>
      <FuenteReel
        f={f}
        desde={S + 8}
        texto="Fuente: INDEC, con el IPC de San Luis de 2007 a 2016"
      />
    </>
  );
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────
// De atrás para adelante: el Banco Central, los dos planos de atrás de la lluvia, el velo, la escena, los billetes de
// adelante y la firma. El edificio se ve entero en la portada y queda más apagado detrás de los gráficos. La lluvia
// nítida cae en la portada y en la placa de los precios. Detrás de los gráficos quedan solo los billetes de atrás.
const Escena: React.FC = () => {
  const { f, frame, u } = useReel();
  const [escena, desde] =
    frame < CORTE_MONEDAS + 7
      ? ([null, 0] as const)
      : frame < CORTE_CURVA
        ? ([<Monedas key="monedas" f={f} />, CORTE_MONEDAS] as const)
        : frame < CORTE_MULT
          ? ([<Curva key="curva" f={f} />, CORTE_CURVA] as const)
          : frame < CORTE_CIERRE
            ? ([<Multiplico key="mult" f={f} />, CORTE_MULT] as const)
            : ([
                <CierrePregunta
                  key="cierre"
                  f={f}
                  desde={CORTE_CIERRE + 2}
                  leemos={M.leemos}
                  pedido={guion.cierre.leemos}
                  pregunta={guion.cierre.pregunta}
                  tamano={124}
                />,
                CORTE_CIERRE,
              ] as const);
  const sale1 = tramo(f, CORTE_MONEDAS - 2, 12, suave); // se va la portada
  const mult = tramo(f, CORTE_MULT - 2, 12, suave); // entra la placa de los precios
  const cierre = tramo(f, CORTE_CIERRE - 2, 12, suave);
  const luz = entre(entre(entre(0.96, 0.3, sale1), 0.5, mult), 0.36, cierre);
  const piso = entre(entre(0.56, 0.88, sale1), 0.86, mult); // la vereda con gente, siempre en negro
  const nitida = Math.max(1 - sale1, mult * (1 - 0.6 * cierre));
  return (
    <AbsoluteFill>
      <FondoBanco luz={luz} piso={piso} />
      <LluviaBilletes
        f={f}
        capa="fondo"
        atras={entre(1, 0.55, sale1 * (1 - mult))}
        medio={nitida}
      />
      <Velo desde={0.52} hasta={0.88} k={1 - sale1} />
      <Velo
        desde={0.36}
        hasta={0.74}
        k={0.5 * tramo(f, CORTE_CURVA, 10) * (1 - mult)}
      />
      <Velo desde={0.3} hasta={0.74} k={mult * (1 - cierre)} />
      <Velo desde={0.805} hasta={0.835} borde={0.03} k={mult * (1 - cierre)} />
      <Velo desde={0.3} hasta={0.62} k={cierre} />
      <Portada f={f} />
      {escena ? (
        <Entra
          f={f}
          desde={desde + 1}
          duracion={8}
          sube={36 * u}
          escala={0.985}
          origen="50% 50%"
          style={{ position: "absolute", inset: 0 }}
        >
          {escena}
        </Entra>
      ) : null}
      <LluviaBilletes f={f} capa="frente" adelante={nitida} />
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
  golpeDato(M.trece, 0.35),
  tic(M.siete),
  camara(CORTE_MONEDAS),
  ...MONEDAS.map((_, i) => tic(M.cuatro + i * PASO_MONEDA + 4)),
  golpeDato(SUMA),
  camara(CORTE_CURVA),
  { archivo: "lapiz", desde: INICIO_LINEA, volumen: 0.2 },
  golpeDato(M.ocho, 0.35),
  camara(ALEJA, 0.3),
  golpeDato(GOLPE_PICO, 0.4),
  camara(CORTE_MULT),
  golpeDato(M.mult, 0.4),
  camara(CORTE_CIERRE),
  golpeDato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelCeros: React.FC<{
  musica?: IdMusica | null;
  marcas?: Marcas;
}> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel
      voz={VOZ.archivo}
      tiempos={VOZ.palabras}
      musica={musica}
      efectos={EFECTOS}
    />
  </AbsoluteFill>
);
