// El recibo de sueldo y la birome (pedido del autor del 24 de diciembre de 2026: "me gusta mucho el D", la portada con el
// recibo, con números impresos y no escritos a mano, y una birome "mejor, tipo Bic, más fina"). Van con las piezas de
// escuela.tsx. Los materiales, de scripts/texturas-recibo.py.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { DATINA } from "../../estilo/datina";
import { mono, saira } from "../salarios-collage/afiche";

const mat = (n: string) => staticFile(`collage/recibo/${n}`);
export const NEGRO = "#25262b";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- el papel: el largo es el dato. El borde de abajo va cortado con dientes, como sale de la impresora
const DIENTE = 11;
const dientes = (ancho: number, y: number) => {
  const n = Math.round(ancho / 20);
  return Array.from({ length: n + 1 }, (_, i) => `${((100 * i) / n).toFixed(2)}% ${(i % 2 ? y : y - DIENTE).toFixed(1)}px`);
};
export const Papel: React.FC<{ ancho: number; alto: number; desde?: number; tono?: string; children?: React.ReactNode }> = ({ ancho, alto, desde = 0, tono, children }) => {
  // `desde`: el pedazo de abajo, si el papel se cortó (su borde de arriba es el corte del otro)
  const arriba = desde > 0 ? dientes(ancho, desde) : ["0% 0px", "100% 0px"];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: ancho, height: alto, clipPath: `polygon(${arriba.join(",")}, ${dientes(ancho, alto).reverse().join(",")})`, overflow: "hidden", color: NEGRO }}>
      <Img src={mat("papel.jpg")} style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 1400, maxWidth: "none" }} />
      {tono ? <div style={{ position: "absolute", inset: 0, backgroundColor: tono }} /> : null}
      {children}
    </div>
  );
};
// El papel sale de la ranura de la impresora, a saltos
export const Imprime: React.FC<{ t: number; en: number; dur?: number; x: number; y: number; ancho: number; alto: number; children: React.ReactNode }> = ({ t, en, dur = 0.7, x, y, ancho, alto, children }) => {
  if (t < en - 0.1) return null;
  const p = interpolate(t, [en, en + dur], [0, 1], { ...tope, easing: (k) => 1 - (1 - k) ** 1.6 });
  return (
    <>
      <div style={{ position: "absolute", left: x - 18, top: y - 15, width: ancho + 36, height: 22, borderRadius: 11, backgroundColor: "#101114", boxShadow: "0 2px 0 rgba(255,255,255,.18), 0 -4px 9px rgba(0,0,0,.3)" }} />
      {/* el recorte deja pasar solo lo que ya salió de la ranura, con lugar para la sombra a los costados y abajo */}
      <div style={{ position: "absolute", left: x - 60, top: y - 4, width: ancho + 120, height: alto + 120, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 60, top: 0, width: ancho, height: alto, transform: `translateY(${-(1 - p) * (alto + 30)}px)`, filter: "drop-shadow(0 12px 11px rgba(0,0,0,.38))" }}>{children}</div>
      </div>
    </>
  );
};
export const Renglon: React.FC<{ a: string; b: string; tam: number; marca?: number }> = ({ a, b, tam, marca = 0 }) => (
  <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: tam, lineHeight: 1.6, fontWeight: 500, whiteSpace: "nowrap" }}>
    {/* `marca`: el resaltador amarillo, de 0 a 1 */}
    {marca > 0 ? <div style={{ position: "absolute", left: -10, right: -10, top: "12%", height: "78%", backgroundColor: DATINA.sol, transform: `scaleX(${marca})`, transformOrigin: "0 50%" }} /> : null}
    <span style={{ position: "relative" }}>{a}</span>
    <span style={{ position: "relative" }}>{b}</span>
  </div>
);
export const Punteado: React.FC<{ ancho: number; desde: number; hasta: number; margen?: number }> = ({ ancho, desde, hasta, margen = 24 }) => (
  <svg width={ancho} height={hasta} style={{ position: "absolute", left: 0, top: 0 }}>
    {Array.from({ length: Math.max(0, Math.floor((hasta - 26 - desde) / 40) + 1) }, (_, k) => (
      <line key={k} x1={margen} x2={ancho - margen} y1={desde + k * 40} y2={desde + k * 40} stroke={NEGRO} strokeWidth={2} strokeDasharray="3 9" />
    ))}
  </svg>
);
export const TituloPapel: React.FC<{ izq: string; der?: string; tam: number; tamDer?: number }> = ({ izq, der, tam, tamDer }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `5px solid ${NEGRO}`, paddingBottom: 6, whiteSpace: "nowrap" }}>
    <span style={{ fontFamily: saira, fontWeight: 900, fontSize: tam, lineHeight: 1 }}>{izq}</span>
    {der ? <span style={tamDer ? { fontFamily: saira, fontWeight: 900, fontSize: tamDer, lineHeight: 1 } : { fontFamily: mono, fontWeight: 700, fontSize: 25 }}>{der}</span> : null}
  </div>
);

// ---------- la birome tipo Bic, con capuchón: el cero en el tapón y el valor en la punta del capuchón
export type ColorBic = "azul" | "negra" | "roja" | "verde";
export const Bic: React.FC<{ x: number; y: number; largo: number; grosor: number; color: ColorBic; giro?: number }> = ({ x, y, largo, grosor, color, giro = 0 }) => {
  const k = grosor / 200;
  const cuerpo = largo - (34 + 830) * k;
  if (cuerpo < 0) throw new Error(`La birome de ${largo.toFixed(0)} px es más corta que su capuchón: menos grosor`);
  const pieza = { position: "absolute", top: 0, height: grosor, maxWidth: "none" } as const;
  return (
    <div style={{ position: "absolute", left: x, top: y - grosor / 2, width: largo, height: grosor, transformOrigin: "0 50%", transform: `rotate(${giro}deg)`, filter: `drop-shadow(${giro < -45 ? "-4px 4px" : "0 9px"} 7px rgba(0,0,0,.4))` }}>
      <Img src={mat(`bic-tapon-${color}.png`)} style={{ ...pieza, left: 0, width: 34 * k }} />
      <Img src={mat(`bic-cuerpo-${color}.png`)} style={{ ...pieza, left: 34 * k, width: cuerpo + 30 * k }} />
      <Img src={mat(`bic-capuchon-${color}.png`)} style={{ ...pieza, left: 34 * k + cuerpo, width: 830 * k }} />
    </div>
  );
};
export const Sombra: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ filter: "drop-shadow(0 12px 11px rgba(0,0,0,.38))" }}>{children}</AbsoluteFill>;
