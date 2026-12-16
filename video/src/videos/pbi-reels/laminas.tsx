// El estilo de láminas (21 de diciembre de 2026, elegido por el autor entre tres muestras): cada país es una pila de láminas de
// cartón, una por cada 10 puntos de crecimiento, y las mismas láminas, acostadas, son las barras. Tintas planas y canto negro:
// sin fotos, sombras, brillos, texturas, calcomanías ni banderas. Letras de los afiches de comercio (materiales.tsx).
import React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { CREMA, mono, piazzolla, saira, TINTA } from "../comercio-afiches/materiales";
import { PAISES } from "./datos";
import { clamp, entre, sale } from "./sistema";
import { LISOS, PIEZAS } from "./sudamerica";

export { CREMA, TINTA };
export const FONDO = "#79b4e3"; // celeste
export const SOL = "#f8b91b";
export const AZUL = "#1f64a8";
export const PASO = 10; // puntos de crecimiento por lámina
export const crecioDe = (c: string) => Math.round(PAISES.find((p) => p.codigo === c)!.crecio);
export const capasDe = (c: string) => Math.round(Math.abs(crecioDe(c)) / PASO); // las del mapa
const tintaDe = (c: string) => (c === "ARG" ? SOL : crecioDe(c) < 0 ? TINTA : CREMA);
// El color de cada país (pedido del autor del 21/12/2026: "un color tenue de cada país, distintivo"): lo toma al llegar a su barra y
// lo conserva en las líneas y en el cierre. Salen de su bandera o de su camiseta, aclarados, y dos países vecinos en la lista no
// se parecen. La Argentina es la única con un color pleno
export const COLOR: Record<string, string> = {
  PRY: "#c9bcf0", // el rojo y el azul de su bandera, mezclados
  COL: "#f7ecb0",
  BRA: "#a9dca0",
  CHL: "#f79d8c",
  URY: "#d6eeff",
  PER: "#f8c9d6",
  ECU: "#f5c593",
  BOL: "#9adcc9",
  ARG: SOL,
  VEN: "#cf8fa3",
};
if (PAISES.some((p) => !COLOR[p.codigo])) throw new Error("A un país del reel de la región le falta su color");

type Pt = [number, number];
const anillos = (d: string): Pt[][] =>
  d
    .split(/(?=M)/)
    .filter(Boolean)
    .map((q) => {
      const n = (q.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as Pt);
    });
const caja = (r: Pt[]) => {
  const xs = r.map((p) => p[0]);
  const ys = r.map((p) => p[1]);
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
};
// Un punto cada 1,6 px: el canto se repite muchas veces y no hace falta más detalle
const liviano = (r: Pt[]) =>
  r.reduce<Pt[]>((o, p) => {
    const u = o[o.length - 1];
    if (!u || Math.hypot(p[0] - u[0], p[1] - u[1]) >= 1.6) o.push(p);
    return o;
  }, []);
const camino = (rs: Pt[][]) => rs.map((r) => `M${r.map((p) => p.join(" ")).join("L")}Z`).join("");
// Chile, sin los islotes de los canales, que con el borde de cada lámina se hacían una mancha
const partesDe = (c: string) =>
  anillos(PIEZAS[c].d)
    .filter((r) => caja(r) > (c === "CHL" ? 900 : 12))
    .map(liviano)
    .filter((r) => r.length > 3);
const CONTORNO = Object.fromEntries(Object.keys(PIEZAS).map((c) => [c, camino(partesDe(c))]));
// Las partes sueltas (las Malvinas y Tierra del Fuego): no entran en la barra y se apagan al salir volando la parte más grande
const SUELTAS = Object.fromEntries(Object.keys(PIEZAS).map((c) => [c, camino([...partesDe(c)].sort((a, b) => caja(b) - caja(a)).slice(1))]));
const SIN_DATO = LISOS.slice(0, 3).map((d) => camino(anillos(d).filter((r) => caja(r) > 900).map(liviano)));
if (partesDe("ARG").length < 3) throw new Error("A la Argentina le faltan las Malvinas o Tierra del Fuego en las láminas");

// ─── El mapa acostado ───────────────────────────────────────────────────────────────────────────────────────────
// `caida` es cuánto se aplasta (1, visto de arriba) y `alto`, el de cada lámina en px
export type Vista = { x: number; y: number; e: number; caida: number; alto: number };
const CORRE = -0.22;
export const mezclarVista = (a: Vista, b: Vista, k: number): Vista => ({ x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), e: entre(a.e, b.e, k), caida: entre(a.caida, b.caida, k), alto: entre(a.alto, b.alto, k) });
const matriz = (v: Vista, sube: number) => `matrix(${v.e} 0 ${CORRE * v.e} ${v.caida * v.e} ${v.x} ${v.y - sube})`;
const enVista = ([x, y]: Pt, v: Vista, sube: number): Pt => [v.x + v.e * (x + CORRE * y), v.y + v.e * v.caida * y - sube];
const BORDE = 2.6;
const FIJO = { vectorEffect: "non-scaling-stroke" } as const;
const cae = (s: number) => 1 - Easing.out(Easing.cubic)(Math.max(0, Math.min(1, s)));

