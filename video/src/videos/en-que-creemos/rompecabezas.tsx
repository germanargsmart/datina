// El rompecabezas de "¿En qué creemos los argentinos?" (portada elegida por el autor el 22 de diciembre de 2026): cada
// templo es una pieza con el color de su credo, y la pieza lisa es de quienes no tienen religión. Las mismas piezas
// nombran a cada grupo en las escenas de adentro. Fotos en public/comercio-fotos/rompecabezas/ y licencias en IMAGENES.md.
import React from "react";
import { Easing, Img, staticFile } from "remotion";
import { CREMA, posado, tramo, useF } from "../comercio-afiches/materiales";
import { REEL } from "../pbi-reels/sistema";

const NOCHE = "#143a6b";
const ORO = "#f2c14e";
const CATOLICO = "#3f8ad0";
const JUDIO = "#b03a4c";
const MUSULMAN = "#2f9468";
const EVANGELICO = "#d8693a";
const BUDISTA = "#e9a21f";
const ORTODOXO = "#1e8c9c";
const LISA = "#f7eed9";
const ALTO: Record<string, number> = { laplata: 1300 / 857, evangelica: 1092 / 1000, mezquita: 948 / 1000, budista: 937 / 969, ortodoxa: 1300 / 908, lujan: 1125 / 1000, salta: 1026 / 1000, capuchinos: 1300 / 982, ortorah: 1281 / 1000, libertad: 1300 / 653 };
export const FOTOS = Object.keys(ALTO).map((id) => staticFile(`comercio-fotos/rompecabezas/${id}.png`));
// Las fotos van dentro de un SVG, que no frena el cuadro hasta que cargan: esto las deja cargadas desde el comienzo
export const Precarga: React.FC = () => <>{FOTOS.map((src) => <Img key={src} src={src} style={{ position: "absolute", width: 2, height: 2, opacity: 0 }} />)}</>;

// w = ancho de la foto sobre el de la pieza con sus lengüetas, x e y = qué punto de la foto (en fracción) va al centro
type Encuadre = { w: number; x: number; y: number };
type Bordes = [number, number, number, number]; // arriba, derecha, abajo, izquierda: 0 recto, 1 lengüeta, -1 hueco
const lado = (L: number, s: number, g: number, x: number, y: number) => {
  const [c, n] = [Math.round(Math.cos((g * Math.PI) / 180)), Math.round(Math.sin((g * Math.PI) / 180))];
  const q = (u: number, v: number) => `${(x + (u * c - v * s * n) * L).toFixed(1)} ${(y + (u * n + v * s * c) * L).toFixed(1)}`;
  return s ? `L${q(0.36, 0)}C${q(0.44, 0)} ${q(0.41, -0.06)} ${q(0.39, -0.1)}C${q(0.34, -0.21)} ${q(0.66, -0.21)} ${q(0.61, -0.1)}C${q(0.59, -0.06)} ${q(0.56, 0)} ${q(0.64, 0)}L${q(1, 0)}` : `L${q(1, 0)}`;
};
const forma = (L: number, [a, d, b, i]: Bordes) => `M0 0${lado(L, a, 0, 0, 0)}${lado(L, d, 90, L, 0)}${lado(L, b, 180, L, L)}${lado(L, i, 270, 0, L)}Z`;

