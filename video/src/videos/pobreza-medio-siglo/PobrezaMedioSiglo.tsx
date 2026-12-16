// "¿Cuántas personas pobres más hay en la Argentina que hace medio siglo?" (guion aprobado por el autor el 27 de diciembre de
// 2026). El formato es el de los últimos reels: un color por escena, la palabra que importa en la letra de molde gastada y
// papel rasgado. El objeto es la figura de papel: vale un millón de personas, y las naranjas son las pobres. Cambia de medida
// una sola vez, con la región (diez figuras son toda la población), y el pie lo dice. El cruce de la región y la Argentina va
// en el pizarrón, con dos líneas de puntos: son dos momentos, no el camino.
// La voz manda: el texto lo escribe scripts/guion-voz-pobreza-medio-siglo.mjs y cada renglón entra con su palabra. Ninguna
// cifra escrita a mano. Vertical 1080x1920, 30 cuadros por segundo, a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection, MultiPolygon } from "geojson";
import mapaGeo from "../../datos/latinoamerica.json";
import vozFrases from "../../datos/pobreza-medio-siglo-frases.json"; // node scripts/usar-voz.mjs pobreza-medio-siglo grave-femenina
import guion from "../../datos/pobreza-medio-siglo-voz.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { n0 } from "../../estilo/textos";
import { cuadro, efectos, Filtros, Grano, Sonido } from "../collage/piezas";
import { armarVoz, NARANJA, posado, sacude } from "../reels/afiche-reel";
import { Cortes, Desliza, type Escena, Firma, Materiales, Mesa, Pie, Pizarron, TeLeemos, Titulo, X } from "../reels/escuela";
import { CREMA, Fondo, saira } from "../salarios-collage/afiche";

const TINTA = "#15171b";
const SOL = DATINA.sol;
const CELESTE = "#459cd3";
const AZUL = "#1f5f9f";
const ARENA = "#cdbf9f";
const BORDO = "#93172f";
const VERDE = "#1d6a4e";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- los datos, y que la pantalla diga lo mismo que la voz
const G = guion.pantalla;
const V = armarVoz(vozFrases, guion.frases, 0.2, 0.3, { entonces: 0.4, hoy: 0.75, region: 0.55, cruce: 0.7, ocho: 0.95, leemos: 1.1 });
const { w, texto } = V;
const ENTONCES = Math.round(G.pobres_1974_max);
const HOY = Math.round(G.hoy);
const HAB_ENTONCES = Math.round(G.poblacion_1974);
const HAB_HOY = Math.round(G.poblacion_hoy);
const EN_PALABRAS: Record<number, string> = { 1: "una", 4: "cuatro", 5: "cinco", 10: "diez", 15: "quince" };
const dice = (id: string, que: string) => {
  if (!texto(id).includes(que)) throw new Error(`La frase "${id}" ya no dice "${que}": revisar la pantalla`);
};
const REGION_10 = Math.round(G.region_1980 / 10);
const ARG_10 = Math.round(G.argentina_1980 / 10);
dice("entonces", `${EN_PALABRAS[ENTONCES]} millones`);
dice("hoy", `${EN_PALABRAS[HOY]} millones`);
dice("hoy", "El triple");
dice("region", `${EN_PALABRAS[REGION_10]} de cada diez`);
dice("region", `${EN_PALABRAS[ARG_10]} de cada diez`);
dice("ocho", "más de diez millones de personas pobres menos");
dice("ocho", "más de dos millones más");
if (HOY !== 3 * ENTONCES) throw new Error("Las figuras ya no forman tres filas iguales: revisar la escena de hoy");
if (HAB_HOY >= 2 * HAB_ENTONCES) throw new Error("La población ya se duplicó");
const MENOS = 10;
const MAS = 2;
if (-G.ocho_desde_2012 < MENOS || G.argentina_desde_2011 < MAS) throw new Error("Los millones de los países no son los de la voz");
const [, ANIO_HOY] = G.periodoHoy.split("S");

