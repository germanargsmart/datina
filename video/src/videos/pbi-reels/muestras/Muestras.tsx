// Cuadros fijos para elegir el estilo nuevo del reel de la región (21 de diciembre de 2026). El autor rechazó la portada con la
// bandera y vio "demasiados detalles de IA". Tres direcciones, sin fotos, sombras, calcomanías ni papel arrugado:
//   laminas: cada país es una pila de láminas y cada lámina, 10 puntos de crecimiento. El mapa de la portada ya es el dato.
//   grabado: líneas de billete, más cargadas donde más se creció.
//   afiche:  tintas planas y las diez columnas a sangre.
// Las formas salen de sudamerica.tsx y las cifras de datos.ts. No están en Root.tsx: entrada propia, muestras/index.tsx.
import React from "react";
import { AbsoluteFill } from "remotion";
import guion from "../../../datos/pbi-reel-region-voz.json";
import { LogoDatina } from "../../../estilo/datina";
import { n0, pct, variacion } from "../../../estilo/textos";
import { CREMA, mono, piazzolla, saira, TINTA } from "../../comercio-afiches/materiales";
import { CRECIO, DESDE, PAISES, ULT } from "../datos";
import { LISOS, PIEZAS } from "../sudamerica";

export type Dir = "laminas" | "grabado" | "afiche";
export type Cuadro = "portada" | "barras" | "cierre";
const CELESTE = "#79b4e3";
const SOL = "#f8b91b";
const AZUL = "#1f64a8";
const ROJO = "#e4512f";
const FONDO: Record<Dir, Record<Cuadro, string>> = {
  laminas: { portada: CELESTE, barras: CELESTE, cierre: SOL },
  grabado: { portada: "#f2ecdb", barras: "#f2ecdb", cierre: AZUL },
  afiche: { portada: ROJO, barras: ROJO, cierre: CELESTE },
};
const PASO = 10; // puntos por lámina
const entero = (v: number) => variacion(Math.round(v));

const Letra: React.FC<{ x: number; y: number; t: number; color?: string; fuente?: "angosta" | "cursiva" | "maquina"; ancla?: "start" | "middle" | "end"; ancho?: number; children: React.ReactNode }> = ({ x, y, t, color = TINTA, fuente = "angosta", ancla = "start", ancho, children }) => (
  <text x={x} y={y} fontSize={t} fill={color} textAnchor={ancla} textLength={ancho} lengthAdjust="spacingAndGlyphs"
    {...{ angosta: { fontFamily: saira, fontWeight: 900 }, cursiva: { fontFamily: piazzolla, fontStyle: "italic", fontWeight: 800, letterSpacing: "-0.02em" }, maquina: { fontFamily: mono, fontWeight: 700 } }[fuente]}>
    {children}
  </text>
);

