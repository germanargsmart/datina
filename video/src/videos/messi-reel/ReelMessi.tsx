// "¿Qué lo hace a Messi el mejor futbolista de la historia?" (20 de diciembre de 2026). Pedido del autor: "bien interactivo, con
// imágenes como en mi repo de datina, rutas de tiempo, clubes, selección". Con los afiches de ../comercio-afiches y fotos libres
// (scripts/preparar-fotos-messi.py). Guion y datos: node scripts/guion-voz-messi-microdata.mjs. Voz grave grabada de nuevo el
// 21 de diciembre de 2026: los tiempos salen de esa toma. El mismo día pidió afirmar cada récord en lugar de "por qué
// dicen que": salieron el giro del equipo y "¿Qué hizo él?" y entraron los Balones de Oro. El 21 pidió "cuántas veces fue elegido MVP" y datos
// curiosos: entraron Figura, Premios, Edades y Corre, y salieron "hace de todo", la suma, el álbum desde 1966 y los remates de Qatar.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import datos from "../../datos/messi-microdata.json";
import guion from "../../datos/messi-microdata-voz.json";
import tiempos from "../../datos/messi-microdata-40s-grave-palabras-final.json";
import { DATINA } from "../../estilo/datina";
import { n0 } from "../../estilo/textos";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { camara, dato, tic } from "../comercio/piezas";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import {
  Afiche, Cae, Capa, CREMA, Cursiva, Escena, Estampa, estrella, Etiqueta, Firma, foto, Fuente, Lienzo, mono, Pieza, posado, Reloj, saira, textura, TINTA, tope, tramo, useF,
} from "../comercio-afiches/materiales";

