// El material de este carrusel: un cuaderno de la escuela, forrado con papel araña y con su etiqueta (22 de diciembre de 2026).
// La cursiva es Borel, letra escolar de uso libre (SIL Open Font License).
import React, { useId } from "react";
import { AbsoluteFill, Img } from "remotion";
import { loadFont as cargarBorel } from "@remotion/google-fonts/Borel";
import { textura } from "../comercio-afiches/materiales";
import { H, Hoja, W } from "../carrusel-sueldos/piezas";

export const cursiva = cargarBorel("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
// sin rojo: en la tabla de REGLAS.md es solo del gorro del logo
export const T = { tinta: "#1d3f8f", resaltador: "#ffd84a", renglon: "#a9c3dd", hoja: "#fbf7ea" };

// El papel araña: un color liso con las vetas de la pasta, más oscuras, como una telaraña
export const PapelArania: React.FC<{ color: string; semilla?: number }> = ({ color, semilla = 4 }) => {
  const id = useId().replace(/:/g, "");
  const vetas = (n: string, escala: number, corte: string, s: number) => (
    <filter id={`${n}${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="turbulence" baseFrequency={escala} numOctaves={1} seed={s} />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" />
      <feComponentTransfer><feFuncA type="table" tableValues={corte} /></feComponentTransfer>
    </filter>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: color }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {vetas("a", 0.013, `1 .15${" 0".repeat(38)}`, semilla)}
        {vetas("b", 0.03, `1 .1${" 0".repeat(38)}`, semilla + 5)}
        <rect width={W} height={H} filter={`url(#a${id})`} opacity={0.6} />
        <rect width={W} height={H} filter={`url(#b${id})`} opacity={0.4} />
      </svg>
      <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.35 }} />
    </AbsoluteFill>
  );
};

// La hoja rayada, con su margen. Los renglones caen en `desde` más un múltiplo de `paso`
export const Rayada: React.FC<{ desde: number; paso: number; margen?: number }> = ({ desde, paso, margen = 52 }) => (
  <AbsoluteFill style={{ backgroundColor: T.hoja }}>
    <Hoja>
      {Array.from({ length: Math.ceil((H - desde) / paso) + 1 }, (_, i) => <path key={i} d={`M0 ${desde + i * paso}H${W}`} stroke={T.renglon} strokeWidth={2} opacity={0.75} />)}
      <path d={`M${margen} 0V${H}`} stroke={T.tinta} strokeWidth={2.5} opacity={0.5} />
    </Hoja>
    <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.75 }} />
  </AbsoluteFill>
);
// Un nombre escrito a mano, con la base de la letra en `y`
export const AMano: React.FC<{ x: number; y: number; t: number; color?: string; ancla?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, t, color = T.tinta, ancla = "start", children }) => (
  <text x={x} y={y} fontFamily={cursiva} fontSize={t} fill={color} stroke={color} strokeWidth={t * 0.022} textAnchor={ancla}>{children}</text>
);
// La etiqueta del cuaderno: papel blanco, esquinas cortadas y doble filete
export const Etiqueta: React.FC<{ x: number; y: number; w: number; h: number; giro?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, giro = 0, color = T.tinta, children }) => {
  const forma = (m: number, c: number) => `M${m + c} ${m}H${w - m - c}L${w - m} ${m + c}V${h - m - c}L${w - m - c} ${h - m}H${m + c}L${m} ${h - m - c}V${m + c}Z`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 12px 12px rgba(0,0,0,.42))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `path("${forma(0, 34)}")`, backgroundColor: "#fffaf0" }}>
        <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.7 }} />
      </div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={forma(20, 30)} fill="none" stroke={color} strokeWidth={9} />
        <path d={forma(35, 27)} fill="none" stroke={color} strokeWidth={3} />
        {children}
      </svg>
    </div>
  );
};
