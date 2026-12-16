// Cuadros fijos de "¿Cuántos días del año trabajás para el Estado?" (29 de diciembre de 2026, pedido del autor: más color y una pregunta más
// polémica). El laberinto tiene 365 casillas, una por día, y un solo camino que pasa por todas (scripts/camino-laberinto.mjs): lo comido es el dato.
// Cada mes tiene su color. Cada ficha es un signo $. Los personajes están en personajes.tsx: no hay ningún gráfico, sonido ni nombre del juego original.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as pixelada } from "@remotion/google-fonts/PressStart2P";
import { Firma } from "../comercio-afiches/materiales";
import datos from "./camino.json";
import { CUADRILLA, Estado, Trabajador } from "./personajes";

export const letra = pixelada("normal", { subsets: ["latin"], weights: ["400"] }).fontFamily;
export const NEGRO = "#07070d", SOL = "#ffcc1f", BLANCO = "#ffffff", GRIS = "#c9d2da", CELESTE = "#5fb4ff", ROSA = "#ff5fa8", TURQUESA = "#22dfd0", NARANJA = "#ff8b2b", ROJO = "#ff4747", VERDE = "#5fe06a";
export const MESES: [string, number, string][] = [["ENERO", 31, ROJO], ["FEBRERO", 28, NARANJA], ["MARZO", 31, SOL], ["ABRIL", 30, VERDE], ["MAYO", 31, TURQUESA], ["JUNIO", 30, ROSA], ["JULIO", 31, ROJO], ["AGOSTO", 31, NARANJA], ["SEPTIEMBRE", 30, SOL], ["OCTUBRE", 31, VERDE], ["NOVIEMBRE", 30, TURQUESA], ["DICIEMBRE", 31, ROSA]];
export const COLOR_DIA = MESES.flatMap(([, n, c]) => Array.from({ length: n }, () => c));
type P = [number, number];
export const camino = datos.camino as P[], W = datos.ancho, H = datos.alto, [HX, HY, HW, HH] = datos.casa, C = 40, X0 = 62, TOPE = camino.length;
const clave = (a: number, b: number) => a * 100 + b, lugar = new Map(camino.map(([a, b], i) => [clave(a, b), i]));
const abierto = (a: P, b: P) => { const i = lugar.get(clave(...a)), j = lugar.get(clave(...b)); return i === undefined || j === undefined ? i === j : Math.abs(i - j) === 1; };
export const paredes = (() => {
  const s: string[] = [], e = camino[0], f = camino[TOPE - 1];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x < W - 1 && !abierto([x, y], [x + 1, y])) s.push(`M${(x + 1) * C} ${y * C}v${C}`);
    if (y < H - 1 && !abierto([x, y], [x, y + 1])) s.push(`M${x * C} ${(y + 1) * C}h${C}`);
  }
  for (let x = 0; x < W; x++) s.push(`M${x * C} 0h${C}`, `M${x * C} ${H * C}h${C}`);
  for (let y = 0; y < H; y++) { if (y !== e[1]) s.push(`M0 ${y * C}v${C}`); if (y !== f[1]) s.push(`M${W * C} ${y * C}v${C}`); }
  return s.join("");
})();
export const centro = ([x, y]: P) => [(x + 0.5) * C, (y + 0.5) * C];
const tramo = (a: number, b: number) => camino.slice(a, b).map((p, i) => `${i ? "L" : "M"}${centro(p)}`).join("");
export const giroEn = (i: number) => { const p = camino[i], q = camino[Math.min(TOPE - 1, i + 1)]; return q[0] > p[0] ? 0 : q[0] < p[0] ? 180 : q[1] > p[1] ? 90 : -90; };

