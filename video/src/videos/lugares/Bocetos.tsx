// Bocetos quietos de los tres tratamientos geográficos que pidió el autor el 12/12/2026 con referencias de Vox:
// el mapa satelital (Vox Atlas), la foto con cifras encima (Sudáfrica) y el mapa gris con color (Colegio Electoral).
// Son para que el autor apruebe cada tratamiento antes de hacer piezas animadas. Ninguna cifra a mano: salen de
// src/datos/natalidad.json y src/datos/antartida.json (preparar-natalidad.mjs y preparar-antartida.mjs).
import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { geoAzimuthalEquidistant, geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, Polygon } from "geojson";
import datos from "../../datos/natalidad.json";
import antartida from "../../datos/antartida.json";
import provinciasGeo from "../../datos/provincias.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { pct as pctSitio, variacion, n1, n0 } from "../../estilo/textos";
import { zonas } from "../../estilo/zonas";
import { FondoSatelital } from "../../estilo/satelital";
import { credito, IMAGENES } from "../../estilo/licencias";
import { ANTON, COURIER, GRIS, PLAYFAIR, TINTA } from "../natalidad40/piezas";

export type Props = { codigo_indec: string };
export const geo = provinciasGeo as unknown as FeatureCollection<Geometry, Props>;
const pct = (v: number) => pctSitio(Math.abs(v));
export const UNIDAD = `${datos.natalidadUnidad[0].toUpperCase()}${datos.natalidadUnidad.slice(1)}`;
export const zona = (W: number, H: number) => zonas(W, H) ?? { top: 0, bottom: 0, left: 0, right: 0 };

// La pregunta en Playfair, con la fuente debajo (como en Natalidad40 desde la opción A), sobre una tira de papel
export const Encabezado: React.FC<{ W: number; H: number; pregunta: string; fuente: string; papel?: boolean }> = ({ W, H, pregunta, fuente, papel = true }) => {
  const z = zona(W, H);
  const L = Math.min(W, H);
  return (
    <div
      style={{
        position: "absolute",
        left: z.left,
        top: z.top,
        width: W - z.left - z.right - 0.17 * W,
        padding: papel ? `${0.025 * L}px ${0.035 * L}px` : 0,
        background: papel ? PAPEL : "transparent",
        boxShadow: papel ? "0 6px 18px rgba(0,0,0,0.25)" : "none",
        rotate: papel ? "-0.6deg" : "0deg",
      }}
    >
      <div style={{ fontFamily: PLAYFAIR, fontStyle: "italic", fontWeight: 800, fontSize: 0.075 * L, lineHeight: 1.08, color: TINTA }}>{pregunta}</div>
      <div style={{ marginTop: 0.012 * L, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.025 * L, lineHeight: 1.3, color: GRIS }}>{fuente}</div>
    </div>
  );
};

// Rótulo de papel con un nombre y una cifra, con la línea que va al lugar
const Rotulo: React.FC<{ L: number; x: number; y: number; hacia: [number, number]; nombre: string; cifra: string; color?: string }> = ({ L, x, y, hacia, nombre, cifra, color = DATINA.sol }) => (
  <>
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
      <line x1={x} y1={y} x2={hacia[0]} y2={hacia[1]} stroke={PAPEL} strokeWidth={0.004 * L} />
      <circle cx={hacia[0]} cy={hacia[1]} r={0.008 * L} fill={color} stroke={TINTA} strokeWidth={0.002 * L} />
    </svg>
    <div style={{ position: "absolute", left: x, top: y, translate: "0 -50%", background: PAPEL, padding: `${0.01 * L}px ${0.018 * L}px`, boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>
      <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.028 * L, color: TINTA, whiteSpace: "nowrap" }}>{nombre}</div>
      <div style={{ fontFamily: ANTON, fontSize: 0.07 * L, lineHeight: 1, color: TINTA, background: color, padding: `0 ${0.01 * L}px`, display: "inline-block" }}>{cifra}</div>
    </div>
  </>
);