const VOZ = { archivo: "voz/messi-microdata-40s-grave-final.wav" as string | null, palabras: tiempos as VozEditada };
const CELESTE = "#4fa9de";
const BLAU = "#a50044";

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/messi-microdata-voz.md");
const M = {
  una: cue("titulos", "Empecemos"),
  t48: cue("titulos", "48"),
  record: cue("titulos", "ningún"),
  otra: cue("victorias", "En"),
  v23: cue("victorias", "23"),
  klose: cue("victorias", "Klose"),
  suma: cue("balones", "Y"),
  b8: cue("balones", String(datos.balones)),
  cristiano: cue("balones", "tiene"),
  enCarrera: cue("carrera", "En"),
  c937: cue("carrera", String(datos.carrera.goles)),
  cristianoC: cue("carrera", "Cristiano"),
  pero: cue("pases", "Pero"),
  recordPases: cue("pases", "lidera"),
  c400: cue("pases", String(datos.carrera.asistPiso)),
  y2012: cue("doce", "Y"),
  d91: cue("doce", String(datos.carrera.en2012)),
  maximo: cue("doce", "máximo"),
  desde2009: cue("figura", "Desde"),
  uno: cue("figura", "uno"),
  dosP: cue("figura", "dos"),
  copas: cue("mvp", "En"),
  v16: cue("mvp", "16"),
  otroRecord: cue("mvp", "otro"),
  con18: cue("joven", "Con"),
  a18: cue("joven", "18"),
  joven: cue("joven", "joven"),
  repitio: cue("viejo", "Lo"),
  a39: cue("viejo", "39"),
  nadieAntes: cue("viejo", "nadie"),
  grupos: cue("corre", "En"),
  corrio: cue("corre", "corrió"),
  ultimo: cue("corre", "último"),
  pero2: cue("goleador", "Pero"),
  goleador: cue("goleador", "goleador"),
  enGoles: cue("goles", "Entre"),
  segundo: cue("goles", String(datos.goles)),
  mbappe: cue("goles", "Mbappé"),
  enAsist: cue("asistencias", "En"),
  primero: cue("asistencias", "arriba"),
  doce: cue("asistencias", "12"),
  gambeta: cue("gambetas", "Y"),
  rompio: cue("gambetas", "dejó"),
  maradona: cue("gambetas", "Maradona"),
  g105: cue("gambetas", "105"),
  peroEn: cue("tres", "En"),
  nadie: cue("tres", "nadie"),
  tres: cue("tres", "tres"),
  pregunta: cue("comentarios", "Para"),
  mejor: cue("comentarios", "mejor"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = {
  titulos: M.una - 5, victorias: M.otra - 5, balones: M.suma - 5, carrera: M.enCarrera - 5, doce: M.y2012 - 5, figura: M.desde2009 - 5, premios: M.copas - 5, edades: M.con18 - 5, corre: M.grupos - 5,
  goles: M.enGoles - 5, asist: M.enAsist - 5, gambetas: M.gambeta - 5, tres: M.peroEn - 5, cierre: M.pregunta - 5,
};
// Cuándo llega cada Mundial
const llega = (i: number) => C.victorias + 4 + i * 6.5;
const SE_VE: [string, number, number][] = [
  ["48 títulos", M.t48 + 16, C.victorias],
  ["Los seis Mundiales", llega(5) + 9, M.klose],
  ["Klose", M.klose + 12, C.balones],
  ["Los ocho balones", M.b8 + 4, M.cristiano],
  ["Cristiano Ronaldo", M.cristiano + 12, C.carrera],
  ["Solo Cristiano tiene más goles", M.cristianoC + 12, M.recordPases - 2],
  ["Lidera en asistencias", M.recordPases + 10, C.doce],
  ["Lo máximo en un año", M.maximo + 4, C.figura],
  ["Uno de cada dos", M.dosP + 20, C.premios],
  ["Los premios de Cristiano", M.otroRecord + 12, C.edades],
  ["El más joven", M.joven + 8, C.corre],
  ["Nadie a los 39", M.nadieAntes + 10, C.corre],
  ["Último", M.ultimo + 10, M.pero2],
  ["Los que siguen", M.goleador + 20, C.goles],
  ["Mbappé", M.mbappe, C.asist],
  ["Los doce pases", M.doce + 4, C.gambetas],
  ["Maradona, 105", M.g105 + 12, C.tres],
  ["Las tres a la vez", M.tres + 10, C.cierre],
];
const APURADOS = SE_VE.filter(([, desde, hasta]) => hasta - desde < 36).map(([nombre, desde, hasta]) => `${nombre} (${hasta - desde} cuadros)`);
if (APURADOS.length) throw new Error(`No se ven enteros 1,2 s antes de irse: ${APURADOS.join(", ")}`);
export const DURACION_REEL_MESSI = duracionReel(VOZ.palabras, M.datina);
export const marcasReelMessi: Marcas = {
  escenas: [0, C.titulos, M.t48, C.victorias, M.klose, C.balones, M.cristiano, C.carrera, M.pero, C.doce, M.maximo, C.figura, M.dosP, C.premios, M.otroRecord, C.edades, M.repitio, C.corre, M.pero2, C.goles, C.asist, C.gambetas, M.g105, C.tres, C.cierre],
  cierre: M.datina,
};

// ─── Piezas propias ─────────────────────────────────────────────────────────────────────────────────────────────
const sombra = { filter: "drop-shadow(0 10px 12px rgba(0,0,0,.4))" };
const bandera = (b: string) => staticFile(`banderas/${b}.svg`);
const en100 = (x: number, y: number) => `${x / 10.8}% ${y / 19.2}%`;
const Fondo: React.FC<{ color: string; children: React.ReactNode; firma?: string; fuente?: string }> = ({ color, children, firma = CREMA, fuente }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.3} />
    {fuente ? <Fuente texto={fuente} color={firma} /> : null}
    <Firma color={firma} sinSol={color === DATINA.sol} />
  </AbsoluteFill>
);
// La pelota del Mundial de 1970, recortada. Apagada: un partido o un remate que no cuenta
const ORO = "sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.12) contrast(1.1)";
const Bola: React.FC<{ x: number; y: number; t: number; en?: number; apagada?: boolean; aro?: string; oro?: boolean }> = ({ x, y, t, en = 0, apagada, aro, oro }) => {
  const f = useF() ?? 1e4;
  const k = en ? tramo(f, en, 8, Easing.out(Easing.back(2))) : 1;
  if (!k) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: t, height: t, transform: `scale(${k})`, borderRadius: "50%", backgroundColor: aro, boxShadow: aro ? `0 0 0 ${t * 0.09}px ${aro}` : undefined }}>
      <Img src={foto("pelota-1970")} style={{ width: t, height: t, objectFit: "contain", opacity: apagada ? 0.28 : 1, filter: oro ? ORO : undefined }} />
    </div>
  );
};
const Rotulo: React.FC<{ x: number; y: number; t?: number; color?: string; fondo?: string; giro?: number; children: React.ReactNode }> = ({ x, y, t = 46, color = TINTA, fondo = CREMA, giro = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${giro}deg)`, backgroundColor: fondo, color, fontFamily: saira, fontWeight: 900, fontSize: t, lineHeight: 1, padding: `${t * 0.14}px ${t * 0.3}px ${t * 0.18}px`, whiteSpace: "nowrap", boxShadow: "0 8px 10px rgba(0,0,0,.35)" }}>{children}</div>
);
// El puesto, en una medalla de oro o de plata
const Puesto: React.FC<{ n: number; x: number; y: number; t: number; en: number }> = ({ n, x, y, t, en }) => (
  <Cae en={en} centro={en100(x + t / 2, y + t / 2)} giro={-30}>
    <div style={{ position: "absolute", left: x, top: y, width: t, height: t, boxSizing: "border-box", borderRadius: "50%", border: `${t * 0.06}px solid ${CREMA}`, backgroundImage: n === 1 ? `url(${textura("oro.jpg")})` : "linear-gradient(135deg,#f3f5f7,#9aa3ad 55%,#dfe4e8)", backgroundSize: "cover", boxShadow: "0 12px 16px rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: saira, fontWeight: 900, fontSize: t * 0.62, color: TINTA }}>{n}.º</div>
  </Cae>
);

// ─── 1. La pregunta: Messi en el mismo lugar, año por año ───────────────────────────────────────────────────────
const VESTUARIO = [
  { id: "messi-juegos-2008", anio: 2008 },
  { id: "messi-seleccion-2011", anio: 2011 },
  { id: "messi-barcelona-2014", anio: 2014 },
  { id: "messi-parado-2018", anio: 2018 },
  { id: "messi-qatar-2022", anio: 2022 },
] as const;
const CAMBIO = 15;
const Pregunta: React.FC = () => {
  const f = useF() ?? 0;
  const i = Math.min(VESTUARIO.length - 1, Math.floor(f / CAMBIO));
  const v = VESTUARIO[i];
  const k = i ? tramo(f, i * CAMBIO, 7, Easing.out(Easing.back(2))) : 1;
  const ultimo = i === VESTUARIO.length - 1;
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      <Lienzo>
        <Cursiva x={62} y={370} t={100} color={TINTA}>¿Qué lo hace a</Cursiva>
        <Afiche x={62} y={690} t={400} ancho={840} color={CREMA}>MESSI</Afiche>
        <Cursiva x={62} y={790} t={80} color={TINTA}>el mejor futbolista</Cursiva>
        <Cursiva x={62} y={880} t={80} color={TINTA}>de la historia?</Cursiva>
      </Lienzo>
      <Img src={foto(v.id)} style={{ position: "absolute", left: 120, width: 900, top: ultimo ? 915 : 925, height: ultimo ? 1025 : 695, objectFit: "contain", objectPosition: "50% 100%", transform: `scale(${0.82 + 0.18 * k}) rotate(${(1 - k) * 6}deg)`, transformOrigin: "50% 100%", ...sombra }} />
      <Rotulo x={64} y={940} t={92} giro={-4} fondo={DATINA.sol}>{v.anio}</Rotulo>
    </Fondo>
  );
};

// ─── 2. Los títulos: la cámara recorre la línea de tiempo y después se aleja ─────────────────────────────────────
const EQUIPOS: Record<string, { color: string; banda: string }> = {
  Barcelona: { color: "#1d4fa3", banda: `repeating-linear-gradient(90deg,${BLAU} 0 46px,#154284 46px 92px)` },
  PSG: { color: "#e30613", banda: "linear-gradient(90deg,#0a2a5c 34%,#e30613 34% 66%,#0a2a5c 66%)" },
  "Inter Miami": { color: "#f28cb1", banda: "#f28cb1" },
  Selección: { color: CELESTE, banda: CELESTE },
  "Selección juvenil y olímpica": { color: CELESTE, banda: CELESTE },
};
const enAnio = (a: number) => 70 + (a - 2005) * 39;
const EJE = 1250;
const COPA = "M6 0H30V4H36C36 14 31 19 26 20C24 25 21 27 20 28V36H16V28C15 27 12 25 10 20C5 19 0 14 0 4H6Z";
const esClub = (equipo: string) => !equipo.startsWith("Selección");
const ORDEN = [...datos.titulos].sort((a, b) => a.anio - b.anio);
const COPAS = ORDEN.map((t, i) => {
  const club = esClub(t.equipo);
  const piso = ORDEN.slice(0, i).filter((o) => o.anio === t.anio && esClub(o.equipo) === club).length;
  return { ...t, x: enAnio(t.anio), y: club ? EJE - 48 - piso * 47 : 1404 + piso * 47, en: interpolate(t.anio, [2005, 2026], [C.titulos + 2, M.t48 - 8]) + piso };
});
const cuantos = (equipo: string) => datos.titulos.filter((t) => t.equipo.startsWith(equipo)).length;
const BANDAS = [["Barcelona", enAnio(2005) - 4, enAnio(2021) + 36, 42], ["PSG", enAnio(2022) - 6, enAnio(2023) + 16, 30], ["Inter Miami", enAnio(2023) + 22, enAnio(2026) + 40, 30]] as const;
const Titulos: React.FC = () => {
  const f = posado(useF() ?? 0);
  const avance = interpolate(f, [C.titulos, M.t48 - 4], [0, 1], { ...tope, easing: Easing.inOut(Easing.quad) });
  const lejos = tramo(f, M.t48 - 4, 15, Easing.inOut(Easing.cubic));
  const zoom = 2.1 - 1.1 * lejos;
  const tx = (487 - enAnio(2007.5 + 16 * avance) * zoom) * (1 - lejos);
  const ty = (1180 - 1130 * zoom) * (1 - lejos);
  return (
    <Fondo color="#39414d" fuente={lejos > 0.9 ? "MLS, Sports Illustrated (2026)" : undefined}>
      <AbsoluteFill style={{ transform: `translate(${tx}px,${ty}px) scale(${zoom})`, transformOrigin: "0 0" }}>
        <Img src={foto("messi-juegos-2008")} style={{ position: "absolute", left: 52, top: 830, width: 230, ...sombra }} />
        <Img src={foto("messi-barcelona-2014")} style={{ position: "absolute", left: 320, top: 660, width: 360, ...sombra }} />
        <Img src={foto("messi-miami-2025")} style={{ position: "absolute", left: 716, top: 850, width: 240, ...sombra }} />
        <Img src={foto("escudo-psg")} style={{ position: "absolute", left: 690, top: 734, width: 106, ...sombra }} />
        <Lienzo>
          <defs><pattern id="oro" width={1} height={1}><image href={textura("oro.jpg")} width={60} height={60} preserveAspectRatio="xMidYMid slice" /></pattern></defs>
          <rect x={-900} y={EJE} width={2900} height={7} fill={CREMA} />
          {[2005, 2010, 2015, 2020, 2026].map((a) => <text key={a} x={enAnio(a) + 18} y={EJE + 36} fontFamily={mono} fontWeight={700} fontSize={25} fill={CREMA} textAnchor="middle">{a}</text>)}
          {COPAS.map((c, i) => {
            const k = tramo(f, c.en, 7, Easing.out(Easing.back(2)));
            return k ? (
              <g key={i} transform={`translate(${c.x} ${c.y - (1 - k) * 60})`}>
                <path d={COPA} fill="url(#oro)" stroke="#7a5200" strokeWidth={1} />
                <rect x={8} y={35} width={20} height={10} fill={EQUIPOS[c.equipo].color} stroke={CREMA} strokeWidth={1.5} />
              </g>
            ) : null;
          })}
        </Lienzo>
        {BANDAS.map(([club, a, b, t]) => (
          <div key={club} style={{ position: "absolute", left: a, top: 1298, width: b - a, height: 88, background: EQUIPOS[club].banda, color: club === "Inter Miami" ? TINTA : "#fff", fontFamily: saira, fontWeight: 900, textAlign: "center", boxShadow: "0 6px 8px rgba(0,0,0,.4)", textShadow: club === "Inter Miami" ? undefined : "0 2px 4px rgba(0,0,0,.8)" }}>
            <div style={{ fontSize: t, lineHeight: 1.05, paddingTop: 3 }}>{club}</div>
            <div style={{ fontSize: 46, lineHeight: 0.85 }}>{n0(cuantos(club))}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 236, top: 1404, color: CREMA, fontFamily: saira, fontWeight: 900, fontSize: 50, lineHeight: 1 }}>Selección <span style={{ color: DATINA.sol }}>{n0(cuantos("Selección"))}</span><div style={{ fontFamily: mono, fontWeight: 500, fontSize: 23, marginTop: 4 }}>con juveniles y olímpicos</div></div>
      </AbsoluteFill>
      {lejos < 0.2 ? <Rotulo x={64} y={290} t={150} fondo={DATINA.sol} giro={-2}>{n0(COPAS.filter((c) => c.en <= f).length)}</Rotulo> : null}
      <Cae en={M.t48 - 1} centro="30% 24%"><Lienzo style={sombra}><Afiche x={60} y={590} t={380} ancho={330} color={DATINA.sol}>{n0(COPAS.length)}</Afiche><Cursiva x={420} y={450} t={128} color={CREMA}>títulos</Cursiva></Lienzo></Cae>
      <Cae en={M.record} desde="derecha"><Rotulo x={422} y={500} t={50} fondo={CELESTE} giro={-2}>Ningún otro juntó tantos</Rotulo></Cae>
      <Cae en={M.record + 14} desde="abajo"><Rotulo x={64} y={1498} t={42}>Lo sigue Marquinhos, con {n0(datos.marquinhos[0])} a {n0(datos.marquinhos[1])}</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 3. Los seis Mundiales: una parada por cada uno, con una pelota por partido ──────────────────────────────────
const PARADAS = [
  { id: "camiseta-2006", pos: "50% 30%" },
  { id: "messi-mundial-2010", pos: "50% 50%" },
  { id: "messi-mundial-2014", pos: "40% 40%" },
  { id: "messi-mundial-2018", pos: "50% 25%" },
  { id: "messi-mundial-2022", pos: "40% 50%" },
  { id: "messi-mundial-2026", pos: "50% 12%" },
] as const;
const lugar = (i: number) => ({ x: i % 2 ? 500 : 64, y: 620 + Math.floor(i / 2) * 322 });
const JUGADOS = datos.mundiales.flatMap((m, i) => m.partidos.map((r, j) => ({ i, j, r, en: llega(i) + 4 + j })));
const Victorias: React.FC = () => {
  const f = posado(useF() ?? 0);
  const ganados = JUGADOS.filter((p) => p.r === "ganó" && p.en <= f).length;
  return (
    <Fondo color="#e9dcc0" firma={TINTA} fuente="Datina y ESPN (2026), sin los penales">
      <Lienzo>
        <Cursiva x={62} y={350} t={74} color={TINTA}>Sus partidos en Mundiales</Cursiva>
        <Afiche x={62} y={576} t={250} ancho={520} color="#1f78b4">GANADOS</Afiche>
        <path d={`M${PARADAS.map((_, i) => `${lugar(i).x + 200} ${lugar(i).y + 120}`).join("L")}`} fill="none" stroke={TINTA} strokeWidth={9} strokeDasharray="4 20" strokeLinecap="round" />
      </Lienzo>
      <div style={{ position: "absolute", left: 630, top: 384, width: 270, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 240, lineHeight: 0.88, color: TINTA, backgroundColor: DATINA.sol, boxShadow: "0 12px 16px rgba(0,0,0,.3)", transform: `rotate(3deg) scale(${1 + 0.14 * Math.sin(Math.PI * tramo(f, M.v23 - 2, 12, Easing.linear))})` }}>{n0(ganados)}</div>
      {PARADAS.map((p, i) => {
        const m = datos.mundiales[i];
        const { x, y } = lugar(i);
        return (
          <Cae key={p.id} en={llega(i)} centro={en100(x + 200, y + 120)} giro={i % 2 ? 10 : -10}>
            <Estampa x={x} y={y} w={402} h={236} giro={i % 2 ? 1.5 : -1.5}>
              <AbsoluteFill style={{ backgroundColor: i === 5 ? "#3c8a4a" : CELESTE }} />
              <Img src={foto(p.id)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos }} />
            </Estampa>
            <div style={{ position: "absolute", left: x + 10, top: y + 170, display: "flex", alignItems: "center", gap: 8, backgroundColor: CREMA, padding: "4px 14px 4px 6px", boxShadow: "0 5px 8px rgba(0,0,0,.35)", fontFamily: saira, fontWeight: 900, fontSize: 44, lineHeight: 1, color: TINTA }}>
              <Img src={bandera(m.bandera)} style={{ width: 42 }} />{m.anio}
            </div>
          </Cae>
        );
      })}
      {JUGADOS.map((p) => <Bola key={`${p.i}-${p.j}`} x={lugar(p.i).x + 6 + p.j * 49} y={lugar(p.i).y + 246} t={44} en={p.en} apagada={p.r !== "ganó"} />)}
      <Cae en={M.klose - 3} desde="derecha">
        <div style={{ position: "absolute", left: -40, top: 1250, width: 1180, height: 312, background: "linear-gradient(#15171b 33%,#c8102e 33% 66%,#f2b705 66%)", border: `14px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 -12px 26px rgba(0,0,0,.4)", transform: "rotate(-1.5deg)" }} />
        <Img src={foto("klose-2014")} style={{ position: "absolute", left: 64, top: 1060, height: 510, ...sombra }} />
        <Lienzo style={sombra}><Cursiva x={392} y={1466} t={116} color={CREMA}>Klose</Cursiva><Afiche x={702} y={1520} t={290} ancho={210} color={CREMA}>{n0(datos.klose)}</Afiche></Lienzo>
      </Cae>
    </Fondo>
  );
};

// ─── 4. Los Balones de Oro: caen de a uno y abajo entra Cristiano Ronaldo ────────────────────────────────────────
const Balones: React.FC = () => {
  const f = posado(useF() ?? 0);
  const en = (i: number) => C.balones + 8 + i * 4;
  return (
    <Fondo color="#1c3f94" fuente="France Football (2026)">
      <Lienzo><Cursiva x={62} y={350} t={100} color={CREMA}>Balones de Oro</Cursiva></Lienzo>
      <Pieza src={foto("messi-miami-2025")} x={590} y={430} w={400} en={C.balones + 2} desde="derecha" />
      <div style={{ position: "absolute", left: 62, top: 420, width: 300, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 300, lineHeight: 0.88, color: TINTA, backgroundColor: DATINA.sol, boxShadow: "0 12px 16px rgba(0,0,0,.35)", transform: `rotate(-3deg) scale(${1 + 0.14 * Math.sin(Math.PI * tramo(f, M.b8 - 2, 12, Easing.linear))})` }}>
        {n0(Array.from({ length: datos.balones }, (_, i) => en(i)).filter((t) => t <= f).length)}
      </div>
      {Array.from({ length: datos.balones }, (_, i) => <Bola key={i} x={64 + (i % 4) * 124} y={760 + Math.floor(i / 4) * 124} t={112} en={en(i)} oro />)}
      <Cae en={M.cristiano - 3} desde="derecha">
        <div style={{ position: "absolute", left: -40, top: 1250, width: 1180, height: 312, background: "linear-gradient(90deg,#046a38 40%,#da291c 40%)", border: `14px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 -12px 26px rgba(0,0,0,.4)", transform: "rotate(-1.5deg)" }} />
        <Img src={foto("cristiano-2018")} style={{ position: "absolute", left: 40, top: 1030, height: 540, ...sombra }} />
        <Lienzo style={sombra}><Cursiva x={392} y={1372} t={64} color={CREMA}>Cristiano Ronaldo</Cursiva></Lienzo>
        {Array.from({ length: datos.balonesCristiano }, (_, i) => <Bola key={i} x={396 + i * 92} y={1404} t={84} en={M.cristiano + 4 + i * 3} oro />)}
      </Cae>
    </Fondo>
  );
};

// Lo que hace en los Mundiales y su puesto, para la respuesta
const TRABAJOS = [
  { nombre: "GOLES", color: DATINA.sol, puesto: 2 },
  { nombre: "ASISTENCIAS", color: CELESTE, puesto: 1 },
  { nombre: "GAMBETAS", color: "#f07f3c", puesto: 1 },
] as const;

// ─── 5b. Toda la carrera: goles y asistencias apilados, contra Cristiano Ronaldo ─────────────────────────────────
const K = datos.carrera;
const POR_GOL = 0.6;
const BASE = 1400;
const Carrera: React.FC = () => {
  const f = posado(useF() ?? 0);
  const g = tramo(f, C.carrera + 6, 26, Easing.inOut(Easing.cubic));
  const a = tramo(f, M.pero - 2, 22, Easing.inOut(Easing.cubic));
  const cols = [
    { x: 80, goles: K.goles, asist: K.asist, rotulo: `Más de ${n0(K.asistPiso)}`, nombre: ["Messi"], b: "ar", id: "messi-parado-2018", h: 400, px: 120 },
    { x: 590, goles: K.golesCristiano, asist: K.asistCristiano, rotulo: n0(K.asistCristiano), nombre: ["Cristiano", "Ronaldo"], b: "pt", id: "cristiano-2018", h: 400, px: 640 },
  ] as const;
  return (
    <Fondo color="#2b2f36" fuente="IFFHS y World Soccer Talk (2026), partidos oficiales">
      <Lienzo><Cursiva x={62} y={350} t={92} color={CREMA}>En toda su carrera</Cursiva></Lienzo>
      {cols.map((c) => {
        const hg = c.goles * POR_GOL * g;
        const ha = c.asist * POR_GOL * a;
        const sube = (n: number) => n0(Math.round(n));
        return (
          <React.Fragment key={c.b}>
            <div style={{ position: "absolute", left: c.x, top: BASE - hg, width: 300, height: hg, backgroundColor: DATINA.sol, borderTop: `8px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 10px 14px rgba(0,0,0,.4)" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 96, lineHeight: 0.9, color: TINTA }}>{sube(c.goles * g)}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 108, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 30, color: TINTA }}>goles</div>
            </div>
            {a > 0 ? (
              <div style={{ position: "absolute", left: c.x, top: BASE - hg - ha, width: 300, height: ha, backgroundColor: CELESTE, borderTop: `8px solid ${CREMA}`, boxSizing: "border-box", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 58, lineHeight: 0.95, color: TINTA }}>{c.rotulo}</div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 74, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 28, color: TINTA }}>asistencias</div>
              </div>
            ) : null}
            <Img src={foto(c.id)} style={{ position: "absolute", left: c.px, top: BASE - c.h, height: c.h, ...sombra }} />
            <div style={{ position: "absolute", left: c.x, top: BASE + 14, display: "flex", alignItems: "center", gap: 12, color: CREMA, fontFamily: saira, fontWeight: 900, fontSize: 44, lineHeight: 0.95 }}>
              <Img src={bandera(c.b)} style={{ width: 60 }} /><div>{c.nombre.map((l) => <div key={l}>{l}</div>)}</div>
            </div>
          </React.Fragment>
        );
      })}
      {f < M.recordPases - 2 ? <Cae en={M.cristianoC + 2} desde="derecha"><Rotulo x={400} y={404} t={50} fondo={CREMA} giro={-2}>Solo Cristiano tiene más goles</Rotulo></Cae> : null}
      <Cae en={M.recordPases - 2} desde="izquierda"><Rotulo x={62} y={404} t={50} fondo={DATINA.sol} giro={2}>Lidera en asistencias: pasó a Puskás, con {n0(K.puskas)}</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 5c. 2012: una pelota por gol, y la marca de Gerd Müller ────────────────────────────────────────────────────
const Doce: React.FC = () => {
  const f = posado(useF() ?? 0);
  const n = Math.round(interpolate(f, [C.doce + 6, M.d91 + 2], [0, K.en2012], { ...tope, easing: Easing.inOut(Easing.quad) }));
  return (
    <Fondo color={BLAU} fuente="Guinness World Records (2012), partidos oficiales">
      <Lienzo><Cursiva x={62} y={350} t={92} color={CREMA}>En 2012 la metió</Cursiva></Lienzo>
      <div style={{ position: "absolute", left: 62, top: 400, width: 300, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 240, lineHeight: 0.88, color: TINTA, backgroundColor: DATINA.sol, boxShadow: "0 12px 16px rgba(0,0,0,.35)", transform: "rotate(-3deg)" }}>{n0(n)}</div>
      <Lienzo><Cursiva x={400} y={560} t={92} color={CREMA}>veces</Cursiva></Lienzo>
      {Array.from({ length: K.en2012 }, (_, i) => (
        <Bola key={i} x={64 + (i % 13) * 64} y={700 + Math.floor(i / 13) * 64} t={58} apagada={i >= n} oro={i >= K.muller && i < n} />
      ))}
      <Cae en={M.maximo - 6} desde="izquierda"><Rotulo x={62} y={1180} t={50} fondo={CREMA} giro={-2}>Antes: Gerd Müller, {n0(K.muller)} en 1972</Rotulo></Cae>
      <Cae en={M.maximo} desde="abajo" giro={6}><Rotulo x={62} y={1290} t={84} fondo={DATINA.sol} giro={2}>Lo máximo en un año</Rotulo></Cae>
      <Pieza src={foto("messi-barcelona-2014")} x={700} y={1190} w={250} en={C.doce + 4} desde="derecha" />
    </Fondo>
  );
};

// ─── 6. La figura del partido: un punto por partido. Se llenan por columnas y pasan la mitad ───────────────────
const FILAS = 21;
const COLS = Math.ceil(datos.figura.partidos / FILAS);
const PASO = 840 / COLS;
const Figura: React.FC = () => {
  const f = posado(useF() ?? 0);
  const n = Math.round(interpolate(f, [M.uno - 8, M.dosP + 14], [0, datos.figura.messi], { ...tope, easing: Easing.inOut(Easing.quad) }));
  const todos = Math.round(interpolate(f, [C.figura + 4, C.figura + 26], [0, datos.figura.partidos], tope));
  return (
    <Fondo color="#0f6b5c" fuente="WhoScored (2026)">
      <Lienzo><Cursiva x={62} y={350} t={72} color={CREMA}>Desde 2009 fue la figura en</Cursiva></Lienzo>
      <Cae en={M.uno - 2} centro="45% 24%"><Lienzo style={sombra}><Afiche x={62} y={560} t={222} ancho={840} color={DATINA.sol}>UNO DE CADA DOS</Afiche></Lienzo></Cae>
      <Lienzo>
        {Array.from({ length: todos }, (_, i) => (
          <circle key={i} cx={62 + (Math.floor(i / FILAS) + 0.5) * PASO} cy={700 + ((i % FILAS) + 0.5) * PASO} r={PASO * 0.41} fill={i < n ? DATINA.sol : CREMA} fillOpacity={i < n ? 1 : 0.24} />
        ))}
        <line x1={482} x2={482} y1={684} y2={704 + FILAS * PASO + 12} stroke={CREMA} strokeWidth={6} strokeDasharray="16 10" />
      </Lienzo>
      <Pieza src={foto("messi-miami-2025")} x={650} y={1204} w={250} en={C.figura + 6} desde="abajo" />
      <Cae en={M.uno - 4} desde="izquierda"><Rotulo x={62} y={1226} t={66} fondo={DATINA.sol} giro={-2}>{n0(n)} de {n0(datos.figura.partidos)} partidos</Rotulo></Cae>
      <Cae en={M.dosP + 8} desde="izquierda"><Rotulo x={62} y={1356} t={52} giro={1.5}>Cristiano Ronaldo, {n0(datos.figura.cristiano)} veces</Rotulo></Cae>
      <div style={{ position: "absolute", left: 64, top: 1462, width: 560, color: CREMA, fontFamily: mono, fontWeight: 500, fontSize: 26, lineHeight: 1.25 }}>Mejor puntaje del partido, según WhoScored</div>
    </Fondo>
  );
};

// ─── 6b. Las Copas del Mundo: una estrella por premio al mejor del partido ──────────────────────────────────────
const ESTRELLAS = datos.premios.flatMap((p, i) => Array.from({ length: p.premios }, (_, j) => ({ i, j }))).map((e, k) => ({ ...e, en: C.premios + 12 + k * 2.2 }));
const Oro: React.FC<{ x: number; y: number; r: number; en: number; giro?: number }> = ({ x, y, r, en, giro = 0 }) => {
  const k = tramo(useF() ?? 1e4, en, 8, Easing.out(Easing.back(2)));
  return k ? <path d={estrella(0, 0, r, giro)} transform={`translate(${x} ${y}) scale(${k})`} fill="url(#oroEstrella)" stroke={CREMA} strokeWidth={r * 0.1} strokeLinejoin="round" /> : null;
};
const ORO_PATRON = <defs><pattern id="oroEstrella" width={1} height={1}><image href={textura("oro.jpg")} width={120} height={120} preserveAspectRatio="xMidYMid slice" /></pattern></defs>;
const Premios: React.FC = () => {
  const f = posado(useF() ?? 0);
  return (
    <Fondo color="#39215c" fuente="Guinness y Wikipedia (2026)">
      <Lienzo><Cursiva x={62} y={350} t={82} color={CREMA}>En las Copas del Mundo</Cursiva></Lienzo>
      <div style={{ position: "absolute", left: 62, top: 400, width: 260, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 262, lineHeight: 0.88, color: TINTA, backgroundColor: DATINA.sol, boxShadow: "0 12px 16px rgba(0,0,0,.35)", transform: `rotate(-3deg) scale(${1 + 0.14 * Math.sin(Math.PI * tramo(f, M.v16 - 2, 12, Easing.linear))})` }}>{n0(ESTRELLAS.filter((e) => e.en <= f).length)}</div>
      <Lienzo><Cursiva x={352} y={486} t={92} color={CREMA}>veces</Cursiva></Lienzo>
      <div style={{ position: "absolute", left: 356, top: 520, width: 270, color: CREMA, fontFamily: saira, fontWeight: 900, fontSize: 50, lineHeight: 1 }}>el mejor del partido</div>
      <Cae en={C.premios + 4} desde="derecha"><Estampa x={644} y={394} w={262} h={300} giro={2}><AbsoluteFill style={{ background: "linear-gradient(#74acdf 33%,#fff 33% 66%,#74acdf 66%)" }} /><Img src={foto("messi-qatar-2022")} style={{ position: "absolute", left: 2, top: 8, width: 232 }} /></Estampa></Cae>
      <Lienzo style={sombra}>
        {ORO_PATRON}
        {ESTRELLAS.map((e) => <Oro key={`${e.i}-${e.j}`} x={330 + e.j * 108} y={782 + e.i * 92} r={42} en={e.en} giro={((e.i + e.j) % 3) * 6 - 6} />)}
      </Lienzo>
      {datos.premios.map((p, i) => {
        const m = datos.mundiales.find((x) => x.anio === p.anio);
        return m ? (
          <Cae key={p.anio} en={C.premios + 6 + i * 6} desde="izquierda">
            <div style={{ position: "absolute", left: 64, top: 746 + i * 92, display: "flex", alignItems: "center", gap: 10, backgroundColor: CREMA, padding: "6px 16px 6px 10px", boxShadow: "0 5px 8px rgba(0,0,0,.35)", fontFamily: saira, fontWeight: 900, fontSize: 58, lineHeight: 1, color: TINTA }}><Img src={bandera(m.bandera)} style={{ width: 54 }} />{p.anio}</div>
          </Cae>
        ) : null;
      })}
      <Cae en={M.otroRecord - 3} desde="derecha">
        <div style={{ position: "absolute", left: -40, top: 1250, width: 1180, height: 284, background: "linear-gradient(90deg,#046a38 40%,#da291c 40%)", border: `14px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 -12px 26px rgba(0,0,0,.4)", transform: "rotate(-1.5deg)" }} />
        <Img src={foto("cristiano-2018")} style={{ position: "absolute", left: 56, top: 1190, height: 350, ...sombra }} />
        <Lienzo style={sombra}><Cursiva x={312} y={1364} t={62} color={CREMA}>Cristiano Ronaldo, {n0(datos.premiosCristiano)}</Cursiva></Lienzo>
        <Lienzo style={sombra}>{Array.from({ length: datos.premiosCristiano }, (_, i) => <Oro key={i} x={342 + i * 64} y={1434} r={29} en={M.otroRecord + 4 + i * 2} />)}</Lienzo>
      </Cae>
    </Fondo>
  );
};

// ─── 6c. El más joven y el más viejo: la misma marca con 21 años de diferencia ──────────────────────────────────
const Mitad: React.FC<{ y: number; anios: number; rotulo: string; partido: string; b: string; color: string; en: number; enRotulo: number }> = ({ y, anios, rotulo, partido, b, color, en, enRotulo }) => (
  <>
    <Cae en={en} centro={en100(260, y + 130)} giro={-5}><Lienzo style={sombra}><Afiche x={62} y={y + 230} t={300} ancho={250} color={color}>{n0(anios)}</Afiche><Cursiva x={334} y={y + 226} t={120} color={color}>años</Cursiva></Lienzo></Cae>
    <Cae en={enRotulo} desde="izquierda"><Rotulo x={62} y={y + 270} t={60} fondo={CREMA} giro={-2}>{rotulo}</Rotulo></Cae>
    <Cae en={enRotulo + 6} desde="izquierda">
      <div style={{ position: "absolute", left: 66, top: y + 372, display: "flex", alignItems: "center", gap: 14, color, fontFamily: mono, fontWeight: 700, fontSize: 28, lineHeight: 1.2 }}><Img src={bandera(b)} style={{ width: 48 }} />{partido}</div>
    </Cae>
  </>
);
const Edades: React.FC = () => {
  const f = useF() ?? 0;
  const k = tramo(f, M.repitio - 4, 10);
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      <Lienzo><Cursiva x={62} y={350} t={64} color={TINTA}>Hacer y dar un gol en un partido</Cursiva></Lienzo>
      <Cae en={C.edades + 4} desde="derecha"><Img src={foto("camiseta-2006")} style={{ position: "absolute", left: 600, top: 400, width: 330, transform: "rotate(4deg)", ...sombra }} /></Cae>
      <Mitad y={400} anios={datos.edades[0]} rotulo="El más joven" partido="Mundial 2006" b="de" color={TINTA} en={M.a18 - 2} enRotulo={M.joven - 4} />
      <Fuente texto="Fox Sports y World Soccer Talk (2026)" color={TINTA} />
      <Bola x={62} y={1010} t={250} en={C.edades + 6} />
      <Cae en={C.edades + 8} desde="derecha"><Rotulo x={344} y={1040} t={60} fondo={CREMA} giro={1.5}>Un gol y una asistencia</Rotulo></Cae>
      <Cae en={M.joven + 2} desde="derecha"><Rotulo x={344} y={1154} t={52} fondo={DATINA.sol} giro={-1.5}>Contra Serbia y Montenegro</Rotulo></Cae>
      {k ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - k) * 1000}px)` }}>
          <div style={{ position: "absolute", left: -20, top: 930, width: 1120, height: 1010, backgroundColor: "#1c3f94", borderTop: `14px solid ${CREMA}`, boxSizing: "border-box" }}><Capa src={textura("papel.png")} modo="multiply" /></div>
          <Img src={foto("messi-mundial-2026")} style={{ position: "absolute", left: 596, top: 880, height: 660, ...sombra }} />
          <Mitad y={970} anios={datos.edades[1]} rotulo="A esa edad, nadie" partido="Mundial 2026" b="us" color={DATINA.sol} en={M.a39 - 2} enRotulo={M.nadieAntes - 4} />
          <Fuente texto="Fox Sports y World Soccer Talk (2026)" color={CREMA} />
          <Firma color={TINTA} />
        </div>
      ) : null}
    </Fondo>
  );
};

// ─── 6d. El que menos corrió: 618 puntos en orden, y el último es él. Abajo, el goleador ─────────────────────────
const G = datos.grupos;
const POR_FILA = 26;
const puntoG = (i: number) => ({ x: 74 + (i % POR_FILA) * 21.6, y: 716 + Math.floor(i / POR_FILA) * 21.6 });
const Corre: React.FC = () => {
  const f = posado(useF() ?? 0);
  const n = Math.round(interpolate(f, [C.corre + 8, M.ultimo - 2], [0, G.jugadores], tope));
  const u = puntoG(G.jugadores - 1);
  const late = tramo(f, M.ultimo - 2, 8, Easing.out(Easing.back(2)));
  return (
    <Fondo color="#e9dcc0" firma={TINTA}>
      <Lienzo>
        <Cursiva x={62} y={350} t={71} color={TINTA}>En la fase de grupos de 2026</Cursiva>
        {Array.from({ length: Math.min(n, G.jugadores - 1) }, (_, i) => { const p = puntoG(i); return <circle key={i} cx={p.x} cy={p.y} r={8} fill={TINTA} fillOpacity={0.55} />; })}
        {late ? <><path d={`M${u.x + 26} ${u.y} H640`} stroke="#c8102e" strokeWidth={7} strokeDasharray="14 10" /><circle cx={u.x} cy={u.y} r={20 * late} fill="#c8102e" stroke={CREMA} strokeWidth={5} /></> : null}
      </Lienzo>
      <Pieza src={foto("messi-parado-2018")} x={654} y={560} w={256} en={C.corre + 6} desde="derecha" />
      <Cae en={M.corrio - 2} desde="izquierda"><Rotulo x={62} y={614} t={56} fondo={CREMA} giro={-1.5}>Corrió menos que todos</Rotulo></Cae>
      <Cae en={M.ultimo - 2} centro="35% 26%"><Lienzo><Afiche x={62} y={586} t={214} ancho={560} color="#c8102e">ÚLTIMO DE {n0(G.jugadores)}</Afiche></Lienzo></Cae>
      <Cae en={M.pero2 - 2} desde="abajo">
        <div style={{ position: "absolute", left: -40, top: 1240, width: 1180, height: 302, backgroundColor: DATINA.sol, border: `14px solid ${CREMA}`, boxSizing: "border-box", boxShadow: "0 -12px 26px rgba(0,0,0,.35)", transform: "rotate(-1.2deg)" }}><Capa src={textura("papel.png")} modo="multiply" /></div>
      </Cae>
      <Cae en={M.goleador - 3} centro="40% 72%"><Lienzo><Afiche x={62} y={1430} t={190} ancho={620} color={TINTA}>GOLEADOR</Afiche></Lienzo></Cae>
      <Puesto n={1} x={722} y={1272} t={168} en={M.goleador + 5} />
      {Array.from({ length: G.goles }, (_, i) => <Bola key={i} x={64 + i * 68} y={1450} t={60} en={M.goleador + 2 + i * 2} />)}
      <Cae en={M.goleador + 12} desde="derecha"><Rotulo x={506} y={1456} t={42} fondo={CREMA}>{n0(G.goles)} goles. Los que siguen, {n0(G.siguen)}</Rotulo></Cae>
      <Fuente texto="Opta (2026), cada 90 minutos" color={TINTA} />
    </Fondo>
  );
};

// ─── 7. Los goles: una pelota por gol ───────────────────────────────────────────────────────────────────────────
const Goleador: React.FC<{ x: number; goles: number; nombre: string; b: string; id: "messi-parado-2018" | "mbappe-2018"; desde: number; alto: number; px: number }> = ({ x, goles, nombre, b, id, desde, alto, px }) => {
  const f = posado(useF() ?? 0);
  const en = (i: number) => desde + i * 1.6;
  return (
    <>
      <Cae en={desde - 6} desde="abajo"><Img src={foto(id)} style={{ position: "absolute", left: px, top: 1552 - alto, height: alto, ...sombra }} /></Cae>
      <div style={{ position: "absolute", left: x, top: 602, color: CREMA, fontFamily: saira, fontWeight: 900, fontSize: 264, lineHeight: 0.8, ...sombra }}>{n0(Array.from({ length: goles }, (_, i) => en(i)).filter((t) => t <= f).length)}</div>
      <div style={{ position: "absolute", left: x + 244, top: 620, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start", color: CREMA, fontFamily: saira, fontWeight: 900, fontSize: 52, lineHeight: 1 }}><Img src={bandera(b)} style={{ width: 84 }} />{nombre}</div>
      {Array.from({ length: goles }, (_, i) => <Bola key={i} x={x + (i % 8) * 49} y={838 + Math.floor(i / 8) * 49} t={45} en={en(i)} />)}
    </>
  );
};
const Goles: React.FC = () => (
  <Fondo color={CELESTE} fuente="Opta (2026)">
    <div style={{ position: "absolute", left: 487, top: 0, width: 700, height: 1920, backgroundColor: "#1c3f94", borderLeft: `12px solid ${CREMA}` }} />
    <Goleador x={62} goles={datos.goles} nombre="Messi" b="ar" id="messi-parado-2018" desde={C.goles + 8} alto={580} px={140} />
    <Goleador x={526} goles={datos.golesMbappe} nombre="Mbappé" b="fr" id="mbappe-2018" desde={C.goles + 12} alto={580} px={590} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 560, backgroundColor: TINTA, borderBottom: `12px solid ${CREMA}` }} />
    <Lienzo><Cursiva x={62} y={350} t={79} color={CREMA}>Entre sus seis Mundiales</Cursiva></Lienzo>
    <Cae en={M.segundo - 2} centro="40% 24%"><Lienzo><Afiche x={62} y={536} t={212} ancho={590} color="#dfe4e8">{n0(datos.goles)} GOLES</Afiche></Lienzo></Cae>
    <Puesto n={2} x={712} y={374} t={168} en={M.mbappe - 2} />
  </Fondo>
);

// ─── 8. Las asistencias: cada pase, con quien hizo el gol ───────────────────────────────────────────────────────
const PIE = { x: 846, y: 1496 };
const Asistencias: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <Fondo color="#2f8f4e" fuente="Opta (2026), Mundiales desde 1966">
      <Lienzo>
        <g fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={8}><path d="M-20 1440 H1100 M310 1440 a230 230 0 0 1 460 0 M230 0 V250 H850 V0" /></g>
        <Cursiva x={62} y={350} t={88} color={CREMA}>En asistencias,</Cursiva>
        {datos.asistencias.map((_, i) => {
          const k = tramo(f, C.asist + 8 + i * 3, 10);
          const y = 668 + i * 64;
          return k ? <path key={i} d={`M${PIE.x} ${PIE.y} Q${560 + i * 14} ${y - 40} 420 ${y}`} pathLength={1} strokeDasharray={`${k} 1`} fill="none" stroke={i > 7 ? DATINA.sol : "#fff"} strokeWidth={5} strokeOpacity={0.85} /> : null;
        })}
      </Lienzo>
      <Cae en={C.asist + 4} centro="40% 24%"><Lienzo><Afiche x={62} y={566} t={240} ancho={640} color={DATINA.sol}>PRIMERO</Afiche></Lienzo></Cae>
      <Puesto n={1} x={736} y={384} t={176} en={M.primero} />
      {datos.asistencias.map((p, i) => {
        const en = C.asist + 14 + i * 3;
        return f < en ? null : (
          <React.Fragment key={i}>
            <Bola x={64} y={642 + i * 64} t={50} en={en} />
            <div style={{ position: "absolute", left: 128, top: 644 + i * 64, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap", color: "#fff", fontFamily: saira, fontWeight: 900, fontSize: 48, lineHeight: 1, textShadow: "0 2px 6px rgba(0,0,0,.5)" }}><span style={{ fontFamily: mono, fontWeight: 700, fontSize: 26 }}>{p.anio}</span>{p.a}</div>
          </React.Fragment>
        );
      })}
      <Pieza src={foto("messi-seleccion-2011")} x={500} y={930} w={440} en={C.asist + 3} desde="derecha" />
      <Cae en={M.doce - 2} centro="68% 40%" giro={10}><Lienzo style={sombra}><Afiche x={610} y={900} t={330} ancho={290} color={CREMA}>{n0(datos.asistencias.length)}</Afiche></Lienzo></Cae>
      <Cae en={M.doce + 6} desde="izquierda"><Rotulo x={64} y={1440} t={58} giro={-2} fondo={DATINA.sol}>Maradona dio {n0(datos.asistenciasMaradona)}</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 9. Las gambetas: sube esquivando conos y pasa la marca de Maradona ─────────────────────────────────────────
const alturaDe = (v: number) => 1560 - v * 5.1;
const MARCA = alturaDe(datos.gambetasMaradona);
const GIRO = (v: number) => (v / 130) * Math.PI * 3.5;
const camino = (v: number) => ({ x: 350 + 160 * Math.sin(GIRO(v)), y: alturaDe(v) });
const CONO = "M-46 44 H46 V30 H32 L10 -60 H-10 L-32 30 H-46Z";
const Gambetas: React.FC = () => {
  const f = posado(useF() ?? 0);
  const v = interpolate(f, [C.gambetas + 8, M.rompio + 4, M.maradona + 8], [0, 72, datos.gambetasPiso + 4], { ...tope, easing: Easing.inOut(Easing.quad) });
  const p = camino(v);
  const huella = Array.from({ length: Math.floor(v) + 1 }, (_, i) => camino(i)).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`);
  return (
    <Fondo color="#f07f3c" firma={TINTA} fuente="Opta y Yahoo (2026), Mundiales desde 1966">
      <Lienzo><Cursiva x={62} y={350} t={96} color={TINTA}>Y en gambetas,</Cursiva></Lienzo>
      <Cae en={M.rompio - 2} centro="40% 24%"><Lienzo><Afiche x={62} y={560} t={240} ancho={600} color={CREMA}>RÉCORD</Afiche></Lienzo></Cae>
      <Puesto n={1} x={720} y={376} t={180} en={M.rompio + 8} />
      <Lienzo>
        <path d={`M${huella.join("L")}`} fill="none" stroke={CREMA} strokeWidth={16} strokeLinecap="round" strokeDasharray="2 30" />
        <rect x={0} y={MARCA} width={1080} height={14} fill={TINTA} />
        {[16, 42, 68].map((c, i) => (
          <g key={c} transform={`translate(${camino(c).x + (i % 2 ? 150 : -150)} ${camino(c).y})`} style={sombra}><path d={CONO} fill="#d7263d" stroke={CREMA} strokeWidth={8} strokeLinejoin="round" /><path d="M-22 0 H22 L16 -24 H-16Z" fill="#fff" /></g>
        ))}
      </Lienzo>
      <Img src={foto("maradona-copa-1986")} style={{ position: "absolute", left: 650, top: MARCA - 376, height: 380, ...sombra }} />
      <Rotulo x={600} y={MARCA + 30} t={64}>Maradona, {n0(datos.gambetasMaradona)}</Rotulo>
      <Img src={foto("messi-juegos-2008")} style={{ position: "absolute", left: p.x - 120, top: p.y - 300, width: 240, transform: `rotate(${6 * Math.cos(GIRO(v))}deg)`, ...sombra }} />
      <Cae en={M.g105 + 2} centro="30% 48%" giro={-8}><Rotulo x={62} y={892} t={72} fondo={DATINA.sol} giro={-3}>Messi, más de {n0(datos.gambetasPiso)}</Rotulo></Cae>
    </Fondo>
  );
};

// ─── 10. La respuesta ───────────────────────────────────────────────────────────────────────────────────────────
const Tres: React.FC = () => (
  <Fondo color={CELESTE} firma={TINTA} fuente="Opta (2026), Mundiales desde 1966">
    <Lienzo><Cursiva x={62} y={350} t={88} color={TINTA}>En los Mundiales</Cursiva></Lienzo>
    <Cae en={M.nadie - 4} centro="45% 24%"><Lienzo><Afiche x={62} y={600} t={290} ancho={840} color={CREMA}>NADIE</Afiche></Lienzo></Cae>
    <Cae en={M.nadie + 8} desde="derecha"><Lienzo><Cursiva x={62} y={716} t={100} color={TINTA}>está tan arriba</Cursiva></Lienzo></Cae>
    <Cae en={C.tres + 8} desde="abajo"><Img src={foto("messi-mundial-2026")} style={{ position: "absolute", left: 300, top: 760, height: 800, ...sombra }} /></Cae>
    {TRABAJOS.map((t, i) => {
      const x = [64, 690, 64][i];
      const y = [780, 900, 1090][i];
      return (
        <React.Fragment key={t.nombre}>
          <Puesto n={t.puesto} x={x + 10} y={y} t={190} en={C.tres + 16 + i * 7} />
          <Cae en={C.tres + 19 + i * 7} centro={en100(x + 100, y + 190)}><Rotulo x={x} y={y + 176} t={52} fondo={t.color}>{t.nombre}</Rotulo></Cae>
        </React.Fragment>
      );
    })}
    <Cae en={M.tres - 4} desde="abajo" giro={5}><Rotulo x={62} y={1392} t={108} fondo={DATINA.sol} giro={-2}>en las tres a la vez</Rotulo></Cae>
  </Fondo>
);

// ─── 11. El cierre: cuatro figuritas para elegir, por orden alfabético ──────────────────────────────────────────
const ARGENTINA = "linear-gradient(#74acdf 33%,#fff 33% 66%,#74acdf 66%)";
const FIGURITAS = [
  { nombre: "Cristiano Ronaldo", id: "cristiano-2018", fondo: "linear-gradient(90deg,#046a38 40%,#da291c 40%)", w: 260 },
  { nombre: "Maradona", id: "maradona-copa-1986", fondo: ARGENTINA, w: 250 },
  { nombre: "Messi", id: "messi-qatar-2022", fondo: ARGENTINA, w: 270 },
  { nombre: "Pelé", id: "pele-1970", fondo: "linear-gradient(135deg,#009739 50%,#fedd00 50%)", w: 270 },
] as const;
const Cierre: React.FC = () => (
  <Fondo color={DATINA.sol} firma={TINTA}>
    <Lienzo><Cursiva x={62} y={352} t={93} color={TINTA}>¿Para vos hay alguien</Cursiva></Lienzo>
    <Cae en={M.mejor - 8}><Lienzo><Afiche x={62} y={594} t={270} ancho={640} color={TINTA}>MEJOR?</Afiche></Lienzo></Cae>
    {FIGURITAS.map((g, i) => {
      const x = 64 + (i % 2) * 428;
      const y = 636 + Math.floor(i / 2) * 350;
      return (
        <Cae key={g.nombre} en={C.cierre + 8 + i * 6} centro={en100(x + 200, y + 165)} giro={i % 2 ? 12 : -12}>
          <Estampa x={x} y={y} w={410} h={330} giro={i % 2 ? 1.6 : -1.6}>
            <AbsoluteFill style={{ background: g.fondo }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>
            <Img src={foto(g.id)} style={{ position: "absolute", left: (382 - g.w) / 2, top: 6, width: g.w }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: CREMA, color: TINTA, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 50, lineHeight: 1.1, paddingBottom: 2 }}>{g.nombre}</div>
          </Estampa>
        </Cae>
      );
    })}
    <Cae en={M.leemos - 3} desde="abajo" giro={8}><Etiqueta x={84} y={1346} w={800} giro={-2} semilla={10} filas={[{ rotulo: "Te leemos", valor: <span style={{ fontSize: 96, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
  </Fondo>
);

const EFECTOS: Efecto[] = [
  ...Object.values(C).map((t) => camara(t)),
  ...[1, 2, 3, 4].map((i) => tic(i * CAMBIO, 0.26)),
  ...COPAS.filter((_, i) => i % 5 === 0).map((c) => tic(Math.round(c.en), 0.16)),
  dato(M.t48, 0.42),
  ...PARADAS.map((_, i) => tic(llega(i), 0.22)),
  ...[M.c937, M.recordPases, M.d91, M.maximo, M.dosP, M.v16, M.a18, M.a39, M.ultimo, M.goleador].map((t) => dato(t, 0.34)),
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => tic(C.doce + 8 + i * 4, 0.14)),
  ...[M.v23, M.klose, M.b8, M.cristiano, M.segundo, M.primero, M.rompio, M.g105].map((t) => dato(t, 0.34)),
  ...Array.from({ length: datos.balones }, (_, i) => tic(C.balones + 8 + i * 4, 0.18)),
  ...ESTRELLAS.filter((_, i) => i % 2 === 0).map((e) => tic(Math.round(e.en), 0.16)),
  ...[M.joven, M.nadieAntes, M.corrio, M.otroRecord, M.nadie, M.leemos].map((t) => tic(t, 0.26)),
  ...FIGURITAS.map((_, i) => tic(C.cierre + 10 + i * 6, 0.24)),
  dato(M.tres, 0.34),
];
// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelMessi: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={C.titulos}><Pregunta /></Escena>
        <Escena desde={C.titulos} hasta={C.victorias}><Titulos /></Escena>
        <Escena desde={C.victorias} hasta={C.balones} lado="izquierda"><Victorias /></Escena>
        <Escena desde={C.balones} hasta={C.carrera}><Balones /></Escena>
        <Escena desde={C.carrera} hasta={C.doce} lado="abajo"><Carrera /></Escena>
        <Escena desde={C.doce} hasta={C.figura} lado="izquierda"><Doce /></Escena>
        <Escena desde={C.figura} hasta={C.premios}><Figura /></Escena>
        <Escena desde={C.premios} hasta={C.edades} lado="abajo"><Premios /></Escena>
        <Escena desde={C.edades} hasta={C.corre} lado="izquierda"><Edades /></Escena>
        <Escena desde={C.corre} hasta={C.goles}><Corre /></Escena>
        <Escena desde={C.goles} hasta={C.asist}><Goles /></Escena>
        <Escena desde={C.asist} hasta={C.gambetas} lado="izquierda"><Asistencias /></Escena>
        <Escena desde={C.gambetas} hasta={C.tres} lado="abajo"><Gambetas /></Escena>
        <Escena desde={C.tres} hasta={C.cierre} lado="abajo"><Tres /></Escena>
        <Escena desde={C.cierre} hasta={Infinity}><Cierre /></Escena>
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
