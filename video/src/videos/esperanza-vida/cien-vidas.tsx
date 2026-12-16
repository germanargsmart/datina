// "Cien vidas" (27 de diciembre de 2026): el autor no quiso ninguna de las cinco ideas y pidió un salto creativo. Un solo mundo,
// un pastizal al atardecer: cada planta es una persona nacida en un lugar y su altura son los años que viviría.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, random } from "remotion";
import datos from "../../datos/esperanza-vida.json";
import vidas from "../../datos/cien-vidas.json";
import { Firma, mono, piazzolla } from "../comercio-afiches/materiales";
import { matas, planta, type Tinte } from "./pastizal";

const CREMA = "#fff3df", AMBAR = "#ffb443", CIELO = "#a9d8f7";
const entero = (v: number) => Math.floor(v + 0.5);
export const CABA = entero(datos.fin.caba), CHACO = entero(datos.fin.chaco), MENOS = Math.floor(datos.fin.caba - datos.fin.chaco);
export const SIN = { caba: entero(datos.sinCobertura.caba), chaco: entero(datos.sinCobertura.chaco) };
export const SI = `Si la mortalidad se mantuviera como en ${datos.fin.periodo}`;
export const az = (s: string, a: number, b: number) => a + random(s) * (b - a);
export const mezclar = <T,>(l: T[], s: string) => l.map((v, i) => [random(`${s}${i}`), v] as const).sort((a, b) => a[0] - b[0]).map((q) => q[1]);

export const T_AMBAR: Tinte = { tallo: "#8a4a1c", medio: "#e08a2c", luz: "#ffe0a0" };
const T_CIELO: Tinte = { tallo: "#5e8fae", medio: "#7fbfe6", luz: "#eef9ff" };
export const T_CREMA: Tinte = { tallo: "#a9663e", medio: "#e9b27c", luz: "#fff4dc" };
const T_SOMBRA: Tinte = { tallo: "#4a1a20", medio: "#7b3732", luz: "#9c5145" };

export const Lienzo: React.FC<{ dibuja: (c: CanvasRenderingContext2D) => void; style?: React.CSSProperties }> = ({ dibuja, style }) => {
  const r = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = r.current!.getContext("2d")!; c.clearRect(0, 0, 1080, 1920); dibuja(c); }, [dibuja]);
  return <canvas ref={r} width={1080} height={1920} style={{ position: "absolute", inset: 0, ...style }} />;
};
const Tarde: React.FC<{ suelo: number; children: React.ReactNode }> = ({ suelo, children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, #1d0c18 0, #3d1424 ${suelo * 0.32}px, #7d2828 ${suelo * 0.66}px, #c4532d ${suelo * 0.9}px, #e88a3c ${suelo}px, #2a0d12 ${suelo + 130}px, #14070c 1920px)` }}>{children}</AbsoluteFill>
);
// La tierra: tapa el pie de los tallos sin un corte recto
const tierra = (c: CanvasRenderingContext2D, y: number, alto: number) => {
  const g = c.createLinearGradient(0, y, 0, y + alto);
  g.addColorStop(0, "rgba(30,9,14,0)"); g.addColorStop(0.55, "rgba(30,9,14,.9)"); g.addColorStop(1, "#1a080e");
  c.fillStyle = g; c.fillRect(0, y, 1080, 1920 - y);
};
export const Texto: React.FC<{ x?: number; y: number; t: number; color?: string; w?: number; peso?: number; alinea?: "left" | "right"; children: React.ReactNode }> = ({ x = 64, y, t, color = CREMA, w = 860, peso = 800, alinea = "left", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: piazzolla, fontWeight: peso, fontSize: t, lineHeight: 1, letterSpacing: "-0.025em", color, textAlign: alinea }}>{children}</div>
);
const Pie: React.FC<{ nota?: string; fuente: string }> = ({ nota, fuente }) => (
  <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.45, color: "#f3d9c0" }}>{nota ? <div>{nota}</div> : null}<div>Fuente: {fuente}</div></div>
);

// 1. El gancho: cien personas nacidas en la Argentina, y las letras entre las plantas
const atras = (c: CanvasRenderingContext2D) => {
  for (let i = 0; i < 70; i++) planta(c, { x: az(`fx${i}`, -40, 1120), base: 1640, alto: az(`fh${i}`, 250, 640), tinte: T_SOMBRA, semilla: `f${i}`, ancho: 22, pelos: 130, viento: az(`fv${i}`, 10, 60), alfa: 0.7 });
};
const ORDEN = mezclar(vidas.pais.cien, "orden");
const adelante = (c: CanvasRenderingContext2D) => {
  const x = (i: number) => -10 + i * 11 + az(`gx${i}`, -5, 5);
  matas(c, -40, 1120, 1790, 190, 420, ["#7a2f22", "#b3562c", "#4a1a18"], "m1");
  mezclar(ORDEN.map((v, i) => [v, i] as const), "capas").forEach(([v, i]) => planta(c, { x: x(i), base: 1770, alto: v * 8.9, tinte: i % 5 ? T_CREMA : T_AMBAR, semilla: `g${i}`, ancho: 34, pelos: 420, pluma: 230, viento: az(`gv${i}`, 12, 74) }));
  tierra(c, 1640, 170);
  matas(c, -40, 1120, 1935, 260, 520, ["#1d090d", "#2c0f12", "#48191a", "#6d2a1f"], "m2");
};
const Gancho: React.FC = () => (
  <Tarde suelo={1640}>
    <Lienzo dibuja={atras} style={{ filter: "blur(5px)" }} />
    <Texto y={290} t={92}>El lugar donde nacés<br />puede definir</Texto>
    <Texto y={492} t={196} w={940}>cuántos<br />años vivís</Texto>
    <Lienzo dibuja={adelante} />
  </Tarde>
);

