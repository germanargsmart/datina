// "¿Qué vendemos los argentinos al mundo?", segunda versión (20 de diciembre de 2026), con los afiches y las fotos que pasó el
// autor. Guion: guiones/exportaciones-canasta-voz.md. Cada producto es un afiche de su material: los porotos, el petróleo,
// el papel celeste con la camioneta y el film sobre la carne. Las piezas están en materiales.tsx.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import datos from "../../datos/exportaciones-canasta.json";
import guion from "../../datos/exportaciones-canasta-voz.json";
import origen from "../../datos/origen-comercio.json";
import tiempos from "../../datos/exportaciones-canasta-40s-grave-palabras-final.json";
import { DATINA } from "../../estilo/datina";
import { pct } from "../../estilo/textos";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { camara, dato, tic } from "../comercio/piezas";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import { SILUETA } from "../voto-reel/siluetas";
import {
  Afiche, Avanza, Buque, Cae, Capa, CREMA, Cursiva, Escena, Estampa, Etiqueta, Firma, Fuente, Lienzo, mapaDe, MapaOrigen, mono, Pieza, posado,
  PreguntaFinal, Recorte, recorte, Reloj, Rio, saira, textura, TINTA, tope, tramo, useF,
} from "./materiales";

const VOZ = { archivo: "voz/exportaciones-canasta-40s-grave-final.wav", palabras: tiempos as VozEditada };
const { soja: SOJA, petroleo: PETROLEO, autos: AUTOS, carne: CARNE, resto: RESTO, anio: ANIO } = datos;
const fraseDe = (id: string) => guion.frases.find((x) => x.id === id)?.texto ?? "";
if (!fraseDe("soja").includes(`${SOJA.n}%`) || !fraseDe("petroleo").includes(`${PETROLEO.n}%`) || !fraseDe("autos").includes(`${AUTOS.n}%`) || fraseDe("respuesta") !== `${CARNE.n}%.`)
  throw new Error("La voz dice otra cosa que los datos: node scripts/guion-voz-exportaciones-canasta.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/exportaciones-canasta-voz.md");