// ---------- los tiempos: cada palabra, en segundos
const T = {
  pobres: w("pregunta", "personas"),
  medio: w("pregunta", "medio"),
  mucho: w("entonces", "como"),
  unos: w("entonces", "unos"),
  cinco: w("entonces", "cinco"),
  segun: w("entonces", "según"),
  quince: w("hoy", "quince"),
  triple: w("hoy", "El"),
  yLa: w("hoy", "y"),
  poblacion: w("hoy", "población"),
  duplicarse: w("hoy", "a"),
  en1980: w("region", "1980") - 0.2,
  cuatro: w("region", "cuatro"),
  enLa: w("region", "la"),
  una: w("region", "una"),
  lasDos: w("cruce", "las"),
  mismo: w("cruce", "al"),
  deCada: w("cruce", "una"),
  region2: w("cruce", "La"),
  bajando: w("cruce", "bajando"),
  nosotros: w("cruce", "Nosotros"),
  subiendo: w("cruce", "subiendo"),
  ochoP: w("ocho", "ocho"),
  deSud: w("ocho", "de"),
  diez: w("ocho", "diez"),
  dePers: w("ocho", "personas") - 0.15,
  menos: w("ocho", "menos"),
  laArg: w("ocho", "La"),
  dos: w("ocho", "dos"),
  mas: w("ocho", "más", 3),
  hace: w("comentarios", "hace"),
  para: w("comentarios", "para"),
  bajarla: w("comentarios", "a"),
  leemos: w("leemos", "Te"),
};
const FIN = V.finVoz + 1.9;
const A = 5 / 30; // cada escena corta un poco antes de su primera palabra

