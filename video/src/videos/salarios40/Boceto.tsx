// Boceto quieto de la escena más cargada del video de 40 segundos (guiones/salarios-40s-escenas.md, escena 6):
// para que el autor apruebe el estilo antes de animar. Estilo de la referencia de RandomAI con los colores de
// Datina: papel cuadriculado, papel rasgado, titular en serif cursiva con una palabra resaltada en sol,
// rótulos condensados y cifras a máquina. Ninguna cifra a mano: todo sale de src/datos/salarios.json.
import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { loadFont as cargarPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as cargarAnton } from "@remotion/google-fonts/Anton";
import { loadFont as cargarCourier } from "@remotion/google-fonts/CourierPrime";
import datos from "../../datos/salarios.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { DATINA, FirmaDatina, pesos } from "../../estilo/datina";
import { veces } from "../../estilo/textos";

const playfair = cargarPlayfair("italic", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;
const anton = cargarAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const courier = cargarCourier("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

const TINTA = "#211d19";
const PAPEL_TARJETA = "#fbf8ee";

// Contorno de papel rasgado: un rectángulo con los bordes elegidos dentados (ruido con semilla).
const rasgado = (w: number, h: number, semilla: string, bordes: { arriba?: boolean; abajo?: boolean }, k: number) => {
  const pasos = 28;
  const amp = 0.012 * k;
  const ruido = (i: number, lado: string) => (random(`${semilla}-${lado}-${i}`) - 0.5) * 2 * amp;
  const pts: string[] = [];
  for (let i = 0; i <= pasos; i++) pts.push(`${(w * i) / pasos},${bordes.arriba ? Math.abs(ruido(i, "a")) : 0}`);
  for (let i = pasos; i >= 0; i--) pts.push(`${(w * i) / pasos},${h - (bordes.abajo ? Math.abs(ruido(i, "b")) : 0)}`);
  return pts.join(" ");
};

const Tira: React.FC<{ w: number; h: number; color: string; semilla: string; k: number; arriba?: boolean; abajo?: boolean }> = ({
  w,
  h,
  color,
  semilla,
  k,
  arriba = true,
  abajo = false,
}) => (
  <svg width={w} height={h} style={{ display: "block", overflow: "visible", filter: `drop-shadow(0 ${0.006 * k}px ${0.004 * k}px rgba(0,0,0,0.25))` }}>
    <polygon points={rasgado(w, h, semilla, { arriba, abajo }, k)} fill={color} />
  </svg>
);

export const BocetoSalarios40: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const vertical = H > W;
  const primera = datos.provincias[0];
  const ultima = datos.provincias[datos.provincias.length - 1];
  const factor = veces(primera.valor, ultima.valor);

  // Barras: la de Neuquén mide lo mismo que tres de Santiago del Estero apiladas (si el cociente es otro, se ve)
  const altoMax = (vertical ? 0.42 : 0.5) * H;
  const altoUltima = (altoMax * ultima.valor) / primera.valor;
  const anchoBarra = (vertical ? 0.26 : 0.13) * W;
  const separacion = (vertical ? 0.14 : 0.08) * W;
  const base = (vertical ? 0.8 : 0.76) * H;
  const centro = vertical ? W / 2 : 0.66 * W;

  const rotulo: React.CSSProperties = { fontFamily: anton, color: TINTA, fontSize: 0.042 * L, letterSpacing: "0.01em", lineHeight: 1 };
  const cifra: React.CSSProperties = { fontFamily: courier, fontWeight: 700, color: TINTA, fontSize: 0.034 * L };

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />

      {/* Titular: serif cursiva con la palabra clave resaltada en sol, como el marcador de la referencia */}
      <div
        style={{
          position: "absolute",
          top: (vertical ? 0.13 : 0.1) * H,
          left: vertical ? 0.07 * W : 0.06 * W,
          width: vertical ? 0.86 * W : 0.46 * W,
          fontFamily: playfair,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: (vertical ? 0.085 : 0.072) * L,
          lineHeight: 1.12,
          color: TINTA,
        }}
      >
        En {primera.nombre} se gana{" "}
        <span style={{ background: DATINA.sol, padding: `0 ${0.012 * L}px`, whiteSpace: "nowrap" }}>
          {factor} veces
        </span>{" "}
        lo que en {ultima.nombre}
      </div>

      {/* En horizontal, una tarjeta de papel rasgado con las dos cifras a máquina, como el presupuesto de la referencia */}
      {!vertical ? (
        <div style={{ position: "absolute", left: 0.06 * W, top: 0.46 * H, rotate: "-2deg" }}>
          <Tira w={0.4 * W} h={0.33 * H} color={PAPEL_TARJETA} semilla="tarjeta" k={L} abajo />
          <div style={{ position: "absolute", inset: 0, padding: `${0.035 * L}px ${0.04 * L}px`, fontFamily: courier, color: TINTA }}>
            <div style={{ fontSize: 0.03 * L, letterSpacing: "0.12em", borderBottom: `${0.002 * L}px solid ${TINTA}`, paddingBottom: 0.01 * L }}>
              SALARIO BRUTO PROMEDIO · {datos.mes.toUpperCase()}
            </div>
            {[primera, ultima].map((p, i) => (
              <div
                key={p.codigo}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 0.022 * L,
                  fontSize: 0.032 * L,
                  background: i === 0 ? DATINA.sol : undefined,
                  padding: `${0.004 * L}px ${0.008 * L}px`,
                }}
              >
                <span>{p.nombre}</span>
                <b>{pesos(p.valor)}</b>
              </div>
            ))}
            <div style={{ marginTop: 0.02 * L, fontSize: 0.024 * L, opacity: 0.75 }}>pesos por mes, empleo privado registrado</div>
          </div>
        </div>
      ) : null}

      {/* Barras de papel rasgado: Neuquén en celeste fuerte y, al lado, tres bloques de Santiago del Estero apilados */}
      {[
        { x: centro - anchoBarra - separacion / 2, p: primera, alto: altoMax, color: DATINA.celesteFuerte, bloques: 1 },
        { x: centro + separacion / 2, p: ultima, alto: altoUltima, color: DATINA.celeste, bloques: Math.round(primera.valor / ultima.valor) },
      ].map((b) => (
        <React.Fragment key={b.p.codigo}>
          {Array.from({ length: b.bloques }, (_, j) => (
            <div key={j} style={{ position: "absolute", left: b.x, top: base - b.alto * (j + 1), opacity: j === 0 ? 1 : 0.45 }}>
              <Tira w={anchoBarra} h={b.alto} color={b.color} semilla={`${b.p.codigo}-${j}`} k={L} />
            </div>
          ))}
          <div style={{ position: "absolute", left: b.x, top: base + 0.02 * L, width: anchoBarra, textAlign: "center" }}>
            <div style={rotulo}>{b.p.nombre.toUpperCase()}</div>
            <div style={{ ...cifra, marginTop: 0.01 * L }}>{pesos(b.p.valor)}</div>
          </div>
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: centro - 0.32 * W, width: 0.64 * W, top: base, height: 0.003 * L, background: TINTA }} />

      {/* Fuente a máquina, siempre abajo */}
      <div
        style={{
          position: "absolute",
          left: 0.05 * W,
          right: 0.05 * W,
          bottom: 0.025 * H,
          fontFamily: courier,
          fontSize: 0.021 * L,
          color: "#6b675c",
        }}
      >
        Fuente: {datos.fuenteCorta}. Salario bruto promedio, {datos.mes}.
      </div>
      <FirmaDatina />
    </AbsoluteFill>
  );
};