// ─── Láminas ────────────────────────────────────────────────────────────────────────────────────────────────────
// El mapa acostado: se aplasta y se corre, y cada país sube una lámina por cada 10 puntos. Los que cayeron, bajan
const CAIDA = 0.52;
// Pone el centro de un país en (x, y)
const vistaEn = (codigo: string, x: number, y: number, e: number, alto: number): Vista => ({ x: x - e * (PIEZAS[codigo].cx - 0.22 * PIEZAS[codigo].cy), y: y - e * CAIDA * PIEZAS[codigo].cy, e, alto });
// Sin los islotes de los canales de Chile: con el borde de cada lámina se hacían una mancha
const sinIslotes = (d: string) => d.split(/(?=M)/).filter((q) => { const n = (q.match(/-?[\d.]+/g) ?? []).map(Number); const xs = n.filter((_, i) => i % 2 === 0); const ys = n.filter((_, i) => i % 2); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) > 900; }).join("");
const CONTORNO: Record<string, string> = Object.fromEntries(Object.keys(PIEZAS).map((c) => [c, c === "CHL" ? sinIslotes(PIEZAS[c].d) : PIEZAS[c].d]));
// Guyana, Surinam y la Guayana Francesa, sin las islas francesas del Caribe
const SIN_DATO = LISOS.slice(0, 3).map(sinIslotes);
type Vista = { x: number; y: number; e: number; alto: number };
const acostado = (v: Vista, sube: number) => `matrix(${v.e} 0 ${-0.22 * v.e} ${CAIDA * v.e} ${v.x} ${v.y - sube})`;
const Pila: React.FC<{ codigo: string; v: Vista; color: string; canto: string }> = ({ codigo, v, color, canto }) => {
  const d = CONTORNO[codigo];
  const crecio = PAISES.find((p) => p.codigo === codigo)!.crecio;
  const n = Math.round(crecio / PASO);
  if (n < 0) {
    const id = `hueco-${codigo}`;
    return (
      <g>
        <clipPath id={id}><path d={d} transform={acostado(v, 0)} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={d} transform={acostado(v, 0)} fill={canto} />
          {Array.from({ length: -n }, (_, i) => <path key={i} d={d} transform={acostado(v, -(i + 1) * v.alto)} fill={canto} stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
        </g>
      </g>
    );
  }
  return (
    <g strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => (
        <React.Fragment key={i}>
          <path d={d} transform={acostado(v, i * v.alto)} fill={canto} stroke={canto} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
          {[0.36, 0.68, 1].map((k) => <path key={k} d={d} transform={acostado(v, (i + k) * v.alto)} fill={color} />)}
        </React.Fragment>
      ))}
      <path d={d} transform={acostado(v, n * v.alto)} fill={color} stroke={canto} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </g>
  );
};
const DE_ATRAS = ["VEN", "COL", "ECU", "BRA", "PER", "BOL", "PRY", "CHL", "ARG", "URY"];
const MapaLaminas: React.FC<{ v: Vista }> = ({ v }) => (
  <g>
    {SIN_DATO.map((d, i) => <path key={i} d={d} transform={acostado(v, 0)} fill="#5f9fd2" stroke={TINTA} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
    {DE_ATRAS.map((c) => <Pila key={c} codigo={c} v={v} color={c === "ARG" ? SOL : CREMA} canto={TINTA} />)}
  </g>
);

// ─── Grabado ────────────────────────────────────────────────────────────────────────────────────────────────────
// Renglones ondulados de grosor variable, como en un billete. `carga` va de 0 a 1: cuánta tinta lleva
const renglones = (x: number, y: number, w: number, h: number, carga: number, sep: number) => {
  const partes: string[] = [];
  for (let y0 = y - 20; y0 < y + h + 20; y0 += sep) {
    const arriba: string[] = [];
    const abajo: string[] = [];
    for (let px = x - 6; px <= x + w + 6; px += 6) {
      const c = y0 + 7 * Math.sin(px / 38 + y0 / 61);
      const g = sep * (0.1 + 0.31 * carga * (0.62 + 0.38 * Math.sin(px / 47 - y0 / 33)));
      arriba.push(`${px.toFixed(0)} ${(c - g).toFixed(1)}`);
      abajo.unshift(`${px.toFixed(0)} ${(c + g).toFixed(1)}`);
    }
    partes.push(`M${arriba.join("L")}L${abajo.join("L")}Z`);
  }
  return partes.join("");
};
const cargaDe = (crecio: number) => Math.max(0, Math.min(1, crecio / PAISES[0].crecio));
const PaisGrabado: React.FC<{ codigo: string; color: string; fondo: string; x?: number; y?: number; e?: number; sep?: number }> = ({ codigo, color, fondo, x = 0, y = 0, e = 1, sep = 9 }) => {
  const p = PIEZAS[codigo];
  const crecio = PAISES.find((q) => q.codigo === codigo)!.crecio;
  const id = `grabado-${codigo}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <clipPath id={id}><path d={p.d} /></clipPath>
      <path d={p.d} fill={fondo} />
      <path clipPath={`url(#${id})`} d={renglones(p.x, p.y, p.w, p.h, cargaDe(crecio), sep / e)} fill={color} />
      <path d={p.d} fill="none" stroke={color} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );
};
// La guarda de un billete: una curva que vuelve sobre sí misma, repetida con un giro
const roseta = (r: number, k: number, hondo: number, fase: number) =>
  `M${Array.from({ length: 361 }, (_, i) => { const a = (i * Math.PI) / 180; const q = r * (1 - hondo + hondo * Math.cos(k * a + fase)); return `${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z`;
const Roseta: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth={1.6}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={roseta(r * (1 - i * 0.035), 12, 0.16, (i * Math.PI) / 7)} />)}
  </g>
);

// ─── Las tres portadas ──────────────────────────────────────────────────────────────────────────────────────────
const BAJADA = `PBI por persona, ${DESDE} a ${ULT}`;
const Portada: React.FC<{ dir: Dir }> = ({ dir }) => {
  if (dir === "laminas")
    return (
      <>
        <MapaLaminas v={{ x: 106, y: 688, e: 1.14, alto: 10 }} />
        <Letra x={62} y={338} t={80} fuente="cursiva">En 50 años, casi toda</Letra>
        <Letra x={60} y={502} t={158} ancho={700}>SUDAMÉRICA</Letra>
        <Letra x={60} y={652} t={158} ancho={620} color={CREMA}>CRECIÓ MÁS</Letra>
        <Letra x={62} y={734} t={80} fuente="cursiva">que la Argentina</Letra>
        <Letra x={905} y={1504} t={34} fuente="maquina" ancla="end">PBI por persona,</Letra>
        <Letra x={905} y={1548} t={34} fuente="maquina" ancla="end">{`${DESDE} a ${ULT}`}</Letra>
      </>
    );
  if (dir === "grabado")
    return (
      <>
        <g transform="translate(62 437) scale(0.765)">
          {SIN_DATO.map((d, i) => <path key={i} d={d} fill="none" stroke={AZUL} strokeWidth={2} />)}
          {PAISES.map((p) => <PaisGrabado key={p.codigo} codigo={p.codigo} sep={11} color={p.codigo === "ARG" ? "#c98500" : AZUL} fondo={p.codigo === "ARG" ? "#fbd163" : "#f2ecdb"} />)}
        </g>
        <Letra x={62} y={338} t={80} fuente="cursiva" color={AZUL}>En 50 años, casi toda</Letra>
        <Letra x={60} y={512} t={170} ancho={846} color={AZUL}>SUDAMÉRICA</Letra>
        <Letra x={60} y={664} t={158} ancho={620}>CRECIÓ MÁS</Letra>
        <Letra x={62} y={746} t={80} fuente="cursiva" color={AZUL}>que la Argentina</Letra>
        <Letra x={905} y={1504} t={34} fuente="maquina" ancla="end" color={AZUL}>PBI por persona,</Letra>
        <Letra x={905} y={1548} t={34} fuente="maquina" ancla="end" color={AZUL}>{`${DESDE} a ${ULT}`}</Letra>
      </>
    );
  const base = 1470;
  const w = 1080 / PAISES.length;
  return (
    <>
      {PAISES.map((p, i) => {
        const h = Math.abs(p.crecio) * 3.2;
        return <rect key={p.codigo} x={i * w} y={p.crecio < 0 ? base : base - h} width={w + 0.5} height={h} fill={p.crecio < 0 ? TINTA : p.codigo === "ARG" ? CELESTE : i % 2 ? "#fff7e4" : "#f3e5c8"} />;
      })}
      <rect x={0} y={base - 3} width={1080} height={6} fill={TINTA} />
      {PAISES.map((p, i) => <g key={p.codigo} transform={`translate(${(i + 0.5) * w + 14} ${base - 14}) rotate(-90)`}><Letra x={0} y={0} t={37}>{p.nombre.toUpperCase()}</Letra></g>)}
      <Letra x={62} y={338} t={84} fuente="cursiva" color={CREMA}>En 50 años, casi toda</Letra>
      <Letra x={58} y={528} t={188} ancho={850}>SUDAMÉRICA</Letra>
      <Letra x={58} y={706} t={188} ancho={740} color={CREMA}>CRECIÓ MÁS</Letra>
      <Letra x={62} y={792} t={84} fuente="cursiva" color={CREMA}>que la Argentina</Letra>
      <Letra x={64} y={846} t={34} fuente="maquina">{BAJADA}</Letra>
    </>
  );
};

// ─── Las barras ─────────────────────────────────────────────────────────────────────────────────────────────────
const Barras: React.FC<{ dir: Dir }> = ({ dir }) => {
  const x0 = 268;
  const px = 2.44;
  const y0 = 474;
  const paso = 101;
  const alto = dir === "afiche" ? 101 : 66;
  const tinta = dir === "grabado" ? AZUL : TINTA;
  return (
    <>
      <Letra x={62} y={352} t={72} fuente="cursiva" color={dir === "afiche" ? CREMA : tinta}>Cuánto creció</Letra>
      <Letra x={60} y={438} t={88} color={tinta}>EL PBI POR PERSONA</Letra>
      <Letra x={905} y={438} t={34} fuente="maquina" ancla="end" color={tinta}>{`${DESDE} a ${ULT}`}</Letra>
      {PAISES.map((p, i) => {
        const y = y0 + i * paso;
        const largo = Math.abs(p.crecio) * px;
        const x = p.crecio < 0 ? x0 - largo : x0;
        const arg = p.codigo === "ARG";
        const medio = y + alto / 2;
        const id = `barra-${dir}-${p.codigo}`;
        return (
          <g key={p.codigo}>
            {dir === "laminas" ? (
              // las mismas láminas del mapa, acostadas: una cada 10 puntos y la última, lo que sobra
              Array.from({ length: Math.ceil(Math.abs(p.crecio) / PASO) }, (_, k) => {
                const a = k * PASO * px;
                const b = Math.min(largo, (k + 1) * PASO * px);
                return <rect key={k} x={p.crecio < 0 ? x0 - b : x0 + a} y={y} width={b - a} height={alto} fill={p.crecio < 0 ? TINTA : arg ? SOL : CREMA} stroke={p.crecio < 0 ? CREMA : TINTA} strokeWidth={3} />;
              })
            ) : dir === "grabado" ? (
              <>
                <clipPath id={id}><rect x={x} y={y} width={largo} height={alto} /></clipPath>
                <rect x={x} y={y} width={largo} height={alto} fill={arg ? "#fbd163" : "#f2ecdb"} />
                <path clipPath={`url(#${id})`} d={renglones(x, y, largo, alto, p.crecio < 0 ? 1 : 0.35 + 0.65 * cargaDe(p.crecio), 9)} fill={arg ? "#c98500" : p.crecio < 0 ? TINTA : AZUL} />
                <rect x={x} y={y} width={largo} height={alto} fill="none" stroke={arg ? "#c98500" : p.crecio < 0 ? TINTA : AZUL} strokeWidth={3} />
              </>
            ) : (
              <rect x={x} y={y} width={largo} height={alto + 0.5} fill={p.crecio < 0 ? TINTA : arg ? CELESTE : i % 2 ? "#fff7e4" : "#f3e5c8"} />
            )}
            <Letra x={p.crecio < 0 ? x0 + 14 : x0 - 14} y={medio + 17} t={50} ancla={p.crecio < 0 ? "start" : "end"} color={tinta}>{p.nombre}</Letra>
            <Letra x={p.crecio < 0 ? x0 + 200 : x + largo + 14} y={medio + 25} t={74} color={tinta}>{entero(p.crecio)}</Letra>
          </g>
        );
      })}
      <rect x={x0 - 3} y={y0 - 14} width={6} height={paso * 10 + 6} fill={tinta} />
      {dir === "laminas" ? <Letra x={905} y={1430} t={40} ancla="end">{`1 lámina = ${pct(PASO)}`}</Letra> : null}
      <Letra x={64} y={1566} t={34} color={tinta}>{`Fuente: Maddison Project. Los diez países con datos, ${DESDE} a ${ULT}`}</Letra>
    </>
  );
};