// ---------- la figura de papel: recortada, con su borde claro y su sombra
const FIG = "M30 4a15 15 0 1 1 0 30a15 15 0 1 1 0-30ZM8 112L10 58Q12 40 30 40Q48 40 50 58L52 112Z";
const PAPEL = "#efe6d0";
type Fig = { x: number; y: number; alto: number; en?: number; fill?: string; parte?: number; seVa?: number; giro?: number };
const Figuras: React.FC<{ t: number; id: string; figs: Fig[]; borde?: number }> = ({ t, id, figs, borde = 5 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {figs.map((g, i) => {
      const en = g.en ?? 0;
      if (en > 0 && t < en) return null;
      const p = en > 0 ? Math.min(1, (t - en) / 0.3) : 1;
      const cae = (1 - Easing.out(Easing.back(1.1))(p)) * -420; // cae y se asienta
      const k = g.alto / 116;
      const sale = g.seVa !== undefined && t >= g.seVa ? Easing.in(Easing.quad)(Math.min(1, (t - g.seVa) / 0.4)) : 0;
      const parte = g.parte ?? 1;
      return (
        <React.Fragment key={i}>
          {sale > 0 ? <path d={FIG} transform={`translate(${g.x} ${g.y}) scale(${k})`} fill="none" stroke={CREMA} strokeWidth={3.5 / k} strokeDasharray={`${9 / k} ${8 / k}`} opacity={0.85} /> : null}
          {sale < 1 ? (
            <g transform={`translate(${g.x + sale * 260} ${g.y + cae - sale * 340}) rotate(${(g.giro ?? 0) + sale * 50} ${30 * k} ${112 * k}) scale(${k})`} opacity={1 - sale} style={{ filter: "drop-shadow(0 7px 6px rgba(0,0,0,.38))" }}>
              <path d={FIG} fill={PAPEL} stroke={CREMA} strokeWidth={(2 * borde) / k} strokeLinejoin="round" />
              {parte > 0 ? (
                <>
                  <clipPath id={`${id}-${i}`}>
                    <rect x={0} y={112 - 108 * parte} width={60} height={108 * parte + 2} />
                  </clipPath>
                  <path d={FIG} fill={g.fill ?? NARANJA} clipPath={`url(#${id}-${i})`} />
                </>
              ) : null}
            </g>
          ) : null}
        </React.Fragment>
      );
    })}
  </svg>
);
// una grilla de figuras, centradas en su celda
const grilla = (n: number, cols: number, x: number, y: number, celda: number, alto: number, salto: number, mas: (i: number) => Partial<Fig> = () => ({})): Fig[] =>
  Array.from({ length: n }, (_, i) => ({ x: x + (i % cols) * celda + (celda - (60 * alto) / 116) / 2, y: y + Math.floor(i / cols) * salto, alto, ...mas(i) }));
const NOTA_MILLON = "Cada figura es un millón de personas pobres";
const RENGLON = { position: "absolute", left: X, width: 850, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: saira, fontWeight: 900, lineHeight: 1, whiteSpace: "nowrap" } as const;

// ---------- 1. la portada
const Pregunta = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Mesa y={1490} />
    <Figuras t={t} id="p1" figs={grilla(6, 6, 60, 1085, 146, 270, 0, (i) => ({ giro: [-2, 1, -1, 2, -1, 1][i] }))} borde={6} />
    <Figuras t={t} id="p2" figs={grilla(5, 5, 20, 1165, 190, 390, 0, (i) => ({ giro: [1, -2, 1, -1, 2][i] }))} borde={7} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: 0, txt: "¿Cuántas", tam: 108, color: CREMA },
        { en: 0, txt: "PERSONAS POBRES", tam: 250, color: CREMA, molde: true, late: T.pobres },
        { en: 0, txt: "más hay en la Argentina que hace", tam: 58, color: CREMA },
        { en: 0, txt: "MEDIO SIGLO?", tam: 305, color: SOL, molde: true, late: T.medio },
      ]}
    />
  </>
);
// ---------- 2. 1974: cinco figuras
const Entonces = (t: number) => (
  <>
    <Fondo color={ARENA} />
    {/* los lugares vacíos, desde el comienzo: se llenan cuando la voz dice cuántos son */}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {grilla(ENTONCES, 5, X, 1075, 170, 300, 0).map((g, i) => (
        <path key={i} d={FIG} transform={`translate(${g.x} ${g.y}) scale(${g.alto / 116})`} fill="rgba(21,23,27,.07)" stroke={TINTA} strokeWidth={1.4} strokeDasharray="4 3.4" opacity={0.5} />
      ))}
    </svg>
    <Figuras t={t} id="e" figs={grilla(ENTONCES, 5, X, 1075, 170, 300, 0, (i) => ({ en: T.cinco + i * 0.09 }))} borde={6} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.entonces, txt: "En 1974 eran,", tam: 100, color: TINTA },
        { en: T.mucho, txt: "COMO MUCHO,", tam: 215, color: AZUL, molde: true },
        { en: T.unos, txt: "unos", tam: 92, color: TINTA },
        { en: T.cinco, txt: `${ENTONCES} MILLONES,`, tam: 290, color: BORDO, molde: true },
        { en: T.segun, txt: "según nuestro cálculo", tam: 84, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota={`${NOTA_MILLON}. Ese año solo se medía el Gran Buenos Aires, y el total del país es una estimación`} fuente="Datina, con datos del INDEC y la CEPAL" />
  </>
);
// ---------- 3. hoy: las mismas cinco, y diez más
const Hoy = (t: number) => (
  <>
    <Fondo color={VERDE} />
    <Figuras
      t={t}
      id="h"
      figs={grilla(HOY, 5, X, 848, 170, 192, 205, (i) => ({ en: i < ENTONCES ? 0 : T.quince + (i - ENTONCES) * 0.07 }))}
    />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.hoy, txt: "Hoy son unos", tam: 100, color: CREMA },
        { en: T.quince, txt: `${HOY} MILLONES.`, tam: 300, color: SOL, molde: true },
        { en: T.triple, txt: "EL TRIPLE,", tam: 190, color: CREMA, molde: true },
      ]}
    />
    <Pie nota={`${NOTA_MILLON}. Estimación para todo el país con la tasa de 31 aglomerados`} fuente={`INDEC (primer semestre de ${ANIO_HOY})`} />
  </>
);
// ---------- 4. todo el país: cada figura, un millón de habitantes
const HABITANTES = [
  { anio: "1974", n: HAB_ENTONCES, pobres: ENTONCES, y: 640, en: 0 },
  { anio: ANIO_HOY, n: HAB_HOY, pobres: HOY, y: 945, en: T.poblacion - 0.1 },
];
const Poblacion = (t: number) => (
  <>
    <Fondo color={AZUL} />
    {HABITANTES.map((h) => (
      <Desliza key={h.anio} t={t} en={h.en} dx={-1000}>
        <div style={{ ...RENGLON, top: h.y, fontSize: 58, color: CREMA }}>
          <span>{h.anio}</span>
          <span>{h.n} MILLONES DE HABITANTES</span>
        </div>
        <Figuras t={t} id={`h${h.anio}`} figs={grilla(h.n, 13, X, h.y + 76, 850 / 13, 94, 108, (i) => ({ parte: i < h.pobres ? 1 : 0 }))} borde={2} />
      </Desliza>
    ))}
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: T.yLa, txt: "y la población no llegó", tam: 82, color: CREMA },
        { en: T.duplicarse, txt: "A DUPLICARSE.", tam: 250, color: SOL, molde: true },
      ]}
    />
    <Pie nota="Cada figura es un millón de personas. En naranja, las pobres, con las mismas estimaciones" fuente={`INDEC-CELADE (1974) e INDEC (${ANIO_HOY})`} />
  </>
);
// ---------- 5. la región en 1980: ahora diez figuras son toda la población
const DE_DIEZ = [
  { nombre: "AMÉRICA LATINA", n: REGION_10, y: 730, en: T.en1980 + 0.15, pinta: T.cuatro },
  { nombre: "ARGENTINA", n: ARG_10, y: 1080, en: T.enLa - 0.1, pinta: T.una },
];
const Region = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    {DE_DIEZ.map((r) => (
      <Desliza key={r.nombre} t={t} en={r.en} dx={-1000}>
        <div style={{ ...RENGLON, top: r.y, fontSize: 66, color: TINTA }}>
          <span>{r.nombre}</span>
          {t >= r.pinta ? <span style={{ fontSize: 84, color: BORDO }}>{r.n} DE CADA 10</span> : null}
        </div>
        <Figuras t={t} id={r.nombre.slice(0, 3)} figs={grilla(10, 10, X, r.y + 100, 85, 152, 0, (i) => ({ parte: i < r.n && t >= r.pinta + i * 0.09 ? 1 : 0 }))} borde={4} />
      </Desliza>
    ))}
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.region, txt: "¿Y en", tam: 92, color: TINTA },
        { en: V.en.region + 0.1, txt: "AMÉRICA LATINA?", tam: 225, color: CREMA, molde: true },
        { en: T.en1980, txt: "En 1980 eran pobres", tam: 88, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota="Acá, diez figuras son toda la población. En naranja, las personas pobres" fuente="CEPAL (1980)" />
  </>
);
// ---------- 6. el cruce, en el pizarrón
const X80 = 262;
const X25 = 742;
const YV = (v: number) => 1408 - v * 13.6;
const LINEAS = [
  { nombre: "América Latina", a: G.region_1980, b: G.region_2025, color: "#8cc4ec", yNombre: -36, yFin: 46, resalta: T.bajando },
  { nombre: "Argentina", a: G.argentina_1980, b: G.argentina_2025, color: SOL, yNombre: 74, yFin: -6, resalta: T.subiendo },
];
const CAMBIO = Math.max(T.region2 - 0.05, T.deCada + 1.45); // cuándo cambia el título
const Cruce = (t: number) => {
  const q = interpolate(t, [T.lasDos, T.deCada], [0, 1], { ...tope, easing: Easing.inOut(Easing.cubic) });
  const letra = { fontFamily: saira, fontWeight: 900 } as const;
  return (
    <>
      <Pizarron />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[
          [X80, "1980"],
          [X25, "2025"],
        ].map(([x, anio]) => (
          <g key={anio}>
            <line x1={x} x2={x} y1={YV(43)} y2={YV(0)} stroke={CREMA} strokeWidth={3} opacity={0.45} />
            <text x={x} y={YV(0) + 52} {...letra} fontSize={54} fill={CREMA} textAnchor="middle">
              {anio}
            </text>
          </g>
        ))}
        {LINEAS.map((l) => {
          const ya = YV(l.a);
          const yb = YV(l.b);
          const xq = X80 + (X25 - X80) * q;
          const yq = ya + (yb - ya) * q;
          const pulso = t < l.resalta ? 0 : Math.sin(Math.PI * Math.min(1, (t - l.resalta) / 0.45));
          return (
            <g key={l.nombre}>
              <line x1={X80} y1={ya} x2={xq} y2={yq} stroke={l.color} strokeWidth={9 + 9 * pulso} strokeLinecap="round" strokeDasharray="2 21" />
              <circle cx={X80} cy={ya} r={17} fill={l.color} />
              <circle cx={xq} cy={yq} r={17 + 12 * pulso} fill={l.color} stroke="#1d2b27" strokeWidth={4} />
              <text x={X80 - 34} y={ya + 26} {...letra} fontSize={78} fill={l.color} textAnchor="end">
                {n0(l.a)}
              </text>
              <text x={X80 + 34} y={ya + l.yNombre} {...letra} fontSize={56} fill={l.color}>
                {l.nombre}
              </text>
              {q >= 1 ? (
                <text x={X25 + 36} y={yb + l.yFin} {...letra} fontSize={78} fill={l.color}>
                  {n0(l.b)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {t < CAMBIO ? (
        <Titulo
          t={t}
          y={290}
          renglones={[
            { en: V.en.cruce, txt: "En 2025, las dos llegaron", tam: 76, color: CREMA },
            { en: T.mismo, txt: "AL MISMO LUGAR:", tam: 235, color: CREMA, molde: true },
            { en: T.deCada, txt: "una de cada cuatro", tam: 100, color: CREMA },
          ]}
        />
      ) : (
        <Titulo
          t={t}
          y={290}
          renglones={[
            { en: CAMBIO, txt: "La región,", tam: 74, color: CREMA },
            { en: T.bajando, txt: "BAJANDO.", tam: 195, color: "#8cc4ec", molde: true },
            { en: T.nosotros, txt: "Nosotros,", tam: 74, color: CREMA },
            { en: T.subiendo, txt: "SUBIENDO.", tam: 195, color: SOL, molde: true },
          ]}
        />
      )}
      <Pie nota="Personas pobres de cada 100. Son dos momentos, no el camino, y en 1980 la línea de pobreza era otra. Argentina, 2025: población urbana" fuente="CEPAL" />
    </>
  );
};
// ---------- 7. los ocho países: el mapa, y los millones que se van
const FC = mapaGeo as unknown as FeatureCollection<MultiPolygon, { codigo: string }>;
const OCHO = ["COL", "ECU", "PER", "BRA", "BOL", "PRY", "CHL", "URY"]; // de norte a sur
const SUR = { ...FC, features: FC.features.filter((f) => [...OCHO, "ARG", "VEN", "GUY", "SUR", "GUF"].includes(f.properties.codigo)) };
const TRAZO = geoPath(geoMercator().fitExtent([[66, 965], [450, 1462]], SUR));
const FORMAS = SUR.features.map((f) => ({ codigo: f.properties.codigo, d: TRAZO(f) ?? "" }));
if (OCHO.some((c) => !FORMAS.some((f) => f.codigo === c))) throw new Error("Falta un país en el mapa");
const PINTA = (i: number) => T.ochoP + i * 0.13;
const Ocho = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 8px 8px rgba(0,0,0,.35))" }}>
      {FORMAS.map((f) => {
        const i = OCHO.indexOf(f.codigo);
        const si = i >= 0 && t >= PINTA(i);
        return <path key={f.codigo} d={f.d} fill={si ? "#8cc4ec" : i >= 0 || f.codigo === "ARG" ? "rgba(246,238,219,.28)" : "none"} stroke={CREMA} strokeWidth={2.4} strokeDasharray={i >= 0 || f.codigo === "ARG" ? undefined : "5 5"} strokeLinejoin="round" />;
      })}
    </svg>
    <Figuras t={t} id="o" figs={grilla(MENOS, 5, 482, 1010, 89, 158, 212, (i) => ({ en: T.deSud + i * 0.04, seVa: T.dePers + i * ((T.menos + 0.1 - T.dePers) / MENOS) }))} borde={4} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.ocho, txt: "Desde 2011,", tam: 82, color: CREMA },
        { en: T.ochoP, txt: "OCHO PAÍSES", tam: 205, color: CREMA, molde: true },
        { en: T.deSud, txt: "de Sudamérica suman más de", tam: 65, color: CREMA },
        { en: T.diez, txt: `${MENOS} MILLONES`, tam: 260, color: SOL, molde: true },
        { en: T.dePers, txt: "de personas pobres menos", tam: 72, color: CREMA },
      ]}
    />
    <Pie nota="Cada figura es un millón. Bolivia, Brasil, Chile, Colombia, Ecuador, Paraguay, Perú y Uruguay. Venezuela no tiene datos recientes" fuente="Datina, con la CEPAL (2011 a 2025)" />
  </>
);
// ---------- 8. la Argentina: dos más
const Mas = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Figuras t={t} id="m" figs={grilla(MAS, 2, 150, 1000, 340, 440, 0, (i) => ({ en: T.dos + i * 0.16 }))} borde={8} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: T.laArg, txt: "La Argentina, más de", tam: 90, color: CREMA },
        { en: T.dos, txt: `${MAS} MILLONES`, tam: 310, color: SOL, molde: true },
        { en: T.mas, txt: "MÁS.", tam: 270, color: CREMA, molde: true, ancho: 560 },
      ]}
    />
    <Pie nota={`${NOTA_MILLON}, de 2011 a 2025`} fuente="Datina, con la tasa urbana de la CEPAL (2025)" />
  </>
);
// ---------- 9. la pregunta para los comentarios
const Comentarios = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Mesa y={1500} />
    <Figuras t={t} id="c" figs={grilla(5, 5, X, 1010, 170, 330, 0, (i) => ({ en: V.en.comentarios + 0.1 + i * 0.07 }))} borde={6} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.comentarios, txt: "¿Qué creés que", tam: 96, color: TINTA },
        { en: T.hace, txt: "HACE FALTA", tam: 280, color: BORDO, molde: true },
        { en: T.para, txt: "para volver", tam: 96, color: TINTA },
        { en: T.bajarla, txt: "A BAJARLA?", tam: 280, color: CREMA, molde: true },
      ]}
    />
    <TeLeemos t={t} en={T.leemos} y={1290} />
  </>
);

