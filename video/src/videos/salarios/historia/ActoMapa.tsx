// Acto 1 y 2 del guion (video/guiones/salarios-donde-se-gana-mas.md, escenas 1 a 5): el mapa documental
// (familia E) en vertical. 1170 cuadros a 30 por segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { loadFont as cargarInterTight } from "@remotion/google-fonts/InterTight";
import { loadFont as cargarInter } from "@remotion/google-fonts/Inter";
import { loadFont as cargarCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as cargarUnbounded } from "@remotion/google-fonts/Unbounded";
import datos from "../../../datos/salarios.json";
import provinciasGeo from "../../../datos/provincias.json";
import { enPoses } from "../../../estilo/reloj";
import { DATINA, FirmaDatina, pesos } from "../../../estilo/datina";
import { mayus, PATAGONIA, veces } from "../../../estilo/textos";
import { cajaFuente } from "../../../estilo/zonas";

const interTight = cargarInterTight("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const inter = cargarInter("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const cinzel = cargarCinzel("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const unbounded = cargarUnbounded("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;

type Props = { codigo_indec: string; nombre: string };
const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;
export const FONDO_MAPA = "#121161";
const TIERRA = "#9393bb";
export const DURACION_ACTO_MAPA = 1170;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const curva = Easing.bezier(0.6, 0, 0.3, 1);

// Momentos del acto (cuadros)
const T = {
  pregunta: 10,
  sub: 70,
  achica: 170, // la pregunta pasa a encabezado
  pais: 185,
  acercaNeuquen: [390, 440],
  datoNeuquen: 440,
  aleja: [660, 700],
  lista: 705,
  bajaNorte: [900, 950],
  datoUltima: 952,
};

export const FondoMapa: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const L = Math.min(W, H);
  const paso = 0.05 * L;
  return (
    <AbsoluteFill style={{ backgroundColor: FONDO_MAPA }}>
      <svg width={W} height={H}>
        <defs>
          <pattern id="grilla-acto" width={paso} height={paso} patternUnits="userSpaceOnUse">
            <path d={`M${paso} 0V${paso}M0 ${paso}H${paso}`} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} fill="none" />
          </pattern>
          <radialGradient id="vineta-acto" cx="50%" cy="55%" r="80%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.35} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#grilla-acto)" />
        <rect width={W} height={H} fill="url(#vineta-acto)" />
      </svg>
    </AbsoluteFill>
  );
};

// Contador que sube en 10 poses hasta el valor
const contador = (f: number, desde: number, valor: number) =>
  Math.round(interpolate(f, [desde, desde + 25], [0, valor], clamp));

