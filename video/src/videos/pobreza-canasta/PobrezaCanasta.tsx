// "¿Cuánta pobreza habría en otros países de la región si se midieran con la canasta argentina?" (guion del autor del 27 de
// diciembre de 2026). El formato es el de los últimos reels: un color por escena, la palabra que importa en la letra de
// molde gastada y papel rasgado. El objeto es la canasta de supermercado, y la medida, siempre la misma: diez figuras de
// papel son toda la población de un país, y las naranjas, las que no cubren la canasta. Después del giro, los 16
// países son tiras de papel ordenadas, y el largo de cada una es su pobreza.
// La voz manda: el texto lo escribe scripts/guion-voz-pobreza.mjs y cada renglón entra con su palabra. Ninguna cifra
// escrita a mano: salen de src/datos/pobreza-voz.json. Vertical 1080x1920, 30 cuadros por segundo, a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection, MultiPolygon } from "geojson";
import mapaGeo from "../../datos/latinoamerica.json";
import vozFrases from "../../datos/pobreza-frases.json"; // la voz elegida: node scripts/usar-voz.mjs pobreza grave-femenina
import guion from "../../datos/pobreza-voz.json";
import { CierreSol, DATINA, pesos } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import { cuadro, efectos, Filtros, Grano, mesTexto, Sonido } from "../collage/piezas";
import { armarVoz, NARANJA, posado, sacude } from "../reels/afiche-reel";
import { Cortes, Desliza, type Escena, Etiqueta, Firma, Materiales, Mesa, Pie, Pizarron, TeLeemos, Titulo, X } from "../reels/escuela";
import { Imprime, Papel, TituloPapel } from "../reels/papeles";
import { CREMA, Fondo, mono, saira } from "../salarios-collage/afiche";

const TINTA = "#15171b";
const SOL = DATINA.sol;
const CELESTE = "#459cd3";
const AZUL = "#1f5f9f";
const ARENA = "#cdbf9f";
const LADRILLO = "#a8482a";
const BORDO = "#93172f";
const VERDE = "#1d6a4e";
const AMARILLO = "#e8a90f";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- los datos, y que la pantalla diga lo mismo que la voz
const G = guion.pantalla;
const V = armarVoz(vozFrases, guion.frases, 0.2, 0.3, { aca: 0.15, linea: 0.25, paises: 0.3, giro: 0.35, antes: 0.26, puesto: 0.57, mejoraron: 0.97, leemos: 1.1 });
const { w, cifra, texto } = V;
const HOY = G.paises; // de menos a más pobreza en el último año
const ANTES = [...HOY].sort((a, b) => a.antes - b.antes);
const pais = (codigo: string) => {
  const p = HOY.find((x) => x.codigo === codigo);
  if (!p) throw new Error(`Falta el país ${codigo}`);
  return p;
};
const ARG = pais("ARG");
const VECINOS = ["PER", "BRA", "CHL", "URY"].map(pais); // en el orden de la voz
const BAJARON = HOY.filter((p) => p.antes - p.valor > 2);
const PASARON = HOY.filter((p) => p.antes > ARG.antes && p.valor < ARG.valor);
if (HOY.indexOf(ARG) + 1 !== G.puesto || ANTES.indexOf(ARG) + 1 !== G.puestoAntes) throw new Error("El puesto de la Argentina no es el de la voz");
if (BAJARON.length !== G.mejoraron || BAJARON.includes(ARG)) throw new Error("Los países que la bajaron no son los que cuenta la voz");
if (PASARON.map((p) => p.nombre).join() !== "Chile,Costa Rica" || !texto("puesto").includes("superados por Chile y Costa Rica")) throw new Error("Los que pasaron a la Argentina no son los de la voz");
if (pct(ARG.valor) !== cifra("aca") || `${n0(VECINOS[0].valor)}%` !== cifra("paises") || `${n0(VECINOS[1].valor)}%` !== cifra("paises", 2)) throw new Error("Las cifras de los países no son las de la voz");
for (const p of VECINOS.slice(2)) if (Math.abs(p.valor - 20) > 1.5) throw new Error(`${p.nombre} ya no está cerca del 20%`);
if (cifra("linea") !== String(G.linea) || cifra("antes") !== String(HOY.length)) throw new Error("La línea o la cantidad de países no son las de la voz");
const mayus = (s: string) => s.toLocaleUpperCase("es-AR");

