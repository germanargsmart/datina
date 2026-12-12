// Opción E: "¿Dónde se gana más?" como mapa documental (video/estilo/familias/e-mapas-documental.md),
// con los colores de Datina (video/REGLAS.md). Datos y mapa de src/datos/ (node scripts/preparar-salarios.mjs).
// 10 s a 30 cuadros por segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { loadFont as cargarInterTight } from "@remotion/google-fonts/InterTight";
import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";
import { loadFont as cargarCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as cargarUnbounded } from "@remotion/google-fonts/Unbounded";
import datos from "../../datos/salarios.json";
import provinciasGeo from "../../datos/provincias.json";
import { enPoses } from "../../estilo/reloj";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina, pesos } from "../../estilo/datina";

const interTight = cargarInterTight("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const inter = cargarInter("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const cinzel = cargarCinzel("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const unbounded = cargarUnbounded("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;

type Props = { codigo_indec: string; nombre: string };
const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;

const FONDO = "#121161"; // índigo de los mapas de la referencia
const TIERRA = "#9393bb";
const CIERRE = 240;
export const DURACION_SALARIOS_MAPA = CIERRE + DURACION_CIERRE_SOL;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Fondo con grilla tenue y viñeta en las esquinas.
const FondoMapa: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const paso = 0.05 * H;
  return (
    <AbsoluteFill style={{ backgroundColor: FONDO }}>
      <svg width={W} height={H}>
        <defs>
          <pattern id="grilla-mapa" width={paso} height={paso} patternUnits="userSpaceOnUse">
            <path d={`M${paso} 0V${paso}M0 ${paso}H${paso}`} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} fill="none" />
          </pattern>
          <radialGradient id="vineta" cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.35} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#grilla-mapa)" />
        <rect width={W} height={H} fill="url(#vineta)" />
      </svg>
    </AbsoluteFill>
  );
};

