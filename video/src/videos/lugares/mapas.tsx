// Geometría y dibujo de los mapas de lugares: el mapa gris con degradé (G) y el satélite sin cuadro (C) que eligió el
// autor el 12/12/2026, y lo que comparten con las demás maquetas. Lo usan Maquetas.tsx (cuadros quietos) y piezas.tsx
// (las piezas animadas), así el último cuadro de cada pieza es la maqueta aprobada.
// No lee datos: cada parte recibe qué dibujar. Las partes que se animan reciben cuánto de su entrada ya pasó (de 0 a
// 1) y, sin eso, se dibujan enteras, igual que en las maquetas.
import React, { useMemo } from "react";
import { interpolateColors, useVideoConfig } from "remotion";
import { geoContains, geoPath, geoTransverseMercator } from "d3-geo";
import type { Feature, Geometry, Position } from "geojson";
import { PAPEL } from "../../estilo/papel";
import { DATINA } from "../../estilo/datina";
import { FondoSatelital } from "../../estilo/satelital";
import { ANTON, COURIER, TINTA } from "../natalidad40/piezas";
import { geo, type Props, zona } from "./Bocetos";

export type Punto = [number, number];
export type Proyeccion = ReturnType<typeof geoTransverseMercator>;
export type Camino = ReturnType<typeof geoPath>;
export const GRIS_MAPA = "#a29e92";
export const OSCURO = "#0d1a22";

// Una línea que se dibuja de punta a punta: `k` de 0 (nada) a 1 (entera, sin nada agregado)
const dibujada = (k: number) => (k < 1 ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - Math.max(0, k) } : {});

