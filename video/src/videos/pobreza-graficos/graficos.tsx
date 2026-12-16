// Los gráficos del video de la pobreza en medio siglo (pedidos del autor del 27 de diciembre de 2026: "volvé a lo clásico, enfocate
// en data vis", "nada 3D", "animado, con criterio, que quede lindo"): líneas, columnas y barras planas, y un mapa cuyos países se
// despegan y pasan a colgar de su barra. Cada uno recibe `t`, los segundos desde que empezó su escena, y los momentos en que pasa cada
// cosa. Las cifras salen de los JSON que escriben scripts/pobreza-pais-region.py y guion-voz-pobreza-graficos.mjs.
// La Argentina va siempre en amarillo, la región en celeste y cada país en su color tenue.
import React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { geoMercator } from "d3-geo";
import type { FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import mapaGeo from "../../datos/latinoamerica.json";
import guion from "../../datos/pobreza-graficos-voz.json";
import series from "../../datos/pobreza-region-series.json";
import { DATINA } from "../../estilo/datina";
import { n0 } from "../../estilo/textos";
import { Titulo, X } from "../reels/escuela";
import { CREMA, mono, saira } from "../salarios-collage/afiche";

export const SOL = DATINA.sol;
export const CLARO = "#9fd0f2";
const TINTA = "#15171b";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.65, 0, 0.2, 1); // arranca y frena: para lo que se mueve de un lugar a otro
const frena = Easing.bezier(0.16, 1, 0.3, 1); // entra rápido y se asienta: para lo que aparece
const rebota = Easing.bezier(0.3, 1.4, 0.5, 1); // se pasa un poco y vuelve
const pareja = (x: number) => x;
export const va = (t: number, desde: number, dura: number, e: (x: number) => number = suave) => interpolate(t, [desde, desde + dura], [0, 1], { ...tope, easing: e });
const entre = (a: number, b: number, q: number) => a + (b - a) * q;
const G = guion.pantalla;
const gruesa = { fontFamily: saira, fontWeight: 900 } as const;
const chica = { fontFamily: mono, fontWeight: 600 } as const;
const COLOR: Record<string, string> = {
  Argentina: SOL,
  Brasil: "#a9d2a2",
  Perú: "#efb0a6",
  Chile: "#e3937c",
  Uruguay: "#9fd0f2",
  Paraguay: "#e2bccb",
  Bolivia: "#c2d49a",
  Ecuador: "#92d6c8",
  Colombia: "#ecd0b0",
  Guatemala: "#a5cfd9",
  México: "#9ccbb0",
  Panamá: "#e9bfcf",
  "Costa Rica": "#d2c8b4",
  Venezuela: "#bdb7ab",
};
// ---------- la cámara: entra a un detalle, espera y retrocede. En cada paso, el punto `p` del gráfico queda en el lugar `s` de la pantalla,
// `k` veces más grande. Va adentro del SVG, así todo se dibuja nítido a cualquier tamaño. Los títulos y el pie no se mueven con ella
export type Paso = { en: number; dura: number; k: number; p: [number, number]; s: [number, number]; e?: (x: number) => number };
type Vista = { k: number; x: number; y: number };
const vista = ({ k, p, s }: Paso): Vista => ({ k, x: s[0] - k * p[0], y: s[1] - k * p[1] });
export const camara = (t: number, pasos: Paso[]): Vista =>
  pasos.slice(1).reduce((a, paso) => {
    const q = va(t, paso.en, paso.dura, paso.e);
    if (q <= 0) return a;
    const b = vista(paso);
    // el tamaño crece en proporción, no en suma, y el corrimiento lo sigue: hay un punto que queda quieto durante todo el movimiento
    const k = a.k * (b.k / a.k) ** q;
    const r = Math.abs(b.k - a.k) < 1e-4 ? q : (k - a.k) / (b.k - a.k);
    return { k, x: entre(a.x, b.x, r), y: entre(a.y, b.y, r) };
  }, vista(pasos[0]));
