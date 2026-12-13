// Maquetas para ordenar los datos sobre los mapas (pedido del autor del 12/12/2026, después de ver los bocetos):
// los círculos del mapa gris tapaban las provincias, y en el satélite los cuadros de datos eran grandes para el mapa.
// Siete formas para el mapa gris (A a G) y cinco para el satélite (A a E), todas con los mismos datos de
// src/datos/natalidad.json. Ninguna cifra a mano.
import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { geoContains, geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, Geometry, Position } from "geojson";
import datos from "../../datos/natalidad.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { n0, pct, variacion } from "../../estilo/textos";
import { FondoSatelital } from "../../estilo/satelital";
import { credito, IMAGENES } from "../../estilo/licencias";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { Encabezado, geo, type Props, UNIDAD, zona } from "./Bocetos";

type Provincia = (typeof datos.provincias)[number];
type Punto = [number, number];
const GRIS_MAPA = "#a29e92";
const OSCURO = "#0d1a22";

// Las N donde más bajó (provincias ya ordenadas de la que más cayó a la que menos), sin cortar un empate:
// si la que queda afuera bajó lo mismo que la última, se achica la lista
const primeras = (n: number) => {
  let k = n;
  while (k > 1 && datos.provincias[k]?.variacion === datos.provincias[k - 1].variacion) k--;
  return datos.provincias.slice(0, k);
};
const MAXIMO = Math.max(...datos.provincias.map((p) => Math.abs(p.variacion)));

type Proyeccion = ReturnType<typeof geoTransverseMercator>;
const provincia = (codigo: string) => geo.features.find((f) => f.properties.codigo_indec === codigo) as Feature<Geometry, Props>;

// Distancia de un punto al segmento a-b
const aSegmento = ([px, py]: Punto, [ax, ay]: Punto, [bx, by]: Punto) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};

// El centro visual de una provincia: el punto de adentro más lejos de sus bordes (el centroide de una provincia con
// forma de L, como Salta, que rodea a Jujuy, cae cerca del borde y el punto parece de la vecina). Se busca en una
// grilla sobre el mapa ya proyectado, una vez por proyección.
const centros = new WeakMap<Proyeccion, Map<string, Punto>>();
const centroVisual = (codigo: string, proyeccion: Proyeccion, camino: ReturnType<typeof geoPath>): Punto => {
  const guardados = centros.get(proyeccion) ?? new Map<string, Punto>();
  centros.set(proyeccion, guardados);
  const ya = guardados.get(codigo);
  if (ya) return ya;
  const g = provincia(codigo);
  const geom = g.geometry;
  const poligonos: Position[][][] = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
  const anillos = poligonos.flat().map((anillo) => anillo.map((c) => proyeccion(c as [number, number]) as Punto));
  const [[x0, y0], [x1, y1]] = camino.bounds(g);
  let mejor = camino.centroid(g) as Punto;
  let lejos = -1;
  const n = 48;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const q: Punto = [x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + ((j + 0.5) * (y1 - y0)) / n];
      const lugar = proyeccion.invert?.(q);
      if (!lugar || !geoContains(g, lugar)) continue;
      let d = Infinity;
      for (const anillo of anillos) for (let k = 1; k < anillo.length; k++) d = Math.min(d, aSegmento(q, anillo[k - 1], anillo[k]));
      if (d > lejos) {
        lejos = d;
        mejor = q;
      }
    }
  }
  guardados.set(codigo, mejor);
  return mejor;
};

// Dónde se apoya el dato de cada provincia: su centro visual, salvo Tierra del Fuego, que va sobre la isla y no en el
// medio de la provincia con las Malvinas
const ancla = (p: Provincia, proyeccion: Proyeccion, camino: ReturnType<typeof geoPath>): Punto => {
  if (p.codigo === "94") return proyeccion([-68, -54]) as Punto;
  return centroVisual(p.codigo, proyeccion, camino);
};

