// Reel del peso del voto: "¿Un voto vale lo mismo en toda la Argentina?" (18 de diciembre de 2026). El autor eligió el
// guion ("Seguimos con este"): guiones/voto-incognita-voz.md, con la plantilla de la incógnita del informe v9.
//
// Las escenas (segunda versión, del mismo día: el autor pidió sacar la balanza, "parece más de la justicia que de algo
// electoral", siluetas de las provincias "que se llenan de los cosos naranjas" y fondos de color, "no siempre blanco"):
//   1. Portada, sobre azul: la pregunta y una urna que recibe sobres, cada uno con la silueta de una provincia.
//   2. Sobre celeste: la provincia de Buenos Aires se llena de gente, una figura cada mil habitantes por diputado.
//   3. Entra el amarillo: Tierra del Fuego, con el "?" y después con su gente. Las figuras miden lo mismo en las dos, así
//      que las siluetas se comparan a ojo.
//   4. La respuesta: un sobre fueguino tan alto como lo que pesa, contra seis bonaerenses apilados. El amarillo es de
//      Tierra del Fuego y el celeste de Buenos Aires, como en la escena anterior.
//   5. La razón, en dos pasos (tercera versión: el autor no entendió el salto al mínimo de 5): una sola banca para toda la
//      gente de Tierra del Fuego, que es lo que le tocaría por población, y después las otras cuatro que le da la ley, con
//      la misma gente repartida en cinco grupos.
//   6. La pregunta para los comentarios, sobre celeste, y el sol.
// El sistema visual es el de los reels del PBI (../pbi-reels/sistema.tsx, sin tocarlo), salvo el fondo, la firma y la
// fuente, que acá cambian de color. Todo está dibujado por código, sin imágenes de archivo. El naranja va solo en las
// figuras de personas, siempre sobre tinta, donde más se ve.
// La voz grave se grabó el 18/12/2026: los momentos salen de sus palabras, con las pausas del guion (scripts/pausar-voz.py).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { LogoDatina } from "../../estilo/datina";
import type { IdMusica } from "../../estilo/musicas";
import { SolDeMayo } from "../../estilo/sol";
import { n0 } from "../../estilo/textos";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import datos from "../../datos/voto-incognita.json";
import guion from "../../datos/voto-incognita-voz.json";
import tiempos from "../../datos/voto-incognita-40s-grave-palabras-final.json";
import { PAIS, poblar, SILUETA, type Silueta } from "./siluetas";
import {
  CierrePregunta,
  CierreReel,
  clamp,
  duracionReel,
  ENTRA_PEDIDO,
  Entra,
  entre,
  golpe,
  letra,
  REEL,
  Resalte,
  sale,
  SonidoReel,
  suave,
  tramo,
  useReel,
} from "../pbi-reels/sistema";

// Cuando se grabe: el archivo de public/voz/ y sus tiempos de verdad
const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/voto-incognita-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Las cifras ─────────────────────────────────────────────────────────────────────────────────────────────────
const { mayor: MAYOR, menor: MENOR, piso: PISO } = datos;
const mil = (v: number) => Math.round(v / 1000);
const N_MAYOR = mil(MAYOR.hab);
const N_MENOR = mil(MENOR.hab);
const VOTOS = Math.floor(Math.min(datos.veces, datos.vecesElectores)); // los que pesan menos que uno fueguino
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => x.id === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (
  !fraseDe("mayor").includes(`a ${N_MAYOR} mil`) ||
  !fraseDe("respuesta").includes(`${N_MENOR} mil`) ||
  VOTOS !== 6 ||
  !fraseDe("significa").includes("más que seis bonaerenses") ||
  !fraseDe("causa").startsWith(`Pero tiene ${PISO},`) ||
  !fraseDe("tocaria").includes("un solo diputado") ||
  datos.menorPorPoblacion !== 1 ||
  MENOR.bancas !== PISO
)
  throw new Error("La voz del reel del voto dice otra cosa que los datos: node scripts/guion-voz-voto-incognita.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/voto-incognita-voz.md");
