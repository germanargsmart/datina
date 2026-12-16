// Lo que comparten los dos ganchos de prueba (21 de diciembre de 2026). Los golpes van a 30 cuadros por segundo, no a 12 poses: es
// una excepción a la guía, porque a 12 el impacto se pierde. Recetas de video-shotcraft (Apache-2.0: acercamiento brusco, golpe con
// pausa, fractura) y threejs-game-skills (MIT: sacudida que se apaga), sin copiar código.
import React from "react";
import { interpolate, random } from "remotion";
import datos from "../../../datos/homicidios.json";
import { robotoFlex, robotoMono } from "../../../estilo/datina";
import { tasa } from "../../../estilo/textos";
import golpes from "./golpes.json";

export const M = golpes.marcas;
export const ROMPE = M.anios + 2;
export const DURACION_GANCHO = 336;
const serie = datos.serie as { anio: number; tasa: number }[];
export const [A0, A1] = [datos.inicio, datos.anio];
export const T0 = serie.find((s) => s.anio === A0)!.tasa;
export const T1 = serie.find((s) => s.anio === A1)!.tasa;
export const [C0, C1] = [tasa(T0), tasa(T1)];
if (T1 >= T0 / 2) throw new Error("Ya no es menos de la mitad");
export const FUENTE = `Fuente: SNIC, Ministerio de Seguridad Nacional (${A1})`;

export const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sale = (t: number) => 1 - Math.pow(1 - t, 4);
export const tramo = (f: number, a: number, b: number, e = sale) => interpolate(f, [a, b], [0, 1], { ...tope, easing: e });
export const azar = (s: string, a = -1, b = 1) => a + (b - a) * random(s);

// La cámara recibe los golpes: se corre y se acerca de una vez, y se apaga sola en unos 12 cuadros
export const sacudida = (f: number, hits: [number, number][]) => {
  let [x, y, r, z] = [0, 0, 0, 0];
  for (const [en, fuerza] of hits) {
    const t = f - en;
    if (t < 0 || t > 22) continue;
    const k = fuerza * Math.exp(-t / 4);
    x += 30 * k * azar(`x${en}-${t}`);
    y += 30 * k * azar(`y${en}-${t}`);
    r += 1.1 * k * azar(`r${en}-${t}`);
    z += 0.07 * k;
  }
  return `translate(${x}px, ${y}px) rotate(${r}deg) scale(${1 + z})`;
};

type Letras = { x: number; y: number; ancho: number; alto: number; color: string; children: string };
// Letra angosta de Datina, estirada a un ancho y un alto exactos. 0,711 del cuerpo es el alto de sus mayúsculas y sus cifras
export const Estirada: React.FC<Letras> = ({ x, y, ancho, alto, color, children }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${alto / 142.2})`}>
    <text fontFamily={robotoFlex} fontWeight={900} fontSize={200} fill={color} textLength={ancho} lengthAdjust="spacingAndGlyphs" style={{ fontVariationSettings: '"wdth" 25, "opsz" 144' }}>
      {children}
    </text>
  </g>
);
// Una palabra que cae: viene grande y se clava en 4 cuadros, justo cuando la voz la dice
export const Golpe: React.FC<{ f: number; en: number; cx: number; cy: number; giro?: number; desde?: number; children: React.ReactNode }> = ({ f, en, cx, cy, giro = 0, desde = 2.1, children }) => {
  const k = interpolate(f, [en - 3, en + 1], [0, 1], { ...tope, easing: (t) => t * t });
  const opacidad = interpolate(f, [en - 3, en - 1], [0, 1], tope);
  if (opacidad <= 0) return null;
  return (
    <g opacity={opacidad} transform={`translate(${cx} ${cy}) rotate(${giro}) scale(${desde + (1 - desde) * k}) translate(${-cx} ${-cy})`}>
      {children}
    </g>
  );
};
export const Nota: React.FC<{ x: number; y: number; t?: number; color: string; mono?: boolean; children: React.ReactNode }> = ({ x, y, t = 32, color, mono, children }) => (
  <text x={x} y={y} fontSize={t} fill={color} fontFamily={mono ? robotoMono : robotoFlex} fontWeight={mono ? 600 : 550}>
    {children}
  </text>
);
