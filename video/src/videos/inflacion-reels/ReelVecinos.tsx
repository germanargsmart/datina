// Reel 2 de la inflación: "Perú y Uruguay domaron la inflación. ¿Y la Argentina?" (16 de diciembre de 2026). La otra
// mitad del video de los ceros (../inflacion-ceros/), con el sistema visual oscuro de esta carpeta (./sistema.tsx: el
// autor vio los reels sobre fondo claro y pidió el negro, con el Banco Central nítido atrás). Un solo gráfico de líneas, de 1992 al último año: Perú y Uruguay con el FMI (inflación
// de fin de período) y la Argentina con el INDEC y el IPC de San Luis de 2007 a 2016. Cada línea lleva la bandera de
// su país en la punta. La raya del 10% y la zona de un dígito están siempre. Tres momentos: el gráfico se acerca
// cuando Perú baja del 10%, sigue Uruguay, y se aleja cuando la línea de la Argentina se va para arriba.
// Los 2 años de un dígito de la Argentina valen para los 22 que lleva Uruguay (2004 a 2025), y el gráfico marca esa
// franja: desde 1992 tuvo más (los de la convertibilidad se ven en la línea).
// El cierre es el de siempre: la voz lee la pregunta, pide los comentarios y nombra a Datina sobre el Himno.
// Los momentos salen de los tiempos de la voz grabada (scripts/guion-voz-inflacion-reels.mjs y pausar-voz.py).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { n0, pct } from "../../estilo/textos";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import guion from "../../datos/inflacion-reel2-voz.json";
import tiempos from "../../datos/inflacion-reel2-40s-grave-palabras-final.json";
import {
  caminoHasta,
  type Caja,
  CierrePregunta,
  CierreReel,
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
  type Punto,
  REEL,
  Resalte,
  SonidoReel,
  suave,
  tramo,
  useReel,
  valorEn,
} from "./sistema";
import {
  ANIO_ULT,
  ARG_MAX,
  ARG_UN_DIGITO,
  LINEAS,
  PERU,
  PERU_HIPER,
  REGION_DESDE,
  UMBRAL,
  URUGUAY,
  VENTANA,
} from "./datos";
import {
  BanderaPapel,
  EjeVivo,
  FondoBanco,
  Insignia,
  latido,
  LluviaBilletes,
  type Pais,
  Velo,
} from "./piezas";

// La voz: "Datina - voz grave" a 1,12 y estabilidad 0,3, grabada el 17/12/2026 ("usá la nueva voz para los dos videos"). La de Claudio del 16/12 queda en public/voz
const VOZ: { archivo: string | null; palabras: VozEditada } = {
  archivo: "voz/inflacion-reel2-40s-grave-final.wav",
  palabras: tiempos as VozEditada,
};

// Colores de las líneas. La Argentina, el celeste fuerte del sitio y más gruesa. Perú en rojo y Uruguay en ámbar
// (pedido del autor del 16/12/2026: es la segunda excepción al rojo de video/REGLAS.md, solo para esta línea)
const COLOR: Record<Pais, string> = {
  ARG: REEL.azul,
  PER: REEL.rojo,
  URY: REEL.sol,
};
const ORDEN_PAISES: Pais[] = ["PER", "URY", "ARG"];
const NOMBRE: Record<Pais, string> = {
  ARG: "Argentina",
  PER: PERU.nombre,
  URY: URUGUAY.nombre,
};