const M = {
  fijate: cue("medida", "Fijate"),
  diputado: cue("medida", "diputado"),
  el: cue("mayor", "El"),
  buenos: cue("mayor", "Buenos"),
  cifraMayor: cue("mayor", String(N_MAYOR)),
  y: cue("falta", "Y"),
  tierra: cue("falta", "Tierra"),
  cifraMenor: cue("respuesta", String(N_MENOR)),
  entonces: cue("significa", "Entonces"),
  fueguino: cue("significa", "fueguino"),
  seis: cue("significa", "seis"),
  porque: cue("porque", "Por"),
  poblacion: cue("tocaria", "Por"),
  solo: cue("tocaria", "solo"),
  pero: cue("causa", "Pero"),
  piso: cue("causa", String(PISO)),
  todas: cue("causa", "provincias"),
  pregunta: cue("comentarios", "Vos"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
const CORTE = M.fijate - 6; // de la portada a la banca
const VACIA = M.y - 4; // se va la gente de Buenos Aires
const CORTE_PESO = M.entonces - 6;
const CORTE_LEY = M.porque - 6;
const CORTE_CIERRE = M.pregunta - 8;
const OUTRO = M.datina;
const LLENA = M.cifraMayor + 12 - M.el; // lo que tardan en llegar las figuras de Buenos Aires
const CAE = 4; // cuadros entre un voto y el siguiente
const CAE_UNO = M.entonces + 2; // el sobre fueguino
const ULTIMO_VOTO = M.seis + (VOTOS - 1) * CAE + 8;

enOrden([CORTE, M.diputado, M.el, M.buenos, M.cifraMayor, VACIA, M.tierra, M.cifraMenor, CORTE_PESO, M.fueguino, M.seis, CORTE_LEY, M.poblacion, M.solo, M.pero, M.piso, M.todas, CORTE_CIERRE, M.leemos, OUTRO]);
if (VACIA - (M.cifraMayor + 12) < 36) throw new Error("Buenos Aires no se ve entera 1,2 s antes de vaciarse");
if (CORTE_PESO - (M.cifraMenor + 12) < 36) throw new Error("Tierra del Fuego no se ve entera 1,2 s antes de la respuesta");
if (CORTE_LEY - ULTIMO_VOTO < 36) throw new Error("El sobre fueguino con los seis bonaerenses no se ve entera 1,2 s");
if (M.pero - 2 - (cue("tocaria", "diputado") + 5) < 36) throw new Error("Lo que le tocaría por población no se ve entero 1,2 s");
if (CORTE_CIERRE - (M.todas + 12) < 36) throw new Error("El mínimo de la ley no se ve entero 1,2 s antes del cierre");
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 12) throw new Error("El pedido de comentarios se corta con el sol");

export const DURACION_REEL_VOTO = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelVoto: Marcas = {
  escenas: [0, CORTE, M.el, M.cifraMayor, VACIA, M.tierra, M.cifraMenor, CORTE_PESO, M.seis, CORTE_LEY, M.solo, M.piso, CORTE_CIERRE],
  cierre: OUTRO,
};

const NARANJA = "#f0861a"; // el de las figuras de personas (REGLAS.md, tabla de colores)

const CX = 487; // el medio de la zona segura
const Lienzo: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", ...style }}>
    {children}
  </svg>
);

// ─── Los fondos de color ────────────────────────────────────────────────────────────────────────────────────────
// Cada provincia tiene su color y lo conserva: Buenos Aires, el celeste, y Tierra del Fuego, el amarillo
const FONDO = { pregunta: REEL.azul, mayor: REEL.celeste, menor: REEL.sol } as const;
const Panel: React.FC<{ x?: number; y?: number; w?: number; h?: number; color: string }> = ({ x = 0, y = 0, w = 1080, h = 1920, color }) => {
  const { u } = useReel();
  return <div style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, backgroundColor: color }} />;
};
// Una trama de puntos muy tenue sobre todos los colores, la del fondo de los reels
const Trama: React.FC = () => (
  <Lienzo>
    <defs>
      <pattern id="voto-trama" width={30} height={30} patternUnits="userSpaceOnUse">
        <circle cx={15} cy={15} r={1.5} fill={REEL.tinta} opacity={0.1} />
      </pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#voto-trama)" />
  </Lienzo>
);
const Firma: React.FC<{ color: string }> = ({ color }) => {
  const { u, izq, arriba, t } = useReel();
  return (
    <div style={{ position: "absolute", left: izq - 8 * u, top: arriba - 6 * u, display: "flex", alignItems: "center", gap: 6 * u }}>
      <SolDeMayo t={t} tamano={70 * u} />
      <LogoDatina alto={48 * u} color={color} />
    </div>
  );
};
const Fuente: React.FC<{ f: number; desde: number }> = ({ f, desde }) => {
  const { u, izq, ancho, abajo, H } = useReel();
  return <div style={{ position: "absolute", left: izq, width: ancho, bottom: H - abajo, opacity: tramo(f, desde, 8), ...letra(26 * u, 600) }}>Fuente: {datos.fuente}</div>;
};
const Sobrelinea: React.FC<{ f: number; desde: number; color?: string; children: React.ReactNode }> = ({ f, desde, color = REEL.tinta, children }) => {
  const { u, izq, ancho, arriba } = useReel();
  return (
    <Entra f={f} desde={desde} duracion={8} sube={14 * u} style={{ position: "absolute", left: izq, top: arriba + 76 * u, width: ancho }}>
      <div style={{ ...letra(31 * u, 750), color, letterSpacing: "0.06em", textTransform: "uppercase" }}>{children}</div>
    </Entra>
  );
};

// ─── Sobres y urna ──────────────────────────────────────────────────────────────────────────────────────────────
// Un sobre de votación con la silueta de su provincia como sello. El centro de su base en (0, 0)
const Sobre: React.FC<{ w: number; h: number; sello: Silueta; medida: number; selloY?: number; trazo?: number }> = ({ w, h, sello, medida, selloY = 0.62, trazo = 5 }) => {
  const e = medida / 1000;
  const solapa = Math.min(h * 0.5, w * 0.42);
  return (
    <g>
      <rect x={-w / 2 + 6} y={-h + 8} width={w} height={h} rx={8} fill={REEL.tinta} opacity={0.22} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={REEL.papel} stroke={REEL.tinta} strokeWidth={trazo} />
      <path d={`M${-w / 2 + 5} ${-h + 6} L0 ${-h + solapa} L${w / 2 - 5} ${-h + 6}`} fill={REEL.celesteSuave} stroke={REEL.tinta} strokeWidth={trazo} strokeLinejoin="round" />
      <g transform={`translate(${(-sello.w * e) / 2} ${-h + h * selloY - (sello.h * e) / 2}) scale(${e})`}>
        <path d={sello.d} fill={REEL.azul} stroke={REEL.papel} strokeWidth={trazo / e} paintOrder="stroke" strokeLinejoin="round" />
      </g>
    </g>
  );
};

