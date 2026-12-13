// Maquetas para ordenar los datos sobre los mapas (pedido del autor del 12/12/2026, después de ver los bocetos):
// los círculos del mapa gris tapaban las provincias, y en el satélite los cuadros de datos eran grandes para el mapa.
// Cuatro formas para el mapa gris (A a D) y cuatro para el satélite (A a D), todas con los mismos datos de
// src/datos/natalidad.json. Ninguna cifra a mano.
import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, Geometry } from "geojson";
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

// Dónde se apoya el dato de cada provincia: el centro, salvo Tierra del Fuego, que va sobre la isla y no en el medio
// de la provincia con las Malvinas
const ancla = (p: Provincia, proyeccion: ReturnType<typeof geoTransverseMercator>, camino: ReturnType<typeof geoPath>): Punto => {
  if (p.codigo === "94") return proyeccion([-68, -54]) as Punto;
  const g = geo.features.find((f) => f.properties.codigo_indec === p.codigo) as Feature<Geometry, Props>;
  return camino.centroid(g) as Punto;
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
const Codo: React.FC<{ desde: Punto; x: number; y: number; codo: number; color: string; grosor: number; radio: number; relleno: string }> = ({ desde, x, y, codo, color, grosor, radio, relleno }) => (
  <>
    <polyline points={`${desde[0]},${desde[1]} ${codo},${y} ${x},${y}`} fill="none" stroke={color} strokeWidth={grosor} strokeLinejoin="round" />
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
const MapaGris: React.FC<{ W: number; H: number; L: number; camino: ReturnType<typeof geoPath>; resaltadas: Set<string>; relleno?: (codigo: string) => string }> = ({ W, H, L, camino, resaltadas, relleno }) => (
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
  </svg>
);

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
  // cuatro grupos de seis jurisdicciones, de la que menos bajó a la que más
  const orden = [...datos.provincias].sort((a, b) => b.variacion - a.variacion);
  const cortes = [orden[6].variacion, orden[12].variacion, orden[18].variacion];
  const tonos = ["#cfcabd", "#e8cf86", "#f0b92e", "#c98a00"];
  const grupo = (v: number) => (v > cortes[0] ? 0 : v > cortes[1] ? 1 : v > cortes[2] ? 2 : 3);
  const porCodigo = new Map(datos.provincias.map((p) => [p.codigo, p]));
  const x = 0.62 * W;
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.09 * H,
    0.42 * H,
    H - z.bottom - 0.05 * H,
  );
  // la baja, sin signo: "menos de 49,4%", "49,4% a 51,3%"... (el último tramo incluye su borde)
  const tramos = [`menos de ${pct(-cortes[0])}`, `${pct(-cortes[0])} a ${pct(-cortes[1])}`, `${pct(-cortes[1])} a ${pct(-cortes[2])}`, `${pct(-cortes[2])} o más`];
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
          const p = porCodigo.get(c);
          return p ? tonos[grupo(p.variacion)] : GRIS_MAPA;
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
        {[...tramos].reverse().map((t, k) => (
          <div key={t} style={{ whiteSpace: "nowrap" }}>
            <span style={{ display: "inline-block", width: 0.024 * L, height: 0.024 * L, background: tonos[3 - k], verticalAlign: "middle", marginRight: 0.008 * L }} />
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
        {datos.provincias.every((p) => p.variacion < 0) ? `La natalidad bajó en las ${n0(datos.provincias.length)} jurisdicciones` : "Cuánto cambió la natalidad"}, {datos.anioPico} a {datos.anioUlt}
      </div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

// E. Los datos afuera de cada provincia pero cerca, con una línea corta (como C del satélite, sobre el mapa gris)
export const MapaGrisE: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.04 * W0, 0.33 * H0, W0 - z.right - 0.24 * W0, H0 - z.bottom - 0.02 * H0);
  const lista = primeras(5);
  const rotulos = enColumna(
    lista.map((p) => ({ p, punto: ancla(p, proyeccion, camino) })),
    0.075 * H,
    0.36 * H,
    H - z.bottom - 0.04 * H,
  );
  // cada rótulo apenas afuera del mapa, a su altura: el borde este de las provincias que llegan a esa altura (sin las
  // Malvinas, que quedan lejos de la costa)
  const cajas = geo.features.filter((f) => f.properties.codigo_indec !== "94").map((f) => camino.bounds(f));
  const borde = (y: number, x0: number) => Math.max(x0, ...cajas.filter(([[, y0], [, y1]]) => y0 <= y && y <= y1).map(([, [x1]]) => x1));
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ p, punto, y }) => {
          const x = borde(y, punto[0]) + 0.05 * W;
          return <Codo key={p.codigo} desde={punto} x={x - 0.008 * W} y={y} codo={x - 0.03 * W} color={TINTA} grosor={0.0022 * L} radio={0.007 * L} relleno={TINTA} />;
        })}
      </svg>
      {rotulos.map(({ p, punto, y }) => (
        <Dato key={p.codigo} L={L} x={borde(y, punto[0]) + 0.05 * W} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} escala={0.9} />
      ))}
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>{nota(lista.length)}</div>
      <Encabezado W={W} H={H} papel={false} pregunta={PREGUNTA} fuente={fuenteGris} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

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
export const SateliteC: React.FC = () => {
  const { width: W0, height: H0 } = useVideoConfig();
  const z = zona(W0, H0);
  const { W, H, L, proyeccion, camino } = useMapa(z.left + 0.06 * W0, 0.37 * H0, W0 - z.right - 0.12 * W0, H0 - z.bottom);
  const lista = primeras(3);
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {lista.map((p) => {
          const punto = ancla(p, proyeccion, camino);
          const x = punto[0] + 0.09 * W;
          return <Codo key={p.codigo} desde={punto} x={x} y={punto[1] - 0.02 * H} codo={punto[0] + 0.05 * W} color="#ffffff" grosor={0.002 * L} radio={0.006 * L} relleno={DATINA.sol} />;
        })}
      </svg>
      {lista.map((p) => {
        const punto = ancla(p, proyeccion, camino);
        return <Dato key={p.codigo} L={L} x={punto[0] + 0.095 * W} y={punto[1] - 0.02 * H} nombre={p.nombre} cifra={variacion(p.variacion)} claro escala={0.9} />;
      })}
      <Encabezado W={W} H={H} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};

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