const Mapa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const f = enPoses(frame, fps);

  const proyeccion = geoTransverseMercator()
    .rotate([65, 0])
    .fitExtent(
      [
        [0.5 * W, 0.05 * H],
        [0.9 * W, 0.95 * H],
      ],
      geo,
    );
  const camino = geoPath(proyeccion);
  const primera = datos.provincias[0];
  const otras = datos.provincias.slice(1, 4);
  const rasgoPrimera = geo.features.find((g) => g.properties.codigo_indec === primera.codigo)!;
  const [cx, cy] = camino.centroid(rasgoPrimera);

  // Cámara: acerca a la primera (cuadros 50 a 95), espera, y se aleja (150 a 190).
  const acercar = interpolate(f, [50, 95], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1) });
  const alejar = interpolate(f, [150, 190], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1) });
  const t = acercar * (1 - alejar);
  const respiro = 1 + 0.007 * (f / fps); // acercamiento lento de espera, 0,7% por segundo
  const escala = (1 + 1.4 * t) * respiro;
  const destinoX = cx + (0.7 * W - cx) * t;
  const destinoY = cy + (0.5 * H - cy) * t;
  const borde = 0.0025 * H;

  const colorPrimera = interpolateColors(f, [60, 75], [TIERRA, DATINA.sol]);
  const colorOtra = (i: number) => interpolateColors(f, [190 + 6 * i, 196 + 6 * i], [TIERRA, DATINA.celeste]);

  // Pregunta palabra por palabra, 5 cuadros entre palabras.
  const palabras = datos.pregunta.split(" ");
  const visibles = Math.max(0, Math.min(palabras.length, Math.floor((f - 8) / 5) + 1));

  const mostrarDato = f >= 95 && f < 150;
  const cifra = Math.round(interpolate(f, [95, 117], [0, primera.valor], clamp));

  const lista = [
    ...datos.provincias.slice(0, 4).map((p, i) => ({ nombre: p.nombre, valor: p.valor, color: i === 0 ? DATINA.sol : DATINA.celeste })),
    { nombre: "Todo el país", valor: datos.pais, color: "rgba(255,255,255,0.75)" },
  ];

  return (
    <AbsoluteFill>
      <FondoMapa W={W} H={H} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="halo" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx={0} dy={0} stdDeviation={0.012 * H} floodColor="#fff" floodOpacity={0.8} />
          </filter>
        </defs>
        <g transform={`translate(${destinoX - escala * cx} ${destinoY - escala * cy}) scale(${escala})`}>
          {geo.features.map((g) => {
            const codigo = g.properties.codigo_indec;
            const i = otras.findIndex((o) => o.codigo === codigo);
            const relleno = codigo === primera.codigo ? colorPrimera : i >= 0 ? colorOtra(i) : TIERRA;
            return (
              <path key={codigo} d={camino(g) ?? ""} fill={relleno} stroke="#fff" strokeWidth={borde / escala} strokeOpacity={0.9} />
            );
          })}
          {f >= 60 ? (
            <path
              d={camino(rasgoPrimera) ?? ""}
              fill={colorPrimera}
              stroke="#fff"
              strokeWidth={(0.005 * H) / escala}
              filter="url(#halo)"
            />
          ) : null}
        </g>
      </svg>

      {/* Logo de disco con el tema, arriba a la izquierda */}
      <div
        style={{
          position: "absolute",
          left: 0.048 * W,
          top: 0.08 * H,
          display: "flex",
          alignItems: "center",
          opacity: interpolate(f, [0, 21], [0, 1], clamp),
        }}
      >
        <div style={{ width: 0.07 * H, height: 0.07 * H, borderRadius: "50%", background: DATINA.sol }} />
        <span
          style={{
            fontFamily: unbounded,
            fontWeight: 800,
            fontSize: 0.042 * H,
            color: "#fff",
            marginLeft: -0.028 * H,
            letterSpacing: "0.02em",
          }}
        >
          <span style={{ color: FONDO }}>S</span>ALARIOS
        </span>
      </div>

      {/* La pregunta */}
      <div
        style={{
          position: "absolute",
          left: 0.048 * W,
          top: 0.2 * H,
          width: 0.4 * W,
          fontFamily: interTight,
          fontWeight: 700,
          fontSize: 0.058 * H,
          lineHeight: 1.08,
          letterSpacing: "-0.02em",
          color: "#fff",
        }}
      >
        {palabras.slice(0, visibles).join(" ")}
      </div>

      {/* El dato de la primera, a la izquierda (sobre el fondo libre) mientras la cámara está cerca */}
      {mostrarDato ? (
        <div style={{ position: "absolute", left: 0.048 * W, top: 0.46 * H }}>
          <div
            style={{
              fontFamily: cinzel,
              fontWeight: 700,
              fontSize: 0.062 * H,
              color: "#fff",
              textShadow: `0 0 ${0.02 * H}px #fff, 0 0 ${0.04 * H}px rgba(255,255,255,0.6)`,
              letterSpacing: "0.04em",
            }}
          >
            {primera.nombre.toUpperCase()}
          </div>
          <div style={{ fontFamily: unbounded, fontWeight: 800, fontSize: 0.06 * H, color: DATINA.sol, marginTop: 0.01 * H }}>
            {pesos(cifra)}
          </div>
          <div style={{ fontFamily: inter, fontSize: 0.03 * H, color: "rgba(255,255,255,0.85)", marginTop: 0.008 * H }}>
            por mes, {datos.mes}
          </div>
        </div>
      ) : null}

      {/* Las cuatro más altas y el país, después de alejarse */}
      {lista.map((fila, i) => {
        const desde = 190 + 6 * i;
        if (f < desde) return null;
        return (
          <div
            key={fila.nombre}
            style={{
              position: "absolute",
              left: 0.048 * W,
              top: 0.5 * H + i * 0.07 * H + (i === 4 ? 0.02 * H : 0),
              width: 0.38 * W,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              borderTop: i === 4 ? "1.5px solid rgba(255,255,255,0.35)" : undefined,
              paddingTop: i === 4 ? 0.015 * H : 0,
            }}
          >
            <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 0.034 * H, color: "#fff" }}>
              <span style={{ display: "inline-block", width: 0.022 * H, height: 0.022 * H, borderRadius: "50%", background: fila.color, marginRight: 0.014 * H }} />
              {fila.nombre}
            </span>
            <span style={{ fontFamily: unbounded, fontWeight: 700, fontSize: 0.032 * H, color: fila.color, fontVariantNumeric: "tabular-nums" }}>
              {pesos(fila.valor)}
            </span>
          </div>
        );
      })}

      {f >= 95 ? (
        <div
          style={{
            position: "absolute",
            left: 0.048 * W,
            bottom: 0.05 * H,
            width: 0.42 * W,
            fontFamily: inter,
            fontSize: 0.02 * H,
            lineHeight: 1.35,
            color: "rgba(255,255,255,0.65)",
          }}
        >
          Fuente: {datos.fuenteCorta}. {datos.mide}, en pesos por mes, {datos.mes}.
        </div>
      ) : null}
      <FirmaDatina color="#d9d9ec" />
    </AbsoluteFill>
  );
};

// El mapa sigue debajo mientras el sol se cierra encima.
export const SalariosMapa: React.FC = () => (
  <AbsoluteFill>
    <Mapa />
    <Sequence from={CIERRE}>
      <CierreSol />
    </Sequence>
  </AbsoluteFill>
);