export const Haz: React.FC<{ cx: number; cy: number; o: number; giro?: number }> = ({ cx, cy, o, giro = 0 }) => {
  const m = 2300 * Math.tan(Math.PI / 48);
  return <g opacity={o}>{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0 0L${-m} -2300L${m} -2300Z`} fill="#fff6dc" transform={`translate(${cx} ${cy}) rotate(${i * 15 + giro})`} />)}</g>;
};
const SolGrande: React.FC = () => (
  <g>
    {Array.from({ length: 32 }, (_, i) => <path key={i} d={i % 2 ? "M-10 -128C-24 -158 14 -176 0 -214C28 -178 -4 -158 10 -128Z" : "M-11 -128L0 -226L11 -128Z"} fill={i % 2 ? "#e99a12" : ORO} transform={`rotate(${i * 11.25})`} />)}
    <circle r={122} fill={REEL.sol} /><circle r={104} fill="none" stroke="#fffaf0" strokeWidth={4} />
  </g>
);
const Contorno: React.FC<{ d: string; k?: number }> = ({ d, k = 1 }) => <><path d={d} fill="none" stroke={CREMA} strokeWidth={6 * k} strokeLinejoin="round" /><path d={d} fill="none" stroke={NOCHE} strokeOpacity={0.55} strokeWidth={1.6 * k} strokeLinejoin="round" /></>;
const Foto: React.FC<{ id: string; e: Encuadre; L: number }> = ({ id, e, L }) => {
  const w = e.w * L * 1.36;
  const h = w * ALTO[id];
  return <image href={staticFile(`comercio-fotos/rompecabezas/${id}.png`)} x={L / 2 - e.x * w} y={L / 2 - e.y * h} width={w} height={h} preserveAspectRatio="none" />;
};
const Sombra: React.FC<{ id: string }> = ({ id }) => <defs><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx={0} dy={5} stdDeviation={6} floodColor="#0b2444" floodOpacity={0.45} /></filter></defs>;

// ─── La portada: 4 x 4, con el sol en las cuatro piezas del medio ───────────────────────────────────────────────
const PIEZAS: (readonly [string, string, Encuadre] | null)[] = [
  ["evangelica", EVANGELICO, { w: 0.92, x: 0.5, y: 0.42 }], ["laplata", CATOLICO, { w: 0.72, x: 0.5, y: 0.36 }], ["ortorah", JUDIO, { w: 1.1, x: 0.52, y: 0.32 }], ["mezquita", MUSULMAN, { w: 1.7, x: 0.22, y: 0.25 }],
  ["ortodoxa", ORTODOXO, { w: 0.92, x: 0.5, y: 0.29 }], null, null, ["salta", CATOLICO, { w: 1.02, x: 0.5, y: 0.45 }],
  ["capuchinos", CATOLICO, { w: 0.96, x: 0.5, y: 0.34 }], null, null, ["budista", BUDISTA, { w: 0.96, x: 0.5, y: 0.4 }],
  ["mezquita", MUSULMAN, { w: 2.1, x: 0.77, y: 0.56 }], ["libertad", JUDIO, { w: 1.12, x: 0.47, y: 0.38 }], ["lujan", CATOLICO, { w: 1, x: 0.5, y: 0.36 }], ["", LISA, { w: 1, x: 0, y: 0 }],
];
const signo = (f: number, c: number) => ((f + c) % 2 ? 1 : -1);
const [X0, Y0, LADO] = [64, 850, 238];
export const CENTRO = { x: X0 + 2 * LADO, y: Y0 + 2 * LADO };
// El cuadro 0 es la portada tal como la eligió el autor. Después una onda sale del sol y levanta las piezas, y en `encaja`
// entra la pieza lisa, que estaba suelta
export const Tablero: React.FC<{ encaja: number }> = ({ encaja }) => {
  const t = posado(useF() ?? 0);
  const falta = 1 - tramo(t, encaja - 9, 9, Easing.in(Easing.cubic));
  const golpe = t < encaja ? 0 : Math.exp(-(t - encaja) / 5);
  const orden = PIEZAS.map((_, i) => i).sort((a, b) => (a === 15 ? 1 : b === 15 ? -1 : 0)); // la lisa, arriba de todas
  return (
    <>
      <Sombra id="rompe-sombra" />
      {orden.map((i) => {
        const z = PIEZAS[i];
        const [f, c] = [Math.floor(i / 4), i % 4];
        const d = forma(LADO, [f ? signo(f, c) : 0, c < 3 ? signo(f, c) : 0, f < 3 ? -signo(f + 1, c) : 0, c ? -signo(f, c - 1) : 0]);
        const [x, y] = [X0 + c * LADO, Y0 + f * LADO];
        const lejos = Math.hypot(c - 1.5, f - 1.5);
        const u = (t - 5 - lejos * 8) / 12;
        const alza = i !== 15 && z && u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.055 : 0;
        const suelta = i === 15 ? ` translate(${12 * falta} ${(26 + 5 * Math.sin(t * 0.16)) * falta}) rotate(${7 * falta} ${LADO / 2} ${LADO / 2})` : "";
        const cerca = Math.hypot(c - 3, f - 3) < 1.5 ? golpe * 0.03 : 0;
        const k = 1 + alza + cerca;
        return (
          <g key={i} filter="url(#rompe-sombra)" transform={`translate(${x} ${y})${suelta} translate(${LADO / 2} ${LADO / 2}) scale(${k}) translate(${-LADO / 2} ${-LADO / 2})`}>
            <clipPath id={`rompe-${i}`}><path d={d} /></clipPath>
            <path d={d} fill={z ? z[1] : "#fffaf0"} />
            <g clipPath={`url(#rompe-${i})`}>
              {z ? <g transform={`translate(${-x} ${-y})`}><Haz cx={CENTRO.x} cy={CENTRO.y} o={i === 15 ? 0.7 : 0.18} /></g> : <g transform={`translate(${CENTRO.x - x} ${CENTRO.y - y}) scale(${1 + golpe * 0.07}) rotate(${t * 0.12})`}><SolGrande /></g>}
              {z?.[0] ? <Foto id={z[0]} e={z[2]} L={LADO} /> : null}
            </g>
            <Contorno d={d} />
          </g>
        );
      })}
    </>
  );
};