// Corre los marcadores que quedan a menos de `distancia` uno de otro, cada uno para su lado (Jujuy y Salta)
const separar = <T extends { punto: Punto }>(items: T[], distancia: number) => {
  const pts = items.map((it) => ({ ...it, punto: [...it.punto] as Punto }));
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const [a, b] = [pts[i].punto, pts[j].punto];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const d = Math.hypot(dx, dy) || 1;
        const falta = distancia - d;
        if (falta <= 0) continue;
        const [ux, uy] = Math.hypot(dx, dy) ? [dx / d, dy / d] : [0, 1];
        a[0] -= (ux * falta) / 2;
        a[1] -= (uy * falta) / 2;
        b[0] += (ux * falta) / 2;
        b[1] += (uy * falta) / 2;
      }
    }
  }
  return pts;
};

// Rótulos en una columna: cada uno a la altura de su provincia, separados por `paso` y sin salirse de [arriba, abajo]
const enColumna = <T extends { punto: Punto }>(items: T[], paso: number, arriba: number, abajo: number) => {
  const orden = [...items].sort((a, b) => a.punto[1] - b.punto[1]);
  const ys: number[] = [];
  orden.forEach((it, i) => ys.push(Math.max(it.punto[1], i ? ys[i - 1] + paso : arriba)));
  // si el último se pasa de abajo, se lo sube y se suben solo los que quedan a menos de `paso` del de abajo
  for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === ys.length - 1 ? abajo : ys[i + 1] - paso);
  return orden.map((it, i) => ({ ...it, y: ys[i] }));
};

// Línea con codo: del punto en la provincia, en diagonal hasta la altura del rótulo, y derecho hasta el rótulo
// Con `vertical`, la línea sube o baja derecho hasta la altura del rótulo y después va derecho al costado: así no cruza
// otra provincia marcada (la de Jujuy sale por el norte y no pasa por Salta). Con `anillo`, el punto lleva un borde de
// ese color para que se vea sobre cualquier tono.
const Codo: React.FC<{ desde: Punto; x: number; y: number; codo: number; color: string; grosor: number; radio: number; relleno: string; vertical?: boolean; anillo?: string }> = ({
  desde,
  x,
  y,
  codo,
  color,
  grosor,
  radio,
  relleno,
  vertical = false,
  anillo,
}) => (
  <>
    <polyline
      points={vertical ? `${desde[0]},${desde[1]} ${desde[0]},${y} ${x},${y}` : `${desde[0]},${desde[1]} ${codo},${y} ${x},${y}`}
      fill="none"
      stroke={color}
      strokeWidth={grosor}
      strokeLinejoin="round"
    />
    {anillo ? <circle cx={desde[0]} cy={desde[1]} r={radio + 2.2 * grosor} fill={anillo} /> : null}
    <circle cx={desde[0]} cy={desde[1]} r={radio} fill={relleno} stroke={color} strokeWidth={grosor} />
  </>
);

// Rótulo compacto: el nombre arriba y la cifra en sol debajo, sin caja o sobre papel
const Dato: React.FC<{ L: number; x: number; y: number; nombre: string; cifra: string; papel?: boolean; claro?: boolean; escala?: number; barra?: number; anchoBarra?: number }> = ({
  L,
  x,
  y,
  nombre,
  cifra,
  papel = false,
  claro = false,
  escala = 1,
  barra,
  anchoBarra = 0.26 * L,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "0 -50%",
      background: papel ? PAPEL : "transparent",
      padding: papel ? `${0.008 * L}px ${0.014 * L}px` : 0,
      boxShadow: papel ? "0 3px 10px rgba(0,0,0,0.3)" : "none",
    }}
  >
    <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L * escala, lineHeight: 1.15, color: claro ? "#ffffff" : TINTA, whiteSpace: "nowrap", textShadow: claro ? "0 1px 4px rgba(0,0,0,0.9)" : "none" }}>{nombre}</div>
    <div style={{ fontFamily: ANTON, fontSize: 0.05 * L * escala, lineHeight: 1.05, color: TINTA, background: DATINA.sol, padding: `0 ${0.008 * L}px`, display: "inline-block", marginTop: 0.003 * L }}>{cifra}</div>
    {barra !== undefined ? <Barra L={L} ancho={anchoBarra} valor={barra} /> : null}
  </div>
);

