// El mapa de las 31 ciudades: el contorno de cada provincia y el lugar de cada tortita. Las que se pisan se corren lo justo, y
// un hilo las une con su punto de verdad. Las coordenadas las controla scripts/preparar-cuadros-divorcio.py.
import { geoMercator, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import datos from "../../datos/divorcio-cuadros.json";
import provinciasGeo from "../../datos/provincias.json";

type F = Feature<MultiPolygon | Polygon, { codigo_indec: string }>;
const partes = (f: F) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates);
const cerca = (a: Position[]) => a.every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56); // sin las islas lejanas
const features = (provinciasGeo as unknown as { features: F[] }).features.map((f) => ({ ...f, geometry: { type: "MultiPolygon", coordinates: partes(f).filter((p) => cerca(p[0])) } }));
const proy = geoMercator().fitExtent([[64, 590], [910, 1450]], { type: "FeatureCollection", features } as never);
export const CONTORNOS = features.map((f) => geoPath(proy)(f as never) ?? "");
export const RADIO = 25;
export const CIUDADES = (() => {
  const c = datos.ciudades.map((x) => {
    const [px, py] = proy([x.lon, x.lat])!;
    return { ...x, px, py, x: px, y: py, falta: (x.antes - x.hoy) / x.antes };
  });
  for (let v = 0; v < 400; v++) {
    for (const a of c) { a.x += (a.px - a.x) * 0.02; a.y += (a.py - a.y) * 0.02; }
    for (const a of c) for (const b of c) {
      if (a.codigo >= b.codigo) continue;
      const [dx, dy] = [b.x - a.x || 0.1, b.y - a.y || 0.1];
      const d = Math.hypot(dx, dy);
      const m = Math.max(0, RADIO * 2 + 7 - d) / 2 / d;
      a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m;
    }
  }
  return c.sort((a, b) => a.y - b.y);
})();