// ---------- los tiempos: cada palabra, en segundos
const T = {
  otros: w("pregunta", "otros"),
  si: w("pregunta", "si"),
  canastaArg: w("pregunta", "la", 2),
  mide: w("aca", "que"),
  cifra: w("aca", cifra("aca")),
  poblacion: w("aca", "de") - 0.5, // un poco antes de la palabra, para que se alcance a leer
  no: w("aca", "no"),
  basica: w("aca", "la", 2),
  semestre: w("aca", "en"),
  ajustamos: w("linea", "ajustamos"),
  locales: w("linea", "por"),
  quince: w("linea", cifra("linea")),
  porDia: w("linea", "por", 2),
  estimamos: w("paises", "estimamos"),
  peru: w("paises", "Perú"),
  peruCifra: w("paises", cifra("paises")),
  brasil: w("paises", "Brasil"),
  brasilCifra: w("paises", cifra("paises", 2)),
  chile: w("paises", "Chile"),
  uruguay: w("paises", "Uruguay"),
  cerca: w("paises", "cerca"),
  noEs: w("giro", "no"),
  hoyFoto: w("giro", "de"),
  esLo: w("giro", "es", 2),
  desde: w("giro", String(G.anteriorAnio)),
  eramos: w("antes", "éramos"),
  conMenos: w("antes", "con"),
  caimos: w("puesto", "caímos"),
  cuarto: w("puesto", "cuarto"),
  superados: w("puesto", "superados"),
  pasaChile: w("puesto", "Chile"),
  pasaCosta: w("puesto", "Costa"),
  once: w("mejoraron", String(G.mejoraron)),
  lograron: w("mejoraron", "países"),
  masDe: w("mejoraron", "más"),
  yLa: w("mejoraron", "y"),
  noFinal: w("mejoraron", "no"),
  logro: w("comentarios", "logró"),
  laPobreza: w("comentarios", "la", 2),
  nosotros: w("comentarios", "y"),
  leemos: w("leemos", "Te"),
};
const FIN = V.finVoz + 1.9;
const A = 5 / 30; // cada escena corta un poco antes de su primera palabra

// ---------- las piezas
// la canasta: la imagen es de scripts/canasta-3d.py. `y`: dónde apoya
const PROPORCION = 865 / 1090;
const Canasta: React.FC<{ x: number; y: number; ancho: number; giro?: number }> = ({ x, y, ancho, giro = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y - ancho * PROPORCION, width: ancho, transform: `rotate(${giro}deg)`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "5%", bottom: -18, width: "90%", height: 46, borderRadius: "50%", backgroundColor: "rgba(0,0,0,.5)", filter: "blur(16px)" }} />
    <Img src={staticFile("collage/canasta/canasta.png")} style={{ position: "relative", width: ancho, display: "block" }} />
  </div>
);
const salto = (t: number, en: number) => (t < en ? 0 : Math.sin(Math.PI * Math.min(1, (t - en) / 0.42)));