const ESCENAS: Escena[] = [
  { id: "pregunta", desde: 0, entra: "golpe", ver: Pregunta },
  { id: "entonces", desde: V.en.entonces - A, entra: "hoja", ver: Entonces },
  { id: "hoy", desde: V.en.hoy - A, entra: "golpe", ver: Hoy },
  { id: "poblacion", desde: T.yLa - 0.1, entra: "golpe", ver: Poblacion },
  { id: "region", desde: V.en.region - A, entra: "hoja", ver: Region },
  { id: "cruce", desde: V.en.cruce - A, entra: "golpe", ver: Cruce },
  { id: "ocho", desde: V.en.ocho - A, entra: "hoja", ver: Ocho },
  { id: "mas", desde: T.laArg - 0.1, entra: "golpe", ver: Mas },
  { id: "comentarios", desde: V.en.comentarios - A, entra: "hoja", ver: Comentarios },
];
const CIERRE = V.en.datina - 0.1;
const OSCURA = new Set(["entonces", "region", "comentarios"]); // firma en tinta
// cada rótulo, entero a la vista 1,2 s antes de su corte (0,25 s tarda en clavarse)
const cortos: string[] = [];
for (const [id, en, que] of [
  ["entonces", T.segun, "según nuestro cálculo"],
  ["hoy", T.quince + (HOY - ENTONCES) * 0.07, "la última figura"],
  ["poblacion", T.duplicarse, "a duplicarse"],
  ["region", T.una, "una de cada diez"],
  ["cruce", T.subiendo, "subiendo"],
  ["ocho", T.dePers, "de personas pobres menos"],
  ["mas", T.mas, "más"],
  ["comentarios", T.leemos + 0.17, "Te leemos"],
] as [string, number, string][]) {
  const i = ESCENAS.findIndex((e) => e.id === id);
  const hasta = i + 1 < ESCENAS.length ? ESCENAS[i + 1].desde : CIERRE + 0.4;
  if (hasta - en - 0.25 < 1.2 - 1e-6) cortos.push(`"${que}" se ve ${(hasta - en - 0.25).toFixed(2)} s antes del corte de ${id}`);
}
if (cortos.length) throw new Error(cortos.join(". "));