const URNA = { x: CX, tapa: 1112, w: 560, fondo: 1520 };
// Los sobres que caen: de qué provincia y de qué lado vienen. Uno cada RITMO cuadros. Los elegidos se reconocen por la forma
const RITMO = 19;
const CAEN = ["14", "94", "50", "06", "66", "82", "62", "18", "90"];
const Urna: React.FC<{ f: number }> = ({ f }) => {
  const { x, tapa, w, fondo } = URNA;
  const golpeTapa = CAEN.reduce((t, _, i) => {
    const d = f - (i * RITMO - 2);
    return d >= 0 && d < 7 ? t + Math.sin((d / 7) * Math.PI) * 7 : t;
  }, 0);
  const mapa = 330 / 1000;
  return (
    <g>
      {/* el fondo de la tapa, la ranura y los sobres que entran: lo que pasa la ranura no se ve */}
      <path d={`M${x - w / 2 + 46} ${tapa - 66 + golpeTapa} H${x + w / 2 - 46} L${x + w / 2 + 14} ${tapa + golpeTapa} H${x - w / 2 - 14} Z`} fill={REEL.celesteSuave} stroke={REEL.tinta} strokeWidth={7} strokeLinejoin="round" />
      <rect x={x - 150} y={tapa - 42 + golpeTapa} width={300} height={16} rx={8} fill={REEL.tinta} />
      <clipPath id="sobre-la-ranura">
        <rect x={-200} y={-200} width={1500} height={tapa - 32 + 200 + golpeTapa} />
      </clipPath>
      <g clipPath="url(#sobre-la-ranura)">
        {CAEN.map((codigo, i) => {
          const llega = i * RITMO; // el cuadro en que terminó de entrar
          const k = interpolate(f, [llega - 30, llega - 8], [0, 1], clamp);
          const entra = interpolate(f, [llega - 8, llega], [0, 1], clamp);
          if (f < llega - 30 || entra >= 1) return null;
          const lado = i % 2 ? -1 : 1;
          const sx = x + lado * 640 * (1 - sale(k));
          const sy = tapa - 62 - 16 * Math.sin(k * Math.PI) + 30 * (1 - k) + 190 * entra * entra;
          return (
            <g key={codigo} transform={`translate(${sx} ${sy}) rotate(${lado * 16 * (1 - sale(k))})`}>
              <Sobre w={232} h={150} sello={SILUETA[codigo]} medida={92} />
            </g>
          );
        })}
      </g>
      {/* el frente */}
      <rect x={x - w / 2 - 14} y={tapa + golpeTapa} width={w + 28} height={44} rx={8} fill={REEL.papel} stroke={REEL.tinta} strokeWidth={7} />
      <path d={`M${x - w / 2} ${tapa + 44 + golpeTapa} H${x + w / 2} L${x + w / 2 - 14} ${fondo} H${x - w / 2 + 14} Z`} fill={REEL.papel} stroke={REEL.tinta} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${x - w / 2 + 4} ${tapa + 92} H${x + w / 2 - 4} L${x + w / 2 - 12} ${fondo - 46} H${x - w / 2 + 12} Z`} fill={REEL.celeste} />
      <path d={`M${x - w / 2 + 6} ${tapa + 182} H${x + w / 2 - 6} L${x + w / 2 - 10} ${fondo - 132} H${x - w / 2 + 10} Z`} fill={REEL.papel} />
      <g transform={`translate(${x - (PAIS.w * mapa) / 2} ${tapa + 66}) scale(${mapa})`}>
        <path d={PAIS.d} fill={REEL.azul} stroke={REEL.papel} strokeWidth={9 / mapa} strokeLinejoin="round" paintOrder="stroke" />
      </g>
    </g>
  );
};

// ─── 1. La portada ──────────────────────────────────────────────────────────────────────────────────────────────
const RENGLONES = [{ texto: "¿Un voto" }, { texto: "vale lo mismo", resalte: true }, { texto: "en toda la" }, { texto: "Argentina?" }];
if (RENGLONES.map((x) => x.texto).join(" ") !== guion.titulo) throw new Error("La portada no dice el título del guion");
const Portada: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  return (
    <>
      <Panel color={FONDO.pregunta} />
      <Trama />
      <div style={{ position: "absolute", left: izq, top: 316 * u, width: ancho, ...letra(118 * u, 900, 72), lineHeight: 0.97, textTransform: "uppercase", letterSpacing: "-0.005em" }}>
        {RENGLONES.map((r) => (
          <div key={r.texto} style={{ color: r.resalte ? REEL.tinta : REEL.papel, whiteSpace: "nowrap" }}>
            {r.resalte ? <Resalte k={1}>{r.texto}</Resalte> : r.texto}
          </div>
        ))}
      </div>
      <Lienzo>
        <Urna f={f} />
      </Lienzo>
      <Firma color={REEL.papel} />
    </>
  );
};

// ─── 2. La banca y su gente ─────────────────────────────────────────────────────────────────────────────────────
// Una figura de 1 de ancho, con el centro de su base en (0, 0). Va siempre sobre tinta
const Gente: React.FC<{ x: number; y: number; ancho: number; opacidad?: number }> = ({ x, y, ancho, opacidad = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${ancho})`} opacity={opacidad} fill={NARANJA}>
    <path d="M-0.46 0 V-0.3 Q-0.46 -0.64 0 -0.64 Q0.46 -0.64 0.46 -0.3 V0 Z" />
    <circle cx={0} cy={-0.95} r={0.26} />
  </g>
);