// Barra de la baja, con la marca del país: la proporción se ve sin leer la cifra
const Barra: React.FC<{ L: number; ancho: number; valor: number; claro?: boolean }> = ({ L, ancho, valor, claro = false }) => {
  const alto = 0.012 * L;
  const pais = (Math.abs(datos.caida) / MAXIMO) * ancho;
  return (
    <svg width={ancho} height={alto + 0.008 * L} style={{ display: "block", marginTop: 0.006 * L, overflow: "visible" }}>
      <rect x={0} y={0.004 * L} width={ancho} height={alto} fill={claro ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.1)"} />
      <rect x={0} y={0.004 * L} width={(Math.abs(valor) / MAXIMO) * ancho} height={alto} fill={DATINA.sol} />
      <line x1={pais} x2={pais} y1={0} y2={alto + 0.008 * L} stroke={claro ? "#ffffff" : TINTA} strokeWidth={0.003 * L} />
    </svg>
  );
};

const nota = (n: number) => `En amarillo, las ${n0(n)} jurisdicciones donde más bajó, ${datos.anioPico} a ${datos.anioUlt}`;
const fuenteGris = `${UNIDAD}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}`;
const PREGUNTA = "¿En qué jurisdicciones bajó más la natalidad?";

// El mapa gris, con las resaltadas en sol (o el color que diga `relleno`)
// Con `contorno`, esas provincias llevan su borde en tinta, para que se vea dónde termina una y empieza la otra
const MapaGris: React.FC<{ W: number; H: number; L: number; camino: ReturnType<typeof geoPath>; resaltadas: Set<string>; relleno?: (codigo: string) => string; contorno?: Set<string> }> = ({
  W,
  H,
  L,
  camino,
  resaltadas,
  relleno,
  contorno,
}) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    {geo.features.map((g) => (
      <path
        key={g.properties.codigo_indec}
        d={camino(g) ?? ""}
        fill={relleno ? relleno(g.properties.codigo_indec) : resaltadas.has(g.properties.codigo_indec) ? DATINA.sol : GRIS_MAPA}
        stroke={PAPEL}
        strokeWidth={0.0025 * L}
      />
    ))}
    {geo.features
      .filter((g) => contorno?.has(g.properties.codigo_indec))
      .map((g) => (
        <path key={g.properties.codigo_indec} d={camino(g) ?? ""} fill="none" stroke={TINTA} strokeWidth={0.0022 * L} strokeLinejoin="round" />
      ))}
  </svg>
);

