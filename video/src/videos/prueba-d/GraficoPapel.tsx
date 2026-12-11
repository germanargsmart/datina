// Prueba de la familia D (video/estilo/familias/d-grafico-papel.md), armada solo con la guía.
// Reproduce la referencia v1 para compararla cuadro a cuadro. Todas las medidas son fracciones del alto (H) o del ancho (W).
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargarTinos } from "@remotion/google-fonts/Tinos";
import { loadFont as cargarPoppins } from "@remotion/google-fonts/Poppins";
import { pose as calcularPose } from "../../estilo/reloj";
import { BarraTextura, Cuadricula, Papel, TextoEntintado } from "../../estilo/papel";

const tinos = cargarTinos("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
cargarTinos("italic", { weights: ["700"], subsets: ["latin"] });
const poppins = cargarPoppins("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;

const TINTA = "#2a2622";
const BAJADA = "#5e5c50";
const ETIQUETA = "#28251d";

export type Fila = { etiqueta: string; valor: number };
export type PropsGraficoPapel = {
  antes: string;
  enfasis: string;
  despues: string;
  bajada: [string, string];
  filas: Fila[];
};

export const datosReferencia: PropsGraficoPapel = {
  antes: "How the U.S. ",
  enfasis: "economy",
  despues: " changed in the 1930s",
  bajada: [
    "Data based on historical records from the U.S. Bureau of Labor Statistics and Federal Reserve",
    "reports covering the Great Depression era.",
  ],
  filas: [
    { etiqueta: "Unemployment", valor: 304 },
    { etiqueta: "Banks that failed", valor: 216 },
    { etiqueta: "Growth of Banks", valor: 252 },
  ],
};

const curvaBarra = Easing.bezier(0.1, 0.05, 0.65, 1);

// Línea de bajada: sube enfocándose en 3 a 5 poses.
export const LineaBajada: React.FC<{
  texto: string;
  inicio: number;
  poses: number;
  p: number;
  arriba: number;
  H: number;
  fuente: string;
  color: string;
}> = ({ texto, inicio, poses, p, arriba, H, fuente, color }) => {
  if (p < inicio) return null;
  const t = Easing.out(Easing.quad)(Math.min(1, (p - inicio + 1) / poses));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: arriba + (1 - t) * 0.094 * H,
        textAlign: "center",
        fontFamily: fuente,
        fontSize: 0.024 * H,
        lineHeight: 1.2,
        color,
        opacity: 0.3 + 0.7 * t,
        filter: `blur(${(1 - t) * 0.011 * H}px)`,
      }}
    >
      {texto}
    </div>
  );
};

export const GraficoPapel: React.FC<PropsGraficoPapel> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const p = calcularPose(frame, fps);
  const izquierda = 0.19 * W;
  const maximo = Math.max(...props.filas.map((f) => f.valor));
  const anchoMaximo = 0.413 * W;

  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <TextoEntintado
        p={p}
        inicio={3}
        L={H}
        id="titulo"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0.213 * H - 0.059 * H * 0.86,
          textAlign: "center",
          fontFamily: tinos,
          fontWeight: 700,
          fontSize: 0.059 * H,
          lineHeight: 1,
          color: TINTA,
        }}
      >
        {props.antes}
        <i>{props.enfasis}</i>
        {props.despues}
      </TextoEntintado>
      <LineaBajada texto={props.bajada[0]} inicio={11} poses={3} p={p} arriba={0.244 * H} H={H} fuente={poppins} color={BAJADA} />
      <LineaBajada texto={props.bajada[1]} inicio={16} poses={5} p={p} arriba={0.275 * H} H={H} fuente={poppins} color={BAJADA} />
      {props.filas.map((fila, i) => {
        const inicio = 17 + 8 * i;
        if (p < inicio) return null;
        const avance = Math.min(1, (p - inicio + 1) / 12);
        const final = (fila.valor / maximo) * anchoMaximo;
        const letras = Math.floor(fila.etiqueta.length * Math.min(1, (p - inicio + 1) / 8));
        const arribaBarra = 0.444 * H + i * 0.126 * H;
        const alto = 0.053 * H;
        return (
          <React.Fragment key={fila.etiqueta}>
            <div
              style={{
                position: "absolute",
                left: izquierda,
                // Línea de base 0,02 H arriba de la barra (Poppins con interlínea 1: base a 0,85 del cuerpo).
                top: arribaBarra - 0.02 * H - 0.85 * 0.029 * H,
                fontFamily: poppins,
                fontWeight: 600,
                fontSize: 0.029 * H,
                lineHeight: 1,
                color: ETIQUETA,
                whiteSpace: "pre",
              }}
            >
              {fila.etiqueta.slice(0, letras)}
            </div>
            <div
              style={{
                position: "absolute",
                left: izquierda,
                top: arribaBarra,
                width: final * curvaBarra(avance),
                height: alto,
                overflow: "hidden",
              }}
            >
              <BarraTextura ancho={final} alto={alto} semilla={23 + i * 17} base="#75b3d5" mancha="#62a3c9" />
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