// La banca, con el centro de su base en (0, 0) y 200 de ancho
const Banca: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`} stroke={REEL.tinta} strokeWidth={6} strokeLinejoin="round">
    <path d="M-66 -40 V-176 Q-66 -216 0 -216 Q66 -216 66 -176 V-40 Z" fill={REEL.azul} />
    <path d="M-40 -62 V-164 Q-40 -188 0 -188 Q40 -188 40 -164 V-62 Z" fill={REEL.celeste} strokeWidth={4} />
    <rect x={-70} y={-82} width={140} height={44} rx={14} fill={REEL.azul} />
    <rect x={-100} y={-124} width={36} height={108} rx={14} fill={REEL.azul} />
    <rect x={64} y={-124} width={36} height={108} rx={14} fill={REEL.azul} />
    <path d="M-92 -16 V0 M92 -16 V0" strokeWidth={14} strokeLinecap="round" />
  </g>
);

// Una silueta en tinta que se llena de gente, de abajo hacia arriba. `celda`: px por figura. `k`: cuánta gente ya está
const PROV = { mayor: poblar(MAYOR.codigo, N_MAYOR), menor: poblar(MENOR.codigo, N_MENOR) };
const Poblacion: React.FC<{ de: keyof typeof PROV; x: number; y: number; celda: number; cuantas: number; aparece: number }> = ({ de, x, y, celda, cuantas, aparece }) => {
  const p = PROV[de];
  if (aparece <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${celda})`} opacity={Math.min(1, aparece * 2)}>
      <path d={p.d} transform="translate(0.22 0.3)" fill={REEL.tinta} opacity={0.18} />
      <path d={p.d} fill={REEL.tinta} stroke={REEL.tinta} strokeWidth={0.28} strokeLinejoin="round" />
      {p.lugares.map(([px, py], i) => {
        const k = Math.min(1, Math.max(0, (cuantas - i) / 5)); // las últimas cinco están llegando
        return k > 0 ? <Gente key={i} x={px} y={py - (1 - sale(k)) * 1.6} ancho={0.86 * (0.5 + 0.5 * k)} opacidad={k} /> : null;
      })}
    </g>
  );
};

// Las dos etapas: Buenos Aires sola, en grande, y las dos juntas. En la segunda las figuras miden lo mismo en las dos
const SOLA = { celda: 28, x: CX - (PROV.mayor.w * 28) / 2, y: 690 };
const JUNTAS = { celda: 20, x: 64, y: 366, yMenor: 1022, xMenor: 72 };
const LINEA = 972; // donde empieza el amarillo
if (SOLA.y + PROV.mayor.h * SOLA.celda > 1500) throw new Error("La silueta de Buenos Aires no entra en el cuadro");
if (JUNTAS.y + PROV.mayor.h * JUNTAS.celda > LINEA) throw new Error("La silueta de Buenos Aires pisa el amarillo");
if (JUNTAS.xMenor + PROV.menor.w * JUNTAS.celda > 900 || JUNTAS.yMenor + PROV.menor.h * JUNTAS.celda > 1520) throw new Error("La silueta de Tierra del Fuego no entra en el cuadro");