// El mismo rótulo, sin línea: para lo que ocupa toda la imagen
const Etiqueta: React.FC<{ L: number; x: number; y: number; nombre: string; cifra: string }> = ({ L, x, y, nombre, cifra }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "0 -50%", background: PAPEL, padding: `${0.01 * L}px ${0.018 * L}px`, boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>
    <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.028 * L, color: TINTA, whiteSpace: "nowrap" }}>{nombre}</div>
    <div style={{ fontFamily: ANTON, fontSize: 0.07 * L, lineHeight: 1, color: TINTA, background: DATINA.sol, padding: `0 ${0.01 * L}px`, display: "inline-block" }}>{cifra}</div>
  </div>
);

// 1. Mapa satelital de la Argentina con las provincias que más bajaron la natalidad
export const BocetoAtlasArgentina: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zona(W, H);
  const proyeccion = useMemo(
    () =>
      geoTransverseMercator()
        .rotate([65, 0])
        .fitExtent(
          [
            [z.left + 0.02 * W, 0.36 * H],
            [W - z.right - 0.22 * W, H - z.bottom - 0.01 * H],
          ],
          geo,
        ),
    [W, H, z.left, z.right, z.bottom],
  );
  const camino = geoPath(proyeccion);
  const resaltadas = datos.provincias.slice(0, 2); // ordenadas de la que más cayó a la que menos
  const codigos = new Set(resaltadas.map((p) => p.codigo));
  return (
    <AbsoluteFill style={{ background: "#0d1a22" }}>
      <FondoSatelital id="satelite-argentina" proyeccion={proyeccion} W={W} H={H} clave={`${W}x${H}`} />
      <AbsoluteFill style={{ background: "rgba(10,20,28,0.18)" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {geo.features.map((g) => (
          <path
            key={g.properties.codigo_indec}
            d={camino(g) ?? ""}
            fill={codigos.has(g.properties.codigo_indec) ? DATINA.sol : "none"}
            fillOpacity={0.5}
            stroke={codigos.has(g.properties.codigo_indec) ? DATINA.sol : "#ffffff"}
            strokeOpacity={codigos.has(g.properties.codigo_indec) ? 1 : 0.6}
            strokeWidth={codigos.has(g.properties.codigo_indec) ? 0.004 * L : 0.0018 * L}
          />
        ))}
      </svg>
      {resaltadas
        .map((p) => {
          const g = geo.features.find((f) => f.properties.codigo_indec === p.codigo) as Feature<Geometry, Props>;
          // Tierra del Fuego: el punto va sobre la isla, no sobre el centro de la provincia con las Malvinas
          const punto = p.codigo === "94" ? (proyeccion([-68, -54]) as [number, number]) : camino.centroid(g);
          return { p, punto };
        })
        .sort((a, b) => a.punto[1] - b.punto[1]) // de norte a sur, para que las líneas no se crucen
        .map(({ p, punto }, i) => (
          <Rotulo key={p.codigo} L={L} x={W - z.right - 0.36 * W} y={0.55 * H + i * 0.13 * H} hacia={punto} nombre={p.nombre} cifra={variacion(p.variacion)} />
        ))}
      <Encabezado W={W} H={H} pregunta="¿Dónde bajó más la natalidad?" fuente={`${UNIDAD}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}. ${credito(IMAGENES["satelite-argentina"])}`} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// 2. La Antártida desde el satélite, con el sector argentino y las bases
export const BocetoAtlasAntartida: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zona(W, H);
  const radio = 0.4 * W; // hasta los 60° Sur
  const centro: [number, number] = [(z.left + W - z.right) / 2, H - z.bottom - 0.1 * H - radio];
  const proyeccion = useMemo(
    () =>
      geoAzimuthalEquidistant()
        .rotate([60, 90, 0]) // el polo sur al centro y la península (60° Oeste) hacia arriba
        .scale(radio / ((30 * Math.PI) / 180))
        .translate(centro)
        .clipAngle(30),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [W, H],
  );
  const camino = geoPath(proyeccion);
  // el sector argentino: de un meridiano al otro, del polo a los 60° Sur
  const { desde, hasta } = antartida.sector;
  const borde: [number, number][] = [];
  for (let lon = desde; lon <= hasta; lon += 1) borde.push([lon, -60]);
  const sector: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[desde, -89.999], ...borde, [hasta, -89.999], [desde, -89.999]]] } };
  const permanentes = antartida.bases.filter((b) => b.condicion === "permanente");
  // rótulos de las permanentes, separados de arriba hacia abajo para que no se pisen
  const lugares = permanentes
    .map((b) => ({ b, p: proyeccion([b.lon, b.lat]) as [number, number] }))
    .sort((a, b) => a.p[1] - b.p[1]);
  let ultimo = -Infinity;
  const rotulos = lugares.map(({ b, p }) => {
    const y = Math.max(p[1], ultimo + 0.036 * L);
    ultimo = y;
    return { b, p, y };
  });
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <div style={{ position: "absolute", left: centro[0] - radio, top: centro[1] - radio, width: 2 * radio, height: 2 * radio, borderRadius: "50%", overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ position: "absolute", left: -(centro[0] - radio), top: -(centro[1] - radio), width: W, height: H }}>
          <FondoSatelital id="satelite-antartida" proyeccion={proyeccion} W={W} H={H} clave={`${W}x${H}`} />
        </div>
      </div>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={camino(sector) ?? ""} fill={DATINA.sol} fillOpacity={0.22} stroke={DATINA.sol} strokeWidth={0.003 * L} strokeDasharray={`${0.012 * L} ${0.008 * L}`} />
        {antartida.bases.map((b) => {
          const p = proyeccion([b.lon, b.lat]);
          if (!p) return null;
          const perm = b.condicion === "permanente";
          return <circle key={b.base} cx={p[0]} cy={p[1]} r={(perm ? 0.009 : 0.006) * L} fill={perm ? DATINA.sol : "#ffffff"} stroke={TINTA} strokeWidth={0.002 * L} />;
        })}
        {rotulos.map(({ b, p, y }) => (
          <line key={b.base} x1={p[0]} y1={p[1]} x2={centro[0] - radio * 0.15} y2={y} stroke="#ffffff" strokeOpacity={0.7} strokeWidth={0.0015 * L} />
        ))}
      </svg>
      {rotulos.map(({ b, y }) => (
        <div key={b.base} style={{ position: "absolute", right: W - (centro[0] - radio * 0.15) + 0.008 * L, top: y, translate: "0 -50%", background: PAPEL, padding: `0 ${0.008 * L}px`, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, whiteSpace: "nowrap" }}>
          {b.base}
        </div>
      ))}
      <div style={{ position: "absolute", left: z.left, top: centro[1] + radio + 0.015 * H, fontFamily: COURIER, fontSize: 0.026 * L, lineHeight: 1.4, color: TINTA }}>
        <svg width={0.03 * L} height={0.03 * L} style={{ verticalAlign: "middle" }}>
          <circle cx={0.015 * L} cy={0.015 * L} r={0.009 * L} fill={DATINA.sol} stroke={TINTA} strokeWidth={0.002 * L} />
        </svg>{" "}
        {n0(permanentes.length)} bases permanentes{"  "}
        <svg width={0.03 * L} height={0.03 * L} style={{ verticalAlign: "middle" }}>
          <circle cx={0.015 * L} cy={0.015 * L} r={0.006 * L} fill="#ffffff" stroke={TINTA} strokeWidth={0.002 * L} />
        </svg>{" "}
        {n0(antartida.bases.length - permanentes.length)} temporarias
        <br />
        <span style={{ background: DATINA.sol, padding: "0 6px" }}>En amarillo</span>, el sector antártico argentino
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta="¿Dónde están las bases argentinas?" fuente={`Fuente: ${antartida.fuenteBases} ${credito(IMAGENES["satelite-antartida"])}`} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// 3. Una foto real con la cifra encima, como el rótulo amarillo de Vox
export const BocetoFotoCifras: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zona(W, H);
  const caba = datos.provincias.find((p) => p.codigo === "02");
  if (!caba) throw new Error("Falta la Ciudad de Buenos Aires en natalidad.json");
  const foto = IMAGENES["buenos-aires-horizonte"];
  return (
    <AbsoluteFill style={{ background: TINTA }}>
      <Img src={staticFile(`imagenes/${foto.archivo}`)} style={{ position: "absolute", height: H, left: "50%", translate: "-62% 0", filter: "saturate(0.85)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.45) 100%)" }} />
      <Etiqueta L={L} x={z.left + 0.04 * W} y={0.38 * H} nombre={`${caba.nombre}, ${datos.anioUlt}`} cifra={n1(caba.fin)} />
      <div style={{ position: "absolute", left: z.left + 0.04 * W, top: 0.44 * H, fontFamily: COURIER, fontWeight: 700, fontSize: 0.026 * L, color: "#ffffff", textShadow: "0 2px 6px rgba(0,0,0,0.8)", maxWidth: 0.5 * W }}>
        {datos.natalidadUnidad}. En {datos.anioPico}, {n1(caba.ini)}
      </div>
      <Encabezado W={W} H={H} pregunta={`¿Cuánto bajó la natalidad en ${caba.nombre}?`} fuente={`Fuente: ${datos.natalidadFuente}`} />
      <div style={{ position: "absolute", left: z.left, bottom: z.bottom, maxWidth: W - z.left - z.right, fontFamily: COURIER, fontSize: 0.02 * L, color: "#ffffff", opacity: 0.85, textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}>
        Foto: {credito(foto)}
      </div>
      <FirmaDatina zonaSegura color="#ffffff" />
    </AbsoluteFill>
  );
};

