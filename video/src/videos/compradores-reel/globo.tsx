// El globo terráqueo del reel de los compradores (19 de diciembre de 2026) y las siluetas que se llenan de productos.
// Los países salen de src/datos/mundo.json (scripts/preparar-mundo.mjs): Natural Earth a 1:50 millones, con las Malvinas y
// las Georgias del Sur en la Argentina, como en Rutas comerciales.
import React, { useMemo } from "react";
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoOrthographic, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import mundo from "../../datos/mundo.json";
import { Icono, type IdIcono } from "../comercio/iconos";
import { golpe, REEL, tramo } from "../pbi-reels/sistema";

export type Camara = { lon: number; lat: number; r: number; cy: number };
type Pais = Feature<MultiPolygon> & { id: string };
const PAISES = mundo as unknown as Pais[];
export const CENTRO_X = 487;
export const ARGENTINA = "032";

// La parte más grande de un país: los Estados Unidos sin Alaska ni las islas
const mayorDe = (id: string): Feature<Polygon> => {
  const p = PAISES.find((x) => x.id === id);
  if (!p) throw new Error(`Falta el país ${id} en mundo.json`);
  const partes = p.geometry.coordinates.map((coordinates): Feature<Polygon> => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates } }));
  return partes.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
};

export const proyectar = ({ lon, lat, r, cy }: Camara) =>
  geoOrthographic()
    .rotate([-lon, -lat])
    .scale(r)
    .translate([CENTRO_X, cy])
    .clipExtent([
      [-40, -40],
      [1120, 1960],
    ])
    .precision(0.4);

const dentro = (x: number, y: number, anillo: Position[]) => {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
};

// Los lugares de una silueta, de abajo hacia arriba. Se llena la parte pedida, contada en lugares y no en altura
export type Carga = { id: string; lugares: [number, number][]; llenos: number; paso: number; icono: IdIcono };
export const cargar = (id: string, camara: Camara, parte: number, icono: IdIcono, paso: number): Carga => {
  const proyeccion = proyectar(camara).clipExtent(null);
  const anillo = mayorDe(id).geometry.coordinates[0].map((c) => proyeccion(c as [number, number]) as Position);
  const xs = anillo.map((p) => p[0]);
  const ys = anillo.map((p) => p[1]);
  const lugares: [number, number][] = [];
  const alto = paso * 0.86;
  for (let fila = 0, y = Math.max(...ys) - alto * 0.5; y > Math.min(...ys); y -= alto, fila++)
    for (let x = Math.min(...xs) + (fila % 2 ? paso / 2 : 0); x < Math.max(...xs); x += paso) {
      const m = paso * 0.33;
      const puntos = [
        [x, y],
        [x - m, y - m],
        [x + m, y - m],
        [x - m, y + m],
        [x + m, y + m],
      ];
      if (puntos.filter(([a, b]) => dentro(a, b, anillo)).length >= 4 && dentro(x, y, anillo)) lugares.push([x, y]);
    }
  if (lugares.length < 40) throw new Error(`Solo entran ${lugares.length} dibujos en ${id}: achicar el paso`);
  return { id, lugares, llenos: Math.round((lugares.length * parte) / 100), paso, icono };
};
export const Cargado: React.FC<{ carga: Carga; f: number; desde: number; dura?: number }> = ({ carga, f, desde, dura = 18 }) => {
  if (f < desde) return null;
  return (
    <g>
      {carga.lugares.slice(0, carga.llenos).map(([x, y], i) => {
        const k = tramo(f, desde + (i / carga.llenos) * dura, 7, golpe);
        return k > 0 ? <Icono key={i} id={carga.icono} x={x} y={y - (1 - k) * 26} lado={carga.paso * 0.94 * k} /> : null;
      })}
    </g>
  );
};

export const Globo: React.FC<{ camara: Camara; agua: string; tierra: string; elegido?: string; k?: number }> = ({ camara, agua, tierra, elegido, k = 0 }) => {
  const { lon, lat, r, cy } = camara;
  const formas = useMemo(() => {
    const dibuja = geoPath(proyectar({ lon, lat, r, cy })).digits(1);
    const resto: string[] = [];
    const propios: Record<string, string> = {};
    for (const p of PAISES) {
      const d = dibuja(p);
      if (!d) continue;
      propios[p.id] = d;
      if (p.id !== ARGENTINA) resto.push(d);
    }
    // el elegido, solo en su parte mayor, que es la que se llena
    if (elegido) propios[elegido] = dibuja(mayorDe(elegido)) ?? "";
    return { resto: resto.join(""), propios };
  }, [lon, lat, r, cy, elegido]);
  return (
    <g strokeLinejoin="round">
      <circle cx={CENTRO_X} cy={cy} r={r} fill={agua} stroke={REEL.tinta} strokeWidth={8} />
      <path d={formas.resto} fill={tierra} stroke={REEL.tinta} strokeWidth={1.6} strokeOpacity={0.45} />
      {formas.propios[ARGENTINA] ? <path d={formas.propios[ARGENTINA]} fill={REEL.sol} stroke={REEL.tinta} strokeWidth={1.6} /> : null}
      {elegido && k > 0 && formas.propios[elegido] ? <path d={formas.propios[elegido]} fill={REEL.tinta} stroke={REEL.tinta} strokeWidth={4} opacity={k} /> : null}
    </g>
  );
};

// La silueta chica de un país, en una caja de `lado`, para la lista del final
export const Silueta: React.FC<{ id: string; lado: number; color: string }> = ({ id, lado, color }) => {
  const d = useMemo(() => {
    const parte = mayorDe(id);
    const [lon, lat] = geoCentroid(parte);
    return geoPath(geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([lado, lado], parte)).digits(1)(parte) ?? "";
  }, [id, lado]);
  return (
    <svg width={lado} height={lado} viewBox={`0 0 ${lado} ${lado}`} style={{ flex: "none", overflow: "visible" }}>
      <path d={d} fill={color} />
    </svg>
  );
};
