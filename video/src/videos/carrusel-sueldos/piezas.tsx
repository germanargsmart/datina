// Las piezas de los carruseles, en 1080x1350 (22 de diciembre de 2026). Las de los afiches (comercio-afiches/materiales.tsx) tienen
// escrito adentro el cuadro del reel, de 1080x1920: de ahí salen las letras, los colores y las texturas, y acá van las medidas propias.
import React, { useId } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import { AbsoluteFill, Img, random } from "remotion";
import provinciasGeo from "../../datos/provincias.json";
import { LogoDatina } from "../../estilo/datina";
import { FondoSatelital } from "../../estilo/satelital";
import { SolDeMayo } from "../../estilo/sol";
import { CREMA, mono, piazzolla, saira, textura, TINTA } from "../comercio-afiches/materiales";

export const W = 1080;
export const H = 1350;
export const M = 72; // el margen: la grilla del perfil corta 34 px de cada lado
export const C = { azul: "#2470b3", noche: "#17212c", hueso: "#eee6d3", sol: "#f0ae12", celeste: "#74abdf", gris: "#5f7fa6" };

// ─── El fondo ───────────────────────────────────────────────────────────────────────────────────────────────────
// Un color con manchas suaves y grano, como la cartulina del reel de sueldos
export const Cartulina: React.FC<{ color: string; oscura?: boolean; semilla?: number }> = ({ color, oscura, semilla = 3 }) => {
  const id = useId().replace(/:/g, "");
  const tono = oscura ? "0.75 0 0 0 0.25  0 0.75 0 0 0.25  0 0 0.75 0 0.3" : "0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 0 0.03";
  return (
    <AbsoluteFill style={{ backgroundColor: color }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <filter id={`m${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0045 0.006" numOctaves={4} seed={semilla} />
          <feColorMatrix values={`${tono}  ${oscura ? "0.5" : "1.5"} 0 0 0 ${oscura ? "-0.2" : "-0.62"}`} />
        </filter>
        <filter id={`g${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={semilla + 9} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.42" />
        </filter>
        <rect width={W} height={H} filter={`url(#m${id})`} opacity={oscura ? 0.3 : 0.24} />
        <rect width={W} height={H} filter={`url(#g${id})`} opacity={oscura ? 0.45 : 0.22} />
      </svg>
    </AbsoluteFill>
  );
};

// ─── Las letras ─────────────────────────────────────────────────────────────────────────────────────────────────
export const Hoja: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>{children}</svg>
);
type Letra = { x: number; y: number; t: number; color: string; ancho?: number; ancla?: "start" | "middle"; children: React.ReactNode };
export const Afiche: React.FC<Letra> = ({ x, y, t, color, ancho, ancla = "start", children }) => {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <defs><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><image href={textura("gasto.png")} width={W} height={H} preserveAspectRatio="xMidYMid slice" /></mask></defs>
      <text x={x} y={y} fontFamily={saira} fontWeight={900} fontSize={t} fill={color} textAnchor={ancla} textLength={ancho} lengthAdjust="spacingAndGlyphs" mask={`url(#${id})`}>{children}</text>
    </>
  );
};
export const Cursiva: React.FC<Letra> = ({ x, y, t, color, ancla = "start", children }) => (
  <text x={x} y={y} fontFamily={piazzolla} fontStyle="italic" fontWeight={800} fontSize={t} fill={color} textAnchor={ancla} letterSpacing="-0.02em">{children}</text>
);
export const Nota: React.FC<{ x?: number; y: number; ancho?: number; t?: number; color: string; children: React.ReactNode }> = ({ x = M, y, ancho = W - 2 * M, t = 28, color, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, fontFamily: mono, fontWeight: 500, fontSize: t, lineHeight: 1.34, color }}>{children}</div>
);
// Abajo, en todas: la fuente y la firma. Arriba a la derecha Instagram pone el número de lámina
export const Pie: React.FC<{ color: string; fuente?: string; sinSol?: boolean }> = ({ color, fuente, sinSol }) => (
  <div style={{ position: "absolute", left: M, right: M, bottom: 52, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: mono, fontWeight: 500, fontSize: 26, color }}>
    <span>{fuente ? `Fuente: ${fuente}` : ""}</span>
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>{sinSol ? null : <SolDeMayo t={0} tamano={74} />}<LogoDatina alto={46} color={color} /></span>
  </div>
);