// 4. El mapa gris con color: en amarillo, las cinco provincias donde más bajó la natalidad, con un círculo por la baja
export const BocetoMapaGris: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zona(W, H);
  const proyeccion = geoTransverseMercator()
    .rotate([65, 0])
    .fitExtent(
      [
        [z.left + 0.02 * W, 0.37 * H],
        [W - z.right - 0.02 * W, H - z.bottom - 0.07 * H],
      ],
      geo,
    );
  const camino = geoPath(proyeccion);
  const porCodigo = new Map(datos.provincias.map((p) => [p.codigo, p]));
  // las cinco donde más bajó la natalidad (provincias ya ordenadas de la que más cayó a la que menos)
  const masQueElPais = new Set(datos.provincias.slice(0, 5).map((p) => p.codigo));
  const maximo = Math.max(...datos.provincias.map((p) => Math.abs(p.variacion)));
  // un círculo por provincia resaltada, sobre su centro (Tierra del Fuego, sobre la isla y no con las Malvinas), y
  // corridos a los costados cuando se pisan
  const circulos = geo.features
    .filter((g) => masQueElPais.has(g.properties.codigo_indec))
    .map((g) => {
      const p = porCodigo.get(g.properties.codigo_indec);
      if (!p) throw new Error(`Falta ${g.properties.codigo_indec} en natalidad.json`);
      const [cx, cy] = p.codigo === "94" ? (proyeccion([-68, -54]) as [number, number]) : camino.centroid(g);
      return { p, cx, cy, r: 0.04 * L * Math.sqrt(Math.abs(p.variacion) / maximo) };
    })
    .sort((a, b) => a.cy - b.cy);
  for (let i = 1; i < circulos.length; i++) {
    const [a, b] = [circulos[i - 1], circulos[i]];
    const solape = a.r + b.r + 0.006 * L - Math.hypot(a.cx - b.cx, a.cy - b.cy);
    if (solape > 0) {
      a.cx -= solape / 2;
      b.cx += solape / 2;
    }
  }
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {geo.features.map((g) => (
          <path key={g.properties.codigo_indec} d={camino(g) ?? ""} fill={masQueElPais.has(g.properties.codigo_indec) ? DATINA.sol : "#a29e92"} stroke={PAPEL} strokeWidth={0.0025 * L} />
        ))}
        {circulos.map(({ p, cx, cy, r }) => {
            return (
              <g key={p.codigo}>
                <circle cx={cx} cy={cy} r={r} fill={TINTA} fillOpacity={0.88} stroke={PAPEL} strokeWidth={0.002 * L} />
                <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontFamily={ANTON} fontSize={0.42 * r + 0.012 * L} fill={PAPEL}>
                  {pct(p.variacion)}
                </text>
              </g>
            );
          })}
      </svg>
      <div style={{ position: "absolute", left: z.left, top: 0.3 * H, width: 0.62 * W, fontFamily: COURIER, fontWeight: 700, fontSize: 0.026 * L, lineHeight: 1.35, color: TINTA }}>
        <span style={{ background: DATINA.sol, padding: "0 6px" }}>En amarillo</span>, las cinco donde más bajó la natalidad, {datos.anioPico} a {datos.anioUlt}
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta="¿En qué jurisdicciones bajó más la natalidad?" fuente={`Natalidad, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}`} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