const Cifra: React.FC<{ tamano: number; children: React.ReactNode }> = ({ tamano, children }) => {
  const { u } = useReel();
  return <div style={{ ...letra(tamano * u, 1000, 72), lineHeight: 0.9, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{children}</div>;
};
const Leyenda: React.FC = () => {
  const { u } = useReel();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 * u }}>
      <div style={{ width: 50 * u, height: 60 * u, borderRadius: 10 * u, backgroundColor: REEL.tinta, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={34 * u} height={44 * u} viewBox="-0.55 -1.28 1.1 1.32">
          <Gente x={0} y={0} ancho={1} />
        </svg>
      </div>
      <span style={{ ...letra(34 * u, 700) }}>= mil personas</span>
    </div>
  );
};

const Grafico: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const junta = tramo(f, VACIA, 13, suave); // Buenos Aires se corre y entra el amarillo
  const celda = entre(SOLA.celda, JUNTAS.celda, junta);
  const llenasMayor = interpolate(f, [M.el, M.el + LLENA], [0, N_MAYOR + 5], clamp);
  const llenasMenor = interpolate(f, [M.cifraMenor, M.cifraMenor + 12], [0, N_MENOR + 5], clamp);
  const cuenta = (llenas: number, total: number) => Math.min(total, Math.max(0, Math.round(llenas - 2.5)));
  const nMayor = cuenta(llenasMayor, N_MAYOR);
  const nMenor = cuenta(llenasMenor, N_MENOR);
  const chico = tramo(f, VACIA + 7, 7); // los rótulos de la segunda etapa
  const grande = 1 - tramo(f, VACIA, 5, suave);
  const pie = LINEA + (1920 - LINEA) * (1 - junta);
  return (
    <>
      <Panel color={FONDO.mayor} />
      {junta > 0 ? <Panel y={pie} h={1920 - pie} color={FONDO.menor} /> : null}
      <Trama />
      {f < M.el - 4 ? <TituloConVoz f={f} palabras={TITULO_MEDIDA} tamano={112} /> : null}
      <Sobrelinea f={f} desde={CORTE + 4}>Cámara de Diputados, {datos.anio}</Sobrelinea>
      <Lienzo>
        <Poblacion de="mayor" x={entre(SOLA.x, JUNTAS.x, junta)} y={entre(SOLA.y, JUNTAS.y, junta)} celda={celda} cuantas={llenasMayor} aparece={tramo(f, M.el - 6, 8, golpe)} />
        <Poblacion de="menor" x={JUNTAS.xMenor} y={JUNTAS.yMenor + (1 - tramo(f, M.tierra - 2, 10)) * 60} celda={JUNTAS.celda} cuantas={llenasMenor} aparece={tramo(f, M.tierra - 2, 8)} />
        {/* la banca, sola mientras se dice qué se cuenta */}
        <Banca x={CX} y={1490 + 60 * tramo(f, M.el - 10, 6, suave)} escala={2.6 * tramo(f, CORTE + 4, 10, golpe) * (1 - tramo(f, M.el - 10, 6, suave))} />
      </Lienzo>
      {/* Buenos Aires, en grande */}
      {f >= M.el - 4 && grande > 0 ? (
        <div style={{ position: "absolute", left: izq, top: 326 * u, width: ancho, opacity: grande }}>
          <Entra f={f} desde={M.el - 4} duracion={8} sube={18 * u}>
            <div style={{ ...letra(70 * u, 850, 82), whiteSpace: "nowrap" }}>Provincia de {MAYOR.nombre}</div>
          </Entra>
          <div style={{ height: 180 * u, marginTop: 14 * u }}>{nMayor > 0 ? <Cifra tamano={196}>{nMayor} mil</Cifra> : null}</div>
          <Entra f={f} desde={M.el - 2} duracion={8} sube={14 * u}>
            <div style={{ ...letra(50 * u, 750, 88), whiteSpace: "nowrap" }}>habitantes por diputado nacional</div>
          </Entra>
        </div>
      ) : null}
      {/* las dos juntas */}
      {chico > 0 ? (
        <>
          <div style={{ position: "absolute", left: 478 * u, top: 520 * u, width: 432 * u, opacity: chico }}>
            <div style={{ ...letra(52 * u, 850, 82), lineHeight: 1 }}>
              Provincia de
              <br />
              {MAYOR.nombre}
            </div>
            <div style={{ marginTop: 12 * u }}>
              <Cifra tamano={116}>{N_MAYOR} mil</Cifra>
            </div>
            <div style={{ ...letra(38 * u, 700, 88), lineHeight: 1.05, marginTop: 4 * u }}>
              habitantes
              <br />
              por diputado
            </div>
          </div>
          <div style={{ position: "absolute", left: 440 * u, top: 1234 * u, width: 470 * u }}>
            <Entra f={f} desde={M.tierra - 1} duracion={8} sube={18 * u}>
              <div style={{ ...letra(58 * u, 850, 82), whiteSpace: "nowrap" }}>{MENOR.nombre}</div>
            </Entra>
            <div style={{ height: 146 * u, marginTop: 6 * u, scale: String(f < M.cifraMenor ? entre(0.5, 1, tramo(f, M.tierra + 3, 9, golpe)) : 1), opacity: tramo(f, M.tierra + 3, 4), transformOrigin: "0% 70%" }}>
              {nMenor > 0 ? <Cifra tamano={160}>{nMenor} mil</Cifra> : f < M.cifraMenor + 3 ? <Cifra tamano={160}>?</Cifra> : null}
            </div>
            <Entra f={f} desde={M.tierra + 3} duracion={8} sube={12 * u}>
              <div style={{ ...letra(38 * u, 700, 88), whiteSpace: "nowrap" }}>habitantes por diputado</div>
            </Entra>
          </div>
          {PROV.menor.malvinas ? (
            <div style={{ position: "absolute", left: (JUNTAS.xMenor + PROV.menor.malvinas[0] * JUNTAS.celda - 150) * u, top: (JUNTAS.yMenor + PROV.menor.malvinas[1] * JUNTAS.celda + 10) * u, width: 300 * u, textAlign: "center", ...letra(26 * u, 650), opacity: tramo(f, M.tierra + 4, 8) }}>Islas Malvinas</div>
          ) : null}
        </>
      ) : null}
      <div style={{ position: "absolute", left: entre(CX - 165, 478, junta > 0.5 ? 1 : 0) * u, top: (junta > 0.5 ? 886 : 1500) * u, opacity: (junta > 0.5 ? chico : tramo(f, M.el, 8) * grande) }}>
        <Leyenda />
      </div>
      <Firma color={REEL.tinta} />
      <Fuente f={f} desde={CORTE + 8} />
    </>
  );
};