// ─── Los papeles ────────────────────────────────────────────────────────────────────────────────────────────────
// El borde roto de una tira de papel, en píxeles de la tira
const roto = (w: number, h: number, semilla: string) => {
  const z = (i: number, lado: string, f: number) => (random(`${semilla}${lado}${i}`) - 0.5) * f;
  const n = Math.max(6, Math.round(w / 26));
  const arriba = Array.from({ length: n + 1 }, (_, i) => `${((i / n) * w).toFixed(1)}px ${(4 + z(i, "a", 6)).toFixed(1)}px`);
  const abajo = Array.from({ length: n + 1 }, (_, i) => `${((1 - i / n) * w).toFixed(1)}px ${(h - 4 + z(i, "b", 6)).toFixed(1)}px`);
  const lados = [`${(w - 7 + z(1, "d", 9)).toFixed(1)}px ${(h * 0.35).toFixed(1)}px`, `${(w - 5 + z(2, "d", 9)).toFixed(1)}px ${(h * 0.7).toFixed(1)}px`];
  const izq = [`${(6 + z(1, "i", 9)).toFixed(1)}px ${(h * 0.66).toFixed(1)}px`, `${(5 + z(2, "i", 9)).toFixed(1)}px ${(h * 0.3).toFixed(1)}px`];
  return `polygon(${[...arriba, ...lados, ...abajo, ...izq].join(", ")})`;
};
export const Papel: React.FC<{ x: number; y: number; w: number; h: number; color?: string; giro?: number; semilla: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, color = CREMA, giro = 0, semilla, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 9px 9px rgba(0,0,0,.34))" }}>
    <div style={{ position: "absolute", inset: 0, clipPath: roto(w, h, semilla), backgroundColor: color, color: TINTA, fontFamily: saira, fontWeight: 800, ...style }}>
      <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.7 }} />
      {children}
    </div>
  </div>
);
// La lámina que sigue, que asoma por el borde roto de la derecha: invita a pasar sin una flecha
export const Asoma: React.FC<{ color: string; semilla: string; ancho?: number }> = ({ color, semilla, ancho = 52 }) => {
  const borde = (corre: number, s: string) => `M1140 -20 ${Array.from({ length: 72 }, (_, i) => `L${(W - ancho + corre + (random(`${semilla}${s}${i}`) - 0.5) * 11 + Math.sin(i * 0.4) * 6).toFixed(1)} ${i * 20 - 20}`).join(" ")} L1140 1420Z`;
  return (
    <Hoja style={{ filter: "drop-shadow(-7px 0 8px rgba(0,0,0,.36))" }}>
      <path d={borde(-10, "b")} fill="#fffaf0" />
      <path d={borde(0, "a")} fill={color} />
    </Hoja>
  );
};

// ─── El mapa ────────────────────────────────────────────────────────────────────────────────────────────────────
type F = Feature<MultiPolygon | Polygon, { codigo_indec: string }>;
const partes = (f: F) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates);
const cerca = (a: Position[]) => a.every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56); // sin la Antártida ni las islas más lejanas
const PROV = (provinciasGeo as unknown as { features: F[] }).features.map((f) => ({ ...f, geometry: { type: "MultiPolygon" as const, coordinates: partes(f).filter((p) => cerca(p[0])) } }));
export const mapaEn = (x: number, y: number, w: number, h: number) => {
  const proy = geoMercator().fitExtent([[x, y], [x + w, y + h]], { type: "FeatureCollection", features: PROV } as never);
  const camino = geoPath(proy);
  const provincias = PROV.map((f) => ({ codigo: f.properties.codigo_indec, d: camino(f as never) ?? "", centro: camino.centroid(f as never) }));
  return { proy, provincias, de: (c: string) => provincias.find((p) => p.codigo === c)!, clave: [x, y, w, h].join("-") };
};
// El país recortado de la foto satelital de la NASA (dominio público), con borde de papel, o de un solo color (`papel`).
// `resalta`: las provincias que se levantan, con su color
export const MapaRecortado: React.FC<{ mapa: ReturnType<typeof mapaEn>; apagado?: boolean; papel?: string; resalta?: Record<string, string> }> = ({ mapa, apagado, papel, resalta = {} }) => {
  const d = mapa.provincias.map((p) => p.d).join(" ");
  return (
    <>
      <Hoja style={{ filter: "drop-shadow(0 16px 14px rgba(0,0,0,.42))" }}><path d={d} fill="#fffaf0" stroke="#fffaf0" strokeWidth={10} strokeLinejoin="round" /></Hoja>
      {papel ? <Hoja><path d={d} fill={papel} /></Hoja> : <AbsoluteFill style={{ clipPath: `path("${d}")` }}>
        <FondoSatelital id="satelite-argentina" proyeccion={mapa.proy} W={W} H={H} clave={mapa.clave} style={{ filter: apagado ? "saturate(.55) brightness(1.75) contrast(.62)" : "saturate(1.15) brightness(1.35) contrast(1.05)" }} />
      </AbsoluteFill>}
      <Hoja>{mapa.provincias.map((p) => <path key={p.codigo} d={p.d} fill="none" stroke="#fffaf0" strokeWidth={apagado ? 2.2 : 1.8} opacity={0.85} strokeLinejoin="round" />)}</Hoja>
      <Hoja style={{ filter: "drop-shadow(0 8px 7px rgba(0,0,0,.45))" }}>
        {Object.entries(resalta).map(([c, color]) => <path key={c} d={mapa.de(c).d} fill={color} stroke="#fffaf0" strokeWidth={6} strokeLinejoin="round" style={{ paintOrder: "stroke" }} />)}
      </Hoja>
    </>
  );
};
