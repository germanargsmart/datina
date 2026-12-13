// Maquetas para ordenar los datos sobre los mapas (pedido del autor del 12/12/2026, después de ver los bocetos):
// los círculos del mapa gris tapaban las provincias, y en el satélite los cuadros de datos eran grandes para el mapa.
// Siete formas para el mapa gris (A a G) y cinco para el satélite (A a E), todas con los mismos datos de
// src/datos/natalidad.json. Ninguna cifra a mano.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import datos from "../../datos/natalidad.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { n0, pct, variacion } from "../../estilo/textos";
import { credito, IMAGENES } from "../../estilo/licencias";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";
import { Encabezado, UNIDAD, zona } from "./Bocetos";
import { ancla, Codo, Dato, disposicionGris, disposicionSatelite, enColumna, enDegrade, GRIS_MAPA, LeyendaDegrade, MapaGris, OSCURO, Satelite, separar, useMapa } from "./mapas";

// Las N donde más bajó (provincias ya ordenadas de la que más cayó a la que menos), sin cortar un empate:
// si la que queda afuera bajó lo mismo que la última, se achica la lista
export const primeras = (n: number) => {
  let k = n;
  while (k > 1 && datos.provincias[k]?.variacion === datos.provincias[k - 1].variacion) k--;
  return datos.provincias.slice(0, k);
};
export const MAXIMO = Math.max(...datos.provincias.map((p) => Math.abs(p.variacion)));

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
export const fuenteGris = `${UNIDAD}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}`;
export const PREGUNTA = "¿En qué jurisdicciones bajó más la natalidad?";

// Los colores según cuánto bajó: cuatro grupos de seis jurisdicciones (D, F) o un degradé continuo (G)
const ORDEN = [...datos.provincias].sort((a, b) => b.variacion - a.variacion); // de la que menos bajó a la que más
const CORTES = [ORDEN[6].variacion, ORDEN[12].variacion, ORDEN[18].variacion];
const TONOS = ["#cfcabd", "#e8cf86", "#f0b92e", "#c98a00"];
const grupo = (v: number) => (v > CORTES[0] ? 0 : v > CORTES[1] ? 1 : v > CORTES[2] ? 2 : 3);
// la baja, sin signo: "menos de 49,4%", "49,4% a 51,3%"... (el último tramo incluye su borde)
const TRAMOS = [`menos de ${pct(-CORTES[0])}`, `${pct(-CORTES[0])} a ${pct(-CORTES[1])}`, `${pct(-CORTES[1])} a ${pct(-CORTES[2])}`, `${pct(-CORTES[2])} o más`];
export const MENOR = Math.min(...datos.provincias.map((p) => Math.abs(p.variacion)));
// el degradé de G: de la que menos bajó a la que más (los colores, en mapas.tsx)
const colorDegrade = (v: number) => enDegrade((Math.abs(v) - MENOR) / (MAXIMO - MENOR));
const POR_CODIGO = new Map(datos.provincias.map((p) => [p.codigo, p]));
export const notaTodas = `${datos.provincias.every((p) => p.variacion < 0) ? `La natalidad bajó en las ${n0(datos.provincias.length)} jurisdicciones` : "Cuánto cambió la natalidad"}, ${datos.anioPico} a ${datos.anioUlt}`;
const fila = (codigo: string) => {
  const p = POR_CODIGO.get(codigo);
  if (!p) throw new Error(`Falta la natalidad de ${codigo}`);
  return p;
};
export const notaGris = (n: number) => `${notaTodas}. Con su cifra, las ${n0(n)} donde más bajó`;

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
  const { rotulos, referencia } = disposicionGris(
    lista.map((p) => p.codigo),
    proyeccion,
    camino,
    W,
    H,
  );
  const relleno = (c: string) => {
    const p = POR_CODIGO.get(c);
    if (!p) return GRIS_MAPA;
    if (color === "tonos") return TONOS[grupo(p.variacion)];
    if (color === "degrade") return colorDegrade(p.variacion);
    return marcadas.has(c) ? DATINA.sol : GRIS_MAPA;
  };
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={marcadas} relleno={relleno} contorno={marcadas} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ codigo, punto, x, y, vertical }) => (
          <Codo key={codigo} desde={punto} x={x - 0.008 * W} y={y} codo={x - 0.03 * W} color={TINTA} grosor={0.0022 * L} radio={0.007 * L} relleno={TINTA} vertical={vertical} anillo={PAPEL} />
        ))}
      </svg>
      {rotulos.map(({ codigo, x, y }) => (
        <Dato key={codigo} L={L} x={x} y={y} nombre={fila(codigo).nombre} cifra={variacion(fila(codigo).variacion)} escala={0.9} />
      ))}
      {color === "tonos" ? (
        <div style={{ position: "absolute", left: referencia.x, top: referencia.y, width: referencia.ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, lineHeight: 1.6 }}>
          <div style={{ marginBottom: 0.006 * L }}>Cuánto bajó</div>
          {[...TRAMOS].reverse().map((t, k) => (
            <div key={t} style={{ whiteSpace: "nowrap" }}>
              <span style={{ display: "inline-block", width: 0.024 * L, height: 0.024 * L, background: TONOS[3 - k], verticalAlign: "middle", marginRight: 0.008 * L }} />
              {t}
            </div>
          ))}
        </div>
      ) : color === "degrade" ? (
        <LeyendaDegrade L={L} x={referencia.x} y={referencia.y} ancho={referencia.ancho} titulo="Cuánto bajó" menor={pct(MENOR)} mayor={pct(MAXIMO)} />
      ) : null}
      <div style={{ position: "absolute", left: z.left, top: 0.29 * H, width: W - z.left - z.right, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA }}>
        {color === "amarillo" ? nota(lista.length) : notaGris(lista.length)}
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

export const PREGUNTA_SAT = "¿Dónde bajó más la natalidad?";
export const fuenteSat = `${UNIDAD}, ${datos.anioPico} a ${datos.anioUlt}. Fuente: ${datos.natalidadFuente}. ${credito(IMAGENES["satelite-argentina"])}`;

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
        <Dato key={p.codigo} L={L} x={x} y={y} nombre={p.nombre} cifra={variacion(p.variacion)} papel escala={0.85}>
          <Barra L={L} ancho={W - z.right - x - 0.04 * L} valor={p.variacion} />
        </Dato>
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
  const rotulos = disposicionSatelite(
    lista.map((p) => p.codigo),
    proyeccion,
    camino,
    W,
    H,
  );
  return (
    <AbsoluteFill style={{ background: OSCURO }}>
      <Satelite W={W} H={H} L={L} proyeccion={proyeccion} camino={camino} resaltadas={new Set(lista.map((p) => p.codigo))} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {rotulos.map(({ codigo, punto, y }) => (
          <Codo key={codigo} desde={punto} x={punto[0] + 0.09 * W} y={y} codo={punto[0] + 0.05 * W} color="#ffffff" grosor={0.002 * L} radio={0.006 * L} relleno={DATINA.sol} />
        ))}
      </svg>
      {rotulos.map(({ codigo, x, y }) => (
        <Dato key={codigo} L={L} x={x} y={y} nombre={fila(codigo).nombre} cifra={variacion(fila(codigo).variacion)} claro={!papel} papel={papel} escala={papel ? 0.85 : 0.9} />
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