// Los colores según cuánto bajó: cuatro grupos de seis jurisdicciones (D, F) o un degradé continuo (G)
const ORDEN = [...datos.provincias].sort((a, b) => b.variacion - a.variacion); // de la que menos bajó a la que más
const CORTES = [ORDEN[6].variacion, ORDEN[12].variacion, ORDEN[18].variacion];
const TONOS = ["#cfcabd", "#e8cf86", "#f0b92e", "#c98a00"];
const grupo = (v: number) => (v > CORTES[0] ? 0 : v > CORTES[1] ? 1 : v > CORTES[2] ? 2 : 3);
// la baja, sin signo: "menos de 49,4%", "49,4% a 51,3%"... (el último tramo incluye su borde)
const TRAMOS = [`menos de ${pct(-CORTES[0])}`, `${pct(-CORTES[0])} a ${pct(-CORTES[1])}`, `${pct(-CORTES[1])} a ${pct(-CORTES[2])}`, `${pct(-CORTES[2])} o más`];
const MENOR = Math.min(...datos.provincias.map((p) => Math.abs(p.variacion)));
const DEGRADE = ["#e2ddcf", DATINA.sol, "#8f5c00"];
const mezcla = (a: string, b: string, t: number) => {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${ca.map((c, i) => Math.round(c + (cb[i] - c) * t)).join(",")})`;
};
const enDegrade = (v: number) => {
  const t = (Math.abs(v) - MENOR) / (MAXIMO - MENOR);
  return t < 0.5 ? mezcla(DEGRADE[0], DEGRADE[1], t * 2) : mezcla(DEGRADE[1], DEGRADE[2], (t - 0.5) * 2);
};
const POR_CODIGO = new Map(datos.provincias.map((p) => [p.codigo, p]));
const notaTodas = `${datos.provincias.every((p) => p.variacion < 0) ? `La natalidad bajó en las ${n0(datos.provincias.length)} jurisdicciones` : "Cuánto cambió la natalidad"}, ${datos.anioPico} a ${datos.anioUlt}`;

const useMapa = (izquierda: number, arriba: number, derecha: number, abajo: number) => {
  const { width: W, height: H } = useVideoConfig();
  const proyeccion = useMemo(
    () =>
      geoTransverseMercator()
        .rotate([65, 0])
        .fitExtent(
          [
            [izquierda, arriba],
            [derecha, abajo],
          ],
          geo,
        ),
    [izquierda, arriba, derecha, abajo],
  );
  return { W, H, L: Math.min(W, H), proyeccion, camino: geoPath(proyeccion) };
};

// ─── Mapa gris ───────────────────────────────────────────────────────────────────────────────────────────────

// A. Los datos afuera, en una columna a la derecha, con una línea a cada provincia
export const MapaGrisA: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.33 * H0, 0.6 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(5);
  const x = 0.62 * W;
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.085 * H,
    0.37 * H,
    H - z.bottom - 0.05 * H,
  );
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => (
          <Codo key={p.codigo} desde={punto} x={x - 0.01 * W} y={y} codo={x - 0.06 * W} color={TINTA} grosor={0.0022 * L} radio={0.007 * L} relleno={TINTA} />
        ))}
      </svg>
      {rotulos.map(({ p, y }) => (
        <Dato key={p.codigo} L={L} x={x} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} />
      ))}
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>{nota(lista.length)}</div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// B. Un punto chico dentro de cada provincia, con la cifra al lado y sin tapar el mapa
export const MapaGrisB: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.1 * W0, 0.33 * H0, W0 - z.right - 0.1 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(5);
  const medio = proyeccion([-65, -40])?.[0] ?? W / 2;
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {separar(
          lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
          0.062 * L,
        ).map(({ p, punto: [cx, cy] }) => {
          const r = 0.014 * L;
          const izquierda = cx < medio; // la cifra va hacia afuera del mapa
          return (
            <g key={p.codigo}>
              <circle cx={cx} cy={cy} r={r} fill={TINTA} stroke={PAPEL} strokeWidth={0.002 * L} />
              <text
                x={cx + (izquierda ? -1 : 1) * (r + 0.01 * L)}
                y={cy}
                textAnchor={izquierda ? "end" : "start"}
                dominantBaseline="central"
                fontFamily={ANTON}
                fontSize={0.04 * L}
                fill={TINTA}
                stroke={PAPEL}
                strokeWidth={0.008 * L}
                paintOrder="stroke"
              >
                {variacion(p.variacion)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
        {nota(lista.length)}
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// C. Un número en cada provincia y, al lado, la lista con barras: la proporción entre una y otra se ve en las barras
export const MapaGrisC: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.33 * H0, 0.52 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(5);
  const x = 0.57 * W;
  const ancho = W - z.right - x;
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {separar(
          lista.map((p, i) => ({ p, i, punto: ancla(p, proyeccion, camino) })),
          0.052 * L,
        ).map(({ p, i, punto: [cx, cy] }) => {
          return (
            <g key={p.codigo}>
              <circle cx={cx} cy={cy} r={0.02 * L} fill={TINTA} stroke={PAPEL} strokeWidth={0.003 * L} />
              <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontFamily={ANTON} fontSize={0.026 * L} fill={PAPEL}>
                {n0(i + 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: x, top: 0.4 * H, width: ancho }}>
        {lista.map((p, i) => (
          <div key={p.codigo} style={{ marginBottom: 0.028 * L }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 0.012 * L }}>
              <span style={{ fontFamily: ANTON, fontSize: 0.03 * L, color: TINTA }}>{n0(i + 1)}</span>
              <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>{p.nombre}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 0.012 * L }}>
              <Barra L={L} ancho={ancho * 0.6} valor={p.variacion} />
              <span style={{ fontFamily: ANTON, fontSize: 0.036 * L, color: TINTA }}>{variacion(p.variacion)}</span>
            </div>
          </div>
        ))}
        <div style={{ fontFamily: COURIER, fontSize: 0.023 * L, color: GRIS, lineHeight: 1.3 }}>
          La raya marca el total del país: {variacion(datos.caida)}
        </div>
      </div>
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>{nota(lista.length)}</div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// D. Las 24 pintadas según cuánto bajó (cuatro tonos), con los datos afuera solo de las que más bajaron
export const MapaGrisD: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.36 * H0, 0.6 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(3);
  const x = 0.62 * W;
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.09 * H,
    0.42 * H,
    H - z.bottom - 0.05 * H,
  );
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris
        W={W}
        H={H}
        L={L}
        camino={camino}
        resaltadas={new Set()}
        relleno={(c) => {
          const p = POR_CODIGO.get(c);
          return p ? TONOS[grupo(p.variacion)] : GRIS_MAPA;
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => (
          <Codo key={p.codigo} desde={punto} x={x - 0.01 * W} y={y} codo={x - 0.06 * W} color={TINTA} grosor={0.0022 * L} radio={0.007 * L} relleno={TINTA} />
        ))}
      </svg>
      {rotulos.map(({ p, y }) => (
        <Dato key={p.codigo} L={L} x={x} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} />
      ))}
      <div style={{ position: "absolute", left: x, top: 0.5 * H, width: W - z.right - x, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, lineHeight: 1.6 }}>
        <div style={{ marginBottom: 0.006 * L }}>Cuánto bajó</div>
        {[...TRAMOS].reverse().map((t, k) => (
          <div key={t} style={{ whiteSpace: "nowrap" }}>
            <span style={{ display: "inline-block", width: 0.024 * L, height: 0.024 * L, background: TONOS[3 - k], verticalAlign: "middle", marginRight: 0.008 * L }} />
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
        {notaTodas}
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// E, F y G. Los datos afuera de cada provincia pero cerca, con una línea corta (como C del satélite). E con las
// marcadas en amarillo, F con los cuatro tonos de D y G con un degradé continuo según cuánto bajó (pedido del autor
// del 12/12/2026: "la última, pero los colores de las provincias en degradé por intensidad, como la anteúltima")
const MapaCerca: React.FC<{ color: "amarillo" | "tonos" | "degrade" }> = ({ color }) => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.04 * W0, 0.36 * H0, W0 - z.right - 0.26 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(5);
  const marcadas = new Set(lista.map((p) => p.codigo));
  const paso = 0.075 * H;
  const alto = 0.036 * H; // medio alto de un rótulo
  const arribaDelMapa = camino.bounds(geo)[0][1] - 0.012 * H;
  // cada rótulo apenas afuera del mapa: más allá del borde este de las provincias que llegan a la altura del rótulo,
  // con las Malvinas, para que el de Tierra del Fuego no quede encima de las islas
  const cajas = geo.features.map((f) => camino.bounds(f));
  const borde = (y: number, x0: number) => Math.max(x0, ...cajas.filter(([[, y0], [, y1]]) => y0 <= y + alto && y - alto <= y1).map(([, [x1]]) => x1)) + 0.05 * W;
  // si la línea derecha hacia el costado pasaría por otra provincia marcada, el rótulo va arriba del mapa y la línea
  // sale primero hacia el norte (Jujuy, rodeada por Salta)
  const cruzaOtra = (p: Provincia, [px, py]: Punto) => {
    const hasta = borde(py, px);
    for (let k = 1; k <= 40; k++) {
      const lugar = proyeccion.invert?.([px + ((hasta - px) * k) / 40, py]);
      if (lugar && lista.some((o) => o.codigo !== p.codigo && geoContains(provincia(o.codigo), lugar))) return true;
    }
    return false;
  };
  const todos = lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) }));
  const porArriba = todos.filter(({ p, punto }) => cruzaOtra(p, punto)).map((r, k) => ({ ...r, y: arribaDelMapa - k * paso, vertical: true }));
  const alCostado = enColumna(
    todos.filter(({ p }) => !porArriba.some((r) => r.p.codigo === p.codigo)),
    paso,
    porArriba.length ? arribaDelMapa + paso : 0.37 * H,
    H - z.bottom - 0.04 * H,
  ).map((r) => ({ ...r, vertical: false }));
  const rotulos = [...porArriba, ...alCostado];
  const relleno = (c: string) => {
    const p = POR_CODIGO.get(c);
    if (!p) return GRIS_MAPA;
    if (color === "tonos") return TONOS[grupo(p.variacion)];
    if (color === "degrade") return enDegrade(p.variacion);
    return marcadas.has(c) ? DATINA.sol : GRIS_MAPA;
  };
  // la referencia de colores, a la derecha del mapa, entre los rótulos del norte y los del sur
  const yRef = 0.52 * H;
  const xRef = borde(yRef + 0.04 * H, 0);
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={marcadas} relleno={relleno} contorno={marcadas} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y, vertical }) => {
          const x = borde(y, punto[0]);
          return <Codo key={p.codigo} desde={punto} x={x - 0.008 * W} y={y} codo={x - 0.03 * W} color={TINTA} grosor={0.0022 * L} radio={0.007 * L} relleno={TINTA} vertical={vertical} anillo={PAPEL} />;
        })}
      </svg>
      {rotulos.map(({ p, punto, y }) => (
        <Dato key={p.codigo} L={L} x={borde(y, punto[0])} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} escala={0.9} />
      ))}
      {color === "amarillo" ? null : (
        <div style={{ position: "absolute", left: xRef, top: yRef, width: W - z.right - xRef, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, lineHeight: 1.6 }}>
          <div style={{ marginBottom: 0.006 * L }}>Cuánto bajó</div>
          {color === "tonos" ? (
            [...TRAMOS].reverse().map((t, k) => (
              <div key={t} style={{ whiteSpace: "nowrap" }}>
                <span style={{ display: "inline-block", width: 0.024 * L, height: 0.024 * L, background: TONOS[3 - k], verticalAlign: "middle", marginRight: 0.008 * L }} />
                {t}
              </div>
            ))
          ) : (
            <>
              <div style={{ width: "100%", height: 0.022 * L, background: `linear-gradient(90deg, ${DEGRADE.join(", ")})` }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{pct(MENOR)}</span>
                <span>{pct(MAXIMO)}</span>
              </div>
            </>
          )}
        </div>
      )}
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
        {color === "amarillo" ? nota(lista.length) : `${notaTodas}. Con su cifra, las ${n0(lista.length)} donde más bajó`}
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
export const MapaGrisE: React.FC = () => <MapaCerca color="amarillo" />;
export const MapaGrisF: React.FC = () => <MapaCerca color="tonos" />;
export const MapaGrisG: React.FC = () => <MapaCerca color="degrade" />;

// ─── Satélite ────────────────────────────────────────────────────────────────────────────────────────────────

const PREGUNTA_SAT = "¿Dónde bajó más la natalidad?";
const fuenteSat = `${UNIDAD}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}. ${credito(IMAGENES["satelite-argentina"])}`;

// El fondo satelital con los límites y las resaltadas
const Satelite: React.FC<{ W: number; H: number; L: number; proyeccion: ReturnType<typeof geoTransverseMercator>; camino: ReturnType<typeof geoPath>; resaltadas: Set<string> }> = ({
  W,
  H,
  L,
  proyeccion,
  camino,
  resaltadas,
}) => (
  <>
    <FondoSatelital id="satelite-argentina" proyeccion={proyeccion} W={W} H={H} clave={`${W}x${H}-${proyeccion.scale()}`} />
    <AbsoluteFill style={{ background: "rgba(10,20,28,0.22)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {geo.features.map((g) => {
        const si = resaltadas.has(g.properties.codigo_indec);
        return (
          <path
            key={g.properties.codigo_indec}
            d={camino(g) ?? ""}
            fill={si ? DATINA.sol : "none"}
            fillOpacity={0.45}
            stroke={si ? DATINA.sol : "#ffffff"}
            strokeOpacity={si ? 1 : 0.55}
            strokeWidth={si ? 0.0035 * L : 0.0016 * L}
          />
        );
      })}
    </svg>
  </>
);

// A. Cuadros chicos: nombre y cifra sobre papel, del tamaño de un rótulo y no de un titular
export const SateliteA: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.37 * H0, 0.62 * W0, H0 - z.bottom);
  const lista = primeras(3);
  const x = 0.64 * W;
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.085 * H,
    0.4 * H,
    H - z.bottom - 0.04 * H,
  );
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => (
          <Codo key={p.codigo} desde={punto} x={x} y={y} codo={x - 0.05 * W} color="#ffffff" grosor={0.0022 * L} radio={0.007 * L} relleno={DATINA.sol} />
        ))}
      </svg>
      {rotulos.map(({ p, y }) => (
        <Dato key={p.codigo} L={L} x={x} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} papel escala={0.85} />
      ))}
      <Encabezado W={W} H={H} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// B. El mismo cuadro con una barra: la baja de cada una contra la marca del país
export const SateliteB: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left, 0.37 * H0, 0.58 * W0, H0 - z.bottom);
  const lista = primeras(3);
  const x = 0.6 * W;
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.1 * H,
    0.4 * H,
    H - z.bottom - 0.04 * H,
  );
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => (
          <Codo key={p.codigo} desde={punto} x={x} y={y} codo={x - 0.05 * W} color="#ffffff" grosor={0.0022 * L} radio={0.007 * L} relleno={DATINA.sol} />
        ))}
      </svg>
      {rotulos.map(({ p, y }) => (
        <Dato key={p.codigo} L={L} x={x} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} papel escala={0.85} barra={p.variacion} anchoBarra={W - z.right - x - 0.04 * L} />
      ))}
      <div style={{ position: "absolute", left: x, top: 0.5 * H, width: W - z.right - x, fontFamily: COURIER, fontWeight: 700, fontSize: 0.023 * L, lineHeight: 1.3, color: "#ffffff", textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}>
        La raya: el total del país, {variacion(datos.caida)}
      </div>
      <Encabezado W={W} H={H} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// C. Sin cuadros: el nombre y la cifra sobre el mapa, junto a cada provincia, como en Vox Atlas
const SateliteCerca: React.FC<{ papel: boolean }> = ({ papel }) => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  // el mapa termina un poco antes del borde de abajo, para que el rótulo de Tierra del Fuego entre debajo de las Malvinas
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.06 * W0, 0.37 * H0, W0 - z.right - 0.12 * W0, H0 - z.bottom - 0.05 * H0);
  const lista = primeras(3);
  // dónde terminan las Malvinas hacia el sur: las partes de Tierra del Fuego al este de los 62° Oeste
  const tdf = provincia("94").geometry;
  const islas = (tdf.type === "MultiPolygon" ? tdf.coordinates : tdf.type === "Polygon" ? [tdf.coordinates] : []).filter((pol) => pol[0].every(([lon]) => lon > -62));
  const malvinasAbajo = Math.max(...islas.flatMap((pol) => pol[0].map((c) => (proyeccion(c as [number, number]) as Punto)[1])));
  const alto = 0.036 * H; // medio alto de un rótulo
  // cada rótulo un poco arriba de su provincia, salvo el de Tierra del Fuego, que va debajo de las Malvinas para no taparlas
  const rotulos = lista.map((p) => {
    const punto = ancla(p, proyeccion, camino);
    const y = p.codigo === "94" && islas.length ? Math.max(punto[1] - 0.02 * H, malvinasAbajo + alto + 0.006 * H) : punto[1] - 0.02 * H;
    return { p, punto, y };
  });
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => (
          <Codo key={p.codigo} desde={punto} x={punto[0] + 0.09 * W} y={y} codo={punto[0] + 0.05 * W} color="#ffffff" grosor={0.002 * L} radio={0.006 * L} relleno={DATINA.sol} />
        ))}
      </svg>
      {rotulos.map(({ p, punto, y }) => (
        <Dato key={p.codigo} L={L} x={punto[0] + 0.095 * W} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} claro={!papel} papel={papel} escala={papel ? 0.85 : 0.9} />
      ))}
      <Encabezado W={W} H={H} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
export const SateliteC: React.FC = () => <SateliteCerca papel={false} />;
// C con el cuadro de papel de A (pedido del autor del 12/12/2026)
export const SateliteE: React.FC = () => <SateliteCerca papel />;

// D. Números sobre el mapa y una tabla con barras al costado, para mostrar más jurisdicciones sin llenar el mapa
export const SateliteD: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left - 0.02 * W0, 0.37 * H0, 0.54 * W0, H0 - z.bottom);
  const lista = primeras(5);
  const x = 0.55 * W;
  const ancho = W - z.right - x;
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {separar(
          lista.map((p, i) => ({ p, i, punto: ancla(p, proyeccion, camino) })),
          0.05 * L,
        ).map(({ p, i, punto: [cx, cy] }) => {
          return (
            <g key={p.codigo}>
              <circle cx={cx} cy={cy} r={0.019 * L} fill={DATINA.sol} stroke={TINTA} strokeWidth={0.0025 * L} />
              <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontFamily={ANTON} fontSize={0.025 * L} fill={TINTA}>
                {n0(i + 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: x, top: 0.42 * H, width: ancho, padding: `${0.02 * L}px ${0.022 * L}px`, background: "rgba(13,26,34,0.82)", boxSizing: "border-box" }}>
        {lista.map((p, i) => (
          <div key={p.codigo} style={{ marginBottom: 0.022 * L }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 0.01 * L }}>
              <span style={{ fontFamily: ANTON, fontSize: 0.028 * L, color: DATINA.sol }}>{n0(i + 1)}</span>
              <span style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: "#ffffff" }}>{p.nombre}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 0.01 * L }}>
              <Barra L={L} ancho={(ancho - 0.044 * L) * 0.58} valor={p.variacion} claro />
              <span style={{ fontFamily: ANTON, fontSize: 0.032 * L, color: "#ffffff" }}>{variacion(p.variacion)}</span>
            </div>
          </div>
        ))}
        <div style={{ fontFamily: COURIER, fontSize: 0.023 * L, color: "#ffffff", opacity: 0.85, lineHeight: 1.3 }}>La raya: el total del país, {variacion(datos.caida)}</div>
      </div>
      <Encabezado W={W} H={H} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
