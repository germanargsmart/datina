// Las siluetas de las provincias y los lugares de la gente adentro (18 de diciembre de 2026, pedido del autor: "debería
// aparecer una silueta o forma de la provincia que se llena de los cosos naranjas").
// La unidad es la figura: cada silueta se agranda hasta que entran justo las que le tocan, todas del mismo tamaño. Así el
// tamaño de una silueta frente a la otra es el de sus habitantes por diputado, y no el de su territorio.
// La de Tierra del Fuego lleva la Isla Grande, la de los Estados y las Malvinas. No entran la Antártida ni las islas
// más lejanas, que a esta escala no se verían. La gente va en la Isla Grande.
import { geoMercator } from "d3-geo";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import provincias from "../../datos/provincias.json";

type P = [number, number];
const GEO = provincias as unknown as FeatureCollection<MultiPolygon | Polygon, { codigo_indec: string; nombre: string }>;
const proyeccion = geoMercator().scale(1).translate([0, 0]);
const cerca = (anillo: Position[]) => anillo.every(([lon, lat]) => lon < -55 || lat > -50) && anillo.every(([, lat]) => lat > -56);
const anillosDe = (f: Feature<MultiPolygon | Polygon>): P[][] => {
  const poligonos = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  return poligonos.filter((p) => cerca(p[0])).map((p) => p[0].map((c) => proyeccion(c as P) as P));
};
const area = (a: P[]) => Math.abs(a.reduce((t, [x, y], i) => t + x * a[(i + 1) % a.length][1] - a[(i + 1) % a.length][0] * y, 0) / 2);
const cajaDe = (anillos: P[][]) => {
  const xs = anillos.flatMap((a) => a.map((p) => p[0]));
  const ys = anillos.flatMap((a) => a.map((p) => p[1]));
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const camino = (anillos: P[][]) => anillos.map((a) => `M${a.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`).join("");
const adentro = ([x, y]: P, a: P[]) => {
  let si = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [xi, yi] = a[i];
    const [xj, yj] = a[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
};
// Corre y agranda una silueta para que su esquina de arriba a la izquierda quede en (0, 0)
const llevar = (anillos: P[][], escala: number) => {
  const c = cajaDe(anillos);
  return anillos.map((a) => a.map(([x, y]) => [(x - c.x0) * escala, (y - c.y0) * escala] as P));
};

export type Silueta = { d: string; w: number; h: number };
// Una silueta de alto o ancho 1, la que sea mayor
const silueta = (anillos: P[][]): Silueta => {
  const c = cajaDe(anillos);
  const s = 1 / Math.max(c.x1 - c.x0, c.y1 - c.y0);
  return { d: camino(llevar(anillos, s * 1000)), w: (c.x1 - c.x0) * s * 1000, h: (c.y1 - c.y0) * s * 1000 };
};
const anillosDeCodigo = (codigo: string) => {
  const f = GEO.features.find((x) => x.properties.codigo_indec === codigo);
  if (!f) throw new Error(`Falta la forma de ${codigo} en provincias.json`);
  return anillosDe(f);
};
export const SILUETA = Object.fromEntries(GEO.features.map((f) => [f.properties.codigo_indec, silueta(anillosDe(f))])) as Record<string, Silueta>;
export const PAIS = silueta(GEO.features.flatMap((f) => anillosDe(f)));

// ─── La gente adentro de una silueta ────────────────────────────────────────────────────────────────────────────
// En unidades de figura: cada lugar ocupa 1 de ancho y PASO de alto, al tresbolillo. (x, y) es el medio de los pies
export const PASO = 1.16;
export type Poblada = Silueta & { lugares: P[]; malvinas: P | null };
export const poblar = (codigo: string, n: number): Poblada => {
  const base = anillosDeCodigo(codigo);
  const mayor = base.reduce((a, b) => (area(b) > area(a) ? b : a));
  const total = base.reduce((t, a) => t + area(a), 0);
  const conGente = base.filter((a) => a === mayor || area(a) > 0.2 * total && codigo !== "94");
  const c = cajaDe(base);
  // de menor a mayor, hasta que entran todas
  for (let escala = Math.sqrt((n * PASO) / area(mayor)); ; escala *= 1.01) {
    const formas = conGente.map((a) => a.map(([x, y]) => [(x - c.x0) * escala, (y - c.y0) * escala] as P));
    const alto = (c.y1 - c.y0) * escala;
    const ancho = (c.x1 - c.x0) * escala;
    const lugares: P[] = [];
    for (let fila = 0; fila * PASO < alto; fila++)
      for (let k = 0; k < ancho + 1; k++) {
        const x = k + (fila % 2 ? 0.5 : 0);
        const y = alto - 0.15 - fila * PASO;
        const puntos: P[] = [[x - 0.42, y], [x + 0.42, y], [x - 0.42, y - 0.4], [x + 0.42, y - 0.4], [x, y - 1.08]];
        if (formas.some((a) => puntos.every((p) => adentro(p, a)))) lugares.push([x, y]);
      }
    if (lugares.length >= n) {
      const islas = base.filter((a) => a !== mayor && codigo === "94").map((a) => a.map(([x, y]) => [(x - c.x0) * escala, (y - c.y0) * escala] as P));
      const orientales = islas.filter((a) => cajaDe([a]).x0 > ancho * 0.5);
      const m = orientales.length ? cajaDe(orientales) : null;
      return { d: camino(llevar(base, escala)), w: ancho, h: alto, lugares: lugares.slice(0, n), malvinas: m ? [(m.x0 + m.x1) / 2, m.y1] : null };
    }
  }
};