// ─── Lo que dice la voz tiene que ser lo que dan los datos ──────────────────────────────────────────────────────
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (
  PERU_HIPER.v < 1000 ||
  !fraseDe("gancho.tambien").includes("hiperinflación") ||
  !fraseDe("region.peru").includes(`${PERU.seguidos} años seguidos`) ||
  !fraseDe("region.uruguay").includes(String(URUGUAY.seguidos)) ||
  VENTANA.hasta - VENTANA.desde + 1 !== URUGUAY.seguidos ||
  !fraseDe("region.argentina").includes(`${URUGUAY.seguidos} años`) ||
  ARG_UN_DIGITO.length !== 2 ||
  !fraseDe("region.argentina").includes(`solo ${ARG_UN_DIGITO.length} veces`) ||
  ARG_UN_DIGITO[1].a - ARG_UN_DIGITO[0].a < 2 ||
  ORDEN_PAISES.some((c) => LINEAS[c][0].v < UMBRAL || LINEAS[c][0].v >= 100) ||
  LINEAS.PER.some((p) => p.a > PERU.ultimoAlto && p.v >= UMBRAL) ||
  LINEAS.URY.some((p) => p.a > URUGUAY.ultimoAlto && p.v >= UMBRAL)
) {
  throw new Error(
    "La voz del reel de los vecinos dice otra cosa que los datos: node scripts/guion-voz-inflacion-reels.mjs",
  );
}

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(
  guion.frases,
  VOZ.palabras,
  "guiones/inflacion-reels-voz.md",
);
const M = {
  mira: cue("gancho.mira", "Mirá"),
  peru: cue("region.peru", "Perú"),
  p29: cue("region.peru", String(PERU.seguidos)),
  uruguay: cue("region.uruguay", "Uruguay,"),
  u22: cue("region.uruguay", `${URUGUAY.seguidos}.`),
  esos: cue("region.argentina", "En"),
  argentina: cue("region.argentina", "Argentina"),
  dos: cue("region.argentina", String(ARG_UN_DIGITO.length)),
  sueltos: cue("region.sueltos", "Y"),
  pregunta: cue("cierre.pregunta", guion.cierre.pregunta.split(" ")[0]),
  leemos: cue("cierre.leemos", guion.cierre.leemos.split(" ")[0]),
  datina: cue("cierre.datina", "Datina."),
};
const CORTE_GRAFICO = M.mira - 6;
const ARRANQUE = 1996; // hasta dónde llegan las tres líneas antes de que la voz nombre a cada país
const FIN_ARRANQUE = M.peru - 4;
const FIN_PERU = M.p29 + 4;
const FIN_URUGUAY = M.u22 + 10;
const FRANJA = M.esos + 2; // la franja de los 22 años
const INICIO_ARG = M.argentina - 8;
const FIN_ARG = M.dos + 2;
const CORTE_CIERRE = M.pregunta - 8; // la pregunta entra cuando la voz empieza a leerla
const OUTRO = M.datina; // el cierre del sol
enOrden([
  CORTE_GRAFICO,
  M.mira,
  FIN_ARRANQUE,
  M.peru,
  M.p29,
  FIN_PERU,
  M.uruguay,
  M.u22,
  FIN_URUGUAY,
  FRANJA,
  INICIO_ARG,
  M.argentina,
  M.dos,
  FIN_ARG,
  M.sueltos,
  CORTE_CIERRE,
  M.pregunta,
  M.leemos,
  OUTRO,
]);
if (OUTRO - (M.leemos + 8) < 36)
  throw new Error(
    "El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol",
  );
if (CORTE_GRAFICO < 75)
  throw new Error("La portada del reel de los vecinos dura menos de 2,5 s");
if (CORTE_CIERRE - (M.sueltos + 10) < 36)
  throw new Error(
    "Los años sueltos (2004 y 2006) no se ven enteros 1,2 s antes del cierre",
  );
if (CORTE_CIERRE - (M.dos + 12) < 36)
  throw new Error(
    "El rótulo de la Argentina no se ve entero 1,2 s antes del cierre",
  );

export const DURACION_REEL_VECINOS = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelVecinos: Marcas = {
  escenas: [
    0,
    CORTE_GRAFICO,
    M.peru,
    M.p29,
    M.u22,
    FRANJA,
    M.argentina,
    M.dos,
    M.sueltos,
    CORTE_CIERRE,
  ],
  cierre: OUTRO,
};

