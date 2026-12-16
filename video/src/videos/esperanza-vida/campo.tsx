// El pastizal del comienzo y del final: las espigas se mecen, la cámara sube hacia el cielo y ahí vuelan los dos barriletes, con los
// colores de los dos lugares. Es paisaje, no gráfico: ninguna altura de acá mide nada
import React, { useCallback } from "react";
import { AbsoluteFill } from "remotion";
import vidas from "../../datos/cien-vidas.json";
import { az, Lienzo, mezclar, T_AMBAR, T_CREMA } from "./cien-vidas";
import { barrilete } from "./mundos";
import { matas, planta, type Tinte } from "./pastizal";
import { CABA_C, CHACO_C } from "./vida";

type C = CanvasRenderingContext2D;
const SOMBRA: Tinte = { tallo: "#4a1a20", medio: "#7b3732", luz: "#9c5145" }, SUBE = 330;
const ORDEN = mezclar(mezclar(vidas.pais.cien, "orden").map((v, i) => [v, i] as const), "capas");
const atras = (c: C) => { for (let i = 0; i < 70; i++) planta(c, { x: az(`fx${i}`, -40, 1120), base: 1640, alto: az(`fh${i}`, 250, 640), tinte: SOMBRA, semilla: `f${i}`, ancho: 22, pelos: 130, viento: az(`fv${i}`, 10, 60), alfa: 0.7 }); };
const pie = (c: C) => {
  const g = c.createLinearGradient(0, 1640, 0, 1810); g.addColorStop(0, "rgba(30,9,14,0)"); g.addColorStop(0.55, "rgba(30,9,14,.9)"); g.addColorStop(1, "#1a080e"); c.fillStyle = g; c.fillRect(0, 1640, 1080, 280);
  matas(c, -40, 1120, 1935, 260, 520, ["#1d090d", "#2c0f12", "#48191a", "#6d2a1f"], "m2");
};
/** `sube`: cuánto se levantó la cámara, de 0 a 1. `vuelan`: cuánto llegaron los barriletes. Los hijos van entre las dos filas de plantas */
export const Campo: React.FC<{ t: number; sube: number; vuelan: number; children: React.ReactNode }> = ({ t, sube, vuelan, children }) => {
  // El viento pasa de izquierda a derecha: cada planta se inclina un poco después que la anterior
  const adelante = useCallback((c: C) => {
    matas(c, -40, 1120, 1790, 190, 420, ["#7a2f22", "#b3562c", "#4a1a18"], "m1");
    ORDEN.forEach(([v, i]) => planta(c, { x: -10 + i * 11 + az(`gx${i}`, -5, 5), base: 1770, alto: v * 8.9, tinte: i % 5 ? T_CREMA : T_AMBAR, semilla: `g${i}`, ancho: 34, pelos: 420, pluma: 230, viento: az(`gv${i}`, 12, 74) + 26 * Math.sin(t * 1.5 - i * 0.055) + 7 * Math.sin(t * 2.7 + i) }));
  }, [t]);
  const cielo = useCallback((c: C) => {
    if (vuelan <= 0) return;
    ([[300, 1120, 124, CABA_C, "#ffffff", 0], [752, 1085, 146, CHACO_C, "#e2552f", 2]] as const).forEach(([x0, y0, w, a, b, d]) => {
      const x = x0 + 22 * Math.sin(t * 0.9 + d) - (1 - vuelan) * 160, y = y0 + 16 * Math.sin(t * 1.4 + d) + (1 - vuelan) * 900;
      c.strokeStyle = "rgba(255,243,223,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + w * 0.5); c.quadraticCurveTo(x + 90, y + 420, x + 40, 2100); c.stroke();
      barrilete(c, x, y, w, a, b, -0.3 + 0.08 * Math.sin(t * 1.7 + d), a, w * 1.25);
    });
  }, [t, vuelan]);
  const baja = (k: number): React.CSSProperties => ({ transform: `translateY(${sube * SUBE * k}px)` });
  return (
    <AbsoluteFill style={{ backgroundColor: "#1d0c18" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "linear-gradient(180deg, #1d0c18 0, #3d1424 525px, #7d2828 1082px, #c4532d 1476px, #e88a3c 1640px, #2a0d12 1770px, #14070c 1920px)", ...baja(0.6) }} />
      <Lienzo dibuja={atras} style={{ filter: "blur(5px)", ...baja(0.8) }} />
      <Lienzo dibuja={cielo} />
      {children}
      <Lienzo dibuja={adelante} style={baja(1)} /><Lienzo dibuja={pie} style={baja(1)} />
    </AbsoluteFill>
  );
};
