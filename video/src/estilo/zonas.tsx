// Zonas seguras de los videos verticales (Reels, TikTok y Shorts): las franjas que la interfaz de cada red tapa con
// sus botones, el nombre de la cuenta y el texto de la publicación. Los valores son aproximados y cada red cambia su
// interfaz: comprobarlos con capturas actuales antes de confiar en ellos. En horizontal no hay zonas: YouTube no tapa
// el video. Decisiones del autor del 11 de diciembre de 2026 (video/prompts/motor-v2.md).
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

// Rojo de las guías (el --rojo del sitio, DATINA.rojo). Va escrito acá porque datina.tsx importa este archivo.
const ROJO_GUIA = "#c8102e";

// En px de un cuadro de 1080x1920. Para otros tamaños verticales se escalan con el ancho.
export const ZONAS_VERTICAL = { top: 180, bottom: 320, left: 60, right: 130 };

// Abajo, en horizontal, la fuente queda donde estuvo siempre: a 0,025 del alto.
const FUENTE_HORIZONTAL = 0.025;

export type Zonas = { top: number; bottom: number; left: number; right: number };

// Las zonas en px para este cuadro, o null en horizontal.
export const zonas = (W: number, H: number): Zonas | null => {
  if (H <= W) return null;
  const k = W / 1080;
  return {
    top: ZONAS_VERTICAL.top * k,
    bottom: ZONAS_VERTICAL.bottom * k,
    left: ZONAS_VERTICAL.left * k,
    right: ZONAS_VERTICAL.right * k,
  };
};

// El rectángulo útil y la línea de abajo de la fuente (`yFuente`: la fuente termina encima de ella).
export const contenidoSeguro = (W: number, H: number) => {
  const z = zonas(W, H);
  if (!z) return { x: 0, y: 0, width: W, height: H, yFuente: H * (1 - FUENTE_HORIZONTAL) };
  return { x: z.left, y: z.top, width: W - z.left - z.right, height: H - z.top - z.bottom, yFuente: H - z.bottom };
};

// Caja de la fuente (o de un crédito) pegada abajo. Con `zonaSegura` y en vertical, dentro de la zona segura y
// terminando en yFuente. Si no, `abajo` y `lado` como fracciones del alto y del ancho, como siempre.
// `zonaSegura` va apagado en los videos hechos antes del 11 de diciembre de 2026: sus escenas usan el cuadro entero y
// la fuente, subida, pisaría los gráficos. Cada video nuevo lo enciende desde el principio.
export const cajaFuente = (W: number, H: number, { abajo = FUENTE_HORIZONTAL, lado = 0.05, zonaSegura = false } = {}) => {
  const z = zonaSegura ? zonas(W, H) : null;
  return z ? { left: z.left, right: z.right, bottom: z.bottom } : { left: lado * W, right: lado * W, bottom: abajo * H };
};

// Distancia desde arriba y desde la derecha de la firma de Datina: con `zonaSegura` y en vertical, la esquina de la
// zona segura. Si no, la de siempre (0,035 del lado corto).
export const lugarFirma = (W: number, H: number, zonaSegura = false) => {
  const z = zonaSegura ? zonas(W, H) : null;
  const L = Math.min(W, H);
  return z ? { top: z.top, right: z.right } : { top: 0.035 * L, right: 0.035 * L };
};

// Las franjas tapadas, punteadas, para revisar en el Studio o en la hoja de contacto. Nunca en un video publicado.
export const GuiaZonasSeguras: React.FC<{ visible?: boolean }> = ({ visible = true }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zonas(W, H);
  if (!visible || !z) return null;
  const linea = { stroke: ROJO_GUIA, strokeWidth: 3 * (W / 1080), strokeDasharray: `${14 * (W / 1080)} ${10 * (W / 1080)}` };
  const relleno = "rgba(200,16,46,0.10)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <rect x={0} y={0} width={W} height={z.top} fill={relleno} />
        <rect x={0} y={H - z.bottom} width={W} height={z.bottom} fill={relleno} />
        <rect x={0} y={z.top} width={z.left} height={H - z.top - z.bottom} fill={relleno} />
        <rect x={W - z.right} y={z.top} width={z.right} height={H - z.top - z.bottom} fill={relleno} />
        <rect x={z.left} y={z.top} width={W - z.left - z.right} height={H - z.top - z.bottom} fill="none" {...linea} />
      </svg>
    </AbsoluteFill>
  );
};

// Envuelve una composición para que acepte la prop opcional `mostrarGuias` (la usa scripts/inspeccionar-video.mjs).
export function conGuias<P extends Record<string, unknown>>(Componente: React.FC<P>) {
  const ConGuias: React.FC<P & { mostrarGuias?: boolean }> = (props) => {
    const { mostrarGuias = false, ...resto } = props;
    return (
      <>
        <Componente {...(resto as unknown as P)} />
        <GuiaZonasSeguras visible={mostrarGuias} />
      </>
    );
  };
  ConGuias.displayName = `ConGuias(${Componente.displayName ?? Componente.name})`;
  return ConGuias;
}
