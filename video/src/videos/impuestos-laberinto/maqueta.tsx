// Cuadros fijos de la propuesta "El laberinto de los impuestos" (29 de diciembre de 2026, sin aprobar). Cien puntos son cien pesos de lo que
// un empleador paga por una persona en blanco: el recorrido del laberinto pasa una sola vez por cada punto, así que lo comido es el dato.
// Todo está dibujado acá (laberinto, comilón y moneda): no se usa ningún gráfico, sonido ni nombre del juego original.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as pixelada } from "@remotion/google-fonts/PressStart2P";
import { LogoDatina } from "../../estilo/datina";

const letra = pixelada("normal", { subsets: ["latin"], weights: ["400"] }).fontFamily;
const NEGRO = "#08090b", CELESTE = "#74acdf", SOL = "#f6b40e", CREMA = "#fff3d6", BLANCO = "#ffffff";
const N = 10, C = 84, X0 = 75;
type P = [number, number];

// Un camino que pasa por las cien casillas sin repetir ninguna: se parte de una serpentina y se la mezcla (semilla fija). Entra por la izquierda y sale por la derecha.
const camino = (() => {
  let s = 20261229; const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  let r: P[] = Array.from({ length: N * N }, (_, i) => { const f = Math.floor(i / N), c = i % N; return [f % 2 ? N - 1 - c : c, f]; });
  for (let k = 0; k < 60000; k++) {
    if (azar() < 0.5) r.reverse();
    const [x, y] = r[0], v = ([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as P[]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !(a === r[1][0] && b === r[1][1])), q = v[Math.floor(azar() * v.length)], i = r.findIndex(([a, b]) => a === q[0] && b === q[1]);
    r = [...r.slice(0, i).reverse(), ...r.slice(i)];
    if (k > 4000) { const [a, b] = [r[0], r[99]]; if (a[0] === N - 1 && b[0] === 0) r.reverse(); if (r[0][0] === 0 && r[99][0] === N - 1 && r[0][1] < 4 && r[99][1] > 5) break; }
  }
  return r;
})();
const junto = (a: P, b: P) => camino.some((p, i) => { const q = camino[i + 1]; return q && ((p[0] === a[0] && p[1] === a[1] && q[0] === b[0] && q[1] === b[1]) || (p[0] === b[0] && p[1] === b[1] && q[0] === a[0] && q[1] === a[1])); });
const paredes = (() => {
  const s: string[] = [], [e, f] = [camino[0], camino[99]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (x < N - 1 && !junto([x, y], [x + 1, y])) s.push(`M${(x + 1) * C} ${y * C}v${C}`);
    if (y < N - 1 && !junto([x, y], [x, y + 1])) s.push(`M${x * C} ${(y + 1) * C}h${C}`);
  }
  for (let i = 0; i < N; i++) { s.push(`M${i * C} 0h${C}`, `M${i * C} ${N * C}h${C}`); if (i !== e[1]) s.push(`M0 ${i * C}v${C}`); if (i !== f[1]) s.push(`M${N * C} ${i * C}v${C}`); }
  return s.join("");
})();
const centro = ([x, y]: P) => [(x + 0.5) * C, (y + 0.5) * C];
const tramo = (a: number, b: number) => camino.slice(a, b).map((p, i) => `${i ? "L" : "M"}${centro(p)}`).join("");

// El comilón. "moneda": una moneda con canto y el signo pesos. "circulo": el círculo amarillo liso, más cerca del juego original
type Tipo = "moneda" | "circulo";
const Comilon: React.FC<{ x: number; y: number; r: number; giro: number; tipo: Tipo; boca?: number }> = ({ x, y, r, giro, tipo, boca = 36 }) => {
  const a = (boca * Math.PI) / 180, forma = (q: number) => `M0 0L${q * Math.cos(a)} ${-q * Math.sin(a)}A${q} ${q} 0 1 0 ${q * Math.cos(a)} ${q * Math.sin(a)}Z`, id = `b${Math.round(x)}${Math.round(y)}${tipo}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${giro})`}>
        <path d={forma(r)} fill={SOL} />
        {tipo === "moneda" ? <><clipPath id={id}><path d={forma(r)} /></clipPath><g clipPath={`url(#${id})`}><circle r={r * 0.94} fill="none" stroke="#a86a00" strokeWidth={r * 0.1} strokeDasharray={`${r * 0.07} ${r * 0.11}`} /><circle r={r * 0.76} fill="none" stroke="#c98500" strokeWidth={r * 0.06} /></g></> : null}
      </g>
      {tipo === "moneda" ? <text x={giro === 180 ? r * 0.36 : giro === 0 ? -r * 0.36 : 0} y={(giro === 90 ? -r * 0.36 : giro === -90 ? r * 0.36 : 0) + r * 0.31} textAnchor="middle" fontFamily={letra} fontSize={r * 0.6} fill="#7a4c00">$</text> : null}
    </g>
  );
};
const giroEn = (i: number) => { const p = camino[i], q = camino[Math.min(99, i + 1)]; return q[0] > p[0] ? 0 : q[0] < p[0] ? 180 : q[1] > p[1] ? 90 : -90; };