// la gente: diez figuras son toda la población, y se pintan de naranja las que no cubren la canasta. La que queda a
// medias se pinta de abajo hacia arriba
const FIG = "M30 4a15 15 0 1 1 0 30a15 15 0 1 1 0-30ZM8 112L10 58Q12 40 30 40Q48 40 50 58L52 112Z";
const CELDA = 85;
const Fila: React.FC<{ t: number; pinta: number; valor: number; x?: number; y: number; alto: number; apagada?: string; id: string; en?: number }> = ({ t, pinta, valor, x = X, y, alto, apagada = "#f1e8d3", id, en = 0 }) => {
  const k = alto / 116;
  const n = (valor / 10) * interpolate(t, [pinta, pinta + 0.5], [0, 1], tope);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {Array.from({ length: 10 }, (_, i) => {
        if (en > 0 && t < en + i * 0.04) return null;
        const parte = Math.min(1, Math.max(0, n - i));
        return (
          <g key={i} transform={`translate(${(x + i * CELDA + (CELDA - 60 * k) / 2).toFixed(1)} ${y}) scale(${k.toFixed(3)})`} style={{ filter: "drop-shadow(0 5px 4px rgba(0,0,0,.35))" }}>
            <clipPath id={`${id}-${i}`}>
              <rect x={0} y={112 - 108 * parte} width={60} height={108 * parte + 2} />
            </clipPath>
            <path d={FIG} fill={apagada} />
            {parte > 0 ? <path d={FIG} fill={NARANJA} clipPath={`url(#${id}-${i})`} /> : null}
          </g>
        );
      })}
    </svg>
  );
};
const NOTA_FIGURAS = "Diez figuras son toda la población. En naranja, la que no cubre la canasta";
const REGION = `Cálculo de Datina con el Banco Mundial (PIP). Línea de ${G.linea} dólares por persona por día, PPA de 2021`;