export const ActoMapa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const f = enPoses(frame, fps);

  const proyeccion = geoTransverseMercator()
    .rotate([65, 0])
    .fitExtent(
      [
        [0.12 * W, 0.42 * H],
        [0.88 * W, 0.92 * H],
      ],
      geo,
    );
  const camino = geoPath(proyeccion);
  const rasgo = (codigo: string) => geo.features.find((g) => g.properties.codigo_indec === codigo) as Feature<Geometry, Props>;
  const primera = datos.provincias[0];
  const ultima = datos.provincias[datos.provincias.length - 1];
  const siguientes = datos.provincias.slice(1, 4);
  const [pcx, pcy] = camino.centroid(rasgo(primera.codigo));
  const [ucx, ucy] = camino.centroid(rasgo(ultima.codigo));
  const mcx = 0.5 * W;
  const mcy = 0.67 * H;

  // Cámara: entero → primera → entero → última
  const a1 = interpolate(f, T.acercaNeuquen, [0, 1], { ...clamp, easing: curva });
  const a2 = interpolate(f, T.aleja, [0, 1], { ...clamp, easing: curva });
  const a3 = interpolate(f, T.bajaNorte, [0, 1], { ...clamp, easing: curva });
  const tPrimera = a1 * (1 - a2);
  const escala = (1 + 1.3 * tPrimera + 1.1 * a3) * (1 + 0.006 * (f / fps));
  // el punto que queda en el centro de la zona del mapa
  const foco = {
    x: mcx + (pcx - mcx) * tPrimera + (ucx - mcx) * a3,
    y: mcy + (pcy - mcy) * tPrimera + (ucy - mcy) * a3,
  };
  const destino = { x: mcx, y: mcy };
  const transform = `translate(${destino.x - escala * foco.x} ${destino.y - escala * foco.y}) scale(${escala})`;
  const borde = 0.0035 * L;

  const colorPrimera = interpolateColors(f, [415, 430], [TIERRA, DATINA.sol]);
  const colorSiguiente = (i: number) => interpolateColors(f, [T.lista + 10 * i, T.lista + 10 * i + 6], [TIERRA, DATINA.celeste]);
  const colorUltima = interpolateColors(f, [930, 945], [TIERRA, "#ffffff"]);
  const haloPais = interpolate(f, [T.pais, T.pais + 15, 380, 395], [0, 1, 1, 0], clamp);

  // Pregunta palabra por palabra; después salta a encabezado chico (dos poses, sin interpolar)
  const palabras = datos.pregunta.split(" ");
  const visibles = Math.max(0, Math.min(palabras.length, Math.floor((f - T.pregunta) / 5) + 1));
  const etapaPregunta = f < T.achica ? 0 : f < T.achica + 5 ? 1 : 2;
  const tamPregunta = [0.085, 0.066, 0.05][etapaPregunta] * L;
  const arribaPregunta = [0.13, 0.115, 0.1][etapaPregunta] * H;

  const todasPatagonia = datos.provincias.slice(0, 4).every((p) => PATAGONIA.has(p.codigo));

  // Bloque del dato, debajo del encabezado
  const DatoGrande: React.FC<{ rotulo: string; valor: number; desde: number; color: string; nota?: string; notaDesde?: number }> = ({
    rotulo,
    valor,
    desde,
    color,
    nota,
    notaDesde = 0,
  }) => (
    <div style={{ position: "absolute", left: 0.07 * W, right: 0.07 * W, top: 0.17 * H }}>
      <div
        style={{
          fontFamily: cinzel,
          fontWeight: 700,
          fontSize: (rotulo.length > 12 ? 0.056 : 0.07) * L,
          color: "#fff",
          letterSpacing: "0.04em",
          textShadow: `0 0 ${0.02 * L}px #fff, 0 0 ${0.045 * L}px rgba(255,255,255,0.55)`,
        }}
      >
        {rotulo}
      </div>
      <div style={{ fontFamily: unbounded, fontWeight: 800, fontSize: 0.12 * L, color, lineHeight: 1.1, marginTop: 0.01 * L }}>
        {pesos(contador(f, desde, valor))}
      </div>
      <div style={{ fontFamily: inter, fontSize: 0.038 * L, color: "rgba(255,255,255,0.85)", marginTop: 0.006 * L }}>
        por mes, {datos.mes}
      </div>
      {nota && f >= notaDesde ? (
        <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 0.045 * L, color: "#fff", marginTop: 0.022 * L, lineHeight: 1.25 }}>
          {nota}
        </div>
      ) : null}
    </div>
  );

  return (
    <AbsoluteFill>
      <FondoMapa W={W} H={H} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="halo-acto" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx={0} dy={0} stdDeviation={0.014 * L} floodColor="#fff" floodOpacity={0.85} />
          </filter>
        </defs>
        <g transform={transform}>
          <g filter={haloPais > 0 ? "url(#halo-acto)" : undefined} opacity={1}>
            {geo.features.map((g) => {
              const codigo = g.properties.codigo_indec;
              const i = siguientes.findIndex((s) => s.codigo === codigo);
              const relleno =
                codigo === primera.codigo ? colorPrimera : i >= 0 ? colorSiguiente(i) : codigo === ultima.codigo ? colorUltima : TIERRA;
              return <path key={codigo} d={camino(g) ?? ""} fill={relleno} stroke="#fff" strokeWidth={borde / escala} strokeOpacity={0.9} />;
            })}
          </g>
          {f >= 415 ? (
            <path d={camino(rasgo(primera.codigo)) ?? ""} fill={colorPrimera} stroke="#fff" strokeWidth={(0.006 * L) / escala} filter="url(#halo-acto)" />
          ) : null}
          {f >= 930 ? (
            <path d={camino(rasgo(ultima.codigo)) ?? ""} fill={colorUltima} stroke="#fff" strokeWidth={(0.006 * L) / escala} filter="url(#halo-acto)" />
          ) : null}
        </g>
      </svg>

      {/* banda oscura arriba para que el texto se lea aunque el mapa crezca */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 0.43 * H,
          background: `linear-gradient(${FONDO_MAPA} 0%, ${FONDO_MAPA} 88%, rgba(18,17,97,0) 100%)`,
        }}
      />

      {/* logo de disco */}
      <div style={{ position: "absolute", left: 0.07 * W, top: 0.04 * H, display: "flex", alignItems: "center", opacity: interpolate(f, [0, 21], [0, 1], clamp) }}>
        <div style={{ width: 0.085 * L, height: 0.085 * L, borderRadius: "50%", background: DATINA.sol }} />
        <span style={{ fontFamily: unbounded, fontWeight: 800, fontSize: 0.052 * L, color: "#fff", marginLeft: -0.034 * L, letterSpacing: "0.02em" }}>
          <span style={{ color: FONDO_MAPA }}>S</span>ALARIOS
        </span>
      </div>

      {/* la pregunta: grande y palabra por palabra, después encabezado */}
      <div
        style={{
          position: "absolute",
          left: 0.07 * W,
          right: 0.07 * W,
          top: arribaPregunta,
          fontFamily: interTight,
          fontWeight: 700,
          fontSize: tamPregunta,
          lineHeight: 1.08,
          letterSpacing: "-0.02em",
          color: etapaPregunta === 2 ? "rgba(255,255,255,0.8)" : "#fff",
        }}
      >
        {palabras.slice(0, visibles).join(" ")}
        {f >= T.sub && f < T.achica ? (
          <div
            style={{
              fontFamily: inter,
              fontWeight: 400,
              fontSize: 0.04 * L,
              lineHeight: 1.3,
              letterSpacing: 0,
              color: "rgba(255,255,255,0.85)",
              marginTop: 0.02 * L,
            }}
          >
            {datos.mide}, {datos.mes}
          </div>
        ) : null}
      </div>

      {f >= T.pais && f < T.acercaNeuquen[1] ? (
        <DatoGrande rotulo="TODO EL PAÍS" valor={datos.pais} desde={T.pais + 5} color="#fff" />
      ) : null}
      {f >= T.datoNeuquen && f < T.aleja[0] ? (
        <DatoGrande
          rotulo={primera.nombre.toUpperCase()}
          valor={primera.valor}
          desde={T.datoNeuquen + 5}
          color={DATINA.sol}
          nota={`${veces(primera.valor, datos.pais)} veces el valor del país`}
          notaDesde={T.datoNeuquen + 45}
        />
      ) : null}
      {f >= T.lista && f < T.datoUltima ? (
        <div style={{ position: "absolute", left: 0.07 * W, right: 0.07 * W, top: 0.165 * H }}>
          {datos.provincias.slice(0, 4).map((p, i) =>
            f >= T.lista + 10 * i ? (
              <div key={p.codigo} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 0.012 * H }}>
                <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 0.05 * L, color: "#fff" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: 0.032 * L,
                      height: 0.032 * L,
                      borderRadius: "50%",
                      background: i === 0 ? DATINA.sol : DATINA.celeste,
                      marginRight: 0.02 * L,
                    }}
                  />
                  {p.nombre}
                </span>
                <span style={{ fontFamily: unbounded, fontWeight: 700, fontSize: 0.047 * L, color: i === 0 ? DATINA.sol : DATINA.celeste }}>
                  {pesos(p.valor)}
                </span>
              </div>
            ) : null,
          )}
          {todasPatagonia && f >= T.lista + 60 ? (
            <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 0.045 * L, color: "#fff", marginTop: 0.01 * H }}>
              Las cuatro más altas están en la Patagonia
            </div>
          ) : null}
        </div>
      ) : null}
      {f >= T.datoUltima ? (
        <DatoGrande
          rotulo={ultima.nombre.toUpperCase()}
          valor={ultima.valor}
          desde={T.datoUltima + 5}
          color="#fff"
          nota={`En ${primera.nombre} se gana ${veces(primera.valor, ultima.valor)} veces lo que en ${ultima.nombre}`}
          notaDesde={T.datoUltima + 50}
        />
      ) : null}

      {f >= T.pais ? (
        <div
          style={{
            position: "absolute",
            ...cajaFuente(W, H, { abajo: 0.022, lado: 0.07 }),
            fontFamily: inter,
            fontSize: 0.026 * L,
            lineHeight: 1.35,
            color: "rgba(255,255,255,0.7)",
            textShadow: `0 0 ${0.01 * L}px ${FONDO_MAPA}`,
          }}
        >
          Fuente: {datos.fuenteCorta}. {mayus(datos.mide.toLowerCase())}, en pesos por mes, {datos.mes}.
        </div>
      ) : null}
      <FirmaDatina color="#d9d9ec" />
    </AbsoluteFill>
  );
};