const Laberinto: React.FC<{ y: number; dias: number; adentro?: React.ReactNode }> = ({ y, dias, adentro }) => {
  const [cx, cy] = dias ? centro(camino[dias - 1]) : [0, 0];
  const cortes = MESES.reduce<[number, number, string][]>((r, [, n, c]) => { const a = r.length ? r[r.length - 1][1] : 0; return [...r, [a, a + n, c]]; }, []);
  return (
    <g transform={`translate(${X0} ${y})`}>
      {cortes.filter(([a]) => a < dias).reverse().map(([a, b, c]) => <path key={a} d={tramo(Math.max(0, a - 1), Math.min(b, dias))} fill="none" stroke={c} strokeWidth={C - 17} strokeLinecap="butt" strokeLinejoin="round" />)}
      <rect x={HX * C} y={HY * C} width={HW * C} height={HH * C} fill={NEGRO} />
      <path d={paredes} stroke={CELESTE} strokeWidth={10} strokeLinecap="round" fill="none" /><path d={paredes} stroke={NEGRO} strokeWidth={4} strokeLinecap="round" fill="none" />
      {camino.map((p, i) => { const [a, b] = centro(p); return i < dias ? null : <text key={i} x={a + 1.5} y={b + 13} textAnchor="middle" fontFamily={letra} fontSize={25} fill={COLOR_DIA[i]}>$</text>; })}
      <g transform={`translate(${(HX + HW / 2) * C} ${(HY + HH / 2) * C})`}>{adentro}</g>
      {dias ? <Estado x={cx} y={cy} r={48} giro={giroEn(dias - 1)} letra={letra} cartel="sin" /> : null}
    </g>
  );
};
// El número de días, enorme y centrado: en esta letra cada signo ocupa de y - t a y - t/8
const Dia: React.FC<{ n: string; c?: string }> = ({ n, c = SOL }) => <g><text x={10.6} y={57.5} textAnchor="middle" fontFamily={letra} fontSize={170} fill={c}>{n}</text><T x={-2 * 46 + 3} y={118.5} t={46}>DÍAS</T></g>;