// ---------- 1. la portada: la canasta, y la pregunta
const Pregunta = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <Mesa y={1500} />
    <Canasta x={190} y={1625 - 40 * salto(t, T.canastaArg)} ancho={690} giro={-1.5 - 2 * salto(t, T.canastaArg)} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: 0, txt: "¿Cuánta pobreza habría", tam: 82, color: CREMA },
        { en: 0, txt: "EN OTROS PAÍSES", tam: 235, color: CREMA, molde: true, late: T.otros },
        { en: 0, txt: "de la región si se midieran con", tam: 63, color: CREMA },
        { en: 0, txt: "LA CANASTA", tam: 270, color: SOL, molde: true, late: T.canastaArg },
        { en: 0, txt: "ARGENTINA?", tam: 215, color: SOL, molde: true, late: T.canastaArg + 0.4 },
      ]}
    />
  </>
);
// ---------- 2. la Argentina hoy: diez figuras
const Aca = (t: number) => (
  <>
    <Fondo color={VERDE} />
    <Fila id="aca" t={t} en={V.en.aca + 0.3} pinta={T.cifra + 0.1} valor={ARG.valor} y={1180} alto={156} />
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.aca, txt: "En las ciudades argentinas", tam: 74, color: CREMA },
        { en: T.mide, txt: "que mide el INDEC, el", tam: 74, color: CREMA },
        { en: T.cifra, txt: cifra("aca"), tam: 470, color: SOL, molde: true },
        { en: T.poblacion, txt: "de la población", tam: 132, color: CREMA },
      ]}
    />
    <Pie nota={NOTA_FIGURAS} fuente={G.fuenteIndec} />
  </>
);
// ---------- 3. qué es la canasta: el ticket, con lo que incluye y lo que cuesta
const FILAS = [...G.canasta.incluye, "y otros gastos"];
const LARGO_TICKET = 725;
const Basica = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Desliza t={t} en={T.no + 0.1} dx={900}>
      <Canasta x={478} y={1490} ancho={590} giro={2} />
    </Desliza>
    <Imprime t={t} en={T.basica - 0.2} dur={0.9} x={82} y={778} ancho={440} alto={LARGO_TICKET}>
      <Papel ancho={440} alto={LARGO_TICKET}>
        <div style={{ position: "relative", padding: "20px 26px" }}>
          <TituloPapel izq="CANASTA BÁSICA" tam={58} />
          <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 31, lineHeight: 1.46, marginTop: 12 }}>
            {FILAS.map((f) => (
              <div key={f}>{f}</div>
            ))}
          </div>
          <div style={{ marginTop: 14, borderTop: "5px solid #25262b", paddingTop: 10, fontFamily: saira, fontWeight: 900 }}>
            <div style={{ fontSize: 42, lineHeight: 1.1 }}>TOTAL</div>
            <div style={{ fontSize: 88, lineHeight: 1.05, whiteSpace: "nowrap" }}>{pesos(Math.round(G.canasta.hogar / 1000) * 1000)}</div>
            <div style={{ fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.35, marginTop: 6 }}>por mes, una familia de cuatro</div>
          </div>
        </div>
      </Papel>
    </Imprime>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: T.no, txt: "NO CUBRIÓ", tam: 285, color: BORDO, molde: true },
        { en: T.basica, txt: "la canasta básica total", tam: 88, color: TINTA },
        { en: T.semestre, txt: `en el primer semestre de ${G.anio}`, tam: 62, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota={`Precio del Gran Buenos Aires, ${mesTexto(G.canasta.periodo)}`} fuente={`INDEC (${G.anio})`} />
  </>
);
// ---------- 4. la misma canasta, en cada país
const PEGADAS: [number, number, number][] = [[84, 1062, -5], [650, 1052, 4], [106, 1300, 3], [600, 1345, -3]];
const Linea = (t: number) => (
  <>
    <Fondo color={ARENA} />
    <Mesa y={1420} />
    <Canasta x={215} y={1486} ancho={600} />
    {VECINOS.map((p, i) => (
      <Etiqueta key={p.codigo} t={t} en={T.ajustamos + 0.2 + i * 0.22} x={PEGADAS[i][0]} y={PEGADAS[i][1]} giro={PEGADAS[i][2]} tam={56} fondo={i % 2 ? SOL : CREMA}>{`EN ${mayus(p.nombre)}`}</Etiqueta>
    ))}
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.linea, txt: "Como cada país mide distinto,", tam: 66, color: TINTA },
        { en: T.ajustamos, txt: "AJUSTAMOS LA NUESTRA", tam: 205, color: AZUL, molde: true },
        { en: T.locales, txt: "por precios locales: unos", tam: 78, color: TINTA },
        { en: T.quince, txt: `${G.linea} DÓLARES`, tam: 270, color: LADRILLO, molde: true },
        { en: T.porDia, txt: "por día por persona", tam: 92, color: TINTA },
      ]}
    />
    <Pie arriba={1512} nota="Dólares ajustados por el poder de compra de cada país" fuente="PPA de 2021, Banco Mundial" />
  </>
);
// ---------- 5. la misma vara en cinco países: una fila de diez figuras cada uno, y la nuestra para comparar
const FILAS_PAIS = [
  { p: ARG, en: V.en.paises, pinta: V.en.paises },
  { p: VECINOS[0], en: T.peru, pinta: T.peruCifra },
  { p: VECINOS[1], en: T.brasil, pinta: T.brasilCifra },
  { p: VECINOS[2], en: T.chile, pinta: T.cerca },
  { p: VECINOS[3], en: T.uruguay, pinta: T.cerca + 0.15 },
];
const YP = 466;
const ALTO_FILA = 196;
const Paises = (t: number) => (
  <>
    <Fondo color={AZUL} />
    {FILAS_PAIS.map(({ p, en, pinta }, i) => (
      <Desliza key={p.codigo} t={t} en={i ? en - 0.05 : 0} dx={-1000}>
        <div style={{ position: "absolute", left: X, top: YP + i * ALTO_FILA, width: 850, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: saira, fontWeight: 900, fontSize: 56, lineHeight: 1, color: i ? CREMA : SOL }}>
          <span>{mayus(p.nombre)}</span>
          {t >= pinta ? <span style={{ fontSize: 76, display: "inline-block", transform: `scale(${1 + 0.35 * salto(t, pinta)})`, transformOrigin: "100% 60%" }}>{i ? `${n0(p.valor)}%` : pct(p.valor)}</span> : null}
        </div>
        <Fila id={p.codigo} t={t} pinta={i ? pinta : -1} valor={p.valor} y={YP + 72 + i * ALTO_FILA} alto={106} />
      </Desliza>
    ))}
    <Titulo
      t={t}
      y={285}
      renglones={[
        { en: V.en.paises, txt: "Con esa misma vara,", tam: 84, color: CREMA },
        { en: T.estimamos, txt: "estimamos que...", tam: 74, color: CREMA },
      ]}
    />
    <Pie nota={NOTA_FIGURAS} fuente={`${REGION}. Estimaciones para ${G.anio}. Argentina: INDEC`} />
  </>
);
// ---------- 6. el giro: la foto de hoy se va, y queda el año
const Giro = (t: number) => {
  const se = interpolate(t, [T.esLo - 0.1, T.esLo + 0.35], [0, 1], { ...tope, easing: Easing.in(Easing.quad) });
  return (
    <>
      <Fondo color={TINTA} />
      <Desliza t={t} en={T.noEs - 0.1} dy={1200}>
        <div style={{ position: "absolute", left: 215, top: 790, width: 600, height: 690, backgroundColor: "#f8f5ec", transform: `translate(${se * 1100}px, ${se * 260}px) rotate(${4 + se * 40}deg)`, boxShadow: "0 22px 34px rgba(0,0,0,.6)" }}>
          <div style={{ position: "absolute", left: 34, top: 34, width: 532, height: 520, overflow: "hidden", backgroundColor: CELESTE }}>
            <Canasta x={26} y={478} ancho={480} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 572, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 84, lineHeight: 1, color: TINTA }}>{G.anio}</div>
        </div>
      </Desliza>
      <Titulo
        t={t}
        y={300}
        renglones={[
          { en: V.en.giro, txt: "Ahora, lo más fuerte", tam: 94, color: CREMA },
          { en: T.noEs, txt: "NO ES LA FOTO", tam: 260, color: CREMA, molde: true },
          { en: T.hoyFoto, txt: "de hoy:", tam: 94, color: CREMA },
        ]}
      />
      <Titulo
        t={t}
        y={850}
        renglones={[
          { en: T.esLo + 0.15, txt: "es lo que pasó desde", tam: 94, color: CREMA },
          { en: T.desde, txt: `${G.anteriorAnio}`, tam: 520, color: SOL, molde: true },
        ]}
      />
    </>
  );
};
// ---------- 7 y 8. los 16 países: una tira de papel cada uno, y el largo es su pobreza. Las mismas tiras se reordenan
const PASO = 45;
const Y0 = 716;
const PT = 8.55; // píxeles por punto porcentual
const Tiras: React.FC<{ t: number; mueve: number; entra?: number; marca?: Record<string, number> }> = ({ t, mueve, entra, marca = {} }) => (
  <>
    {HOY.map((p) => {
      const i0 = ANTES.indexOf(p);
      const i1 = HOY.indexOf(p);
      const q = interpolate(t, [mueve, mueve + 0.75], [0, 1], { ...tope, easing: Easing.inOut(Easing.cubic) });
      const y = Y0 + (i0 + (i1 - i0) * q) * PASO;
      const ancho = (p.antes + (p.valor - p.antes) * q) * PT;
      const v = q < 0.5 ? p.antes : p.valor;
      const esArg = p === ARG;
      const resalta = marca[p.codigo] !== undefined && t >= marca[p.codigo];
      const tono = esArg ? SOL : resalta ? CELESTE : undefined;
      return (
        <Desliza key={p.codigo} t={t} en={entra === undefined ? 0 : entra + i0 * 0.05} dx={-900} dur={0.35}>
          <div style={{ position: "absolute", left: X, top: y, zIndex: esArg ? 2 : 1, height: PASO - 6, display: "flex", alignItems: "center", fontFamily: saira, fontWeight: 900, fontSize: 32, lineHeight: 1, whiteSpace: "nowrap" }}>
            <span style={{ width: 46, color: esArg ? SOL : CREMA, textAlign: "right", marginRight: 12 }}>{(q < 0.5 ? i0 : i1) + 1}</span>
            <div style={{ position: "relative", width: ancho, height: PASO - 6, filter: "drop-shadow(0 5px 4px rgba(0,0,0,.35))" }}>
              <Img src={staticFile("collage/recibo/papel.jpg")} style={{ position: "absolute", left: 0, top: 0, width: ancho, height: PASO - 6, objectFit: "cover" }} />
              {tono ? <div style={{ position: "absolute", inset: 0, backgroundColor: tono }} /> : null}
              <span style={{ position: "absolute", left: 12, top: 3, color: TINTA }}>{p.nombre}</span>
            </div>
            <span style={{ marginLeft: 12, color: esArg ? SOL : CREMA }}>{pct(v)}</span>
          </div>
        </Desliza>
      );
    })}
  </>
);
const NOTA_TIRAS = "El largo de cada tira es la población que no cubre la canasta";
const AnioGrande: React.FC<{ t: number; en: number; anio: number; color: string }> = ({ t, en, anio, color }) => (
  <Titulo t={t} y={732} renglones={[{ en, txt: `${anio}`, tam: 190, color, molde: true, ancho: 300, x: 622 }]} />
);
const Antes = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Tiras t={t} mueve={1e6} entra={V.en.antes + 0.15} />
    <Titulo
      t={t}
      y={285}
      renglones={[
        { en: V.en.antes, txt: `Ese año, de ${HOY.length} países,`, tam: 88, color: CREMA },
        { en: T.eramos, txt: "ÉRAMOS EL SEGUNDO", tam: 200, color: SOL, molde: true },
        { en: T.conMenos, txt: "con menos pobreza", tam: 88, color: CREMA },
      ]}
    />
    <AnioGrande t={t} en={V.en.antes + 0.3} anio={G.anteriorAnio} color={CREMA} />
    <Pie nota={NOTA_TIRAS} fuente={REGION} />
  </>
);
const Puesto = (t: number) => (
  <>
    <Fondo color={VERDE} />
    <Tiras t={t} mueve={T.caimos} marca={{ CHL: T.pasaChile, CRI: T.pasaCosta }} />
    <Titulo
      t={t}
      y={285}
      renglones={[
        { en: V.en.puesto, txt: "Hoy caímos al", tam: 88, color: CREMA },
        { en: T.cuarto, txt: "CUARTO LUGAR,", tam: 225, color: SOL, molde: true },
        { en: T.superados, txt: "superados por Chile y Costa Rica", tam: 60, color: CREMA },
      ]}
    />
    {t < T.caimos + 0.35 ? <AnioGrande t={t} en={0} anio={G.anteriorAnio} color={CREMA} /> : <AnioGrande t={t} en={T.caimos + 0.35} anio={G.anio} color={SOL} />}
    <Pie nota={NOTA_TIRAS} fuente={`${REGION}. Estimaciones para ${G.anio}. Argentina: INDEC`} />
  </>
);
// ---------- 9. los que la bajaron: el mapa en el pizarrón, de norte a sur
const FC = mapaGeo as unknown as FeatureCollection<MultiPolygon, { codigo: string }>;
const CAJA: [[number, number], [number, number]] = [[62, 712], [944, 1452]];
const PROYECCION = geoMercator().fitExtent(CAJA, FC);
const TRAZO = geoPath(PROYECCION);
const FORMAS = FC.features.map((f) => ({ codigo: f.properties.codigo, d: TRAZO(f) ?? "", c: TRAZO.centroid(f) }));
for (const p of HOY) if (!FORMAS.some((f) => f.codigo === p.codigo)) throw new Error(`${p.nombre} no está en el mapa`);
const NS = [...BAJARON].sort((a, b) => FORMAS.find((f) => f.codigo === a.codigo)!.c[1] - FORMAS.find((f) => f.codigo === b.codigo)!.c[1]);
const PINTA = (i: number) => T.once + (i * (T.masDe + 0.2 - T.once)) / NS.length;
const Mejoraron = (t: number) => (
  <>
    <Pizarron />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {FORMAS.map((f) => {
        const i = NS.findIndex((p) => p.codigo === f.codigo);
        const si = i >= 0 && t >= PINTA(i);
        const dato = HOY.some((p) => p.codigo === f.codigo);
        const fill = si ? SOL : f.codigo === "ARG" ? CELESTE : dato ? "rgba(246,238,219,.34)" : "none";
        return <path key={f.codigo} d={f.d} fill={fill} stroke={CREMA} strokeWidth={dato ? 2.6 : 1.4} strokeDasharray={dato ? undefined : "5 5"} strokeLinejoin="round" opacity={dato ? 0.97 : 0.55} />;
      })}
    </svg>
    {NS.map((p, i) => (
      <Desliza key={p.codigo} t={t} en={PINTA(i)} dx={-120} dur={0.25}>
        <div style={{ position: "absolute", left: X, top: 950 + i * 44, fontFamily: saira, fontWeight: 800, fontSize: 40, lineHeight: 1, color: SOL }}>{p.nombre}</div>
      </Desliza>
    ))}
    <Titulo
      t={t}
      y={285}
      renglones={[
        { en: V.en.mejoraron, txt: "En este tiempo,", tam: 78, color: CREMA },
        { en: T.once, txt: `${G.mejoraron} DE LOS OTROS ${HOY.length - 1}`, tam: 215, color: SOL, molde: true },
        { en: T.lograron, txt: "países lograron bajarla", tam: 72, color: CREMA },
        { en: T.masDe, txt: "más de dos puntos...", tam: 72, color: CREMA },
      ]}
    />
    <Pie nota={`En amarillo, los que la bajaron de ${G.anteriorAnio} a ${G.anio}. Punteados, sin dato`} fuente={`${REGION}. Estimaciones para ${G.anio}`} />
  </>
);
// ---------- 10. y la Argentina no
const No = (t: number) => (
  <>
    <Fondo color={TINTA} />
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: T.yLa, txt: "y la Argentina", tam: 122, color: CREMA },
        { en: T.noFinal, txt: "NO.", tam: 600, color: SOL, molde: true, ancho: 780 },
      ]}
    />
    {[
      { a: G.anteriorAnio, v: ARG.antes, y: 1000 },
      { a: G.anio, v: ARG.valor, y: 1235 },
    ].map((r) => (
      <React.Fragment key={r.a}>
        <div style={{ position: "absolute", left: X, top: r.y, width: 850, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: saira, fontWeight: 900, fontSize: 62, lineHeight: 1, color: CREMA }}>
          <span>{r.a}</span>
          <span>{pct(r.v)}</span>
        </div>
        <Fila id={`no${r.a}`} t={t} pinta={-1} valor={r.v} y={r.y + 72} alto={118} />
      </React.Fragment>
    ))}
    <Pie nota={NOTA_FIGURAS} fuente={`Banco Mundial (PIP) para ${G.anteriorAnio} e INDEC para ${G.anio}`} />
  </>
);
// ---------- 11. la pregunta para los comentarios
const Comentarios = (t: number) => (
  <>
    <Fondo color={AMARILLO} />
    <Mesa y={1560} />
    <Desliza t={t} en={V.en.comentarios + 0.1} dy={900}>
      <Canasta x={165} y={1660} ancho={740} />
    </Desliza>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.comentarios, txt: "¿Por qué creés que la región", tam: 72, color: TINTA },
        { en: T.logro, txt: "LOGRÓ BAJAR", tam: 270, color: AZUL, molde: true },
        { en: T.laPobreza, txt: "la pobreza", tam: 120, color: TINTA },
        { en: T.nosotros, txt: "Y NOSOTROS NO?", tam: 245, color: BORDO, molde: true },
      ]}
    />
    <TeLeemos t={t} en={T.leemos} y={1335} />
  </>
);