const M = {
  esta: cue("total", "Esta"),
  canasta: cue("total", "canasta"),
  exportadora: cue("total", "exportadora"),
  de: cue("total", "de"),
  soja: cue("soja", "La"),
  sojaN: cue("soja", `${SOJA.n}%`),
  cosecha: cue("cosecha", "Se"),
  buenos: cue("cosecha", "Buenos"),
  cordoba: cue("cosecha", "Córdoba"),
  santa: cue("cosecha", "Santa"),
  harina: cue("harina", "harina"),
  petroleo: cue("petroleo", "El"),
  petroleoN: cue("petroleo", `${PETROLEO.n}%`),
  mayoria: cue("neuquen", "La"),
  neuquen: cue("neuquen", "Neuquén"),
  autos: cue("autos", "Autos"),
  autosN: cue("autos", `${AUTOS.n}%`),
  salen: cue("fabricas", "Salen"),
  fabBuenos: cue("fabricas", "Buenos"),
  fabCordoba: cue("fabricas", "Córdoba"),
  famosa: cue("falta", "Y"),
  carne: cue("falta", "carne"),
  carneN: cue("respuesta", `${CARNE.n}%`),
  entonces: cue("significa", "Entonces"),
  al: cue("significa", "al"),
  mas: cue("significa", "más"),
  vehiculos: cue("significa", "vehículos"),
  queCarne: cue("significa", "que"),
  laCarne: cue("significa", "carne"),
  finSoja: cue("significa", "soja"),
  pregunta: cue("comentarios", "Qué"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = { total: M.esta - 5, soja: M.soja - 5, petroleo: M.petroleo - 5, autos: M.autos - 5, carne: M.famosa - 5, fin: M.entonces - 5, cierre: M.pregunta - 5 };
const HARINA = M.harina - 3;
const NQN_ETIQUETA = M.neuquen - 14;
const SALEN_ETIQUETA = M.salen + 6;
const SE_VE: [string, number, number][] = [
  ["La canasta", M.de + 8, C.soja],
  ["La soja", M.sojaN + 10, M.cosecha],
  ["Las provincias de la soja", M.santa + 9, C.petroleo],
  ["Harina y aceite", HARINA + 12, C.petroleo],
  ["El petróleo", M.petroleoN + 10, C.autos],
  ["Neuquén", NQN_ETIQUETA + 12, C.autos],
  ["Los vehículos", M.autosN + 10, C.carne],
  ["Las fábricas", M.fabCordoba - 2, C.carne],
  ["La carne", M.carneN + 10, C.fin],
  ["La conclusión", M.finSoja + 6, C.cierre],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entera 1,2 s antes de irse (${hasta - desde} cuadros)`);

export const DURACION_REEL_VENTAS = duracionReel(VOZ.palabras, M.datina);
export const marcasReelVentas: Marcas = {
  escenas: [0, C.total, C.soja, M.sojaN, M.cosecha, M.santa, M.harina, C.petroleo, M.petroleoN, M.mayoria, C.autos, M.autosN, M.salen, C.carne, M.carneN, C.fin, M.finSoja, C.cierre],
  cierre: M.datina,
};
const DEL_VALOR = `del valor exportado en ${ANIO}`;
const entero = (v: number) => pct(Math.round(v));
const sombraLetra = { filter: "drop-shadow(0 12px 18px rgba(0,0,0,.5))" };
const Mono: React.FC<{ x: number; y: number; color: string; t?: number; children: React.ReactNode }> = ({ x, y, color, t = 34, children }) => (
  <text x={x} y={y} fontFamily={mono} fontWeight={700} fontSize={t} fill={color}>
    {children}
  </text>
);

// ─── 1. La pregunta: el buque sale mientras se hace ─────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DATINA.sol }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Lienzo>
      <Cursiva x={62} y={452} t={190} color={TINTA}>¿Qué</Cursiva>
      <Afiche x={64} y={806} t={440} ancho={838} color={TINTA}>VENDEMOS</Afiche>
      <Cursiva x={62} y={950} t={118} color={TINTA}>los argentinos</Cursiva>
      <Afiche x={64} y={1250} t={372} ancho={838} color={DATINA.celesteFuerte}>AL MUNDO?</Afiche>
    </Lienzo>
    <Rio y={1500} desfase={2} color="#7cc0e8" />
    <Buque desde={0} x0={-200} x1={40} dura={C.total + 12} y={1320} w={1000} />
    <Rio y={1545} desfase={0} color={DATINA.celesteFuerte} />
    <Capa src={textura("plastico.png")} opacidad={0.6} />
    <Firma color={TINTA} sinSol />
  </AbsoluteFill>
);

// ─── 2. La canasta: caen los cuatro productos ───────────────────────────────────────────────────────────────────
const Canasta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#c99a63" }}>
    <Avanza desde={C.total} hasta={1.06}><Capa src={textura("kraft.jpg")} /></Avanza>
    <Lienzo><Cursiva x={60} y={390} t={150} color={TINTA}>La canasta</Cursiva></Lienzo>
    <Cae en={M.exportadora}><Lienzo><Afiche x={62} y={690} t={370} ancho={840} color={TINTA}>EXPORTADORA</Afiche></Lienzo></Cae>
    <Cae en={M.de - 4} desde="izquierda"><Lienzo><Cursiva x={60} y={800} t={120} color="#8d1420">de {ANIO}</Cursiva></Lienzo></Cae>
    <Pieza src={recorte("cosechadora.png")} x={10} y={830} w={1010} en={M.canasta} giro={-1} />
    <Cae en={M.canasta + 9} giro={10}>
      <Estampa x={560} y={1130} w={350} h={430} giro={5}><Img src={recorte("torre.jpg")} style={{ height: "100%", marginLeft: -40 }} /></Estampa>
    </Cae>
    <Pieza src={recorte("camioneta.png")} x={10} y={1160} w={700} en={M.canasta + 18} giro={-3} />
    <Pieza src={recorte("vacas.png")} x={250} y={1400} w={640} en={M.canasta + 27} giro={2} />
    <Firma color={TINTA} />
  </AbsoluteFill>
);

// ─── 3. La soja: la cifra, dónde se cosecha y cómo sale ─────────────────────────────────────────────────────────
const MAPA = { x: 250, y: 690, w: 560, h: 820 };
const provincias = mapaDe(origen.soja.provincias.map((p) => p.codigo), MAPA.w, MAPA.h);
const EN_PROVINCIA: Record<string, number> = { "06": M.buenos, "14": M.cordoba, "82": M.santa };
// Cuánto se corre cada nombre del centro de su provincia, para que no se pisen
const CORRE: Record<string, [string, number, number]> = { "06": ["-42%", 10, 20], "14": ["-72%", 0, 30], "82": ["-14%", 10, -30] };
const Soja: React.FC = () => {
  const f = useF() ?? 0;
  const k = tramo(f, M.cosecha, 12, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a1c0d" }}>
      <Avanza desde={C.soja} dura={260} hasta={1.3}><Capa src={textura("porotos.jpg")} /></Avanza>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(24,14,4,.78) 0%, rgba(24,14,4,.5) 30%, rgba(24,14,4,.12) 60%, rgba(24,14,4,.6) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "rgba(24,14,4,.5)", opacity: k }} />
      <AbsoluteFill style={{ transform: `scale(${1 - 0.48 * k})`, transformOrigin: "62px 235px" }}>
        <Lienzo style={sombraLetra}><Cursiva x={60} y={470} t={230} color={CREMA}>Soja</Cursiva></Lienzo>
        <Cae en={M.sojaN - 2} centro="40% 40%">
          <Lienzo style={sombraLetra}>
            <Afiche x={62} y={968} t={640} ancho={840} color={DATINA.sol}>{entero(SOJA.n)}</Afiche>
            <Mono x={64} y={1046} color={CREMA} t={46}>{DEL_VALOR}</Mono>
          </Lienzo>
        </Cae>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: k, maskImage: "radial-gradient(ellipse 470px 560px at 560px 1180px, black 55%, transparent 100%)" }}>
        <Lienzo>
          <g transform={`translate(${MAPA.x} ${MAPA.y})`}>
            {provincias.map((p) => <path key={p.codigo} d={p.d} fill="rgba(246,238,219,.13)" stroke="rgba(246,238,219,.4)" strokeWidth={2.5} />)}
          </g>
        </Lienzo>
      </AbsoluteFill>
      {origen.soja.provincias.map((p) => {
        const g = provincias.find((q) => q.codigo === p.codigo);
        const en = EN_PROVINCIA[p.codigo] - 3;
        if (!g || f < en) return null;
        const [x, y] = [MAPA.x + g.centro[0], MAPA.y + g.centro[1]];
        return (
          <Cae key={p.codigo} en={en} centro={`${x / 10.8}% ${y / 19.2}%`}>
            <Lienzo><Recorte d={g.d} relleno={textura("porotos.jpg")} x={MAPA.x} y={MAPA.y} escala={1} borde={9} zoom={0.75} /></Lienzo>
          </Cae>
        );
      })}
      {origen.soja.provincias.map((p) => {
        const g = provincias.find((q) => q.codigo === p.codigo);
        const en = EN_PROVINCIA[p.codigo] - 2;
        if (!g || f < en) return null;
        const [corre, dx, dy] = CORRE[p.codigo];
        return (
          <Cae key={p.codigo} en={en} centro={`${(MAPA.x + g.centro[0]) / 10.8}% ${(MAPA.y + g.centro[1]) / 19.2}%`}>
            <div style={{ position: "absolute", left: MAPA.x + g.centro[0] + dx, top: MAPA.y + g.centro[1] + dy, transform: `translate(${corre}, -50%) rotate(-2deg)`, backgroundColor: CREMA, color: TINTA, borderRadius: 8, padding: "2px 18px 6px", whiteSpace: "nowrap", fontFamily: saira, fontSize: 66, fontWeight: 900, lineHeight: 1.05, boxShadow: "0 10px 18px rgba(0,0,0,.45)" }}>
              {p.nombre} <span style={{ color: "#a5690a" }}>{entero(p.pct)}</span>
            </div>
          </Cae>
        );
      })}
      {f >= M.cosecha && f < HARINA + 2 ? (
        <Img
          src={recorte("cosechadora.png")}
          style={{ position: "absolute", width: 700, top: 1330 + 4 * Math.sin(posado(f) * 0.52), left: interpolate(posado(f), [M.cosecha, HARINA], [1120, -780], tope), filter: "drop-shadow(0 16px 14px rgba(0,0,0,.5))" }}
        />
      ) : null}
      <Cae en={HARINA} desde="abajo" giro={9}>
        <Etiqueta x={84} y={1312} w={800} semilla={3} giro={-2} filas={[{ rotulo: "Sale, sobre todo, como", valor: <span style={{ fontSize: 92, lineHeight: 0.95 }}>Harina y aceite</span> }]} />
      </Cae>
      <Fuente texto={`INDEC (${ANIO}). Cosecha: Agricultura (2024/25)`} />
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};

// ─── 4. El petróleo: la cigüeña trabaja, y Neuquén se llena con una torre ───────────────────────────────────────
// La máquina es la silueta de la foto, separada en base y viga. La viga gira sobre su apoyo de atrás, en (130, 580)
const Maquina: React.FC = () => {
  const f = posado(useF() ?? 0);
  const a = 4.2 * Math.sin(f * 0.1);
  const r = (a * Math.PI) / 180;
  const gira = (x: number, y: number) => [130 + (x - 130) * Math.cos(r) - (y - 580) * Math.sin(r), 580 + (x - 130) * Math.sin(r) + (y - 580) * Math.cos(r)];
  const cable = gira(1124, 615);
  return (
    <svg viewBox="-150 -60 1500 1440" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
      <image href={recorte("cielo.jpg")} x={-400} y={-200} width={2100} height={1640} preserveAspectRatio="none" />
      <path d="M-400 1296 L1700 1290 L1700 1600 L-400 1600Z" fill={TINTA} />
      {[[824, 820], [978, 952]].map(([x, pie]) => {
        const [p, q] = gira(x, 440);
        return <path key={x} d={`M${p} ${q} L${pie} ${q + 590}`} stroke={TINTA} strokeWidth={24} />;
      })}
      <path d={`M${cable[0]} ${cable[1]} V1300`} stroke={TINTA} strokeWidth={7} />
      <image href={recorte("ciguena-base.png")} width={1200} height={1314} />
      <g transform={`rotate(${a} 130 580)`}><image href={recorte("ciguena-viga.png")} width={1200} height={1314} /></g>
    </svg>
  );
};
const NQN = SILUETA["58"];
const NQN_ALTO = 500;
const NQN_ANCHO = (NQN.w / NQN.h) * NQN_ALTO;
const Petroleo: React.FC = () => {
  const f = useF() ?? 0;
  const seVa = tramo(f, M.mayoria - 2, 11, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ backgroundColor: "#111216" }}>
      <Avanza desde={C.petroleo} dura={170} hasta={1.16}><Capa src={textura("petroleo.jpg")} /></Avanza>
      <Lienzo style={sombraLetra}>
        <Cursiva x={60} y={358} t={112} color={CREMA}>Petróleo, gas</Cursiva>
        <Cursiva x={60} y={462} t={112} color={CREMA}>y derivados</Cursiva>
      </Lienzo>
      <Cae en={M.petroleoN - 2} centro="35% 35%">
        <Lienzo style={sombraLetra}>
          <Afiche x={62} y={808} t={450} ancho={700} color={DATINA.sol}>{entero(PETROLEO.n)}</Afiche>
          <Mono x={64} y={864} color={CREMA}>{DEL_VALOR}</Mono>
        </Lienzo>
      </Cae>
      {seVa < 1 ? (
        <AbsoluteFill style={{ transform: `translate(${-seVa * 1150}px, ${-330 * (1 - tramo(f, M.petroleoN - 8, 11, Easing.inOut(Easing.cubic)))}px)` }}>
          <Cae en={C.petroleo + 7} desde="abajo" giro={6}><Estampa x={84} y={910} w={800} h={640} giro={-2}><Maquina /></Estampa></Cae>
        </AbsoluteFill>
      ) : null}
      <Cae en={M.mayoria + 4} centro="45% 60%">
        <Lienzo>
          <Recorte d={NQN.d} relleno={recorte("torre.jpg")} x={487 - NQN_ANCHO / 2} y={898} escala={NQN_ALTO / NQN.h} borde={16} caja={{ x: NQN_ANCHO / 2 - 292, y: 0, w: 600, h: 548 }} />
        </Lienzo>
      </Cae>
      <Cae en={NQN_ETIQUETA} desde="abajo" giro={8}>
        <Etiqueta
          x={84} y={1334} w={800} giro={-2} semilla={5}
          filas={[{ rotulo: `Neuquén, ${ANIO}`, valor: <>{entero(origen.petroleo.provincias[0].pct)} <span style={{ fontSize: 42, fontWeight: 800 }}>de los combustibles y la energía exportados</span></>, grande: true }]}
        />
      </Cae>
      <Fuente texto={datos.fuente} />
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};

// ─── 5. Los vehículos ───────────────────────────────────────────────────────────────────────────────────────────
const Autos: React.FC = () => {
  const f = useF() ?? 0;
  const ya = origen.autos.provincias.filter((p) => f >= (p.codigo === "06" ? M.fabBuenos : M.fabCordoba) - 2);
  return (
    <AbsoluteFill style={{ backgroundColor: "#4fa9de" }}>
      <Capa src={textura("papel.png")} modo="multiply" />
      <Lienzo>
        <Cursiva x={60} y={358} t={104} color={TINTA}>Autos, camionetas</Cursiva>
        <Cursiva x={60} y={458} t={104} color={TINTA}>y autopartes</Cursiva>
      </Lienzo>
      <Cae en={M.autosN - 2} centro="35% 35%">
        <Lienzo>
          <Afiche x={62} y={808} t={450} ancho={700} color={CREMA}>{entero(AUTOS.n)}</Afiche>
          <Mono x={64} y={864} color={TINTA}>{DEL_VALOR}</Mono>
        </Lienzo>
      </Cae>
      <AbsoluteFill style={{ transform: `translateY(${-250 * (1 - tramo(f, M.autosN - 8, 11, Easing.inOut(Easing.cubic)))}px)` }}>
        <Rio y={1330} desfase={1} color="#2f3238" />
        <div style={{ position: "absolute", left: 0, top: 1900, width: 1080, height: 400, backgroundColor: "#2f3238" }} />
        <Lienzo><path d="M-400 1690 H1500" stroke={CREMA} strokeWidth={16} strokeDasharray="120 90" strokeDashoffset={-posado(f) * 13} /></Lienzo>
        <Pieza src={recorte("camioneta.png")} x={60} y={925} w={860} en={M.autos} desde="izquierda" sale={M.salen - 4} dura={16} />
      </AbsoluteFill>
      <Pieza src={recorte("autos.png")} x={70} y={885} w={820} en={M.salen} desde="izquierda" dura={16} giro={1} />
      <Cae en={SALEN_ETIQUETA} desde="abajo" giro={8}>
        <Etiqueta
          x={84} y={1232} w={800} semilla={17} giro={-2}
          filas={[{ rotulo: "Salen, sobre todo, de", valor: <div style={{ fontSize: 80, lineHeight: 0.98, height: 158 }}>{ya.map((p) => <div key={p.codigo}>{p.nombre}</div>)}</div> }]}
          lado={<MapaOrigen codigos={ya.map((p) => p.codigo)} alto={190} color={DATINA.celesteFuerte} />}
        />
      </Cae>
      <Fuente texto={`${datos.fuente}. Origen: 1er semestre`} color={CREMA} />
      <Firma color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 6. La carne ────────────────────────────────────────────────────────────────────────────────────────────────
const Carne: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#cf1f28" }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 45% 40%, rgba(0,0,0,0) 45%, rgba(40,0,0,.5) 100%)" }} />
    <Lienzo><Cursiva x={60} y={412} t={128} color={CREMA}>¿Y la famosa</Cursiva></Lienzo>
    <Cae en={M.carne - 3} centro="45% 35%"><Lienzo><Afiche x={60} y={860} t={560} ancho={842} color={CREMA}>CARNE?</Afiche></Lienzo></Cae>
    <Avanza desde={C.carne} dura={130} hasta={1.05}><Pieza src={recorte("vacas.png")} x={-50} y={870} w={1180} en={C.carne + 5} desde="abajo" dura={16} /></Avanza>
    <Capa src={textura("plastico.png")} giro="scaleX(-1)" opacidad={0.62} />
    <Cae en={M.carneN - 2}>
      <Etiqueta
        x={84} y={1205} w={800} giro={-3} semilla={7} color="#fffdf6"
        filas={[
          { rotulo: `Carne vacuna, ${ANIO}`, valor: "Del valor exportado" },
          { rotulo: "Origen, con las otras carnes", valor: origen.carne.provincias.map((p) => p.nombre).join(" y ") },
        ]}
        lado={<div style={{ width: 270, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 262, lineHeight: 0.8, color: "#b3161d" }}>{entero(CARNE.n)}</div>}
      />
    </Cae>
    <Fuente texto={`${datos.fuente}. Origen: 1er semestre`} caja />
    <Firma color={CREMA} />
  </AbsoluteFill>
);

// ─── 7. Qué significa: cada producto es una barra de su material ────────────────────────────────────────────────
const PX = 22; // píxeles por cada punto del valor exportado
const FILAS = [
  { nombre: "Soja", n: SOJA.n, fondo: textura("porotos.jpg"), color: null, late: M.finSoja, foto: null },
  { nombre: "Petróleo, gas y derivados", n: PETROLEO.n, fondo: textura("petroleo.jpg"), color: null, late: null, foto: null },
  { nombre: "Vehículos y autopartes", n: AUTOS.n, fondo: textura("papel.png"), color: "#2c8ac6", late: M.vehiculos, foto: { src: "camioneta.png", x: 560, w: 235, dy: 0 } },
  { nombre: "Carne vacuna", n: CARNE.n, fondo: textura("papel.png"), color: "#cf1f28", late: M.laCarne, foto: { src: "vacas.png", x: 330, w: 190, dy: -8 } },
];
const Final: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill style={{ backgroundColor: CREMA }}>
      <Capa src={textura("papel.png")} modo="multiply" />
      <Cae en={M.al - 2} desde="izquierda"><Lienzo><Cursiva x={60} y={326} t={80} color={TINTA}>Al mundo le vendemos</Cursiva></Lienzo></Cae>
      <Cae en={M.mas - 2} centro="45% 25%"><Lienzo><Afiche x={62} y={566} t={226} ancho={840} color="#2c7fb8">MÁS VEHÍCULOS</Afiche></Lienzo></Cae>
      <Cae en={M.queCarne - 2} desde="izquierda"><Lienzo><Cursiva x={60} y={650} t={80} color={TINTA}>que carne y, sobre todo,</Cursiva></Lienzo></Cae>
      <Cae en={M.finSoja - 6} centro="40% 40%"><Lienzo><Afiche x={62} y={876} t={280} ancho={520} color="#a5690a">SOJA</Afiche></Lienzo></Cae>
      {FILAS.map((q, i) => {
        const k = tramo(f, C.fin + 7 + i * 4, 12);
        const late = q.late ? 1 + 0.07 * Math.sin(interpolate(posado(f), [q.late, q.late + 14], [0, Math.PI], tope)) : 1;
        if (!k) return null;
        return (
          <div key={q.nombre} style={{ position: "absolute", left: 64, top: 912 + i * 146, height: 118, transform: `scale(${late})`, transformOrigin: "0% 50%", display: "flex", alignItems: "center" }}>
            <div style={{ width: q.n * PX * k, height: 118, overflow: "hidden", backgroundColor: q.color ?? TINTA, boxShadow: "0 10px 14px rgba(0,0,0,.35)" }}>
              <Img src={q.fondo} style={{ width: 1080, maxWidth: "none", marginTop: q.nombre.startsWith("Petróleo") ? -455 : -700, mixBlendMode: q.color ? "multiply" : "normal" }} />
            </div>
            <div style={{ marginLeft: 20, color: TINTA, whiteSpace: "nowrap" }}>
              <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 92, lineHeight: 0.82 }}>{entero(q.n)}</div>
              <div style={{ fontFamily: saira, fontWeight: 800, fontSize: 40, lineHeight: 1.1 }}>{q.nombre}</div>
            </div>
            {q.foto && k > 0.6 ? <Img src={recorte(q.foto.src)} style={{ position: "absolute", left: q.foto.x, top: q.foto.dy, width: q.foto.w, filter: "drop-shadow(0 8px 8px rgba(0,0,0,.3))" }} /> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 64, top: 1500, width: 846, fontFamily: mono, fontWeight: 500, fontSize: 24, lineHeight: 1.25, color: TINTA }}>
        El otro {pct(RESTO)}: maíz, oro y plata (que superan a la carne), trigo y todo lo demás
      </div>
      <Fuente texto={`${datos.fuente}, % del valor exportado`} color={TINTA} />
      <Firma color={TINTA} />
    </AbsoluteFill>
  );
};
const Cierre: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DATINA.sol }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    <Rio y={1560} desfase={2} color="#7cc0e8" />
    <Buque desde={C.cierre} x0={-260} x1={60} dura={110} y={1410} w={860} />
    <Rio y={1605} desfase={0} color={DATINA.celesteFuerte} />
    <Capa src={textura("plastico.png")} opacidad={0.5} />
    <PreguntaFinal arriba="¿Qué te" grande="SORPRENDIÓ?" desde={C.cierre} leemos={M.leemos - 3} />
    <Firma color={TINTA} sinSol />
  </AbsoluteFill>
);

const EFECTOS: Efecto[] = [
  ...Object.values(C).map((t) => camara(t)),
  ...[0, 9, 18, 27].map((t) => tic(M.canasta + t + 4, 0.24)),
  ...[M.sojaN, M.autosN, M.carneN].map((t) => dato(t + 2, 0.36)),
  dato(M.petroleoN + 6, 0.24), // más bajo y después del golpe de la voz: juntos pasaban el pico (+0,5 dB)
  ...[M.buenos, M.cordoba, M.santa, M.fabBuenos, M.fabCordoba, M.vehiculos, M.laCarne].map((t) => tic(t, 0.24)),
  ...[HARINA, NQN_ETIQUETA, M.carne, M.finSoja].map((t) => dato(t + 3, 0.22)),
  camara(M.mayoria - 2, 0.16),
  camara(M.salen - 2, 0.16),
];
// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelVentas: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={C.total}><Pregunta /></Escena>
        <Escena desde={C.total} hasta={C.soja}><Canasta /></Escena>
        <Escena desde={C.soja} hasta={C.petroleo} lado="abajo"><Soja /></Escena>
        <Escena desde={C.petroleo} hasta={C.autos}><Petroleo /></Escena>
        <Escena desde={C.autos} hasta={C.carne} lado="izquierda"><Autos /></Escena>
        <Escena desde={C.carne} hasta={C.fin} lado="abajo"><Carne /></Escena>
        <Escena desde={C.fin} hasta={C.cierre}><Final /></Escena>
        <Escena desde={C.cierre} hasta={Infinity} lado="abajo"><Cierre /></Escena>
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