// ─── La portada ─────────────────────────────────────────────────────────────────────────────────────────────────
const Portada: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const k = tramo(f, CORTE_GRAFICO, 7, suave);
  if (k >= 1) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - k, translate: `0px ${-k * 70 * u}px` }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <BanderaPapel
          pais="PER"
          ancho={236 * u}
          giro={-8}
          style={{ position: "absolute", left: 60 * u, top: 800 * u }}
        />
        <BanderaPapel
          pais="URY"
          ancho={236 * u}
          giro={4}
          style={{ position: "absolute", left: 336 * u, top: 838 * u }}
        />
        <BanderaPapel
          pais="ARG"
          ancho={236 * u}
          giro={-3}
          style={{ position: "absolute", left: 612 * u, top: 804 * u }}
        />
      </div>
      <div
        style={{ position: "absolute", left: izq, top: 1040 * u, width: ancho }}
      >
        <div
          style={{
            ...letra(97 * u, 900, 72),
            lineHeight: 0.97,
            textTransform: "uppercase",
            letterSpacing: "-0.005em",
            whiteSpace: "nowrap",
            textShadow: `0 ${4 * u}px ${24 * u}px rgba(0,0,0,0.75)`,
          }}
        >
          <div>Perú y Uruguay</div>
          <div>
            <Resalte k={tramo(f, 3, 8, suave)}>domaron</Resalte>
            {" la"}
          </div>
          <div>inflación.</div>
          <div style={{ color: REEL.azul }}>¿Y la Argentina?</div>
        </div>
        <div
          style={{
            ...letra(42 * u, 560),
            color: REEL.grafito,
            marginTop: 30 * u,
            lineHeight: 1.15,
          }}
        >
          Años seguidos con inflación de un dígito
        </div>
      </div>
    </AbsoluteFill>
  );
};
if (guion.pregunta !== "Perú y Uruguay domaron la inflación. ¿Y la Argentina?")
  throw new Error(
    "Cambió el titular del reel de los vecinos: ponerlo al día en la portada",
  );

// ─── El gráfico ─────────────────────────────────────────────────────────────────────────────────────────────────
// El techo: 65% para ver de dónde vienen los tres, 30% cuando Perú baja del 10% (el acercamiento) y, con la Argentina,
// sube detrás de su línea hasta que entra el máximo
const TECHO_INICIO = 65;
const TECHO_CERCA = 30;
const TECHO_FINAL = 1.1 * ARG_MAX.v;
const MARCAS = [20, 30, 50, 100, 150, 200];
// Lo que pide la línea de la Argentina cuando su punta va por el año h: lugar para lo que viene en los dos años siguientes
const techoArg = (h: number) => {
  const cerca = LINEAS.ARG.filter((p) => p.a <= h + 2).map((p) => p.v);
  return Math.max(TECHO_CERCA, 1.1 * Math.max(...cerca));
};
const TRAMOS_ARG = Array.from(
  { length: ANIO_ULT - ARRANQUE + 1 },
  (_, i) => ARRANQUE + i,
);
const LOG_ARG = TRAMOS_ARG.map((a) => Math.log(techoArg(a)));