// Un título que se escribe con la voz: cada palabra entra en su cuadro. Las de `resalte` van pasadas por el marcador
const TituloConVoz: React.FC<{ f: number; palabras: { texto: string; desde: number; resalte?: boolean; salto?: boolean }[]; tamano?: number; color?: string }> = ({ f, palabras, tamano = 82, color = REEL.tinta }) => {
  const { u, izq, ancho } = useReel();
  const grupos: (typeof palabras)[] = [];
  for (const p of palabras) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && p.resalte && ultimo[0].resalte) ultimo.push(p);
    else grupos.push([p]);
  }
  const palabra = (p: (typeof palabras)[number]) => {
    const k = tramo(f, p.desde, 5, sale);
    return (
      <span key={`${p.texto}-${p.desde}`} style={{ display: "inline-block", opacity: k, translate: `0px ${(1 - k) * 18 * u}px` }}>
        {p.texto}
      </span>
    );
  };
  const separadas = (g: typeof palabras) => g.flatMap((p, i) => (i ? [" ", palabra(p)] : [palabra(p)]));
  return (
    <div style={{ position: "absolute", left: izq, top: 334 * u, width: ancho, ...letra(tamano * u, 900, 76), lineHeight: 1, color }}>
      {grupos.map((g, i) => (
        <React.Fragment key={i}>
          {g[0].salto ? <br /> : i ? " " : null}
          {g[0].resalte ? (
            <span style={{ color: REEL.tinta }}>
              <Resalte k={tramo(f, g[0].desde - 4, g[g.length - 1].desde - g[0].desde + 7, suave)}>{separadas(g)}</Resalte>
            </span>
          ) : separadas(g)}
        </React.Fragment>
      ))}
    </div>
  );
};
const TITULO_MEDIDA = [
  { texto: "Habitantes", desde: cue("medida", "habitantes") - 2 },
  { texto: "por", desde: cue("medida", "un") - 2 },
  { texto: "diputado", desde: M.diputado - 2 },
  { texto: "nacional", desde: cue("medida", "nacional") - 2 },
];
const TITULO_PESO = guion.conclusion
  .replace("Para elegir diputados, un", "Un")
  .split(" ")
  .map((texto) => ({ texto, desde: cue("significa", texto) - 2, resalte: texto === "pesa" || texto === "más" }));
const TITULO_TOCARIA = [
  ...["Por", "su", "población"].map((texto) => ({ texto: texto === "población" ? "población," : texto, desde: cue("tocaria", texto) - 2 })),
  ...["le", "tocaría", "un", "solo", "diputado"].map((texto) => ({ texto, desde: cue("tocaria", texto) - 2, resalte: texto === "un" || texto === "solo", salto: texto === "le" })),
];
const TITULO_LEY = [
  { texto: "Pero", desde: M.pero - 2 },
  { texto: "tiene", desde: cue("causa", "tiene") - 2, resalte: true },
  { texto: `${PISO},`, desde: M.piso - 2, resalte: true },
  { texto: "el", desde: cue("causa", "el") - 2, salto: true },
  { texto: "mínimo", desde: cue("causa", "mínimo") - 2 },
  { texto: "de", desde: cue("causa", "a") - 2 },
  { texto: "todas", desde: cue("causa", "todas") - 2 },
  { texto: "las", desde: cue("causa", "todas"), salto: true },
  { texto: "provincias", desde: M.todas - 2 },
];

// ─── 3. La respuesta: cuánto pesa cada voto ─────────────────────────────────────────────────────────────────────
// Los sobres tienen el mismo ancho, así que el alto es el peso: los bonaerenses miden uno y el fueguino, lo que sale de
// las dos cifras de la escena anterior (habitantes por diputado). Con los electores de 2025 también da más de seis
const BANDA = 620; // hasta dónde llega el azul del título
const PESO = { alto: 102, ancho: 270, piso: 1416, xMenor: 275, xMayor: 698 };
if (PESO.piso - datos.veces * PESO.alto < BANDA + 40) throw new Error("El sobre fueguino pisa el título");
const Respuesta: React.FC<{ f: number }> = ({ f }) => {
  const { u } = useReel();
  const cae = (desde: number) => tramo(f, desde, 8, suave);
  const uno = cae(CAE_UNO); // con "Entonces": si espera a "un voto", la pantalla queda vacía casi dos segundos
  const altoMenor = datos.veces * PESO.alto;
  const raya = tramo(f, ULTIMO_VOTO - 2, 8, suave);
  const aplasta = 1 - 0.05 * Math.sin(Math.PI * interpolate(f, [CAE_UNO + 7, CAE_UNO + 14], [0, 1], clamp));
  const rotulo = (x: number, desde: number, texto: string) => (
    <div style={{ position: "absolute", left: (x - 215) * u, width: 430 * u, top: 1438 * u, textAlign: "center" }}>
      <Entra f={f} desde={desde} duracion={8} sube={14 * u} origen="50% 60%">
        <div style={{ ...letra(43 * u, 900, 78), whiteSpace: "nowrap" }}>{texto}</div>
      </Entra>
    </div>
  );
  return (
    <>
      <Panel w={CX} color={FONDO.menor} />
      <Panel x={CX} w={1080 - CX} color={FONDO.mayor} />
      <Panel h={BANDA} color={FONDO.pregunta} />
      <Trama />
      <Sobrelinea f={f} desde={CORTE_PESO + 2} color={REEL.papel}>Para elegir diputados</Sobrelinea>
      <TituloConVoz f={f} palabras={TITULO_PESO} color={REEL.papel} />
      <Lienzo>
        <line x1={64} x2={910} y1={PESO.piso} y2={PESO.piso} stroke={REEL.tinta} strokeWidth={8} strokeLinecap="round" />
        {uno > 0 ? (
          <g transform={`translate(${PESO.xMenor} ${PESO.piso - 4 - (1 - uno) * 420}) scale(${2 - aplasta} ${aplasta})`} opacity={Math.min(1, uno * 4)}>
            <Sobre w={PESO.ancho} h={altoMenor} sello={SILUETA[MENOR.codigo]} medida={236} selloY={0.5} trazo={6} />
          </g>
        ) : null}
        {Array.from({ length: VOTOS }, (_, i) => {
          const k = cae(M.seis + i * CAE);
          return k > 0 ? (
            <g key={i} transform={`translate(${PESO.xMayor} ${PESO.piso - 4 - i * PESO.alto - (1 - k) * 420})`} opacity={Math.min(1, k * 4)}>
              <Sobre w={PESO.ancho} h={PESO.alto} sello={SILUETA[MAYOR.codigo]} medida={62} selloY={0.56} trazo={6} />
            </g>
          ) : null;
        })}
        {/* hasta dónde llegan los seis: lo que sobra es lo que pesa de más */}
        <line x1={PESO.xMayor + 150} x2={entre(PESO.xMayor + 150, PESO.xMenor - 150, raya)} y1={PESO.piso - 4 - VOTOS * PESO.alto} y2={PESO.piso - 4 - VOTOS * PESO.alto} stroke={REEL.tinta} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" opacity={raya > 0 ? 1 : 0} />
      </Lienzo>
      {rotulo(PESO.xMenor, M.fueguino - 4, "1 voto fueguino")}
      {rotulo(PESO.xMayor, M.seis + 2, `${VOTOS} votos bonaerenses`)}
      <Firma color={REEL.papel} />
      <Fuente f={f} desde={CORTE_PESO} />
    </>
  );
};