// Una pila con `capas` láminas (con decimales: la última está cayendo)
export const Pila: React.FC<{ codigo: string; v: Vista; capas: number; alto?: number; sueltas?: boolean }> = ({ codigo, v, capas, alto = v.alto, sueltas = false }) => {
  const d = (sueltas ? SUELTAS : CONTORNO)[codigo];
  const color = tintaDe(codigo);
  const id = `hueco-${codigo}`;
  const n = Math.ceil(Math.min(capas, capasDe(codigo)));
  if (crecioDe(codigo) < 0)
    // el que cayó, para abajo: un pozo
    return (
      <g>
        <clipPath id={id}>
          <path d={d} transform={matriz(v, 0)} />
        </clipPath>
        <path d={d} transform={matriz(v, 0)} fill={n ? TINTA : CREMA} stroke={TINTA} strokeWidth={BORDE} {...FIJO} />
        <g clipPath={`url(#${id})`}>
          {Array.from({ length: n }, (_, i) => (
            <path key={i} d={d} transform={matriz(v, -(i + 1 - cae(capas - i)) * alto)} fill={TINTA} stroke={CREMA} strokeWidth={2} {...FIJO} />
          ))}
        </g>
      </g>
    );
  return (
    <g strokeLinejoin="round">
      {n === 0 ? <path d={d} transform={matriz(v, 0)} fill={color} stroke={TINTA} strokeWidth={BORDE} {...FIJO} /> : null}
      {Array.from({ length: n }, (_, i) => {
        const sube = i * alto + 44 * cae(capas - i);
        return (
          <React.Fragment key={i}>
            <path d={d} transform={matriz(v, sube)} fill={TINTA} stroke={TINTA} strokeWidth={BORDE} {...FIJO} />
            {[0.36, 0.68].map((k) => (
              <path key={k} d={d} transform={matriz(v, sube + k * alto)} fill={color} />
            ))}
            <path d={d} transform={matriz(v, sube + alto)} fill={color} stroke={i >= n - 2 ? TINTA : undefined} strokeWidth={BORDE} {...FIJO} />
          </React.Fragment>
        );
      })}
    </g>
  );
};
export const DE_ATRAS = ["VEN", "COL", "ECU", "BRA", "PER", "BOL", "PRY", "CHL", "ARG", "URY"];
// Guyana, Surinam y la Guayana Francesa: sin dato, planas
export const Vecinas: React.FC<{ v: Vista; opacidad?: number }> = ({ v, opacidad = 1 }) => (
  <g opacity={opacidad}>
    {SIN_DATO.map((d, i) => (
      <path key={i} d={d} transform={matriz(v, 0)} fill="#5f9fd2" stroke={TINTA} strokeWidth={2} {...FIJO} />
    ))}
  </g>
);
// El nombre impreso en la tapa, acostado con ella. (dx, dy) lo corre del centro del país, en px del mapa
export const NombreEnTapa: React.FC<{ codigo: string; texto: string; v: Vista; alto: number; t: number; dx?: number; dy?: number; opacidad: number }> = ({ codigo, texto, v, alto, t, dx = 0, dy = 0, opacidad }) =>
  opacidad <= 0 ? null : (
    <text transform={`${matriz(v, capasDe(codigo) * alto)} translate(${PIEZAS[codigo].cx + dx} ${PIEZAS[codigo].cy + dy}) scale(1 ${1 / v.caida})`} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={t} fill={TINTA} opacity={opacidad}>
      {texto}
    </text>
  );