// ─── El cierre ──────────────────────────────────────────────────────────────────────────────────────────────────
const Cierre: React.FC<{ dir: Dir }> = ({ dir }) => {
  const claro = dir === "grabado" ? "#f2ecdb" : TINTA;
  const [c, u] = [PIEZAS.CHL, PIEZAS.URY];
  return (
    <>
      {dir === "laminas" ? (
        <>
          <Pila codigo="CHL" v={vistaEn("CHL", 720, 1270, 1.3, 11)} color={CREMA} canto={TINTA} />
          <Pila codigo="URY" v={vistaEn("URY", 300, 1330, 4.2, 11)} color={CREMA} canto={TINTA} />
        </>
      ) : dir === "grabado" ? (
        <>
          <Roseta x={320} y={1150} r={262} color="#5f97cd" />
          <PaisGrabado codigo="CHL" color="#f2ecdb" fondo={AZUL} x={760 - c.cx * 1.05} y={1150 - c.cy * 1.05} e={1.05} />
          <PaisGrabado codigo="URY" color={SOL} fondo={AZUL} x={320 - u.cx * 3.4} y={1150 - u.cy * 3.4} e={3.4} />
        </>
      ) : (
        <>
          <path d={c.d} transform={`translate(${770 - c.cx * 1.05} ${1150 - c.cy * 1.05}) scale(1.05)`} fill={ROJO} />
          <path d={u.d} transform={`translate(${340 - u.cx * 5} ${1150 - u.cy * 5}) scale(5)`} fill={CREMA} />
        </>
      )}
      <Letra x={62} y={330} t={66} fuente="cursiva" color={claro}>Chile y Uruguay estaban</Letra>
      <Letra x={62} y={402} t={66} fuente="cursiva" color={claro}>atrás y hoy nos pasan.</Letra>
      <Letra x={58} y={600} t={190} ancho={846} color={claro}>¿QUÉ HICIERON</Letra>
      <Letra x={58} y={786} t={190} color={dir === "grabado" ? SOL : claro}>DISTINTO?</Letra>
      <Letra x={62} y={1572} t={70} color={claro}>{guion.cierre.leemos}</Letra>
    </>
  );
};

const textoDe = guion.cierre;
if (textoDe.antes !== "Chile y Uruguay estaban atrás y hoy nos pasan." || textoDe.pregunta !== "¿Qué hicieron distinto?") throw new Error("Cambió el cierre del guion");
if (guion.titulo !== "En 50 años, casi toda Sudamérica creció más que la Argentina") throw new Error("Cambió el título del guion");
if (n0(CRECIO) !== "50") throw new Error("Cambió lo que creció la Argentina");

export const Muestra: React.FC<{ dir: Dir; cuadro: Cuadro }> = ({ dir, cuadro }) => {
  const oscuro = dir === "grabado" && cuadro === "cierre";
  return (
    <AbsoluteFill style={{ backgroundColor: FONDO[dir][cuadro] }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {cuadro === "portada" ? <Portada dir={dir} /> : cuadro === "barras" ? <Barras dir={dir} /> : <Cierre dir={dir} />}
      </svg>
      <div style={{ position: "absolute", left: 62, top: 204 }}>
        <LogoDatina alto={58} color={oscuro ? "#f2ecdb" : TINTA} />
      </div>
    </AbsoluteFill>
  );
};