const Laberinto: React.FC<{ y: number; comidos: number; tipo: Tipo; tramos?: [number, number, string][] }> = ({ y, comidos, tipo, tramos = [] }) => {
  const [cx, cy] = comidos ? centro(camino[comidos - 1]) : [-C / 2, centro(camino[0])[1]];
  return (
    <g transform={`translate(${X0} ${y})`}>
      {tramos.map(([a, b, c]) => <path key={a} d={tramo(a, b)} fill="none" stroke={c} strokeWidth={C - 30} strokeLinecap="round" strokeLinejoin="round" />)}
      <path d={paredes} stroke={CELESTE} strokeWidth={17} strokeLinecap="round" fill="none" />
      <path d={paredes} stroke={NEGRO} strokeWidth={8} strokeLinecap="round" fill="none" />
      {camino.map((p, i) => { const [a, b] = centro(p); return i < comidos ? null : <rect key={i} x={a - 8} y={b - 8} width={16} height={16} fill={CREMA} />; })}
      <Comilon x={cx} y={cy} r={33} giro={giroEn(Math.max(0, comidos - 1))} tipo={tipo} />
    </g>
  );
};
// En esta letra las mayúsculas con acento salen con el alto de una minúscula: va la mayúscula sin acento y el acento se dibuja aparte, con los
// mismos cuadraditos (cada letra mide 8 por 8 y todas ocupan lo mismo). Lo que va entre asteriscos sale en amarillo.
const SIN: Record<string, string> = { Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U" };
const T: React.FC<{ x?: number; y: number; t: number; c?: string; fin?: boolean; children: string }> = ({ x = X0, y, t, c = BLANCO, fin, children }) => {
  const limpio = children.replaceAll("*", ""), x0 = fin ? x - limpio.length * t + t / 8 : x, u = t / 8;
  let sol = false, i = 0;
  return <g shapeRendering="crispEdges">{[...children].map((l, k) => {
    if (l === "*") { sol = !sol; return null; }
    const a = x0 + i++ * t, color = sol ? SOL : c;
    return <g key={k} fill={color}><text x={a} y={y} fontFamily={letra} fontSize={t}>{SIN[l] ?? l}</text>{SIN[l] ? <path d={`M${a + 4 * u} ${y - 10 * u}h${2 * u}v${u}h${-u}v${u}h${-2 * u}v${-u}h${u}z`} /> : null}</g>;
  })}</g>;
};
const Cuadro: React.FC<{ fuente?: string; children: React.ReactNode }> = ({ fuente, children }) => (
  <AbsoluteFill style={{ background: NEGRO }}>
    <svg width={1080} height={1920}>{children}{fuente ? fuente.split("|").map((f, i) => <T key={f} y={1562 + i * 30} t={18} c="#c9d2da">{f}</T>) : null}</svg>
    <div style={{ position: "absolute", left: X0, top: 196 }}><LogoDatina alto={48} color={BLANCO} /></div>
  </AbsoluteFill>
);
const FUENTE = "FUENTE: IARAF, JULIO DE 2026. ESTIMACIÓN|FAMILIA TIPO CON UN SUELDO BRUTO DE $2.058.400";

const Portada: React.FC<{ tipo: Tipo }> = ({ tipo }) => (
  <Cuadro>
    <T y={336} t={48}>¿CUÁNTO DE TU</T><T y={402} t={48}>TRABAJO EN BLANCO</T><T y={468} t={48}>SE VA EN</T><T y={556} t={74} c={SOL}>IMPUESTOS</T><T y={646} t={74} c={SOL}>Y APORTES?</T>
    <Laberinto y={680} comidos={0} tipo={tipo} />
  </Cuadro>
);
const dos = (a: string, na: string, b: string, nb: string) => [[a, na, 350, SOL], [b, nb, 520, BLANCO]].map(([t, n, y, c]) => (
  <React.Fragment key={t}>{(t as string).split("|").map((l, i) => <T key={l} y={(y as number) + i * 50} t={34}>{l}</T>)}<T x={915} y={(y as number) + 62} t={110} c={c as string} fin>{n as string}</T></React.Fragment>
));
const Antes: React.FC = () => (
  <Cuadro fuente={FUENTE}>
    <T y={350} t={34}>SE VAN ANTES</T><T y={400} t={34}>DE QUE COBRES</T><T x={915} y={412} t={110} c={SOL} fin>33</T>
    <T y={520} t={26}>APORTES Y CONTRIBUCIONES</T><T y={576} t={26} c="#c9d2da">100 PUNTOS = $2.551.155</T>
    <Laberinto y={680} comidos={33} tipo="moneda" tramos={[[0, 33, "rgba(246,180,14,.26)"]]} />
  </Cuadro>
);
const Gastar: React.FC = () => (
  <Cuadro fuente={FUENTE}>
    <T y={350} t={34}>AL GASTAR,</T><T y={400} t={34}>DEJÁS OTROS</T><T x={915} y={412} t={110} c={SOL} fin>16</T>
    <T y={520} t={26}>ESTÁN ADENTRO DE LOS PRECIOS</T><T y={576} t={26} c="#c9d2da">100 PUNTOS = $2.551.155</T>
    <Laberinto y={680} comidos={49} tipo="moneda" tramos={[[0, 33, "rgba(246,180,14,.26)"], [33, 49, "rgba(246,180,14,.5)"]]} />
  </Cuadro>
);
const Final: React.FC = () => (
  <Cuadro fuente={FUENTE}>
    {dos("SE VAN|EN TRIBUTOS", "49", "SON|PARA VOS", "51")}
    <Laberinto y={680} comidos={49} tipo="moneda" tramos={[[0, 49, "rgba(246,180,14,.4)"]]} />
  </Cuadro>
);
const Reparto: React.FC = () => {
  const filas: [string, string, number][] = [["NACIÓN", "CON ANSES, PAMI Y OBRAS SOCIALES", 38], ["PROVINCIAS", "", 7], ["MUNICIPIOS", "", 4]];
  let y = 490;
  return (
    <Cuadro fuente={FUENTE}>
      <T y={350} t={42}>LOS *49* PESOS</T><T y={416} t={42}>SE REPARTEN ASÍ</T>
      {filas.map(([n, d, v]) => {
        const col = 10, fil = Math.ceil(v / col), alto = fil * 62 + 36, yo = y; y += alto + (d ? 196 : 148);
        return (
          <g key={n}>
            <T y={yo + 46} t={38}>{n}</T><T x={915} y={yo + 58} t={70} c={SOL} fin>{String(v)}</T>
            <rect x={X0} y={yo + 84} width={840} height={alto} rx={26} fill="none" stroke={CELESTE} strokeWidth={17} /><rect x={X0} y={yo + 84} width={840} height={alto} rx={26} fill={NEGRO} stroke={NEGRO} strokeWidth={8} />
            {Array.from({ length: v }, (_, i) => <g key={i} transform={`translate(${X0 + 60 + (i % col) * 80} ${yo + 84 + 49 + Math.floor(i / col) * 62})`}><circle r={24} fill={SOL} /><circle r={17} fill="none" stroke="#c98500" strokeWidth={3} /><text y={8} textAnchor="middle" fontFamily={letra} fontSize={17} fill="#7a4c00">$</text></g>)}
            {d ? <T y={yo + 84 + alto + 40} t={21} c="#c9d2da">{d}</T> : null}
          </g>
        );
      })}
    </Cuadro>
  );
};

export const PRUEBAS: Record<string, React.FC> = { "1-portada-moneda": () => <Portada tipo="moneda" />, "2-portada-circulo": () => <Portada tipo="circulo" />, "3-antes-de-cobrar": Antes, "4-al-gastar": Gastar, "5-reparto": Reparto, "6-final": Final };