// ─── Del mapa a las barras ──────────────────────────────────────────────────────────────────────────────────────
// El contorno de la parte más grande de cada país y el de un rectángulo, los dos con la misma cantidad de puntos y empezando
// arriba a la izquierda: así uno se convierte en el otro
const N = 120;
const parejo = (r: Pt[]): Pt[] => {
  const area = r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0);
  const q = area > 0 ? r : [...r].reverse();
  const i0 = q.reduce((m, p, i) => (p[0] + p[1] < q[m][0] + q[m][1] ? i : m), 0);
  const c = [...q.slice(i0), ...q.slice(0, i0), q[i0]];
  const largo = [0];
  for (let i = 1; i < c.length; i++) largo.push(largo[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = largo[largo.length - 1];
  let j = 1;
  return Array.from({ length: N }, (_, i) => {
    const s = (i / N) * total;
    while (largo[j] < s) j++;
    const k = (s - largo[j - 1]) / (largo[j] - largo[j - 1] || 1);
    return [entre(c[j - 1][0], c[j][0], k), entre(c[j - 1][1], c[j][1], k)] as Pt;
  });
};
const PAREJO = Object.fromEntries(Object.keys(PIEZAS).map((c) => [c, parejo(partesDe(c).reduce((m, r) => (caja(r) > caja(m) ? r : m)))]));
export type Rect = { x: number; y: number; w: number; h: number };
const bordeRect = (r: Rect, i: number): Pt => {
  const lado = Math.floor((4 * i) / N);
  const k = (4 * i) / N - lado;
  if (lado === 0) return [r.x + k * r.w, r.y];
  if (lado === 1) return [r.x + r.w, r.y + k * r.h];
  if (lado === 2) return [r.x + r.w - k * r.w, r.y + r.h];
  return [r.x, r.y + r.h - k * r.h];
};
// La lámina `j` de un país, de su lugar en la pila (k = 0) a su lugar en la barra (k = 1)
export const Lamina: React.FC<{ codigo: string; j: number; v: Vista; k: number; destino: Rect; arco?: number }> = ({ codigo, j, v, k, destino, arco = 120 }) => {
  const color = interpolateColors(k, [0.25, 0.9], [tintaDe(codigo), COLOR[codigo]]);
  const baja = crecioDe(codigo) < 0;
  const canto = baja ? interpolateColors(k, [0.25, 0.9], [CREMA, TINTA]) : TINTA;
  if (k >= 1) return <rect x={destino.x} y={destino.y} width={destino.w} height={destino.h} fill={color} stroke={canto} strokeWidth={3} />;
  const forma = (sube: number) =>
    `M${PAREJO[codigo]
      .map((p, i) => {
        const a = enVista(p, v, baja ? -(j + 1) * v.alto : (j + sube) * v.alto);
        const b = bordeRect(destino, i);
        return `${entre(a[0], b[0], k).toFixed(1)} ${(entre(a[1], b[1], k) - arco * Math.sin(Math.PI * k)).toFixed(1)}`;
      })
      .join("L")}Z`;
  return (
    <g strokeLinejoin="round">
      {/* el grueso de la lámina, que se pierde al acostarse */}
      {baja ? null : <path d={forma(k)} fill={TINTA} stroke={TINTA} strokeWidth={3} />}
      {baja ? null : [0.36, 0.68].map((s) => <path key={s} d={forma(entre(s, 1, k))} fill={color} />)}
      <path d={forma(1)} fill={color} stroke={canto} strokeWidth={entre(2, 3, k)} />
    </g>
  );
};

// ─── El mapa plano del cierre ───────────────────────────────────────────────────────────────────────────────────
// Un país visto de frente, de un solo color.
export const Plano: React.FC<{ codigo: string; color: string; borde?: string; ancho?: number }> = ({ codigo, color, borde = TINTA, ancho = 5 }) => (
  // el borde va detrás del color: entre las islas del sur de Chile no se hace una mancha
  <path d={CONTORNO[codigo]} fill={color} stroke={borde} strokeWidth={ancho} strokeLinejoin="round" paintOrder="stroke" {...FIJO} />
);
// La caja que ocupan varios países juntos, en px del mapa
export const cajaDe = (cs: string[]) => {
  const ps = cs.flatMap((c) => partesDe(c).flat());
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

// ─── Letras ─────────────────────────────────────────────────────────────────────────────────────────────────────
// La cursiva dice la frase, la angosta grita la palabra que importa y la de máquina anota
type LetraP = { x: number; y: number; t: number; color?: string; fuente?: "angosta" | "cursiva" | "maquina"; ancla?: "start" | "middle" | "end"; ancho?: number; opacidad?: number; style?: React.CSSProperties; children: React.ReactNode };
const FAMILIA = {
  angosta: { fontFamily: saira, fontWeight: 900 },
  cursiva: { fontFamily: piazzolla, fontStyle: "italic", fontWeight: 800, letterSpacing: "-0.02em" },
  maquina: { fontFamily: mono, fontWeight: 700 },
};
export const Letra: React.FC<LetraP> = ({ x, y, t, color = TINTA, fuente = "angosta", ancla = "start", ancho, opacidad = 1, style, children }) =>
  opacidad <= 0 ? null : (
    <text x={x} y={y} fontSize={t} fill={color} textAnchor={ancla} textLength={ancho} lengthAdjust="spacingAndGlyphs" opacity={opacidad} style={style} {...FAMILIA[fuente]}>
      {children}
    </text>
  );
// Un renglón que sube desde atrás de su línea, como una lámina que sale de una ranura, y se va igual hacia arriba
export const Renglon: React.FC<LetraP & { f: number; entra: number; sale?: number; id: string }> = ({ f, entra, sale: s, id, ...p }) => {
  const k = interpolate(f, [entra, entra + 9], [0, 1], { ...clamp, easing: sale });
  const q = s === undefined ? 0 : interpolate(f, [s, s + 7], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (k <= 0 || q >= 1) return null;
  const alto = p.t * 1.2;
  return (
    <g clipPath={`url(#r-${id})`}>
      <clipPath id={`r-${id}`}>
        <rect x={0} y={p.y - p.t * 0.93} width={1080} height={alto} />
      </clipPath>
      <g transform={`translate(0 ${(1 - k - q) * alto})`}>
        <Letra {...p} />
      </g>
    </g>
  );
};