// ─── Una pieza sola o de una fila, para nombrar a un grupo ──────────────────────────────────────────────────────
const GRUPO: Record<string, readonly [string, string, Encuadre]> = {
  judios: ["libertad", JUDIO, { w: 0.94, x: 0.47, y: 0.36 }], catolicos: ["lujan", CATOLICO, { w: 0.92, x: 0.5, y: 0.38 }], musulmanes: ["mezquita", MUSULMAN, { w: 1.7, x: 0.22, y: 0.25 }],
  evangelicos: ["evangelica", EVANGELICO, { w: 0.88, x: 0.5, y: 0.44 }], budistas: ["budista", BUDISTA, { w: 0.9, x: 0.5, y: 0.42 }],
};
export const PiezaDe: React.FC<{ grupo: string; clave: string; x: number; y: number; L: number; en: number; bordes: Bordes; lado?: "abajo" | "derecha" | "izquierda" }> = ({ grupo, clave, x, y, L, en, bordes, lado: desde = "abajo" }) => {
  const f = useF() ?? 0;
  if (f < en) return null;
  const q = 1 - tramo(f, en, 11, Easing.out(Easing.back(1.4)));
  const [id, color, e] = GRUPO[grupo];
  const d = forma(L, bordes);
  const [dx, dy] = desde === "abajo" ? [0, q * 1100] : [(desde === "derecha" ? 1 : -1) * q * 1000, 0];
  return (
    <g filter={`url(#${clave}-sombra)`} transform={`translate(${x + dx} ${y + dy}) rotate(${q * 8} ${L / 2} ${L / 2})`}>
      <Sombra id={`${clave}-sombra`} />
      <clipPath id={`${clave}-forma`}><path d={d} /></clipPath>
      <path d={d} fill={color} />
      <g clipPath={`url(#${clave}-forma)`}><Haz cx={L / 2} cy={L} o={0.18} /><Foto id={id} e={e} L={L} /></g>
      <Contorno d={d} k={L > 300 ? 1.4 : 1} />
    </g>
  );
};
// Los bordes de la pieza i de una fila de n: cada una encaja en la siguiente
export const enFila = (i: number, n: number): Bordes => [0, i < n - 1 ? (i % 2 ? -1 : 1) : 0, 0, i ? (i % 2 ? -1 : 1) : 0];
