// Boceto quieto de las escenas 3 y 4 del video de natalidad (guiones/natalidad-40s-escenas.md): cada figura es
// 10.000 nacimientos. Las de 2014 que ya no están en 2024 quedan como contorno vacío, con el sello de la baja.
// Para que el autor apruebe el estilo antes de animar. Ninguna cifra a mano: todo sale de src/datos/natalidad.json.
import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { loadFont as cargarPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as cargarAnton } from "@remotion/google-fonts/Anton";
import { loadFont as cargarCourier } from "@remotion/google-fonts/CourierPrime";
import datos from "../../datos/natalidad.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { DATINA } from "../../estilo/datina";
import { FirmaDatina } from "../../estilo/datina";

const playfair = cargarPlayfair("italic", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const anton = cargarAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const courier = cargarCourier("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

const TINTA = "#211d19";
export const POR_FIGURA = 10000;

const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = (v: number) => `${f1.format(Math.round(Math.abs(v) * 10) / 10).replace(/,0$/, "")}%`;
const n0 = (v: number) => new Intl.NumberFormat("es-AR").format(v);

// Figura de un chico: cabeza y cuerpo redondeado, en una caja de 100 x 150.
const Figura: React.FC<{ tam: number; llena: boolean; color: string; semilla: number }> = ({ tam, llena, color, semilla }) => {
  const giro = (random(`giro-${semilla}`) - 0.5) * 6;
  const props = llena
    ? { fill: color }
    : { fill: "none", stroke: "#9b968a", strokeWidth: 5, strokeDasharray: "9 7" };
  return (
    <svg width={tam} height={tam * 1.5} viewBox="0 0 100 150" style={{ rotate: `${giro}deg`, overflow: "visible" }}>
      <circle cx="50" cy="28" r="22" {...props} />
      <path d="M18 142 L22 78 Q24 58 50 58 Q76 58 78 78 L82 142 Z" {...props} />
    </svg>
  );
};

export const BocetoNatalidad40: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const antes = Math.round(datos.pico / POR_FIGURA);
  const ahora = Math.round(datos.nUlt / POR_FIGURA);
  const columnas = 10;
  const tam = 0.062 * W;
  const pasoX = 0.086 * W;
  const pasoY = tam * 1.5 + 0.022 * W;
  const x0 = (W - pasoX * (columnas - 1) - tam) / 2;
  const y0 = 0.4 * H;

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />

      <div
        style={{
          position: "absolute",
          top: 0.12 * H,
          left: 0.07 * W,
          width: 0.86 * W,
          fontFamily: playfair,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: 0.085 * L,
          lineHeight: 1.12,
          color: TINTA,
        }}
      >
        En {datos.anioUlt - datos.anioPico} años, los nacimientos bajaron{" "}
        <span style={{ background: DATINA.sol, padding: `0 ${0.012 * L}px`, whiteSpace: "nowrap" }}>{pct(datos.caida)}</span>
      </div>

      {/* Rótulos a máquina: el año y la cifra exacta */}
      <div
        style={{
          position: "absolute",
          top: 0.31 * H,
          left: x0,
          right: x0,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: courier,
          fontWeight: 700,
          fontSize: 0.036 * L,
          color: TINTA,
        }}
      >
        <span style={{ color: "#7b766a" }}>
          {datos.anioPico}: {n0(datos.pico)}
        </span>
        <span style={{ color: DATINA.celesteFuerte }}>
          {datos.anioUlt}: {n0(datos.nUlt)}
        </span>
      </div>

      {Array.from({ length: antes }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: x0 + (i % columnas) * pasoX, top: y0 + Math.floor(i / columnas) * pasoY }}>
          <Figura tam={tam} llena={i < ahora} color={DATINA.celesteFuerte} semilla={i} />
        </div>
      ))}

      {/* Sello de la baja sobre las figuras que faltan */}
      <div
        style={{
          position: "absolute",
          top: y0 + 5.2 * pasoY,
          right: 0.08 * W,
          rotate: "-7deg",
          background: DATINA.sol,
          padding: `${0.01 * L}px ${0.03 * L}px`,
          fontFamily: anton,
          fontSize: 0.11 * L,
          color: TINTA,
          lineHeight: 1.05,
          boxShadow: `0 ${0.006 * L}px ${0.01 * L}px rgba(0,0,0,0.25)`,
        }}
      >
        −{pct(datos.caida)}
      </div>

      <div
        style={{
          position: "absolute",
          top: 0.348 * H,
          left: x0,
          fontFamily: courier,
          fontSize: 0.03 * L,
          color: TINTA,
        }}
      >
        Cada figura: {n0(POR_FIGURA)} nacimientos
      </div>

      <div style={{ position: "absolute", left: 0.05 * W, right: 0.05 * W, bottom: 0.025 * H, fontFamily: courier, fontSize: 0.021 * L, color: "#6b675c" }}>
        Fuente: {datos.fuente}. Nacidos vivos registrados, {datos.anioPico} y {datos.anioUlt}.
      </div>
      <FirmaDatina />
    </AbsoluteFill>
  );
};