// 2. La comparación: las cien de cada lugar, de la vida más larga a la más corta. Lo que asoma son los más de 7 años
const BASE = 1395, K = 8.1, XV = (i: number) => 74 + (99 - i) * 8.35;
const edades = (c: CanvasRenderingContext2D) => {
  c.font = `500 24px ${mono}`; c.fillStyle = "rgba(255,243,223,.75)"; c.strokeStyle = "rgba(255,243,223,.2)"; c.lineWidth = 2;
  for (const e of [20, 40, 60, 80, 100]) { const y = BASE - e * K; c.beginPath(); c.moveTo(64, y); c.lineTo(925, y); c.stroke(); c.textAlign = "left"; c.fillText(`${e}`, 936, y + 8); }
};
const lugar = (cual: "caba" | "chaco", tinte: Tinte) => (c: CanvasRenderingContext2D) =>
  mezclar(vidas[cual].cien.map((v, i) => [v, i] as const), cual).forEach(([v, i]) => planta(c, { x: XV(i), base: BASE, alto: v * K, tinte, semilla: `${cual}${i}`, ancho: 11, pelos: 170, pluma: cual === "caba" ? 130 : 210, viento: 0 }));
const dCaba = lugar("caba", T_CIELO), dChaco = lugar("chaco", T_AMBAR);
const dSuelo = (c: CanvasRenderingContext2D) => { matas(c, -40, 1120, 1445, 84, 460, ["#2c0f12", "#48191a", "#6d2a1f", "#8d3b24"], "m3"); tierra(c, 1385, 80); };
const Comparacion: React.FC = () => (
  <Tarde suelo={BASE}>
    <Texto y={246} t={210} color={CIELO}>{CABA}<span style={{ fontSize: 70 }}> años</span></Texto>
    <Texto y={456} t={48} color={CIELO}>Ciudad de Buenos Aires</Texto>
    <Texto x={620} y={246} w={400} t={210} color={AMBAR}>{CHACO}<span style={{ fontSize: 70 }}> años</span></Texto>
    <Texto x={620} y={456} w={300} t={48} color={AMBAR}>Chaco</Texto>
    <Lienzo dibuja={edades} />
    <Lienzo dibuja={dCaba} /><Lienzo dibuja={dChaco} style={{ filter: "drop-shadow(0 -3px 3px rgba(60,10,10,.55))" }} /><Lienzo dibuja={dSuelo} />
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><path d="M740 742C738 790 722 806 690 822" fill="none" stroke={CREMA} strokeWidth={5} strokeLinecap="round" /></svg>
    <Texto x={640} y={596} w={280} t={68} alinea="right">más de<br />{MENOS} años</Texto>
    <Pie nota={`Cien personas nacidas en cada lugar. ${SI}`} fuente={`INDEC, ${datos.fin.periodo}, por jurisdicción de residencia`} />
  </Tarde>
);

// 3. La cobertura: todas de la misma altura, para que no parezca que explica los años. Se encienden, al azar, las que no tienen
const cien = (base: number, n: number, s: string) => (c: CanvasRenderingContext2D) => {
  const luz = new Set(mezclar(Array.from({ length: 100 }, (_, i) => i), s).slice(0, n));
  for (const fila of [0, 1]) for (let k = 0; k < 50; k++) {
    const i = fila * 50 + k, si = luz.has(i);
    planta(c, { x: 78 + k * 16.9 + fila * 8.4, base: base + fila * 34, alto: 262 + (1 - fila) * 24, tinte: si ? T_AMBAR : T_SOMBRA, semilla: `${s}${i}`, ancho: 13, pelos: si ? 260 : 170, pluma: 150, viento: 6 });
  }
  matas(c, 40, 960, base + 52, 46, 260, ["#7b3732", "#48191a", "#6d2a1f"], s);
};
const cChaco = cien(880, SIN.chaco, "cch"), cCaba = cien(1395, SIN.caba, "ccb");
const Cobertura: React.FC = () => (
  <Tarde suelo={1430}>
    <AbsoluteFill style={{ backgroundColor: "rgba(24,7,14,.5)" }} />
    <Texto y={262} t={62}>Sin obra social, prepaga<br />ni plan estatal</Texto>
    <Lienzo dibuja={cChaco} /><Lienzo dibuja={cCaba} />
    {([[SIN.chaco, "en Chaco", 418], [SIN.caba, "en la Ciudad de Buenos Aires", 955]] as const).map(([n, l, y]) => (
      <div key={l} style={{ position: "absolute", left: 64, top: y, display: "flex", alignItems: "center", gap: 26, fontFamily: piazzolla, fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1 }}>
        <span style={{ fontSize: 176, lineHeight: 0.85, color: AMBAR }}>{n}</span>
        <span style={{ fontSize: 50, color: CREMA }}>de cada 100<br />{l}</span>
      </div>
    ))}
    <Pie nota="Estos datos no muestran la causa" fuente={datos.fuentes.cobertura} />
  </Tarde>
);
export const CIEN: Record<string, React.FC> = { "cien-1-gancho": Gancho, "cien-2-comparacion": Comparacion, "cien-3-cobertura": Cobertura };
export const FirmaCien = () => <Firma color={CREMA} sinSol />;