const Grafico: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, der, ancho } = useReel();
  const S = CORTE_GRAFICO;
  const caja: Caja = {
    x0: izq + 104 * u,
    x1: der - 140 * u,
    y0: 740 * u,
    y1: 1410 * u,
  };
  // hasta qué año llega cada línea
  const arranque = interpolate(
    f,
    [S + 8, FIN_ARRANQUE],
    [REGION_DESDE, ARRANQUE],
    { ...clamp, easing: suave },
  );
  const hasta: Record<Pais, number> = {
    PER:
      f < M.peru
        ? arranque
        : interpolate(f, [M.peru, FIN_PERU], [ARRANQUE, ANIO_ULT], {
            ...clamp,
            easing: suave,
          }),
    URY:
      f < M.uruguay
        ? arranque
        : interpolate(f, [M.uruguay, FIN_URUGUAY], [ARRANQUE, ANIO_ULT], {
            ...clamp,
            easing: suave,
          }),
    ARG:
      f < INICIO_ARG
        ? arranque
        : interpolate(f, [INICIO_ARG, FIN_ARG], [ARRANQUE, ANIO_ULT], {
            ...clamp,
            easing: suave,
          }),
  };
  const acerca = tramo(f, M.peru + 6, 16, suave);
  const techoBase = TECHO_INICIO * (TECHO_CERCA / TECHO_INICIO) ** acerca;
  const techo =
    f < INICIO_ARG
      ? techoBase
      : Math.min(
          TECHO_FINAL,
          Math.exp(interpolate(hasta.ARG, TRAMOS_ARG, LOG_ARG, clamp)),
        );
  const X = (a: number) =>
    caja.x0 +
    ((a - REGION_DESDE) / (ANIO_ULT - REGION_DESDE)) * (caja.x1 - caja.x0);
  const Y = (v: number) => caja.y1 - (v / techo) * (caja.y1 - caja.y0);
  const kEjes = tramo(f, S + 3, 8);
  const kFranja = tramo(f, FRANJA, 10, suave);
  const kDos = tramo(f, M.dos, 8, golpe);
  const kSueltos = tramo(f, M.sueltos + 2, 8);

  // las puntas, con su bandera: si dos quedan encimadas, se separan
  const ORDEN = ORDEN_PAISES;
  const R = 31 * u;
  // la bandera no baja de la base del gráfico: taparía los años del eje
  const puntas = ORDEN.map((c) => {
    const v = valorEn(LINEAS[c], hasta[c]);
    const y = Math.max(caja.y0, Y(v));
    return { c, v, x: X(hasta[c]), y, yb: Math.min(y, caja.y1 - R) };
  });
  const SEPARA = 2 * R + 4 * u;
  const porAltura = [...puntas].sort((p, q) => q.y - p.y); // de abajo hacia arriba
  porAltura.forEach((p, i) => {
    const previa = porAltura[i - 1];
    if (previa && Math.abs(previa.x - p.x) < SEPARA)
      p.yb = Math.min(p.yb, previa.yb - SEPARA);
  });

  const filas: {
    c: Pais;
    desde: number;
    texto: React.ReactNode;
    nota?: string;
  }[] = [
    {
      c: "PER",
      desde: M.p29,
      texto: (
        <>
          {`${NOMBRE.PER}: `}
          <b style={{ color: COLOR.PER, fontWeight: 950 }}>
            {n0(PERU.seguidos)}
          </b>
          {" años seguidos"}
        </>
      ),
    },
    {
      c: "URY",
      desde: M.u22,
      texto: (
        <>
          {`${NOMBRE.URY}: `}
          <b style={{ color: COLOR.URY, fontWeight: 950 }}>
            {n0(URUGUAY.seguidos)}
          </b>
          {" años seguidos"}
        </>
      ),
    },
    {
      c: "ARG",
      desde: M.dos,
      texto: (
        <>
          {`${NOMBRE.ARG}: solo `}
          <b style={{ color: COLOR.ARG, fontWeight: 950 }}>
            {n0(ARG_UN_DIGITO.length)}
          </b>
          {" años sueltos"}
        </>
      ),
      nota: `en los mismos ${n0(URUGUAY.seguidos)} años que Uruguay, de ${VENTANA.desde} a ${VENTANA.hasta}`,
    },
  ];
  return (
    <>
      <Encabezado
        f={f}
        desde={S + 2}
        sobre={`Inflación de cada año (dic. a dic.), ${REGION_DESDE} a ${ANIO_ULT}`}
      />
      {/* de dónde vienen los tres, hasta que entra el primer rótulo */}
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 350 * u,
          width: ancho,
          ...letra(74 * u, 850, 80),
          textWrap: "balance",
          opacity: tramo(f, S + 6, 8) * (1 - tramo(f, M.p29 - 8, 6)),
        }}
      >
        {`En ${REGION_DESDE}, los tres tenían inflación de dos dígitos`}
      </div>
      {/* los tres rótulos: cada uno entra cuando la voz dice su cifra */}
      <div
        style={{
          position: "absolute",
          left: izq,
          top: 344 * u,
          width: ancho,
          display: "flex",
          flexDirection: "column",
          gap: 20 * u,
        }}
      >
        {filas.map((fila) => (
          <Entra
            key={fila.c}
            f={f}
            desde={fila.desde}
            duracion={10}
            sube={24 * u}
            conGolpe
            style={{ display: "flex", alignItems: "center", gap: 20 * u }}
          >
            <Insignia pais={fila.c} tamano={78 * u} />
            <div>
              <div style={{ ...letra(52 * u, 850, 80), whiteSpace: "nowrap" }}>
                {fila.texto}
              </div>
              {fila.nota ? (
                <div
                  style={{
                    ...letra(28 * u, 560),
                    color: REEL.grafito,
                    marginTop: 6 * u,
                    whiteSpace: "nowrap",
                  }}
                >
                  {fila.nota}
                </div>
              ) : null}
            </div>
          </Entra>
        ))}
      </div>

      <EjeVivo
        caja={caja}
        techo={techo}
        marcas={MARCAS}
        umbral={UMBRAL}
        k={kEjes}
      />
      <div
        style={{
          position: "absolute",
          left: caja.x0,
          top: caja.y1 + 64 * u,
          display: "flex",
          alignItems: "center",
          gap: 10 * u,
          ...letra(26 * u, 650),
          color: REEL.grafito,
          opacity: kEjes,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 44 * u,
            height: 22 * u,
            backgroundColor: REEL.celesteSuave,
            borderTop: `${3 * u}px dotted ${REEL.grafito}`,
          }}
        />
        {`Zona de un dígito: menos de ${pct(UMBRAL)}`}
      </div>
      <EjeX
        caja={caja}
        d={{ a0: REGION_DESDE, a1: ANIO_ULT, v0: 0, v1: techo }}
        anios={[1995, 2005, 2015, ANIO_ULT]}
        k={kEjes}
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
          <clipPath id="vecinos-caja">
            <rect
              x={caja.x0 - 20 * u}
              y={caja.y0}
              width={caja.x1 - caja.x0 + 40 * u}
              height={caja.y1 - caja.y0 + 12 * u}
            />
          </clipPath>
        </defs>
        {/* la franja de los años que lleva Uruguay */}
        <rect
          x={X(VENTANA.desde - 0.5)}
          y={caja.y0}
          width={(X(VENTANA.hasta) - X(VENTANA.desde - 0.5)) * kFranja}
          height={caja.y1 - caja.y0}
          fill={REEL.sol}
          opacity={0.1}
        />
        <line
          x1={X(VENTANA.desde - 0.5)}
          x2={X(VENTANA.desde - 0.5)}
          y1={caja.y0}
          y2={caja.y1}
          stroke={REEL.sol}
          strokeWidth={2.5 * u}
          strokeDasharray={`${8 * u} ${8 * u}`}
          opacity={kFranja}
        />
        <g clipPath="url(#vecinos-caja)">
          {ORDEN.map((c) => (
            <path
              key={c}
              d={caminoHasta(LINEAS[c] as Punto[], hasta[c], X, Y)}
              fill="none"
              stroke={COLOR[c]}
              strokeWidth={(c === "ARG" ? 10 : 6.5) * u}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
        </g>
        {/* los dos años de un dígito de la Argentina, en su celeste: el amarillo ya es la línea de Uruguay */}
        {ARG_UN_DIGITO.map((p) => (
          <circle
            key={p.a}
            cx={X(p.a)}
            cy={Y(p.v)}
            r={(17 + 6 * latido(f, M.sueltos + 2)) * u * kDos}
            fill={COLOR.ARG}
            stroke={REEL.tinta}
            strokeWidth={4 * u}
            opacity={kDos}
          />
        ))}
        {/* de la punta a su bandera, cuando se corrió */}
        {puntas.map((p) =>
          Math.abs(p.yb - p.y) > 2 * u ? (
            <line
              key={p.c}
              x1={p.x}
              y1={p.y}
              x2={p.x}
              y2={p.yb}
              stroke={COLOR[p.c]}
              strokeWidth={2.5 * u}
              opacity={kEjes}
            />
          ) : null,
        )}
      </svg>
      <Etiqueta
        x={X(VENTANA.desde - 0.5) + 12 * u}
        y={caja.y0 + 26 * u}
        k={kFranja}
        tamano={27}
        peso={750}
        color={REEL.grafito}
      >
        {`${VENTANA.desde} a ${VENTANA.hasta}`}
      </Etiqueta>
      {ARG_UN_DIGITO.map((p, i) => (
        <Etiqueta
          key={p.a}
          x={X(p.a) + (i ? 12 : -12) * u}
          y={Y(p.v) - 54 * u}
          k={kSueltos}
          ancla={i ? "izquierda" : "derecha"}
          tamano={32}
          peso={850}
        >
          {p.a}
        </Etiqueta>
      ))}
      {/* la bandera de cada país en la punta de su línea, con su cifra */}
      {puntas.map((p) => (
        <div
          key={p.c}
          style={{
            position: "absolute",
            left: p.x - R,
            top: p.yb - R,
            display: "flex",
            alignItems: "center",
            gap: 8 * u,
            opacity: tramo(f, S + 8, 6),
          }}
        >
          <Insignia pais={p.c} tamano={2 * R} />
          <span
            style={{
              ...letra(31 * u, 850, 86),
              color: COLOR[p.c],
              whiteSpace: "nowrap",
              textShadow: `0 0 ${5 * u}px ${REEL.fondo}, 0 0 ${5 * u}px ${REEL.fondo}, 0 0 ${9 * u}px ${REEL.fondo}`,
            }}
          >
            {pct(p.v)}
          </span>
        </div>
      ))}
      <FuenteReel
        f={f}
        desde={S + 8}
        texto="Fuente: FMI (Perú y Uruguay) e INDEC, con el IPC de San Luis de 2007 a 2016"
      />
    </>
  );
};

// ─── El video ────────────────────────────────────────────────────────────────────────────────────────────────
// De atrás para adelante: el Banco Central, la lluvia de billetes, el velo, la escena y la firma. El edificio se ve
// entero en la portada y queda apagado detrás del gráfico, donde solo caen los billetes de atrás.
const Escena: React.FC = () => {
  const { f, frame, u } = useReel();
  const [escena, desde] =
    frame < CORTE_GRAFICO + 7
      ? ([null, 0] as const)
      : frame < CORTE_CIERRE
        ? ([<Grafico key="grafico" f={f} />, CORTE_GRAFICO] as const)
        : ([
            <CierrePregunta
              key="cierre"
              f={f}
              desde={CORTE_CIERRE + 2}
              leemos={M.leemos}
              pedido={guion.cierre.leemos}
              pregunta={guion.cierre.pregunta}
              tamano={108}
            />,
            CORTE_CIERRE,
          ] as const);
  const sale1 = tramo(f, CORTE_GRAFICO - 2, 12, suave); // se va la portada
  const cierre = tramo(f, CORTE_CIERRE - 2, 12, suave);
  const luz = entre(entre(0.96, 0.24, sale1), 0.4, cierre);
  const piso = entre(0.56, 0.87, sale1); // la vereda con gente, siempre en negro
  const nitida = Math.max(0.8 * (1 - sale1), 0.5 * cierre);
  return (
    <AbsoluteFill>
      <FondoBanco luz={luz} piso={piso} />
      <LluviaBilletes
        f={f}
        capa="fondo"
        atras={entre(1, 0.45, sale1 * (1 - cierre))}
        medio={nitida}
      />
      <Velo desde={0.5} hasta={0.88} k={1 - sale1} />
      <Velo desde={0.36} hasta={0.78} k={0.5 * sale1 * (1 - cierre)} />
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
  golpeDato(2, 0.25),
  camara(CORTE_GRAFICO),
  { archivo: "lapiz", desde: M.peru, volumen: 0.2 },
  camara(M.peru + 6, 0.2),
  golpeDato(M.p29, 0.35),
  tic(M.uruguay),
  golpeDato(M.u22, 0.35),
  tic(FRANJA),
  camara(INICIO_ARG, 0.3),
  golpeDato(M.dos, 0.4),
  tic(M.sueltos + 2),
  camara(CORTE_CIERRE),
  golpeDato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelVecinos: React.FC<{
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