// ─── 4. La razón ────────────────────────────────────────────────────────────────────────────────────────────────
// Toda la gente de Tierra del Fuego, una figura cada mil. Primero junta, con la única banca que le tocaría por población.
// Con "tiene 5" caen las otras cuatro y la misma gente se separa en cinco grupos: nadie entra ni sale
const N_TOTAL = mil(MENOR.poblacion);
const GRUPOS = Array.from({ length: PISO }, (_, g) => Math.floor(N_TOTAL / PISO) + (g < N_TOTAL % PISO ? 1 : 0));
if (Math.max(...GRUPOS) !== N_MENOR) throw new Error("Los grupos de la ley no dan la gente por diputado de la escena anterior");
const COLUMNA = { paso: 171, junto: 138, ancho: 152, arriba: 890, porFila: 5, dx: 27, dy: 38 };
const BANDA_LEY = 630;
const Ley: React.FC<{ f: number }> = ({ f }) => {
  const { u, izq, ancho } = useReel();
  const alto = Math.ceil(N_MENOR / COLUMNA.porFila) * COLUMNA.dy + 34;
  const separa = tramo(f, M.piso - 4, 10, suave);
  const paso = entre(COLUMNA.junto, COLUMNA.paso, separa);
  const e = 236 / 1000;
  const sello = SILUETA[MENOR.codigo];
  return (
    <>
      <Panel color={FONDO.menor} />
      <Panel h={BANDA_LEY} color={FONDO.pregunta} />
      <Trama />
      {f < M.poblacion - 3 ? (
        <Entra f={f} desde={M.porque - 2} duracion={7} conGolpe style={{ position: "absolute", left: izq, top: 350 * u, width: ancho }}>
          <div style={{ ...letra(164 * u, 1000, 76), color: REEL.papel, lineHeight: 0.95, whiteSpace: "nowrap" }}>{fraseDe("porque")}</div>
        </Entra>
      ) : (
        <Sobrelinea f={f} desde={M.poblacion - 3} color={REEL.papel}>Diputados de {MENOR.nombre}</Sobrelinea>
      )}
      {f >= M.poblacion - 3 && f < M.pero - 2 ? <TituloConVoz f={f} palabras={TITULO_TOCARIA} color={REEL.papel} tamano={84} /> : null}
      {f >= M.pero - 2 ? <TituloConVoz f={f} palabras={TITULO_LEY} color={REEL.papel} tamano={84} /> : null}
      <Lienzo>
        {/* el fondo de tinta: una sola pieza que se parte en cinco */}
        {GRUPOS.map((_, g) => {
          const x = CX + (g - (PISO - 1) / 2) * paso;
          const w = entre(COLUMNA.junto + 14, COLUMNA.ancho, separa);
          return <rect key={g} x={x - w / 2} y={COLUMNA.arriba} width={w} height={alto} rx={14} fill={REEL.tinta} />;
        })}
        {GRUPOS.map((n, g) => {
          const x = CX + (g - (PISO - 1) / 2) * paso;
          return Array.from({ length: n }, (_, j) => {
            const fila = Math.floor(j / COLUMNA.porFila);
            const enFila = Math.min(COLUMNA.porFila, n - fila * COLUMNA.porFila);
            const ya = tramo(f, CORTE_LEY + 4 + fila + g, 6);
            return ya > 0 ? <Gente key={`${g}-${j}`} x={x + ((j % COLUMNA.porFila) - (enFila - 1) / 2) * COLUMNA.dx} y={COLUMNA.arriba + 14 + (fila + 1) * COLUMNA.dy - 4} ancho={25} opacidad={ya} /> : null;
          });
        })}
        {GRUPOS.map((_, g) => {
          const medio = (PISO - 1) / 2;
          // la del medio cae con "un solo diputado" y las otras cuatro, con "tiene 5"
          const desde = g === medio ? M.solo - 4 : M.piso + [0, 1, 0, 2, 3][g] * 3 - 2;
          const k = tramo(f, desde, 8, suave);
          if (k <= 0) return null;
          const x = CX + (g - medio) * paso;
          const escala = g === medio ? entre(1.05, 0.74, separa) : 0.74;
          return (
            <g key={g} opacity={Math.min(1, k * 4)}>
              <Banca x={x} y={COLUMNA.arriba - 8 - (1 - k) * 50} escala={escala} />
            </g>
          );
        })}
      </Lienzo>
      <Entra f={f} desde={CORTE_LEY + 8} duracion={8} sube={14 * u} style={{ position: "absolute", left: izq, width: ancho, top: 1262 * u }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u }}>
          <svg width={236 * u} height={sello.h * e * u} viewBox={`0 0 ${sello.w} ${sello.h}`} style={{ flex: "none", overflow: "visible" }}>
            <path d={sello.d} fill={REEL.tinta} />
          </svg>
          <div>
            <div style={{ ...letra(56 * u, 900, 80) }}>{MENOR.nombre}</div>
            <div style={{ ...letra(42 * u, 700, 90), marginTop: 4 * u, whiteSpace: "nowrap" }}>{N_TOTAL} mil habitantes</div>
          </div>
        </div>
      </Entra>
      <Entra f={f} desde={M.todas - 4} duracion={8} sube={14 * u} style={{ position: "absolute", left: izq, width: ancho, top: 1446 * u }}>
        <span style={{ display: "inline-block", ...letra(42 * u, 750, 92), color: REEL.tinta, backgroundColor: REEL.papel, borderRadius: 16 * u, padding: `${18 * u}px ${28 * u}px`, whiteSpace: "nowrap" }}>Para presidente, cada voto cuenta igual</span>
      </Entra>
      <Firma color={REEL.papel} />
      <Fuente f={f} desde={CORTE_LEY} />
    </>
  );
};

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
// Una escena entra como una hoja de color que sube y tapa a la anterior, sin fundido: los colores no se mezclan
const ENTRA_ESCENA = 8;
const Hoja: React.FC<{ frame: number; f: number; desde: number; hasta: number; lado?: "abajo" | "derecha"; children: React.ReactNode }> = ({ frame, f, desde, hasta, lado = "abajo", children }) => {
  if (frame < desde || frame >= hasta + ENTRA_ESCENA + 2) return null;
  const k = tramo(f, desde, ENTRA_ESCENA, suave);
  const falta = (1 - k) * 100;
  return <AbsoluteFill style={{ clipPath: lado === "abajo" ? `inset(${falta}% 0 0 0)` : `inset(0 0 0 ${falta}%)` }}>{children}</AbsoluteFill>;
};
const Escena: React.FC = () => {
  const { f, frame } = useReel();
  return (
    <AbsoluteFill style={{ backgroundColor: FONDO.pregunta }}>
      {frame < CORTE + ENTRA_ESCENA + 2 ? <Portada f={f} /> : null}
      <Hoja frame={frame} f={f} desde={CORTE} hasta={CORTE_PESO}>
        <Grafico f={f} />
      </Hoja>
      <Hoja frame={frame} f={f} desde={CORTE_PESO} hasta={CORTE_LEY} lado="derecha">
        <Respuesta f={f} />
      </Hoja>
      <Hoja frame={frame} f={f} desde={CORTE_LEY} hasta={CORTE_CIERRE}>
        <Ley f={f} />
      </Hoja>
      <Hoja frame={frame} f={f} desde={CORTE_CIERRE} hasta={Infinity} lado="derecha">
        <Panel color={FONDO.mayor} />
        <Trama />
        <CierrePregunta
          estilo="marcador"
          f={f}
          desde={CORTE_CIERRE + 3}
          antes={`Cada provincia elige al menos ${n0(PISO)} diputados nacionales.`}
          pregunta={fraseDe("comentarios")}
          leemos={M.leemos}
          pedido="Te leemos en los comentarios"
          tamano={112}
        />
        <Firma color={REEL.tinta} />
      </Hoja>
      <CierreReel desde={OUTRO} />
    </AbsoluteFill>
  );
};

