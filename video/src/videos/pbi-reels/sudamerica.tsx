// Los diez países con datos, como piezas de tela recortadas (20 de diciembre de 2026). El autor pidió sumarle al reel de la
// región "algo de lo que estuvimos trabajando con las animaciones": son las siluetas con bandera, borde de papel y sombra del
// reel del mayor socio comercial, acá en el mapa. De ahí cada una viaja a su barra.
// Formas: src/datos/mundo.json (Natural Earth), con las Malvinas en la Argentina. Sin las islas lejanas (Galápagos, Pascua,
// Juan Fernández y Georgias del Sur), que a esta escala no se verían. Guyana, Surinam y la Guayana Francesa van en papel liso: no tienen dato.
import React, { useId } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Position } from "geojson";
import { staticFile } from "remotion";
import mundo from "../../datos/mundo.json";

type F = Feature<MultiPolygon> & { id: string };
const ID: Record<string, string> = { ARG: "032", BOL: "068", BRA: "076", CHL: "152", COL: "170", ECU: "218", PRY: "600", PER: "604", URY: "858", VEN: "862" };
const SIN_DATO = ["328", "740", "250"];
const enElMapa = (anillo: Position[], id: string) => anillo.every(([lon]) => lon > (id === "152" ? -76 : -82) && lon < (id === "032" ? -50 : -34));
const formaDe = (id: string): F => {
  const f = (mundo as unknown as F[]).find((x) => x.id === id);
  if (!f) throw new Error(`Falta el país ${id} en mundo.json`);
  const coordinates = f.geometry.coordinates.filter((p) => enElMapa(p[0], id) && (id !== "250" || (p[0][0][0] < -50 && p[0][0][1] < 10)));
  return { ...f, geometry: { type: "MultiPolygon", coordinates } };
};
const FORMAS = Object.fromEntries(Object.entries(ID).map(([c, id]) => [c, formaDe(id)]));
if (!FORMAS.ARG.geometry.coordinates.some((p) => p[0].every(([lon, lat]) => lon > -62 && lat < -51 && lat > -53))) throw new Error("A la Argentina le faltan las Malvinas");
const VECINAS = SIN_DATO.map(formaDe);

// El mapa en px de 1080: entra entero en esta caja, entre el encabezado y la fuente
export const MAPA = { x: 150, y: 452, w: 780, h: 1060 };
const proyeccion = geoMercator().fitExtent([[MAPA.x, MAPA.y], [MAPA.x + MAPA.w, MAPA.y + MAPA.h]], { type: "FeatureCollection", features: [...Object.values(FORMAS), ...VECINAS] } as never);
const dibuja = geoPath(proyeccion).digits(1);
export type Forma = { d: string; x: number; y: number; w: number; h: number; cx: number; cy: number };
export const PIEZAS = Object.fromEntries(
  Object.entries(FORMAS).map(([c, f]) => {
    const [[x0, y0], [x1, y1]] = dibuja.bounds(f as never);
    return [c, { d: dibuja(f as never) ?? "", x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }];
  }),
) as Record<string, Forma>;
export const LISOS = [...VECINAS, ...Object.values(FORMAS)].map((f) => dibuja(f as never) ?? "");

// ─── Las banderas ───────────────────────────────────────────────────────────────────────────────────────────────
// Las franjas se estiran a la caja de la silueta. Lo del medio (sol, estrella, escudo) no se deforma: va en unidades del lado
// menor, con el centro donde haya país
const puntas = (n: number, dentro: number, r = 1, giro = 0) =>
  `M${Array.from({ length: n * 2 }, (_, i) => {
    const a = ((i * 180) / n - 90 + giro) * (Math.PI / 180);
    const q = i % 2 ? r * dentro : r;
    return `${(q * Math.cos(a)).toFixed(3)} ${(q * Math.sin(a)).toFixed(3)}`;
  }).join("L")}Z`;