// En esta letra las mayúsculas con acento salen bajas: va la letra sin acento y el acento se dibuja aparte, con los mismos cuadraditos
const SIN: Record<string, string> = { Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U", Ñ: "N" };
export const T: React.FC<{ x?: number; y: number; t: number; c?: string; fin?: boolean; children: string }> = ({ x = X0, y, t, c = BLANCO, fin, children }) => {
  const x0 = fin ? x - children.length * t + t / 8 : x, u = t / 8;
  return <g shapeRendering="crispEdges" fill={c}>{[...children].map((l, i) => { const a = x0 + i * t; return <g key={i}><text x={a} y={y} fontFamily={letra} fontSize={t}>{SIN[l] ?? l}</text>{l === "Ñ" ? <path d={`M${a + u} ${y - 9 * u}h${u}v${-u}h${2 * u}v${u}h${u}v${-u}h${u}v${u}h${-u}v${u}h${-2 * u}v${-u}h${-u}v${u}h${-u}z`} /> : SIN[l] ? <path d={`M${a + 4 * u} ${y - 10 * u}h${2 * u}v${u}h${-u}v${u}h${-2 * u}v${-u}h${u}z`} /> : null}</g>; })}</g>;
};
const Cuadro: React.FC<{ fuente?: boolean; propia?: boolean; children: React.ReactNode }> = ({ fuente, propia, children }) => (
  <AbsoluteFill style={{ background: NEGRO }}>
    <svg width={1080} height={1920}>{children}{fuente ? <><T y={1566} t={18} c={GRIS}>{propia ? "ESTIMACIÓN PROPIA CON DATOS DEL IARAF, 2026" : "FUENTE: IARAF, 2026. ESTIMACIÓN"}</T><T y={1596} t={18} c={GRIS}>FAMILIA TIPO. BRUTO DE $2.058.400 CON AGUINALDO</T></> : null}</svg>
    <div style={{ position: "absolute", left: 0, top: -18 }}><Firma color={BLANCO} /></div>
  </AbsoluteFill>
);
export const Pesos: React.FC<{ x: number; y: number; t: number; paso: number; colores: string[] }> = ({ x, y, t, paso, colores }) => <>{colores.map((c, i) => <text key={i} x={x + i * paso} y={y} fontFamily={letra} fontSize={t} fill={c}>$</text>)}</>;
const Cuadrilla: React.FC<{ x: number; y: number; u: number; paso: number }> = ({ x, y, u, paso }) => <>{CUADRILLA.map((q, i) => <Trabajador key={q} quien={q} x={x + i * paso} y={y} u={u} />)}</>;

const Portada: React.FC = () => (
  <Cuadro><T y={326} t={53}>¿CUÁNTOS DÍAS</T><T y={398} t={53}>DEL AÑO TRABAJÁS</T><T y={474} t={57} c={SOL}>PARA EL ESTADO?</T>
    <Cuadrilla x={X0 - 8} y={516} u={7.5} paso={126} /><Pesos x={X0 + 512} y={620} t={48} paso={62} colores={[VERDE, ROSA, CELESTE]} /><Estado x={852} y={584} r={68} giro={180} letra={letra} cartel="sin" />
    <Laberinto y={716} dias={0} adentro={<text x={13.8} y={124} textAnchor="middle" fontFamily={letra} fontSize={220} fill={SOL}>?</text>} />
  </Cuadro>
);
const mesesEn = (a: number, b: number, y: number, t: number) => { let x = X0; return MESES.slice(a, b).map(([m, , c]) => { const e = <T key={m} x={x} y={y} t={t} c={c}>{m}</T>; x += (m.length + 0.7) * t; return e; }); };
const Abril: React.FC = () => (
  <Cuadro fuente propia>{mesesEn(0, 2, 330, 56)}{mesesEn(2, 4, 406, 56)}<T y={476} t={40}>SE VAN</T><T y={532} t={40} c={SOL}>ANTES DE QUE COBRES</T><T y={584} t={20} c={GRIS}>LO QUE TE DESCUENTAN Y PAGA TU EMPLEADOR</T><Laberinto y={630} dias={120} adentro={<Dia n="120" />} /></Cuadro>
);
const Junio: React.FC = () => (
  <Cuadro fuente>{mesesEn(4, 6, 350, 72)}<T y={436} t={40}>SE CONSUMEN</T><T y={492} t={40} c={SOL}>EN CADA COMPRA</T><T y={556} t={19} c={GRIS}>IMPUESTOS METIDOS EN LOS PRECIOS, COMO EL IVA</T><Laberinto y={630} dias={180} adentro={<Dia n="180" />} /></Cuadro>
);
const Reparto: React.FC = () => {
  let y = 440; const F = 20;
  return (
    <Cuadro fuente propia><T y={340} t={62} c={SOL}>180 DÍAS</T><T y={404} t={34}>SE REPARTEN ASÍ</T>
      {([["NACIÓN", true, 139, CELESTE], ["PROVINCIAS", false, 27, ROSA], ["MUNICIPIOS", false, 14, VERDE]] as const).map(([n, d, v, c]) => {
        const yo = y, alto = Math.ceil(v / F) * 42 + 26; y += alto + (d ? 206 : 146);
        return <g key={n}><T y={yo + 96} t={42} c={c}>{n}</T><T x={920} y={yo + 98} t={100} c={c} fin>{String(v)}</T><rect x={X0} y={yo + 116} width={858} height={alto} rx={18} fill="none" stroke={c} strokeWidth={6} />{Array.from({ length: v }, (_, i) => <text key={i} x={X0 + 22 + (i % F) * 41.2} y={yo + 116 + 48 + Math.floor(i / F) * 42} fontFamily={letra} fontSize={32} fill={c}>$</text>)}{d ? <><T y={yo + 116 + alto + 36} t={21} c={GRIS}>CON JUBILACIONES. TAMBIÉN OBRAS SOCIALES</T><T y={yo + 116 + alto + 68} t={21} c={GRIS}>(QUE NO SON DEL ESTADO)</T></> : null}</g>;
      })}
    </Cuadro>
  );
};
// Dos finales para elegir: los cuatro pelados alrededor del último $, o aplastados
const Cierre: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Cuadro fuente propia><T y={318} t={44}>RECIÉN EL</T><T y={404} t={72} c={ROSA}>30 DE JUNIO</T><T y={470} t={46}>EMPEZÁS A TRABAJAR</T><T y={538} t={50} c={SOL}>PARA VOS</T>{children}
    <path d={`M${X0} 1136h858`} stroke={CELESTE} strokeWidth={14} strokeLinecap="round" /><path d={`M${X0} 1136h858`} stroke={NEGRO} strokeWidth={6} strokeLinecap="round" />
    <T y={1226} t={46}>¿TE PARECE</T><T y={1314} t={74} c={ROJO}>MUCHO,</T><T y={1404} t={74} c={VERDE}>POCO</T><T y={1494} t={74} c={SOL}>O LO JUSTO?</T>
  </Cuadro>
);
const Pelados: React.FC = () => (
  <Cierre><Pesos x={X0} y={744} t={64} paso={88} colores={Array.from({ length: 6 }, () => "#34384a")} /><Estado x={770} y={700} r={128} letra={letra} />
    {CUADRILLA.map((q, i) => <Trabajador key={q} quien={q} x={[82, 272, 546, 736][i]} y={966} u={9} pose="pelado" alReves={i > 1} />)}<Pesos x={452} y={1132} t={60} paso={0} colores={[VERDE]} />
  </Cierre>
);
const Aplastados: React.FC = () => (
  <Cierre>{CUADRILLA.map((q, i) => <Trabajador key={q} quien={q} x={209 + i * 142} y={985} u={8} pose="aplastado" />)}<Estado x={491} y={866} r={210} letra={letra} cartel="arriba" /></Cierre>
);
export const PRUEBAS: Record<string, React.FC> = { "1-portada": Portada, "2-enero-abril": Abril, "3-mayo-junio": Junio, "4-reparto": Reparto, "5-final-bolsillos": Pelados, "6-final-aplastados": Aplastados };