export const Camara = React.createContext<Vista>({ k: 1, x: 0, y: 0 });
const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { k, x, y } = React.useContext(Camara);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${k.toFixed(5)})`}>{children}</g>
    </svg>
  );
};
// un texto que entra subiendo apenas
const T: React.FC<{ x: number; y: number; q?: number; tam: number; color?: string; ancla?: "start" | "middle" | "end"; maquina?: boolean; children: React.ReactNode }> = ({ x, y, q = 1, tam, color = CREMA, ancla = "start", maquina, children }) =>
  q <= 0 ? null : (
    <text x={x} y={y + (1 - q) * 24} {...(maquina ? chica : gruesa)} fontSize={tam} fill={color} textAnchor={ancla} opacity={Math.min(1, q)}>
      {children}
    </text>
  );
// el punto que encabeza una línea: late mientras avanza
const Punta: React.FC<{ x: number; y: number; r: number; color: string; t: number }> = ({ x, y, r, color, t }) => (
  <>
    <circle cx={x} cy={y} r={r * (1.9 + 0.25 * Math.sin(t * 7))} fill={color} opacity={0.26} />
    <circle cx={x} cy={y} r={r} fill={color} stroke={CREMA} strokeWidth={r * 0.28} />
  </>
);

// ---------- 1. la portada, solo letra: la palabra tres veces, cada vez más fuerte. Está entera desde el primer cuadro, y cuando la voz la dice
// se encienden las tres, una detrás de la otra
const APAGADAS = ["#a3452f", "#c97a26", SOL];
export const Portada: React.FC<{ t: number; triplico: number }> = ({ t, triplico }) => {
  const it = (txt: string, tam: number) => ({ en: -1, txt, tam, color: CREMA });
  return (
    <Titulo
      t={t}
      y={284}
      renglones={[
        it("La Argentina", 104),
        // los espacios del final cambian el gastado de cada una: con el mismo texto saldrían iguales
        ...APAGADAS.map((c, i) => ({ en: -1, txt: "TRIPLICÓ" + " ".repeat(i), tam: 312, molde: true, late: triplico + i * 0.17, color: interpolateColors(t, [triplico + i * 0.17, triplico + i * 0.17 + 0.12], [c, SOL]) })),
        it("la cantidad de personas pobres", 63),
        it("en medio siglo", 92),
      ]}
    />
  );
};

// ---------- 2. los millones: dos columnas de cuadrados, uno por millón de habitantes. Cada hilera tiene cinco
const FILA = 5;
export const Millones: React.FC<{ t: number; m: { antes: number; pobres: number; hoy: number; hileras: number[]; habitantes: number; doble: number } }> = ({ t, m }) => {
  const [base, paso, lado] = [1408, 65, 57];
  const [xa, xb] = [X + 4, X + 480];
  const [habA, habB, pobA, pobB] = [G.poblacion_1974, G.poblacion_hoy, G.pobres_1974_max, G.hoy].map((v) => Math.round(v));
  const habDoble = Math.round(2 * G.poblacion_1974); // a cuántos habitantes habría que llegar para duplicar
  if (habDoble <= habB || habDoble % FILA > 3) throw new Error("La marca del doble ya no entra en la columna de hoy");
  if (pobA !== FILA || pobB !== FILA * 3) throw new Error("Las personas pobres ya no son una hilera en 1974 y tres hoy");
  const donde = (x: number, i: number) => [x + (i % FILA) * paso, base - (Math.floor(i / FILA) + 1) * paso];
  const vuelo = 0.6;
  // cuando ya se contaron, los cuadrados amarillos se juntan en un solo bloque
  const [junta74, juntaHoy] = [va(t, m.pobres + 0.5, 0.3), va(t, m.hileras[2] + vuelo + 0.3, 0.35)];
  const Bloque = (x: number, hileras: number, q: number, n: number) => {
    const [w, h] = [FILA * paso - (paso - lado), hileras * paso - (paso - lado)];
    return q > 0 ? (
      <g opacity={Math.min(1, q * 2)}>
        <rect x={x} y={base - paso * hileras} width={w} height={h} rx={11} fill={SOL} />
        {hileras > 1 ? (
          <>
            <T x={x + w / 2} y={base - paso * hileras + h / 2 + 34} tam={150} color={TINTA} ancla="middle" q={q}>
              {n0(n)}
            </T>
            <T x={x + w / 2} y={base - paso * hileras + h / 2 + 84} tam={54} color={TINTA} ancla="middle" q={q}>
              MILLONES
            </T>
          </>
        ) : (
          <T x={x + w / 2} y={base - paso * hileras + h / 2 + 18} tam={54} color={TINTA} ancla="middle" q={q}>
            {n0(n)} MILLONES
          </T>
        )}
      </g>
    ) : null;
  };
  const Cuadro = (x: number, y: number, color: string, o: number, k = 1) => <rect x={x + (lado * (1 - k)) / 2} y={y + (lado * (1 - k)) / 2} width={lado * k} height={lado * k} rx={11} fill={color} opacity={o} />;
  const centro = (FILA * paso - (paso - lado)) / 2;
  return (
    <Lienzo>
      {[
        { x: xa, n: habA, en: m.antes, dura: 0.7 },
        { x: xb, n: habB, en: m.hoy, dura: 1 },
      ].map((c) =>
        Array.from({ length: c.n }, (_, i) => {
          const q = va(t, c.en + (i / c.n) * c.dura, 0.34, rebota);
          const [x, y] = donde(c.x, i);
          return q > 0 ? <React.Fragment key={`${c.x}-${i}`}>{Cuadro(x, y - (1 - Math.min(1, q)) * 40, CREMA, 0.34 * Math.min(1, q * 1.5), q)}</React.Fragment> : null;
        }),
      )}
      {/* la hilera de 1974 se pinta */}
      {Array.from({ length: FILA }, (_, i) => {
        const q = va(t, m.pobres + i * 0.05, 0.3, rebota);
        const [x, y] = donde(xa, i);
        return q > 0 ? <React.Fragment key={i}>{Cuadro(x, y, SOL, 1, q)}</React.Fragment> : null;
      })}
      {Bloque(xa, 1, junta74, pobA)}
      {/* y salta tres veces a la columna de hoy, cuadrado por cuadrado */}
      {m.hileras.map((h, f) =>
        Array.from({ length: FILA }, (_, i) => {
          const en = h + (FILA - 1 - i) * 0.035;
          if (t < en) return null;
          const q = va(t, en, vuelo, Easing.bezier(0.45, 0, 0.35, 1));
          const [ax, ay] = donde(xa, i);
          const [bx, by] = donde(xb, f * FILA + i);
          const cae = va(t, en + vuelo, 0.3, pareja);
          return <React.Fragment key={`${h}-${i}`}>{Cuadro(entre(ax, bx, q), entre(ay, by, q) - Math.sin(Math.PI * q) * 190, SOL, 1, 1 + 0.16 * Math.sin(Math.PI * q) + 0.12 * Math.sin(Math.PI * cae))}</React.Fragment>;
        }),
      )}
      {[
        { x: xa, n: habA, en: m.habitantes, sale: m.antes, anio: "1974" },
        { x: xb, n: habB, en: m.habitantes + 0.15, sale: m.hoy, anio: "HOY" },
      ].map((c) => {
        const arriba = base - Math.ceil((c.n === habB ? habDoble : c.n) / FILA) * paso;
        return (
          <React.Fragment key={c.anio}>
            <T x={c.x} y={arriba - 52} tam={60} q={va(t, c.en, 0.4, frena)}>
              {n0(c.n)} MILLONES
            </T>
            <T x={c.x} y={arriba - 18} tam={28} maquina q={va(t, c.en + 0.05, 0.4, frena)}>
              de habitantes
            </T>
            <T x={c.x + centro} y={base + 54} tam={52} ancla="middle" q={va(t, c.sale + 0.1, 0.4, frena)}>
              {c.anio}
            </T>
          </React.Fragment>
        );
      })}
      {/* lo que faltaría para llegar al doble */}
      {Array.from({ length: habDoble - habB }, (_, i) => {
        const [x, y] = donde(xb, habB + i);
        return <rect key={i} x={x + 2} y={y + 2} width={lado - 4} height={lado - 4} rx={10} fill="none" stroke={CREMA} strokeWidth={3.5} strokeDasharray="9 7" opacity={va(t, m.doble + i * 0.06, 0.25)} />;
      })}
      <T x={donde(xb, habDoble - 1)[0] + paso + 6} y={donde(xb, habDoble - 1)[1] + 42} tam={38} q={va(t, m.doble + 0.3, 0.35, frena)}>
        EL DOBLE
      </T>
      {Bloque(xb, 3, juntaHoy, pobB)}
      <T x={(xa + centro * 2 + xb) / 2} y={base - 4} tam={96} color={SOL} ancla="middle" q={va(t, m.hileras[2] + vuelo + 0.45, 0.35, frena)}>
        ×{n0(G.hoy / G.pobres_1974_max)}
      </T>
    </Lienzo>
  );
};

// ---------- 3. las curvas: 1980 a hoy, con la cámara pegada a la punta, y el acercamiento al cruce
type Punto = number[];
const valorEn = (s: Punto[], a: number) => {
  const i = s.findIndex((p) => p[0] >= a);
  if (i <= 0) return s[i < 0 ? s.length - 1 : 0][1];
  const [p, q] = [s[i - 1], s[i]];
  return entre(p[1], q[1], (a - p[0]) / (q[0] - p[0]));
};
const CAJA = { izq: X + 66, der: 800, arr: 700, aba: 1416 };
const CERCA = [17, 36]; // la escala del eje cuando la cámara está sobre el cruce
// dónde queda, al final, el punto de la Argentina: ahí se zambulle la transición al mapa
export const PUNTO_ARGENTINA: [number, number] = [CAJA.der, CAJA.aba - ((series.argentina[series.argentina.length - 1][1] - CERCA[0]) / (CERCA[1] - CERCA[0])) * (CAJA.aba - CAJA.arr)];
export const Curvas: React.FC<{ t: number; m: { ejes: number; region: [number, number, number]; argentina: [number, number, number]; corre: number; dura: number; acerca: number } }> = ({ t, m }) => {
  const z = va(t, m.acerca, 1.3);
  const { izq, der, arr, aba } = CAJA;
  const hasta = entre(1980, 2025, va(t, m.corre, m.dura, Easing.bezier(0.4, 0, 0.35, 1)));
  // el eje arranca en 50 y la crisis de 2002 no entra: se estira para que quepa
  const estira = va(hasta, 2000.6, 2, suave);
  // mientras avanza, el eje de los años se abre desde la izquierda: la punta queda siempre cerca del borde derecho
  const abre = va(hasta, 1996, 29, Easing.bezier(0.3, 0, 0.5, 1));
  const [a0, a1] = [entre(1980, 2010.6, z), entre(2004, 2025, abre)];
  const [v0, v1] = [entre(0, CERCA[0], z), entre(entre(50, 66, estira), CERCA[1], z)];
  const x = (a: number) => izq + ((a - a0) / (a1 - a0)) * (der - izq);
  const y = (v: number) => aba - ((v - v0) / (v1 - v0)) * (aba - arr);
  const lineas = [
    { s: series.region, v80: G.region_1980, color: CLARO, nombre: "América Latina", en: m.region },
    { s: series.argentina, v80: G.argentina_1980, color: SOL, nombre: "Argentina", en: m.argentina },
  ];
  const valor = (l: (typeof lineas)[number], a: number) => (a > l.s[0][0] ? valorEn(l.s, a) : entre(l.v80, l.s[0][1], (a - 1980) / (l.s[0][0] - 1980)));
  const pico = series.argentina.reduce((a, b) => (b[1] > a[1] ? b : a));
  const lejos = 1 - va(t, m.acerca, 0.3);
  const cerca = va(t, m.acerca + 1.1, 0.45, frena);
  // la distancia entre las dos curvas, del color de la que va arriba
  const desdeA = Math.max(series.region[0][0], a0 - 1);
  const M = 160;
  const eje = hasta > desdeA ? Array.from({ length: M + 1 }, (_, i) => entre(desdeA, hasta, i / M)) : [];
  const franja = (arriba: Punto[], abajo: Punto[]) => {
    const alto = eje.map((a) => `${x(a).toFixed(1)} ${y(Math.max(valorEn(arriba, a), valorEn(abajo, a))).toFixed(1)}`);
    const bajo = [...eje].reverse().map((a) => `${x(a).toFixed(1)} ${y(valorEn(abajo, a)).toFixed(1)}`);
    return eje.length ? `M${alto.join("L")}L${bajo.join("L")}Z` : "";
  };
  return (
    <Lienzo>
      {/* el año que corre, enorme y apagado, detrás de las curvas */}
      <T x={der + 60} y={aba - 34} tam={300} ancla="end" q={0.16 * Math.min(va(t, m.corre, 0.3, pareja), 1 - va(t, m.acerca - 0.1, 0.4, pareja))}>
        {Math.floor(hasta + 1e-6)}
      </T>
      <defs>
        <clipPath id="marco-curvas">
          <rect x={izq - 30 * (1 - z)} y={arr - 80} width={der - izq + 70} height={aba - arr + 84} />
        </clipPath>
      </defs>
      {[0, 10, 20, 30, 40, 50, 60].map((v) =>
        y(v) > aba + 2 || y(v) < arr - 8 ? null : (
          <g key={v}>
            <line x1={izq} x2={entre(izq, der, va(t, m.ejes + v * 0.02, 0.7))} y1={y(v)} y2={y(v)} stroke={CREMA} strokeWidth={v ? 2 : 4} strokeDasharray={v ? "2 12" : undefined} strokeLinecap="round" opacity={v ? 0.5 : 0.9} />
            <T x={izq - 32} y={y(v) + 11} tam={31} ancla="end" maquina q={va(t, m.ejes + v * 0.02, 0.3, frena)}>
              {v}
            </T>
          </g>
        ),
      )}
      {[1980, 1990, 2000, 2010, 2015, 2020, 2025].map((a) => {
        const borde = Math.min(va(x(a), izq - 40, 40, pareja), 1 - va(x(a), der + 5, 30, pareja));
        return (
          <T key={a} x={x(a)} y={aba + 56} tam={40} ancla="middle" q={Math.min(va(t, m.ejes + 0.4 + (a - 1980) * 0.02, 0.35, frena), [2015, 2020].includes(a) ? Math.min(z, borde) : a === 2010 ? Math.min(1 - z, borde) : borde)}>
            {a}
          </T>
        );
      })}
      <g clipPath="url(#marco-curvas)">
        <path d={franja(series.region, series.argentina)} fill={CLARO} opacity={0.26} />
        <path d={franja(series.argentina, series.region)} fill={SOL} opacity={0.42} />
        {lineas.map((l) => {
          const [primero] = l.s;
          const finPunteado = Math.min(hasta, primero[0]);
          const vistos = l.s.filter((c) => c[0] < hasta);
          const puntos = hasta > primero[0] ? [...vistos, [hasta, valorEn(l.s, hasta)]] : [];
          const grueso = l.color === SOL ? 14 : 10;
          return (
            <g key={l.nombre}>
              <line x1={x(1980)} y1={y(l.v80)} x2={x(finPunteado)} y2={y(valor(l, finPunteado))} stroke={l.color} strokeWidth={9} strokeDasharray="0.1 20" strokeLinecap="round" opacity={hasta > 1980.2 ? 1 : 0} />
              {puntos.length ? <path d={`M${puntos.map((c) => `${x(c[0]).toFixed(1)} ${y(c[1]).toFixed(1)}`).join("L")}`} fill="none" stroke={l.color} strokeWidth={grueso} strokeLinejoin="round" strokeLinecap="round" /> : null}
              {z > 0 ? vistos.map((c) => <circle key={c[0]} cx={x(c[0])} cy={y(c[1])} r={grueso * 0.95 * z} fill={l.color} />) : null}
              <circle cx={x(1980)} cy={y(l.v80)} r={19 * va(t, l.en[0], 0.45, rebota) * lejos} fill={l.color} stroke={CREMA} strokeWidth={5 * va(t, l.en[0], 0.3) * lejos} />
            </g>
          );
        })}
      </g>
      {/* "4 de cada 10" y "1 de cada 10", contados: diez cuadrados al lado de cada punto. Se van cuando arrancan las curvas */}
      {lineas.map((l) => {
        const llenos = Math.round(l.v80 / 10);
        const arriba = y(l.v80) + (l.color === SOL ? -76 : 34);
        const seVan = 1 - va(t, m.corre - 0.2, 0.3);
        return seVan > 0
          ? Array.from({ length: 10 }, (_, i) => {
              const q = Math.min(va(t, l.en[1] - 0.35 + i * 0.03, 0.3, rebota), 1.2);
              const lleno = va(t, l.en[1] + 0.1 + i * 0.09, 0.25, rebota);
              const [cx, cy] = [izq + 22 + i * 43 + 18, arriba + 18];
              const Lado = (k: number, color: string, o: number) => <rect x={cx - 18 * k} y={cy - 18 * k} width={36 * k} height={36 * k} rx={7} fill={color} opacity={o * seVan} />;
              return q > 0 ? (
                <g key={`${l.nombre}-${i}`}>
                  {Lado(q, CREMA, 0.3)}
                  {i < llenos && lleno > 0 ? Lado(lleno, l.color, 1) : null}
                </g>
              ) : null;
            })
          : null;
      })}
      {hasta > 1980.1 ? lineas.map((l) => <Punta key={l.nombre} x={x(hasta)} y={y(valor(l, hasta))} r={l.color === SOL ? 20 : 16} color={l.color} t={t} />) : null}
      {lineas.map((l) => {
        const arg = l.color === SOL;
        const ultimo = l.s[l.s.length - 1][1];
        return (
          <React.Fragment key={l.nombre}>
            <T x={x(1980) + (arg ? 34 : -14)} y={y(l.v80) + (arg ? 66 : -84)} tam={68} color={l.color} q={Math.min(va(t, l.en[1], 0.35, frena), lejos)}>
              {n0(l.v80)}
            </T>
            <T x={x(1980) + (arg ? 114 : -14)} y={y(l.v80) + (arg ? 66 : -42)} tam={42} color={l.color} q={Math.min(va(t, l.en[0] + 0.1, 0.35, frena), lejos)}>
              {l.nombre}
            </T>
            <T x={der + 48} y={y(ultimo) + (arg ? entre(-10, 20, z) : entre(64, 36, z))} tam={80} color={l.color} q={va(t, l.en[2], 0.4, frena)}>
              {n0(ultimo)}
            </T>
            <T x={x(2011.2)} y={arg ? y(valorEn(series.argentina, 2012)) + 86 : y(valorEn(series.region, 2011)) - 48} tam={46} color={l.color} q={cerca}>
              {l.nombre}
            </T>
          </React.Fragment>
        );
      })}
      <T x={x(pico[0]) + 30} y={y(pico[1]) + 10} tam={48} color={SOL} q={Math.min(va(hasta, pico[0], 1.5, pareja), lejos)}>
        {n0(pico[1])}, crisis de {pico[0]}
      </T>
      {cerca > 0 ? (
        <g opacity={cerca}>
          <line x1={x(series.cruce)} x2={x(series.cruce)} y1={y(valorEn(series.argentina, series.cruce)) - 160 * cerca} y2={y(valorEn(series.argentina, series.cruce)) - 46} stroke={CREMA} strokeWidth={5} strokeLinecap="round" />
          <circle cx={x(series.cruce)} cy={y(valorEn(series.argentina, series.cruce)) + 4} r={44 * va(t, m.acerca + 1.1, 0.5, rebota)} fill="none" stroke={CREMA} strokeWidth={7} />
        </g>
      ) : null}
      <T x={x(series.cruce)} y={y(valorEn(series.argentina, series.cruce)) - 180} tam={52} ancla="middle" q={cerca}>
        SE CRUZAN EN {series.cruce}
      </T>
    </Lienzo>
  );
};

// ---------- 4. el mapa: cada país se despega y queda colgado de su barra, ocho para abajo y uno para arriba
const FC = mapaGeo as unknown as FeatureCollection<MultiPolygon | Polygon, { codigo: string }>;
const DEL_SUR = [...series.paises.map((p) => p.codigo), "VEN", "GUY", "SUR", "GUF"];
const SUR = FC.features.filter((f) => DEL_SUR.includes(f.properties.codigo));
const area = (r: Position[]) => Math.abs(r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0) / 2);
const partes = (g: MultiPolygon | Polygon) => (g.type === "Polygon" ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]));
const mayor = (rs: Position[][]) => rs.reduce((a, b) => (area(b) > area(a) ? b : a));
// el mapa se ajusta a la parte más grande de cada país: con las islas lejanas quedaría chico
const PROY = geoMercator().fitExtent([[X + 20, 640], [X + 830, 1440]], {
  type: "FeatureCollection",
  features: SUR.map((f) => ({ ...f, geometry: { type: "Polygon", coordinates: [mayor(partes(f.geometry))] } as Polygon })),
});
const PIEZAS = SUR.map((f) => {
  const rs = partes(f.geometry).map((r) => r.slice(0, -1).map((c) => PROY(c as [number, number]) as Position));
  const g = mayor(rs);
  const [xs, ys] = [g.map((c) => c[0]), g.map((c) => c[1])];
  const [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [cx, cy] = [(ax + bx) / 2, (ay + by) / 2];
  const trazo = (r: Position[]) => `M${r.map((c) => `${(c[0] - cx).toFixed(2)} ${(c[1] - cy).toFixed(2)}`).join("L")}Z`;
  // las islas chicas van aparte y sin borde: con él desaparecen (las Malvinas, por ejemplo)
  return { codigo: f.properties.codigo, d: rs.filter((r) => area(r) >= 900).map(trazo).join(""), islas: rs.filter((r) => area(r) < 900).map(trazo).join(""), cx, cy, w: bx - ax, h: by - ay };
});
const PASO = 94;
const CERO = 912;
const ALTO = 20; // píxeles por cada persona de 100
const CUELGA = [...series.paises]
  .map((p) => {
    const pieza = PIEZAS.find((c) => c.codigo === p.codigo);
    if (!pieza) throw new Error(`Falta ${p.nombre} en el mapa`);
    return { ...p, pieza, cambio: p.hoy - p.antes, sube: p.hoy > p.antes, chico: Math.min(84 / pieza.w, 108 / pieza.h) };
  })
  .sort((a, b) => a.cambio - b.cambio)
  .map((p, i) => ({ ...p, x: X + 54 + i * PASO }));
if (CUELGA.filter((p) => p.sube).map((p) => p.codigo).join() !== "ARG") throw new Error("La Argentina ya no es la única que subió");
// un punto bien adentro de la Argentina: la cámara arranca ahí, con la pantalla entera del mismo amarillo de las curvas
export const DENTRO_ARGENTINA = PROY([-65.2, -34.2]) as [number, number];
export const ARGENTINA_X = X + 54 + (series.paises.length - 1) * PASO;
export const CERO_BARRAS = CERO;
export const MapaBarras: React.FC<{ t: number; m: { aparece: number; viaja: number; caen: number; sube: number; vuelve: number }; fondo: string }> = ({ t, m, fondo }) => {
  const seVa = va(t, m.viaja, 0.4);
  const eje = va(t, m.viaja + 0.5, 0.7);
  const lista = CUELGA.map((c, i) => {
    const entra = va(t, m.aparece + (c.pieza.cy - 650) * 0.0008, 0.5, rebota);
    const sale = m.viaja + (c.sube ? 0.55 : i * 0.07);
    const q = va(t, sale, 0.95);
    const largo = va(t, c.sube ? m.sube : m.caen + i * 0.07, c.sube ? 0.8 : 0.75, rebota) * Math.abs(c.cambio) * ALTO;
    const media = (c.pieza.h * c.chico) / 2 + 9;
    const dice = va(t, (c.sube ? m.sube : m.caen + i * 0.07) + 0.5, 0.35, frena);
    return { ...c, entra, q, largo, media, y: CERO + (c.sube ? -1 : 1) * (largo + media), puesto: va(t, sale + 0.75, 0.35, frena), dice };
  });
  // cuando sube la Argentina, los demás se apagan un poco. Vuelven con la cámara
  const apaga = 1 - 0.55 * Math.min(va(t, m.sube - 0.2, 0.5), 1 - va(t, m.vuelve, 0.7));
  const tenue = (c: { sube: boolean }) => (c.sube ? 1 : apaga);
  // los que ya salieron van arriba, así ninguno pasa por debajo del mapa
  const orden = [...lista].sort((a, b) => a.q - b.q || a.pieza.cy - b.pieza.cy);
  return (
    <Lienzo>
      {PIEZAS.filter((c) => !CUELGA.some((d) => d.codigo === c.codigo)).map((c) => (
        <path key={c.codigo} d={c.d} transform={`translate(${c.cx} ${c.cy})`} fill={CREMA} fillOpacity={0.22} stroke={fondo} strokeWidth={4} strokeLinejoin="round" opacity={(1 - seVa) * va(t, m.aparece, 0.4)} />
      ))}
      {lista.map((c) => (c.largo > 1 ? <rect key={c.codigo} x={c.x - 32} y={c.sube ? CERO - c.largo : CERO} width={64} height={c.largo} rx={Math.min(12, c.largo / 2)} fill={COLOR[c.nombre]} opacity={tenue(c)} /> : null))}
      {orden.map((c) => {
        const k = entre(1, c.chico, c.q) * (0.8 + 0.2 * c.entra);
        // un arco y un balanceo: sale del mapa hacia arriba y se acomoda
        const salto = Math.sin(Math.PI * c.q);
        const cuelgue = c.dice > 0 ? 5 * Math.exp(-(t - (c.sube ? m.sube : m.caen)) * 1.6) * Math.sin(t * 9) : 0;
        return c.entra > 0 ? (
          <g key={c.codigo} transform={`translate(${entre(c.pieza.cx, c.x, c.q)} ${entre(c.pieza.cy, c.y, c.q) - salto * 90}) rotate(${salto * (c.x < c.pieza.cx ? -14 : 14) + cuelgue}) scale(${k})`} fill={COLOR[c.nombre]} opacity={Math.min(1, c.entra) * tenue(c)}>
            <path d={c.pieza.islas} />
            <path d={c.pieza.d} stroke={fondo} strokeWidth={(4 * (1 - c.q)) / k} strokeLinejoin="round" />
          </g>
        ) : null;
      })}
      <line x1={X + 4} x2={X + 4 + 850 * eje} y1={CERO} y2={CERO} stroke={CREMA} strokeWidth={eje > 0 ? 7 : 0} strokeLinecap="round" />
      {lista.map((c, i) => (
        <g key={c.codigo} opacity={tenue(c)}>
          {c.sube ? (
            <T x={c.x - 54} y={c.y - 2} tam={70} color={SOL} ancla="end" q={c.dice}>
              {c.nombre}
            </T>
          ) : (
            <T x={c.x + 4} y={CERO - (i % 2 ? 62 : 22)} tam={34} ancla="middle" q={c.puesto}>
              {c.nombre}
            </T>
          )}
          <T x={c.x} y={c.sube ? c.y - c.media - 14 : c.y + c.media + 44} tam={c.sube ? 96 : 52} color={COLOR[c.nombre]} ancla="middle" q={c.dice}>
            {c.sube ? "+" : "−"}
            {n0(Math.abs(c.cambio))}
          </T>
        </g>
      ))}
    </Lienzo>
  );
};

// ---------- 5. la pregunta: la curva de la Argentina hasta hoy, y lo que sigue sin dibujar
export const Sigue: React.FC<{ t: number; desde: number; dura: number }> = ({ t, desde, dura }) => {
  const [izq, der, arr, aba] = [X + 10, 640, 850, 1290];
  const hasta = entre(2000, 2025, va(t, desde, dura));
  const x = (a: number) => izq + ((a - 2000) / 25) * (der - izq);
  const y = (v: number) => aba - ((v - 10) / 55) * (aba - arr);
  const puntos = [...series.argentina.filter((c) => c[0] < hasta), [hasta, valorEn(series.argentina, hasta)]].map((c) => `${x(c[0]).toFixed(1)} ${y(c[1]).toFixed(1)}`).join("L");
  return (
    <Lienzo>
      <defs>
        <linearGradient id="g-sigue" x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={SOL} stopOpacity={0.5} />
          <stop offset="1" stopColor={SOL} stopOpacity={0.04} />
        </linearGradient>
      </defs>
      <path d={`M${x(2000)} ${aba}L${puntos}L${x(hasta)} ${aba}Z`} fill="url(#g-sigue)" />
      <path d={`M${puntos}`} fill="none" stroke={SOL} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <Punta x={x(hasta)} y={y(valorEn(series.argentina, hasta))} r={22} color={SOL} t={t} />
      {/* lo que puede venir: para arriba, igual o para abajo, sin elegir ninguno */}
      {[-120, -60, 0, 60, 120].map((dy, i) => {
        const q = va(t, desde + dura - 0.15 + Math.abs(i - 2) * 0.06, 0.6, frena);
        const [ax, ay] = [x(2025) + 40, y(valorEn(series.argentina, 2025))];
        return q > 0 ? <path key={dy} d={`M${ax} ${ay}Q${ax + 70 * q} ${ay + dy * 0.2 * q} ${ax + 140 * q} ${ay + dy * q}`} fill="none" stroke={CREMA} strokeWidth={8} strokeDasharray="0.1 19" strokeLinecap="round" opacity={0.8} /> : null;
      })}
      <T x={x(2025) + 196} y={y(valorEn(series.argentina, 2025)) + 62} tam={180} q={va(t, desde + dura + 0.1, 0.4, frena)}>
        ?
      </T>
    </Lienzo>
  );
};