const dato = (desde: number, volumen = 0.3): Efecto => ({ archivo: "caja-dato", desde, volumen });
const tic = (desde: number, volumen = 0.22): Efecto => ({ archivo: "tick-dato", desde, volumen });
const camara = (desde: number, volumen = 0.24): Efecto => ({ archivo: "whoosh-camara", desde, volumen });
const EFECTOS: Efecto[] = [
  ...CAEN.map((_, i) => tic(i * RITMO, 0.26)).filter((e) => e.desde > 0 && e.desde < CORTE),
  camara(CORTE),
  dato(CORTE + 6, 0.26),
  ...Array.from({ length: 8 }, (_, i) => tic(M.el + Math.round((i * LLENA) / 8), 0.12)),
  dato(M.cifraMayor + 8, 0.34),
  camara(VACIA),
  dato(M.cifraMenor + 4, 0.38),
  camara(CORTE_PESO),
  dato(CAE_UNO + 6, 0.32),
  ...Array.from({ length: VOTOS }, (_, i) => tic(M.seis + i * CAE + 6, 0.24)),
  camara(CORTE_LEY),
  dato(M.porque, 0.24),
  dato(M.solo + 3, 0.36),
  ...Array.from({ length: PISO - 1 }, (_, i) => tic(M.piso + i * 3 + 5, 0.26)),
  dato(M.piso + 8, 0.3),
  camara(CORTE_CIERRE),
  dato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelVoto: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