const Sol: React.FC = () => (
  <>
    <path d={puntas(16, 0.55)} fill="#F6B40E" stroke="#85340A" strokeWidth={0.05} />
    <circle r={0.5} fill="#F6B40E" stroke="#85340A" strokeWidth={0.07} />
  </>
);
const franjas = (colores: [string, number][]) => {
  const total = colores.reduce((t, [, n]) => t + n, 0);
  let y = 0;
  return colores.map(([color, n], i) => {
    const alto = n / total;
    const r = <rect key={i} x={0} y={y} width={1} height={alto + 0.004} fill={color} />;
    y += alto;
    return r;
  });
};
type Bandera = { fondo: React.ReactNode; medio?: { x: number; y: number; r: number; que: React.ReactNode } };
const BANDERAS: Record<string, Bandera> = {
  ARG: { fondo: franjas([["#6CACE4", 1], ["#ffffff", 1], ["#6CACE4", 1]]), medio: { x: 0.42, y: 0.5, r: 0.2, que: <Sol /> } },
  BOL: { fondo: franjas([["#DA291C", 1], ["#F4E400", 1], ["#007A33", 1]]) },
  BRA: {
    fondo: <rect width={1} height={1} fill="#009739" />,
    medio: { x: 0.56, y: 0.42, r: 0.4, que: (<><path d="M0 -0.86 L1.12 0 L0 0.86 L-1.12 0Z" fill="#FEDD00" /><circle r={0.46} fill="#012169" /><path d="M-0.44 -0.12 Q0.05 -0.2 0.41 0.2" fill="none" stroke="#fff" strokeWidth={0.09} /></>) },
  },
  // Chile es una tira: la bandera va parada, con el cuadro azul y la estrella arriba
  CHL: { fondo: (<><rect width={1} height={1} fill="#fff" /><rect y={0.5} width={1} height={0.5} fill="#DA291C" /><rect width={1} height={0.24} fill="#0032A0" /></>), medio: { x: 0.8, y: 0.12, r: 0.2, que: <path d={puntas(5, 0.382)} fill="#fff" /> } },
  COL: { fondo: franjas([["#FFCD00", 2], ["#003087", 1], ["#C8102E", 1]]) },
  ECU: { fondo: franjas([["#FFD100", 2], ["#0072CE", 1], ["#EF3340", 1]]), medio: { x: 0.5, y: 0.5, r: 0.2, que: (<><ellipse rx={0.62} ry={0.8} fill="#7FB2E5" stroke="#6B4A1B" strokeWidth={0.16} /><path d="M-0.95 -0.85 Q0 -1.25 0.95 -0.85 Q0 -0.75 -0.95 -0.85Z" fill="#3b2a17" /></>) } },
  PER: { fondo: (<><rect width={1} height={1} fill="#D91023" /><rect x={0.334} width={0.333} height={1} fill="#fff" /></>) },
  PRY: { fondo: franjas([["#D52B1E", 1], ["#ffffff", 1], ["#0038A8", 1]]), medio: { x: 0.52, y: 0.5, r: 0.15, que: (<><circle r={0.85} fill="none" stroke="#009B3A" strokeWidth={0.2} /><path d={puntas(5, 0.382, 0.55)} fill="#FEDF00" /></>) } },
  URY: { fondo: (<>{franjas(Array.from({ length: 9 }, (_, i) => [i % 2 ? "#0038A8" : "#ffffff", 1]))}<rect width={0.46} height={5 / 9} fill="#fff" /></>), medio: { x: 0.26, y: 0.31, r: 0.2, que: <Sol /> } },
  VEN: {
    fondo: franjas([["#FFCC00", 1], ["#00247D", 1], ["#CF142B", 1]]),
    medio: { x: 0.45, y: 0.58, r: 0.26, que: <>{Array.from({ length: 8 }, (_, i) => { const a = ((-160 + i * 20) * Math.PI) / 180; return <path key={i} transform={`translate(${Math.cos(a).toFixed(3)} ${Math.sin(a).toFixed(3)})`} d={puntas(5, 0.382, 0.17)} fill="#fff" />; })}</> },
  },
};
if (Object.keys(ID).some((c) => !BANDERAS[c])) throw new Error("Falta la bandera de uno de los diez países");

const PAPEL = "#fbf6e9";
// Una pieza: papel recortado, bandera de tela adentro y sombra. (x, y) es el centro, en px de 1080, y `escala`, frente al mapa.
// `tela` va de 0 a 1: de papel liso a bandera. `alza` la despega de la hoja (más sombra). Va adentro de un <svg> del cuadro
export const PiezaPais: React.FC<{ codigo: string; x: number; y: number; escala: number; giro?: number; tela?: number; alza?: number; opacidad?: number; borde?: number }> = ({
  codigo,
  x,
  y,
  escala,
  giro = 0,
  tela = 1,
  alza = 0.4,
  opacidad = 1,
  borde = 9,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = PIEZAS[codigo];
  const { fondo, medio } = BANDERAS[codigo];
  const lado = Math.min(p.w, p.h);
  if (opacidad <= 0 || escala <= 0) return null;
  const s = 1 / escala;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala}) translate(${-p.cx} ${-p.cy})`} opacity={opacidad}>
      <defs>
        <clipPath id={`c${id}`}>
          <path d={p.d} />
        </clipPath>
        <filter id={`s${id}`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx={(1 + 7 * alza) * s} dy={(3 + 15 * alza) * s} stdDeviation={(3 + 10 * alza) * s} floodColor="#18212b" floodOpacity={0.4} />
        </filter>
      </defs>
      <path d={p.d} fill={PAPEL} stroke={PAPEL} strokeWidth={borde * s} strokeLinejoin="round" filter={`url(#s${id})`} />
      <g clipPath={`url(#c${id})`} opacity={tela} style={{ isolation: "isolate" }}>
        <g transform={`translate(${p.x} ${p.y}) scale(${p.w} ${p.h})`}>{fondo}</g>
        {medio ? <g transform={`translate(${p.x + medio.x * p.w} ${p.y + medio.y * p.h}) scale(${medio.r * lado})`}>{medio.que}</g> : null}
        {/* los pliegues: la misma tela de las banderas del reel de comercio, a la medida de cada pieza */}
        <image href={staticFile("texturas/tela.png")} x={p.x - 0.1 * p.w} y={p.y - 0.1 * p.h} width={1.2 * p.w} height={1.2 * p.h} preserveAspectRatio="xMidYMid slice" style={{ mixBlendMode: "multiply" }} opacity={0.85} />
      </g>
    </g>
  );
};