const ESCENAS: Escena[] = [
  { id: "pregunta", desde: 0, entra: "golpe", ver: Pregunta },
  { id: "aca", desde: V.en.aca - A, entra: "hoja", ver: Aca },
  { id: "basica", desde: T.no - 0.1, entra: "golpe", ver: Basica },
  { id: "linea", desde: V.en.linea - A, entra: "hoja", ver: Linea },
  { id: "paises", desde: V.en.paises - A, entra: "golpe", ver: Paises },
  { id: "giro", desde: V.en.giro - A, entra: "hoja", ver: Giro },
  { id: "antes", desde: V.en.antes - A, entra: "golpe", ver: Antes },
  { id: "puesto", desde: V.en.puesto - A, entra: "golpe", ver: Puesto },
  { id: "mejoraron", desde: V.en.mejoraron - A, entra: "hoja", ver: Mejoraron },
  { id: "no", desde: T.yLa - 0.1, entra: "golpe", ver: No },
  { id: "comentarios", desde: V.en.comentarios - A, entra: "hoja", ver: Comentarios },
];
const CIERRE = V.en.datina - 0.1;
const OSCURA = new Set(["basica", "linea", "comentarios"]); // firma en tinta
const cortos: string[] = [];
// cada rótulo, entero a la vista 1,2 s antes de su corte (0,25 s tarda en clavarse)
for (const [id, en, que] of [
  ["aca", T.poblacion, "de la población"],
  ["basica", Math.max(T.semestre, T.basica + 0.7), "el ticket"],
  ["linea", T.porDia, "por día por persona"],
  ["paises", T.cerca + 0.15, "Uruguay"],
  ["giro", T.desde, "el año"],
  ["antes", T.conMenos, "con menos pobreza"],
  ["puesto", T.pasaCosta, "Costa Rica"],
  ["mejoraron", PINTA(NS.length - 1), "el último país"],
  ["no", T.noFinal, "no"],
  ["comentarios", T.leemos + 0.17, "Te leemos"],
] as [string, number, string][]) {
  const i = ESCENAS.findIndex((e) => e.id === id);
  const hasta = i + 1 < ESCENAS.length ? ESCENAS[i + 1].desde : CIERRE + 0.4;
  if (hasta - en - 0.25 < 1.2 - 1e-6) cortos.push(`"${que}" se ve ${(hasta - en - 0.25).toFixed(2)} s antes del corte de ${id}`);
}
if (cortos.length) throw new Error(cortos.join(". "));

