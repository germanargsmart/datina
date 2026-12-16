// Los personajes del laberinto, dibujados acá en cuadraditos (pedido del autor del 29 de diciembre de 2026): cuatro trabajadores, para que se vea
// quién pone los días, y el Estado, que se los come. Cada letra es un color y cada renglón, una fila de 16 cuadraditos.
import React from "react";

const COLOR: Record<string, string> = { W: "#ffffff", K: "#07070d", Y: "#ffd23a", y: "#c98f00", O: "#ff8b2b", L: "#d8ff3e", C: "#5fb4ff", G: "#d5dbe2", g: "#9aa5b1", R: "#ff4747", V: "#5fe06a", N: "#6a35ff" };
const CUERPO = ["..BBBBBBBBBBBB..", "..BWWWBBBBWWWB..", "..BWKKBBBBWKKB..", "..BWKKBBBBWKKB..", "..BBBBBBBBBBBB..", "..BBBBKKKKBBBB..", "..BBBBBBBBBBBB.."];
const PIES = ["...BBB....BBB...", "..gggg....gggg.."];
const LENTES = ["..BBBBBBBBBBBB..", "..NNNNNBBNNNNN..", "..NWWWNNNNWWWN..", "..NWKKNBBNWKKN..", "..NNNNNBBNNNNN..", "..BBBBKKKKBBBB..", "..BBBBBBBBBBBB.."];
type Quien = "albanil" | "enfermera" | "cientifica" | "cocinero";
export const TRABAJADORES: Record<Quien, { cuerpo: string; filas: string[] }> = {
  albanil: { cuerpo: "#ff5a4f", filas: ["................", "......YYYY......", "....YYYyyYYY....", "...YYYYyyYYYY...", "...YYYYyyYYYY...", ".YYYYYYYYYYYYYY.", ...CUERPO, "..OOLOOOOOOLOO..", ".BOOLOOOOOOLOOB.", ".BLLLLLLLLLLLLB.", ...PIES] },
  enfermera: { cuerpo: "#ff7fbb", filas: ["................", "....WWWWWWWW....", "...WWWWCCWWWW...", "...WWWCCCCWWW...", "...WWWWCCWWWW...", "...GGGGGGGGGG...", ...CUERPO, "..WWWWCCCCWWWW..", ".BWWWWWCCWWWWWB.", ".BWWWWWWWWWWWWB.", ...PIES] },
  cientifica: { cuerpo: "#22dfd0", filas: ["................", "..g..gg..gg..g..", "..gggggggggggg..", ".ggGggggggggGgg.", ".gggggggggggggg.", ".ggBBBBBBBBBBgg.", ...LENTES, "..WWWWWNNWWWWW..", ".BWWWWWNNWWWWWVV", ".BWWWWWWWWWWWWVV", ...PIES] },
  cocinero: { cuerpo: "#ffa04d", filas: ["...WWW.WWW.WWW..", "..WWWWWWWWWWWW..", "..WWWWWWWWWWWW..", "...WWWWWWWWWW...", "...WGWWGGWWGW...", "...WGWWGGWWGW...", ...CUERPO, "..WWRRRRRRRRWW..", ".BWWWKWWWWKWWWB.", ".BWWWKWWWWKWWWB.", ...PIES] },
};
// "pelado": los bolsillos dados vuelta, la boca triste y una lágrima. "aplastado": los ojos en cruz y el cuerpo chato
type Pose = "bien" | "pelado" | "aplastado";
const CARA: Record<Pose, Record<number, string>> = {
  bien: {},
  pelado: { 10: "..BBCBBBBBBBBB..", 11: "..BBBBBKKBBBBB..", 12: "..BBBBKBBKBBBB.." },
  aplastado: { 7: "..BKBKBBBBKBKB..", 8: "..BBKBBBBBBKBB..", 9: "..BKBKBBBBKBKB..", 11: "..BBBBKKKKBBBB..", 12: "..BBBBBRRBBBBB.." },
};
const BOLSILLO = ["WWW", "WGW", "WWW", ".W."];
export const Trabajador: React.FC<{ quien: Quien; x: number; y: number; u: number; pose?: Pose; alReves?: boolean }> = ({ quien, x, y, u, pose = "bien", alReves }) => {
  const { cuerpo, filas } = TRABAJADORES[quien], cara = CARA[pose];
  const pinta = (f: string, j: number, x0: number, k: string) => [...f].map((l, i) => (l === "." ? null : <rect key={`${k}${i}-${j}`} x={(x0 + i) * u} y={j * u} width={u} height={u} fill={l === "B" ? cuerpo : COLOR[l]} />));
  const final = pose === "aplastado" ? `translate(0 ${18 * u * 0.56}) scale(1.22 .44)` : alReves ? `translate(${16 * u} 0) scale(-1 1)` : undefined;
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges"><g transform={final}>
      {filas.flatMap((f, j) => pinta(quien === "cientifica" && j > 6 && j < 11 && pose === "pelado" ? f : (cara[j] ?? f), j, 0, "c"))}
      {pose === "pelado" ? BOLSILLO.flatMap((f, j) => [...pinta(f, j + 14, -2, "i"), ...pinta(f, j + 14, 15, "d")]) : null}
    </g></g>
  );
};
export const CUADRILLA: Quien[] = ["albanil", "enfermera", "cientifica", "cocinero"];

// El Estado: la boca amarilla de siempre, con un signo $ de ojo y su nombre escrito (el edificio de sombrero no se entendía: 29 de diciembre de 2026)
export const Estado: React.FC<{ x: number; y: number; r: number; giro?: number; letra: string; cartel?: "arriba" | "abajo" | "sin"; boca?: number }> = ({ x, y, r, giro = 0, letra, cartel = "abajo", boca = 38 }) => {
  const a = (boca * Math.PI) / 180, t = r * (cartel === "abajo" ? 0.42 : 0.26), ancho = 6.5 * t, ry = cartel === "abajo" ? r * 1.1 : -r * 1.08 - t * 1.5, o = r * 0.56;
  const [ox, oy] = giro === 0 ? [0.06, -0.5] : giro === 180 ? [-0.06, -0.5] : giro === 90 ? [0.52, -0.08] : [0.52, 0.08];
  return (
    <g transform={`translate(${x} ${y})`} fontFamily={letra} textAnchor="middle">
      <path transform={`rotate(${giro})`} d={`M0 0L${r * Math.cos(a)} ${-r * Math.sin(a)}A${r} ${r} 0 1 0 ${r * Math.cos(a)} ${r * Math.sin(a)}Z`} fill="#ffcc1f" stroke="#07070d" strokeWidth={r * 0.08} />
      <text x={ox * r + o / 16} y={oy * r + o * 0.5625} fontSize={o} fill="#07070d">$</text>
      {cartel === "sin" ? null : <><rect x={-ancho / 2} y={ry} width={ancho} height={t * 1.5} fill="#07070d" stroke="#ffcc1f" strokeWidth={t * 0.14} /><text x={t / 16} y={ry + t * 1.3} fontSize={t} fill="#ffffff">ESTADO</text></>}
    </g>
  );
};