// ---------- el sonido
const MOLDES = [T.pobres, T.medio, T.mucho, T.cinco, T.quince, T.triple, T.duplicarse, V.en.region + 0.1, T.mismo, T.bajando, T.subiendo, T.ochoP, T.diez, T.dos, T.hace, T.bajarla];
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  ESCENAS.slice(1).forEach((s) => (s.entra === "hoja" ? papel(s.desde - 0.2, 0.6) : pon("whoosh-camara", s.desde - 0.1, 0.16)));
  MOLDES.forEach((s) => pon("caja-golpe", s, 0.42));
  pon("sello", T.mas, 0.8);
  for (let i = 0; i < ENTONCES; i++) pon("tick-dato", T.cinco + i * 0.09 + 0.15, 0.45);
  for (let i = 0; i < HOY - ENTONCES; i++) pon("tick-dato", T.quince + i * 0.07 + 0.15, 0.35);
  for (let i = 0; i < REGION_10; i++) pon("tick-dato", T.cuatro + i * 0.09, 0.5);
  for (const s of [T.una, T.deCada, T.leemos]) pon("tick-dato", s, 0.6);
  OCHO.forEach((_, i) => pon("tecla", PINTA(i), 0.4));
  papel(T.dePers, 0.6);
  return e;
})();
const GOLPES = [{ en: T.cinco, fuerza: 0.5 }, { en: T.quince, fuerza: 0.9 }, { en: T.triple, fuerza: 0.5 }, { en: T.subiendo, fuerza: 0.8 }, { en: T.diez, fuerza: 0.5 }, { en: T.dos, fuerza: 0.7 }, { en: T.mas, fuerza: 1.1 }];
export const DURACION_POBREZA_MEDIO_SIGLO = cuadro(FIN);
export const marcasPobrezaMedioSiglo = { escenas: ESCENAS.map((e) => cuadro(e.desde)), cierre: cuadro(CIERRE) };

export const PobrezaMedioSiglo: React.FC = () => {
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