// ---------- el sonido
const MOLDES = [T.otros, T.canastaArg, T.cifra, T.no, T.ajustamos, T.quince, T.noEs, T.desde, T.eramos, T.cuarto, T.once, T.logro, T.nosotros];
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  ESCENAS.slice(1).forEach((s) => (s.entra === "hoja" ? papel(s.desde - 0.2, 0.6) : pon("whoosh-camara", s.desde - 0.1, 0.16)));
  MOLDES.forEach((s) => pon("caja-golpe", s, 0.42));
  pon("sello", T.noFinal, 0.8);
  for (const s of [T.peruCifra, T.brasilCifra, T.cerca, T.cerca + 0.15, T.pasaChile, T.pasaCosta, T.leemos]) pon("tick-dato", s, 0.6);
  VECINOS.forEach((_, i) => pon("tick-dato", T.ajustamos + 0.2 + i * 0.22, 0.4));
  for (let s = T.basica - 0.2; s < T.basica + 0.7; s += 1 / 12) pon("tecla", s, 0.22); // la impresora
  papel(T.esLo - 0.3, 0.6);
  papel(T.caimos - 0.1, 0.7);
  NS.forEach((_, i) => pon("tecla", PINTA(i), 0.4));
  return e;
})();
const GOLPES = [{ en: T.cifra, fuerza: 0.7 }, { en: T.no, fuerza: 0.5 }, { en: T.quince, fuerza: 0.4 }, { en: T.desde, fuerza: 0.9 }, { en: T.cuarto, fuerza: 0.6 }, { en: T.noFinal, fuerza: 1.2 }];
export const DURACION_POBREZA_CANASTA = cuadro(FIN);
export const marcasPobrezaCanasta = { escenas: ESCENAS.map((e) => cuadro(e.desde)), cierre: cuadro(CIERRE) };

export const PobrezaCanasta: React.FC = () => {
  const f = useCurrentFrame();
  const t = posado(f) / 30;
  const id = ESCENAS.reduce((k, e) => (f / 30 >= e.desde + 0.15 ? e.id : k), ESCENAS[0].id);
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Filtros />
      <Materiales />
      <Cortes f={f} escenas={ESCENAS} fin={CIERRE + 1.6} sacudida={sacude(f, GOLPES)} />
      {t < CIERRE ? <Firma t={t} color={OSCURA.has(id) ? TINTA : CREMA} /> : null}
      <Sequence from={cuadro(CIERRE)} layout="none">
        <CierreSol sinDireccion />
      </Sequence>
      <Grano />
      <Sonido voz={vozFrases} en={V.en} efectos={EFECTOS} musica={{ archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 }} himno={V.en.datina - 1.5} cierre={V.en.datina + 0.5} />
    </AbsoluteFill>
  );
};