export const provincia = (codigo: string) => {
  const g = geo.features.find((f) => f.properties.codigo_indec === codigo);
  if (!g) throw new Error(`No hay geometría para el código ${codigo}`);
  return g as Feature<Geometry, Props>;
};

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
export const centroVisual = (codigo: string, proyeccion: Proyeccion, camino: Camino): Punto => {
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
export const ancla = (p: { codigo: string }, proyeccion: Proyeccion, camino: Camino): Punto => {
  if (p.codigo === "94") return proyeccion([-68, -54]) as Punto;
  return centroVisual(p.codigo, proyeccion, camino);
};

// Corre los marcadores que quedan a menos de `distancia` uno de otro, cada uno para su lado (Jujuy y Salta)
export const separar = <T extends { punto: Punto }>(items: T[], distancia: number) => {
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
export const enColumna = <T extends { punto: Punto }>(items: T[], paso: number, arriba: number, abajo: number) => {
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
// ese color para que se vea sobre cualquier tono. Para animar: `punto` hace crecer el punto y `trazo` dibuja la línea
// desde el punto hacia el rótulo.
export const Codo: React.FC<{
  desde: Punto;
  x: number;
  y: number;
  codo: number;
  color: string;
  grosor: number;
  radio: number;
  relleno: string;
  vertical?: boolean;
  anillo?: string;
  punto?: number;
  trazo?: number;
}> = ({ desde, x, y, codo, color, grosor, radio, relleno, vertical = false, anillo, punto = 1, trazo = 1 }) => {
  const [cx, cy] = desde;
  return (
    <>
      <polyline
        points={vertical ? `${cx},${cy} ${cx},${y} ${x},${y}` : `${cx},${cy} ${codo},${y} ${x},${y}`}
        fill="none"
        stroke={color}
        strokeWidth={grosor}
        strokeLinejoin="round"
        {...dibujada(trazo)}
      />
      <g transform={punto < 1 ? `translate(${cx} ${cy}) scale(${Math.max(0.001, punto)}) translate(${-cx} ${-cy})` : undefined} opacity={punto < 1 ? Math.min(1, punto * 3) : undefined}>
        {anillo ? <circle cx={cx} cy={cy} r={radio + 2.2 * grosor} fill={anillo} /> : null}
        <circle cx={cx} cy={cy} r={radio} fill={relleno} stroke={color} strokeWidth={grosor} />
      </g>
    </>
  );
};

// Rótulo compacto: el nombre arriba y la cifra en sol debajo, sin caja o sobre papel. `children` va debajo de la cifra.
// Para animar: `nombre` sube desde su máscara, `caja` barre el fondo de la cifra de izquierda a derecha y `texto`
// enciende la cifra (de 0 a 1 cada uno).
export const Dato: React.FC<{
  L: number;
  x: number;
  y: number;
  nombre: string;
  cifra: string;
  papel?: boolean;
  claro?: boolean;
  escala?: number;
  entrada?: { nombre: number; caja: number; texto: number };
  // el color de la caja y de su cifra: el sol y la tinta, salvo para la OCDE (violeta, con la cifra en blanco)
  caja?: { fondo: string; tinta: string };
  children?: React.ReactNode;
}> = ({ L, x, y, nombre, cifra, papel = false, claro = false, escala = 1, entrada = { nombre: 1, caja: 1, texto: 1 }, caja, children }) => (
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
    <div
      style={{
        fontFamily: COURIER,
        fontWeight: 700,
        fontSize: 0.024 * L * escala,
        lineHeight: 1.15,
        color: claro ? "#ffffff" : TINTA,
        whiteSpace: "nowrap",
        textShadow: claro ? "0 1px 4px rgba(0,0,0,0.9)" : "none",
        clipPath: entrada.nombre < 1 ? "inset(0 -20% 0 -20%)" : undefined,
      }}
    >
      <span style={{ position: "relative", top: `${(1 - entrada.nombre) * 1.3}em` }}>{nombre}</span>
    </div>
    <div
      style={{
        fontFamily: ANTON,
        fontSize: 0.05 * L * escala,
        lineHeight: 1.05,
        color: caja?.tinta ?? TINTA,
        background: caja?.fondo ?? DATINA.sol,
        padding: `0 ${0.008 * L}px`,
        display: "inline-block",
        marginTop: 0.003 * L,
        clipPath: entrada.caja < 1 ? `inset(0 ${(1 - Math.max(0, entrada.caja)) * 100}% 0 0)` : undefined,
      }}
    >
      <span style={{ opacity: entrada.texto }}>{cifra}</span>
    </div>
    {children}
  </div>
);

// El mapa gris, con las resaltadas en sol (o el color que diga `relleno`)
// Con `contorno`, esas provincias llevan su borde en tinta, para que se vea dónde termina una y empieza la otra
// (`dibujado` dice cuánto de ese borde ya se dibujó, para animarlo).
export const MapaGris: React.FC<{
  W: number;
  H: number;
  L: number;
  camino: Camino;
  resaltadas: Set<string>;
  relleno?: (codigo: string) => string;
  contorno?: Set<string>;
  dibujado?: (codigo: string) => number;
  opacidad?: (codigo: string) => number; // para apagar las que no están en foco
  // los límites entre provincias, de 0 (del color de cada una: el país de una sola pieza) a 1 (en papel). Sin esto, en papel
  bordes?: number;
}> = ({ W, H, L, camino, resaltadas, relleno, contorno, dibujado, opacidad, bordes }) => {
  const trazos = useMemo(() => geo.features.map((g) => ({ codigo: g.properties.codigo_indec, d: camino(g) ?? "" })), [camino]);
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {trazos.map(({ codigo, d }) => {
        const fondo = relleno ? relleno(codigo) : resaltadas.has(codigo) ? DATINA.sol : GRIS_MAPA;
        const borde = bordes === undefined || bordes >= 1 ? PAPEL : interpolateColors(Math.max(0, bordes), [0, 1], [fondo, PAPEL]);
        return <path key={codigo} d={d} fill={fondo} stroke={borde} strokeWidth={0.0025 * L} opacity={opacidad?.(codigo)} />;
      })}
      {trazos
        .filter(({ codigo }) => contorno?.has(codigo))
        .map(({ codigo, d }) => (
          <path key={codigo} d={d} fill="none" stroke={TINTA} strokeWidth={0.0022 * L} strokeLinejoin="round" opacity={opacidad?.(codigo)} {...dibujada(dibujado ? dibujado(codigo) : 1)} />
        ))}
    </svg>
  );
};

// El degradé de G, de la que menos cambió (`t` = 0) a la que más (`t` = 1)
export const DEGRADE = ["#e2ddcf", DATINA.sol, "#8f5c00"];
const mezcla = (a: string, b: string, t: number) => {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${ca.map((c, i) => Math.round(c + (cb[i] - c) * t)).join(",")})`;
};
export const enDegrade = (t: number) => (t < 0.5 ? mezcla(DEGRADE[0], DEGRADE[1], t * 2) : mezcla(DEGRADE[1], DEGRADE[2], (t - 0.5) * 2));

// La referencia del degradé: el título, la barra y sus dos puntas. Para animar: `titulo` sube desde su máscara,
// `barra` la descubre de izquierda a derecha y `menor` y `mayor` hacen aparecer cada punta.
export const LeyendaDegrade: React.FC<{
  L: number;
  x: number;
  y: number;
  ancho: number;
  titulo: string;
  menor: string;
  mayor: string;
  entrada?: { titulo: number; barra: number; menor: number; mayor: number };
}> = ({ L, x, y, ancho, titulo, menor, mayor, entrada = { titulo: 1, barra: 1, menor: 1, mayor: 1 } }) => {
  const punta = (k: number): React.CSSProperties => ({ opacity: Math.min(1, Math.max(0, k)), position: "relative", top: `${(1 - k) * 0.4}em` });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, lineHeight: 1.6 }}>
      <div style={{ marginBottom: 0.006 * L, clipPath: entrada.titulo < 1 ? "inset(0 -10% 0 -10%)" : undefined }}>
        <span style={{ position: "relative", top: `${(1 - entrada.titulo) * 1.6}em` }}>{titulo}</span>
      </div>
      <div
        style={{
          width: "100%",
          height: 0.022 * L,
          background: `linear-gradient(90deg, ${DEGRADE.join(", ")})`,
          clipPath: entrada.barra < 1 ? `inset(0 ${(1 - Math.max(0, entrada.barra)) * 100}% 0 0)` : undefined,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={punta(entrada.menor)}>{menor}</span>
        <span style={punta(entrada.mayor)}>{mayor}</span>
      </div>
    </div>
  );
};

export const useMapa = (izquierda: number, arriba: number, derecha: number, abajo: number) => {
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
  const camino = useMemo(() => geoPath(proyeccion), [proyeccion]);
  return { W, H, L: Math.min(W, H), proyeccion, camino };
};

// El mapa gris G: dónde va cada rótulo. Apenas afuera del mapa, más allá del borde este de las provincias que llegan
// a su altura (con las Malvinas, para que el de Tierra del Fuego no quede encima de las islas). Si la línea derecha
// hacia el costado pasaría por otra provincia marcada, el rótulo va arriba del mapa y la línea sale primero hacia el
// norte (Jujuy, rodeada por Salta). La referencia del degradé va a la derecha, entre los rótulos del norte y los del sur.
// `alturaReferencia`: dónde va la referencia, en fracción de H (0,52 si no se dice otra cosa).
// Con `todosAlCostado` (pedido del 13/12/2026, para provincias vecinas como Chaco, Santiago del Estero, Formosa y Misiones),
// todos van en la columna del costado con su línea en diagonal, aunque pase por otra marcada, y la referencia va debajo
// del último rótulo: arriba del mapa no entran dos rótulos sin tapar el título.
export const disposicionGris = (codigos: string[], proyeccion: Proyeccion, camino: Camino, W: number, H: number, todosAlCostado = false, alturaReferencia = 0.52) => {
  const z = zona(W, H);
  // en la columna de los vecinos, más juntos: si no, la referencia queda muy abajo
  const paso = (todosAlCostado ? 0.062 : 0.075) * H;
  const alto = 0.036 * H; // medio alto de un rótulo
  const arribaDelMapa = camino.bounds(geo)[0][1] - 0.012 * H;
  const cajas = geo.features.map((f) => camino.bounds(f));
  const borde = (y: number, x0: number) => Math.max(x0, ...cajas.filter(([[, y0], [, y1]]) => y0 <= y + alto && y - alto <= y1).map(([, [x1]]) => x1)) + 0.05 * W;
  const cruzaOtra = (codigo: string, [px, py]: Punto) => {
    const hasta = borde(py, px);
    for (let k = 1; k <= 40; k++) {
      const lugar = proyeccion.invert?.([px + ((hasta - px) * k) / 40, py]);
      if (lugar && codigos.some((o) => o !== codigo && geoContains(provincia(o), lugar))) return true;
    }
    return false;
  };
  const todos = codigos.map((codigo) => ({ codigo, punto: ancla({ codigo }, proyeccion, camino) }));
  const porArriba = todosAlCostado ? [] : todos.filter(({ codigo, punto }) => cruzaOtra(codigo, punto)).map((r, k) => ({ ...r, y: arribaDelMapa - k * paso, vertical: true }));
  const alCostado = enColumna(
    todos.filter(({ codigo }) => !porArriba.some((r) => r.codigo === codigo)),
    paso,
    porArriba.length ? arribaDelMapa + paso : 0.37 * H,
    H - z.bottom - 0.04 * H,
  ).map((r) => ({ ...r, vertical: false }));
  const rotulos = [...porArriba, ...alCostado].map((r) => ({ ...r, x: borde(r.y, r.punto[0]) }));
  const yRef = todosAlCostado && rotulos.length ? Math.max(alturaReferencia * H, ...rotulos.map((r) => r.y + 0.8 * paso)) : alturaReferencia * H;
  const xRef = borde(yRef + 0.04 * H, 0);
  return { rotulos, referencia: { x: xRef, y: yRef, ancho: W - z.right - xRef } };
};

// El satélite C: cada rótulo un poco arriba de su provincia, salvo el de Tierra del Fuego, que va debajo de las
// Malvinas para no taparlas. Si dos rótulos quedan uno encima del otro, el de abajo baja.
export const disposicionSatelite = (codigos: string[], proyeccion: Proyeccion, camino: Camino, W: number, H: number) => {
  // dónde terminan las Malvinas hacia el sur: las partes de Tierra del Fuego al este de los 62° Oeste
  const tdf = provincia("94").geometry;
  const islas = (tdf.type === "MultiPolygon" ? tdf.coordinates : tdf.type === "Polygon" ? [tdf.coordinates] : []).filter((pol) => pol[0].every(([lon]) => lon > -62));
  const malvinasAbajo = Math.max(...islas.flatMap((pol) => pol[0].map((c) => (proyeccion(c as [number, number]) as Punto)[1])));
  const alto = 0.036 * H; // medio alto de un rótulo
  const paso = 0.075 * H;
  const rotulos = codigos.map((codigo) => {
    const punto = ancla({ codigo }, proyeccion, camino);
    const y = codigo === "94" && islas.length ? Math.max(punto[1] - 0.02 * H, malvinasAbajo + alto + 0.006 * H) : punto[1] - 0.02 * H;
    return { codigo, punto, y, x: punto[0] + 0.095 * W };
  });
  const orden = [...rotulos].sort((a, b) => a.y - b.y);
  for (let i = 1; i < orden.length; i++) if (orden[i].y - orden[i - 1].y < paso && Math.abs(orden[i].x - orden[i - 1].x) < 0.35 * W) orden[i].y = orden[i - 1].y + paso;
  return rotulos;
};

// El fondo satelital con los límites y las resaltadas. Para animar: `margen` hace la imagen más grande que el cuadro
// (una fracción de cada lado), para que un acercamiento que empieza más chico no deje los bordes vacíos, `velo` es lo
// que oscurece la imagen, `bordes` dibuja los límites y `resaltar` pinta cada resaltada (de 0 a 1).
export const Satelite: React.FC<{
  W: number;
  H: number;
  L: number;
  proyeccion: Proyeccion;
  camino: Camino;
  resaltadas: Set<string>;
  margen?: number;
  velo?: number;
  bordes?: number;
  resaltar?: (codigo: string) => number;
}> = ({ W, H, L, proyeccion, camino, resaltadas, margen = 0, velo = 0.22, bordes = 1, resaltar }) => {
  const ox = Math.round(margen * W);
  const oy = Math.round(margen * H);
  const fondo = useMemo(() => {
    if (!ox && !oy) return proyeccion;
    const [tx, ty] = proyeccion.translate();
    return geoTransverseMercator().rotate(proyeccion.rotate()).scale(proyeccion.scale()).translate([tx + ox, ty + oy]);
  }, [proyeccion, ox, oy]);
  const trazos = useMemo(() => geo.features.map((g) => ({ codigo: g.properties.codigo_indec, d: camino(g) ?? "" })), [camino]);
  return (
    <>
      <FondoSatelital
        id="satelite-argentina"
        proyeccion={fondo}
        W={W + 2 * ox}
        H={H + 2 * oy}
        clave={`${W + 2 * ox}x${H + 2 * oy}-${proyeccion.scale()}`}
        style={ox || oy ? { left: -ox, top: -oy } : undefined}
      />
      <div style={{ position: "absolute", left: -ox, top: -oy, width: W + 2 * ox, height: H + 2 * oy, background: `rgba(10,20,28,${velo})` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {trazos.map(({ codigo, d }) => {
          const k = resaltadas.has(codigo) ? (resaltar ? resaltar(codigo) : 1) : 0;
          if (k >= 1) return <path key={codigo} d={d} fill={DATINA.sol} fillOpacity={0.45} stroke={DATINA.sol} strokeOpacity={1} strokeWidth={0.0035 * L} />;
          return (
            <g key={codigo}>
              <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={0.0016 * L} {...dibujada(bordes)} />
              {k > 0 ? <path d={d} fill={DATINA.sol} fillOpacity={0.45 * k} stroke={DATINA.sol} strokeWidth={0.0035 * L} {...dibujada(k)} /> : null}
            </g>
          );
        })}
      </svg>
    </>
  );
};
