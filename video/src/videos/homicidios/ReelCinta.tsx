// El reel de homicidios con el guion del autor (26 de diciembre de 2026) y la cinta de peligro en lugar del círculo de luz: el largo de
// la cinta es la tasa. La versión 3, con las luces, sigue en ReelHomicidios.tsx.
import React from "react";
import { geoMercator, geoPath } from "d3-geo";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import datos from "../../datos/homicidios.json";
import encuesta from "../../datos/homicidios-encuesta.json";
import VOZ from "../../datos/homicidios-v6-40s-grave-palabras-final.json";
import GUION from "../../datos/homicidios-v6-voz.json";
import provinciasGeo from "../../datos/provincias.json";
import { DATINA } from "../../estilo/datina";
import { n0, tasa } from "../../estilo/textos";
import { GuiaZonasSeguras } from "../../estilo/zonas";
import { Afiche, CREMA, Cursiva, Firma, Fuente, Lienzo, mono, saira } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { VOLUMEN_VOZ } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import { Cinta } from "./Cinta";
import { A0, A1, azar, FUENTE, Golpe, sacudida, T0, T1, tope, tramo } from "./ganchos/comun";
import { Foto, Lluvia, NEGRO, Rotulo } from "./ganchos/Noche";

const voz = VOZ as unknown as VozEditada;
const SOL = DATINA.sol;
const fuente = FUENTE.replace("Fuente: ", "");

// ─── Los tiempos: el cuadro en que la voz dice cada palabra de cada frase. Si la voz o el guion cambian, frena ───────
const PALABRAS: Record<string, { texto: string; f: number }[]> = {};
let q = 0;
for (const fr of GUION.frases) {
  PALABRAS[fr.id] = fr.texto.split(" ").map((w) => {
    const p = VOZ.palabras[q++];
    if (p.texto !== w) throw new Error(`La voz dice "${p.texto}" y el guion "${w}"`);
    return { texto: w, f: Math.round((p.inicioMs * 30) / 1000) };
  });
}
const di = (frase: string, palabra?: string) => {
  const p = palabra ? PALABRAS[frase].find((w) => w.texto === palabra) : PALABRAS[frase][0];
  if (!p) throw new Error(`"${palabra}" no está en ${frase}`);
  return p.f;
};
const V = {
  argentina: di("gancho", "Argentina"), menos: di("gancho", "menos"), mitad: di("gancho", "mitad"), homicidios: di("gancho", "homicidios"), hace: di("gancho", "que"),
  uno: di("siente", "uno"), siente: di("siente", "siente"), bajo: di("siente", "bajó"),
  pista: di("pista"), losRobos: di("casi"), casi: di("casi", "casi"), entre: di("robos"), r0: di("robos", "873"), r1: di("robos", "778"), cada: di("robos", "cada"),
  cambio: di("cambio"), p0: di("baja", "7,6"), p1: di("baja", "3,6."),
  cayeron: di("todas"), v23: di("todas", "23"), de24: di("todas", "24"),
  corrientes: di("corrientes", "Corrientes"), lidera: di("corrientes", "liderando"), c0: di("corrientes", "5,5"), c1: di("corrientes", "0,9."),
  mapa: di("regancho"), algo: di("regancho", "algo"),
  hoyBA: di("baires", "hoy"), sf: di("santafe"), inverso: di("santafe", "camino"), a2023: di("sf2023", "2023"), peor: di("sf2023", "peor"), a2024: di("sf2024", "2024"), golpe: di("sf2024", "desplomó"), s0: di("sf2024", "10,9"), s1: di("sf2024", "4,9."),
  victimas: di("nueve", "víctimas"), pais: di("nueve", "país"), segunda: di("hoy", "segunda,"), detras: di("hoy", "detrás"),
  muertes: di("cierre"), mismos: di("cierre", "casi"), tu: di("pregunta", "¿en"), mas: di("pregunta", "más"), contrario: di("pregunta", "o"), leemos: di("leemos"), datina: di("datina"),
};
const C = {
  siente: di("siente") - 3, pista: V.pista - 3, robos: V.r0 - 4, pais: V.cambio - 3, todas: V.cayeron - 3, corrientes: di("corrientes") - 3, mapa: V.mapa - 3,
  ba: di("baires") - 3, sf: V.sf - 3, nueve: di("nueve") - 3, hoy: di("hoy") - 3, cierre: V.muertes - 3, final: di("pregunta") - 3,
};
export const DURACION_CINTA = duracionReel(voz, V.datina);
for (const [que, entra, sale] of [
  ["hace 25 años", V.hace + 4, C.siente], ["bajó en el último año", V.bajo + 4, C.pista], ["casi no bajaron", V.casi + 1, C.robos], ["entre 2000 y 2025", V.entre + 4, C.robos], ["778", V.r1 + 1, C.pais], ["3,6", V.p1 + 1, C.todas], ["23 de 24", V.de24 + 1, C.corrientes], ["Jujuy", V.de24 + 4, C.corrientes],
  ["0,9", V.c1 + 1, C.mapa], ["llamativo", V.algo + 4, C.ba], ["cuarto", V.hoyBA + 6, C.sf], ["4,9", V.s1 + 1, C.nueve], ["220 de 243", V.pais + 4, C.hoy], ["segunda", V.segunda + 1, C.cierre],
  ["los mismos robos", V.mismos + 1, C.final], ["te leemos", V.leemos, V.datina],
] as const) if (sale - entra < 34) throw new Error(`"${que}" se ve ${sale - entra} cuadros`);

// ─── Los datos ────────────────────────────────────────────────────────────────────────────────────────────────────
type Prov = { codigo: string; nombre: string; anios: Record<string, { tasa: number; victimas: number }> };
const PROV = datos.provincias as unknown as Prov[];
const prov = (c: string) => PROV.find((p) => p.codigo === c)!;
const t = (c: string, a: number) => prov(c).anios[String(a)].tasa;
const robosDe = (a: number) => (datos.serie as unknown as { anio: number; robos: number }[]).find((x) => x.anio === a)!.robos;
const [ROB0, ROB1] = [robosDe(A0), robosDe(A1)];
const orden = (a: number) => [...PROV].sort((x, y) => t(y.codigo, a) - t(x.codigo, a));
const [ORD0, ORD1] = [orden(A0), orden(A1)];
const SUBE = PROV.filter((p) => t(p.codigo, A1) > t(p.codigo, A0));
const MAXIMA = [...PROV].sort((x, y) => t(x.codigo, A1) / t(x.codigo, A0) - t(y.codigo, A1) / t(y.codigo, A0))[0];
const SALTO = datos.salto;
const SF = datos.santaFe as { menos: number; menosPais: number; parte: number };
const R = encuesta.respuestas;
const cumple = SUBE.length === 1 && SUBE[0].codigo === "38" && MAXIMA.codigo === "18" && ORD0[0].codigo === "06" && ORD1[3].codigo === "06" && ORD1[0].codigo === "58" && ORD1[1].codigo === "82" && Math.round(SF.parte * 10) === 9 && t("82", SALTO - 1) > t("82", A0) && ROB1 < ROB0 && R.disminuyoAlgo + R.disminuyoMucho === 10;
if (!cumple) throw new Error("Cambiaron los datos: la voz ya no dice la verdad");
const MEDIDA = "homicidios cada 100.000 habitantes";
const MAX = 838;
const U = MAX / T0; // píxeles de cinta por punto de tasa: la misma escala en el comienzo, el país y Corrientes

// ─── Piezas ───────────────────────────────────────────────────────────────────────────────────────────────────────
type IdFoto = "gotica-callao" | "gotica-cuba" | "gotica-corrientes";
const Dato: React.FC<{ x: number; y: number; tam?: number; ancla?: "start" | "middle" | "end"; op?: number; color?: string; children: React.ReactNode }> = ({ x, y, tam = 36, ancla = "start", op = 1, color = CREMA, children }) => (
  <text x={x} y={y} textAnchor={ancla} fontFamily={mono} fontWeight={700} fontSize={tam} fill={color} opacity={op}>{children}</text>
);
const Aparece: React.FC<{ f: number; en: number; children: React.ReactNode }> = ({ f, en, children }) => <g opacity={tramo(f, en, en + 5)}>{children}</g>;
const Titular: React.FC<{ t?: number; children?: string }> = ({ t: tam = 100, children }) => (
  <>
    <Afiche x={64} y={390} t={132} ancho={430} color={SOL}>HOMICIDIOS</Afiche>
    {children ? <Cursiva x={518} y={386} t={tam} color={CREMA}>{children}</Cursiva> : null}
  </>
);
const Escena: React.FC<{ foto: IdFoto; f: number; en: number; luz?: number; fuente?: string | null; children: React.ReactNode }> = ({ foto, f, en, luz = 0.5, fuente: cita = fuente, children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ opacity: luz }}><Foto id={foto} f={f} en={en} desde={1.22} origen={foto === "gotica-cuba" ? "45% 62%" : "50% 45%"} /></AbsoluteFill>
    <Lluvia f={f} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,.5) 0%, rgba(5,6,8,.1) 22%, rgba(5,6,8,.1) 62%, rgba(5,6,8,.72) 74%, rgba(5,6,8,.9) 100%)" }} />
    <Lienzo>{children}</Lienzo>
    {cita ? <Fuente texto={cita} /> : null}
  </AbsoluteFill>
);

const Gancho: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-cuba" f={f} en={0} luz={0.8}>
    <Cursiva x={62} y={400} t={104} color={CREMA}>Por habitante,</Cursiva>
    <Aparece f={f} en={V.argentina - 4}><Cursiva x={62} y={505} t={86} color={CREMA}>la Argentina tiene hoy</Cursiva></Aparece>
    <Cinta id="g" f={f + 5} en={0} y={640} alto={270} largo={MAX} corta={V.mitad + 5} queda={U * T1} texto="HOMICIDIOS" />
    <Golpe f={f} en={V.menos} cx={480} cy={1100} desde={1.5}><Afiche x={64} y={1230} t={400} ancho={838} color={SOL}>MENOS DE LA MITAD</Afiche></Golpe>
    <Aparece f={f} en={V.homicidios}><Cursiva x={62} y={1350} t={98} color={CREMA}>de homicidios</Cursiva></Aparece>
    <Aparece f={f} en={V.hace}><Cursiva x={62} y={1462} t={98} color={CREMA}>{`que hace ${A1 - A0} años`}</Cursiva></Aparece>
  </Escena>
);

// Diez ventanas de un edificio a la noche: una sola con la luz prendida
const Ventanas: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-callao" f={f} en={C.siente} luz={0.3} fuente="OPSA, UBA. Encuesta en línea en 11 grandes ciudades (febrero de 2026)">
    <Cursiva x={62} y={400} t={110} color={CREMA}>Pero solo</Cursiva>
    <rect x={64} y={450} width={838} height={520} fill="#0d1015" stroke="#49525e" strokeWidth={3} />
    {Array.from({ length: 10 }, (_, i) => {
      const [x, y] = [98 + (i % 5) * 158, 485 + Math.floor(i / 5) * 240];
      const una = i === 7;
      const luz = una ? tramo(f, V.uno - 1, V.uno + 2) * (1 + 0.04 * Math.sin(f * 1.7)) : 0;
      return (
        <g key={i} transform={`translate(${x} ${y})`} opacity={una ? 1 : tramo(f, C.siente + i, C.siente + 5 + i)}>
          <rect width={138} height={204} fill="#171c24" stroke="#7a8490" strokeWidth={4} />
          <rect width={138} height={204} fill={SOL} opacity={luz} />
          <path d="M69 204V150M20 204c0-52 22-70 49-70s49 18 49 70z" fill={una ? "#15100a" : "#05070a"} />
          <circle cx={69} cy={104} r={27} fill={una ? "#15100a" : "#05070a"} />
          <path d="M69 0V204M0 62H138" stroke={una ? "#4a3608" : "#7a8490"} strokeWidth={4} opacity={0.7} />
        </g>
      );
    })}
    <Golpe f={f} en={V.uno} cx={480} cy={1100} desde={1.3}><Afiche x={64} y={1230} t={320} ancho={838} color={SOL}>UNO DE CADA DIEZ</Afiche></Golpe>
    <Aparece f={f} en={V.siente}><Cursiva x={62} y={1340} t={78} color={CREMA}>siente que la inseguridad</Cursiva></Aparece>
    <Aparece f={f} en={V.bajo}><Cursiva x={62} y={1440} t={78} color={CREMA}>bajó en el último año</Cursiva></Aparece>
  </Escena>
);
// La pista se dice con nombre ("queda rara la transición de mientras un delito bajó, el que ves en la calle no", el autor)
const Pista: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-corrientes" f={f} en={C.pista} luz={0.65}>
    <Cursiva x={62} y={520} t={128} color={CREMA}>Una pista:</Cursiva>
    <Golpe f={f} en={V.losRobos + 4} cx={480} cy={720} desde={1.4}><Afiche x={64} y={860} t={420} ancho={838} color={CREMA}>LOS ROBOS</Afiche></Golpe>
    <Golpe f={f} en={V.casi} cx={480} cy={1040} desde={1.3}><Afiche x={64} y={1160} t={340} ancho={838} color={CREMA}>CASI NO BAJARON</Afiche></Golpe>
    <Aparece f={f} en={V.entre}><Cursiva x={62} y={1300} t={100} color={CREMA}>{`entre ${A0} y ${A1}`}</Cursiva></Aparece>
  </Escena>
);

// Antes y después: la cinta entera es 2000 y se corta cuando la voz dice la cifra nueva
type AD = { f: number; en: number; id: string; foto: IdFoto; v0: number; v1: number; k: number; dice0: number; dice1: number; cambia: number; cintaEn?: number; c0: string; c1: string; color?: string; texto: string; titulo: React.ReactNode; pie: React.ReactNode; rotulo: string; detras?: React.ReactNode };
const AntesDespues: React.FC<AD> = (p) => {
  const { f, color = SOL } = p;
  const nueva = f >= p.dice1 - 2;
  const ancho = (c: string) => Math.min(838, c.length * 175);
  return (
    <Escena foto={p.foto} f={f} en={p.en}>
      {p.detras}
      {p.titulo}
      <Aparece f={f} en={p.en}><Dato x={64} y={500} tam={nueva || f < p.cambia ? 64 : 48}>{nueva ? A1 : f < p.cambia ? A0 : `De ${A0} a ${A1}`}</Dato></Aparece>
      {nueva ? <Dato x={902} y={500} tam={44} ancla="end" op={tramo(f, p.dice1 + 3, p.dice1 + 9)}>{`${A0}: ${p.c0}`}</Dato> : null}
      {!nueva ? <Golpe f={f} en={p.dice0} cx={330} cy={760} desde={1.4}><Afiche x={64} y={925} t={540} ancho={ancho(p.c0)} color={CREMA}>{p.c0}</Afiche></Golpe> : null}
      <Golpe f={f} en={p.dice1 + 1} cx={330} cy={760} desde={1.5}><Afiche x={64} y={925} t={540} ancho={ancho(p.c1)} color={color}>{p.c1}</Afiche></Golpe>
      <Cinta id={p.id} f={f} en={p.cintaEn ?? p.dice0 - 3} y={1050} alto={210} largo={p.v0 * p.k} corta={p.dice1} queda={p.v1 * p.k} color={color} texto={p.texto} />
      <Rotulo y={1318} t={36} op={tramo(f, p.dice0, p.dice0 + 6)}>{p.rotulo}</Rotulo>
      {p.pie}
    </Escena>
  );
};

// ─── El mapa ──────────────────────────────────────────────────────────────────────────────────────────────────────
type Geo = { features: { type: "Feature"; properties: { codigo_indec: string }; geometry: { type: "MultiPolygon"; coordinates: number[][][][] } }[] };
const FORMAS = (provinciasGeo as unknown as Geo).features.map((g) => ({ ...g, geometry: { ...g.geometry, coordinates: g.geometry.coordinates.filter((a) => a[0].every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56)) } }));
const proy = geoMercator().fitExtent([[400, 440], [940, 1530]], { type: "FeatureCollection", features: FORMAS } as never);
const camino = geoPath(proy);
const MAPA = FORMAS.map((g) => ({ c: g.properties.codigo_indec, d: camino(g as never) ?? "", p: camino.centroid(g as never) }));
if (MAPA.length !== 24) throw new Error("Faltan jurisdicciones en el mapa");
const NORTE = [...MAPA].sort((a, b) => a.p[1] - b.p[1]).map((m) => m.c);
const punto = (c: string) => MAPA.find((l) => l.c === c)!.p;
const Rayado: React.FC = () => <pattern id="rayado" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={26} height={26} fill={SOL} /><rect width={12} height={26} fill="#0a0b0d" /></pattern>;
const Mapa: React.FC<{ pinta: (c: string) => { fill: string; op: number } }> = ({ pinta }) => (
  <g>
    <Rayado />
    {MAPA.map((l) => <path key={l.c} d={l.d} fill="#12161c" stroke="#6b7480" strokeWidth={1.8} strokeLinejoin="round" />)}
    {MAPA.map((l) => { const { fill, op } = pinta(l.c); return op > 0 ? <path key={l.c} d={l.d} fill={fill} opacity={op} stroke="#0a0b0d" strokeWidth={2} strokeLinejoin="round" /> : null; })}
  </g>
);
const Todas: React.FC<{ f: number }> = ({ f }) => {
  const sube = SUBE[0].codigo;
  const [jx, jy] = punto(sube);
  return (
    <Escena foto="gotica-cuba" f={f} en={C.todas} luz={0.35}>
      <Mapa pinta={(c) => (c === sube ? { fill: CREMA, op: tramo(f, V.de24 + 4, V.de24 + 10) } : { fill: "url(#rayado)", op: tramo(f, V.cayeron + NORTE.indexOf(c) * 1.2, V.cayeron + NORTE.indexOf(c) * 1.2 + 2) })} />
      <Titular t={82}>cayeron en</Titular>
      <Golpe f={f} en={V.v23} cx={210} cy={850} desde={1.4}><Afiche x={64} y={1000} t={500} ancho={330} color={SOL}>{n0(PROV.length - SUBE.length)}</Afiche></Golpe>
      <Aparece f={f} en={V.de24 - 4}><Dato x={64} y={1076} tam={42}>{`de las ${PROV.length}`}</Dato><Dato x={64} y={1130} tam={34}>jurisdicciones</Dato></Aparece>
      <Aparece f={f} en={V.de24 + 4}>
        <path d={`M372 494H${jx - 40}L${jx - 16} ${jy}`} stroke={CREMA} strokeWidth={3} fill="none" />
        <Dato x={64} y={486} tam={30}>Jujuy subió:</Dato><Dato x={64} y={526} tam={30}>{`de ${tasa(t(sube, A0))} a ${tasa(t(sube, A1))}`}</Dato>
      </Aparece>
      <Dato x={64} y={1440} tam={28}>{`Entre ${A0} y ${A1},`}</Dato><Dato x={64} y={1478} tam={28}>por habitante</Dato>
    </Escena>
  );
};
const MapaMaxima = t("06", A0);
const Llamativo: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-callao" f={f} en={C.mapa} luz={0.35}>
    <Mapa pinta={(c) => ({ fill: SOL, op: (0.08 + 0.92 * (t(c, A0) / MapaMaxima) ** 1.5) * tramo(f, C.mapa + NORTE.indexOf(c) * 0.8, C.mapa + 6 + NORTE.indexOf(c) * 0.8) })} />
    <Titular t={84}>en el mapa</Titular>
    <Golpe f={f} en={V.algo} cx={230} cy={900} desde={1.4}>
      <Afiche x={64} y={760} t={250} ancho={330} color={CREMA}>ALGO</Afiche>
      <Afiche x={64} y={995} t={250} ancho={330} color={CREMA}>MÁS</Afiche>
    </Golpe>
    <Aparece f={f} en={V.algo + 8}><Cursiva x={62} y={1100} t={82} color={SOL}>llamativo</Cursiva></Aparece>
    <Dato x={64} y={1440} tam={28}>{`Tasa de ${A0}: más`}</Dato><Dato x={64} y={1478} tam={28}>amarillo, más alta</Dato>
  </Escena>
);
const Hoy: React.FC<{ f: number }> = ({ f }) => {
  const [s, n] = [punto("82"), punto("58")];
  const [os, on] = [tramo(f, C.hoy + 2, C.hoy + 8), tramo(f, V.detras, V.detras + 5)];
  return (
    <Escena foto="gotica-cuba" f={f} en={C.hoy} luz={0.35}>
      <Mapa pinta={(c) => (c === "82" ? { fill: "url(#rayado)", op: os } : c === "58" ? { fill: SOL, op: on } : { fill: SOL, op: 0 })} />
      <Titular t={66}>por habitante,</Titular>
      <Golpe f={f} en={V.segunda} cx={210} cy={600} desde={1.3}><Afiche x={64} y={690} t={240} ancho={340} color={SOL}>SEGUNDA</Afiche></Golpe>
      <Aparece f={f} en={V.detras}><Cursiva x={62} y={784} t={74} color={CREMA}>detrás de</Cursiva><Cursiva x={62} y={864} t={74} color={CREMA}>Neuquén</Cursiva></Aparece>
      <g opacity={os}><path d={`M${s[0] + 14} ${s[1]}H770`} stroke={CREMA} strokeWidth={3} /><Dato x={778} y={s[1] - 6} tam={30}>Santa Fe</Dato><Dato x={778} y={s[1] + 38} tam={44} color={SOL}>{tasa(t("82", A1))}</Dato></g>
      <g opacity={on}><path d={`M${n[0] + 20} ${n[1]}H640`} stroke={CREMA} strokeWidth={3} /><rect x={640} y={n[1] - 38} width={140} height={86} fill={NEGRO} /><Dato x={650} y={n[1] - 6} tam={30}>Neuquén</Dato><Dato x={650} y={n[1] + 38} tam={44} color={SOL}>{tasa(t("58", A1))}</Dato></g>
      <Dato x={64} y={1440} tam={28}>homicidios cada</Dato><Dato x={64} y={1478} tam={28}>{`100.000 hab., ${A1}`}</Dato>
    </Escena>
  );
};

// ─── Buenos Aires: del primer puesto al cuarto ────────────────────────────────────────────────────────────────────
const Puestos: React.FC<{ f: number }> = ({ f }) => {
  const nueva = f >= V.hoyBA;
  const k = tramo(f, V.hoyBA - 4, V.hoyBA + 8);
  const y = (i: number) => 580 + i * 205;
  const lista = (nueva ? ORD1 : ORD0).slice(0, 5);
  const op = nueva ? tramo(f, V.hoyBA, V.hoyBA + 6) : 1 - tramo(f, V.hoyBA - 6, V.hoyBA - 1);
  const a = nueva ? A1 : A0;
  const Fila: React.FC<{ c: string; yy: number; fuerte?: boolean }> = ({ c, yy, fuerte }) => (
    <>
      <text x={200} y={yy} fontFamily={saira} fontWeight={900} fontSize={124} fill={fuerte ? SOL : CREMA}>{prov(c).nombre}</text>
      <text x={902} y={yy} textAnchor="end" fontFamily={saira} fontWeight={900} fontSize={124} fill={fuerte ? SOL : CREMA}>{tasa(t(c, a))}</text>
      {fuerte ? <Cinta id="ba" f={f} en={C.ba + 2} x={200} y={yy + 20} alto={42} largo={702} corta={V.hoyBA + 8} queda={(702 * t("06", A1)) / MapaMaxima} /> : <rect x={200} y={yy + 20} width={(702 * t(c, a)) / MapaMaxima} height={42} fill={CREMA} />}
    </>
  );
  return (
    <Escena foto="gotica-corrientes" f={f} en={C.ba} luz={0.4}>
      <Titular>{`en ${a}`}</Titular>
      {lista.map((p, i) => <text key={i} x={64} y={y(i)} fontFamily={saira} fontWeight={900} fontSize={124} fill={CREMA} opacity={0.5}>{i + 1}</text>)}
      <g opacity={0.5 * op}>{lista.map((p, i) => (p.codigo === "06" ? null : <Fila key={p.codigo} c={p.codigo} yy={y(i)} />))}</g>
      <Fila c="06" yy={y(3 * k)} fuerte />
      <Rotulo y={1520} t={31} op={1}>{MEDIDA}</Rotulo>
    </Escena>
  );
};

// ─── Santa Fe: una ciudad donde cada torre es un año ──────────────────────────────────────────────────────────────
const [PISO, ALTO] = [1410, 60];
const ANIOS = Array.from({ length: SALTO - A0 + 1 }, (_, i) => A0 + i);
const PASO = 838 / ANIOS.length;
const ventanas = (anio: number) => {
  let d = "";
  for (let fila = 0; fila < 60; fila++) for (let col = 0; col < 3; col++) if (azar(`v${anio}-${fila}-${col}`, 0, 1) < 0.68) d += `M${4 + col * 8.4} ${-14 - fila * 16}h5v8h-5z`;
  return d;
};
const VENTANAS = Object.fromEntries(ANIOS.map((a) => [a, ventanas(a)]));
const Torre: React.FC<{ anio: number; valor: number; luz: number; fuerte?: boolean }> = ({ anio, valor, luz, fuerte }) => {
  const [h, w] = [valor * ALTO, PASO - 4];
  if (h < 1) return null;
  return (
    <g transform={`translate(${64 + (anio - A0) * PASO} ${PISO})`}>
      <clipPath id={`torre${anio}`}><rect y={-h} width={w} height={h} /></clipPath>
      <rect y={-h} width={w} height={h} fill={fuerte ? "#3b2f0c" : "#0c0f14"} stroke={fuerte ? SOL : "#4b5460"} strokeWidth={fuerte ? 3 : 1.5} />
      <path d={VENTANAS[anio]} fill={SOL} opacity={luz} clipPath={`url(#torre${anio})`} />
    </g>
  );
};
const SantaFe: React.FC<{ f: number }> = ({ f }) => {
  const [antes, despues] = [t("82", SALTO - 1), t("82", SALTO)];
  const segunda = f >= V.a2024 - 3;
  const cae = interpolate(f, [V.golpe, V.golpe + 7], [antes, despues], { ...tope, easing: (x) => x * x * x });
  const roto = (f - V.golpe - 6) / 30;
  const x23 = 64 + (SALTO - 1 - A0) * PASO;
  const yBase = PISO - t("82", A0) * ALTO;
  const rayo = f < V.golpe + 6 ? 0 : 0.5 * Math.exp(-(f - V.golpe - 6) / 3);
  return (
    <Escena foto="gotica-cuba" f={f} en={C.sf} luz={0.7}>
      <rect width={1080} height={1920} fill="#dfeaf6" opacity={rayo * 0.5} />
      {ANIOS.map((a, i) => {
        if (a === SALTO) return segunda ? <Torre key={a} anio={a} valor={cae} luz={0.95} fuerte /> : null;
        const fuerte = (a === A0 && !segunda) || (a === SALTO - 1 && f >= V.a2023);
        return <Torre key={a} anio={a} valor={t("82", a) * tramo(f, C.sf + 2 + i, C.sf + 12 + i)} luz={fuerte ? 0.95 : segunda ? 0.2 : 0.7} fuerte={fuerte} />;
      })}
      {f >= V.golpe + 6 && roto < 0.9 ? Array.from({ length: 22 }, (_, i) => {
        const r = azar(`tr${i}`, 5, 15);
        return <rect key={i} width={r} height={r * 0.7} fill={i % 3 ? "#5a626d" : SOL} transform={`translate(${64 + 24.5 * PASO + azar(`tx${i}`) * 300 * roto} ${PISO - despues * ALTO - azar(`th${i}`, 100, 620) * roto + 1500 * roto * roto}) rotate(${azar(`tg${i}`) * 600 * roto})`} />;
      }) : null}
      <path d={`M64 ${PISO}H902`} stroke={CREMA} strokeWidth={4} />
      <Titular t={92}>Santa Fe</Titular>
      <Cursiva x={62} y={504} t={segunda ? 92 : 80} color={CREMA}>{segunda ? `en ${SALTO} se desplomó` : f < V.peor ? "hizo el camino inverso" : `${SALTO - 1}, peor que en el ${A0}`}</Cursiva>
      {segunda ? null : (
        <Aparece f={f} en={V.inverso}>
          <path d={`M64 ${yBase}H902`} stroke={CREMA} strokeWidth={5} strokeDasharray="20 16" />
          <rect x={60} y={yBase - 58} width={208} height={46} fill={NEGRO} opacity={0.85} /><Dato x={68} y={yBase - 24} tam={34}>{`${A0}: ${tasa(t("82", A0))}`}</Dato>
        </Aparece>
      )}
      <Aparece f={f} en={V.a2023}>
        <rect x={x23 + PASO - 236} y={PISO - antes * ALTO - 66} width={236} height={46} fill={NEGRO} opacity={0.85} />
        <Dato x={x23 + PASO - 6} y={PISO - antes * ALTO - 30} tam={36} ancla="end" color={SOL}>{`${SALTO - 1}: ${tasa(antes)}`}</Dato>
      </Aparece>
      {f < V.s1 - 4 ? <Golpe f={f} en={V.s0} cx={330} cy={1020} desde={1.3}><Afiche x={64} y={1150} t={440} ancho={560} color={CREMA}>{tasa(antes)}</Afiche></Golpe> : null}
      <Golpe f={f} en={V.s1} cx={290} cy={1020} desde={1.3}><Afiche x={64} y={1150} t={440} ancho={450} color={SOL}>{tasa(despues)}</Afiche></Golpe>
      <Dato x={64} y={1456} tam={30}>{A0}</Dato><Dato x={902} y={1456} tam={30} ancla="end">{segunda ? SALTO : SALTO - 1}</Dato>
      <Rotulo y={1530} t={31} op={1}>{MEDIDA}</Rotulo>
    </Escena>
  );
};
// Diez tiras de cinta: nueve son de Santa Fe
const Nueve: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-callao" f={f} en={C.nueve} luz={0.4}>
    <Titular t={92}>Santa Fe</Titular>
    {Array.from({ length: 10 }, (_, i) => (
      <g key={i} transform={`translate(${64 + i * 85.4 + 70} 450) rotate(90)`}>
        <rect width={400} height={70} fill="#0d1015" stroke={CREMA} strokeWidth={4} strokeDasharray="14 10" opacity={0.7} />
        {i < 9 ? <Cinta id={`n${i}`} f={f} en={C.nueve + 2 + i * 2} x={0} y={0} alto={70} largo={400} estira={5} /> : null}
      </g>
    ))}
    <Golpe f={f} en={C.nueve + 5} cx={480} cy={1000} desde={1.25}><Afiche x={64} y={1110} t={330} ancho={838} color={SOL}>NUEVE DE CADA DIEZ</Afiche></Golpe>
    <Aparece f={f} en={V.victimas}><Cursiva x={62} y={1225} t={78} color={CREMA}>víctimas menos en el país</Cursiva></Aparece>
    <Aparece f={f} en={V.pais}><Cursiva x={62} y={1325} t={78} color={CREMA}>salieron de ahí</Cursiva><Dato x={64} y={1430} tam={38}>{`${n0(SF.menos)} de ${n0(SF.menosPais)},`}</Dato><Dato x={64} y={1480} tam={38}>{`entre ${SALTO - 1} y ${SALTO}`}</Dato></Aparece>
  </Escena>
);
const Cierre: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-corrientes" f={f} en={C.cierre} luz={0.45}>
    <Golpe f={f} en={V.muertes} cx={480} cy={480} desde={1.3}><Afiche x={64} y={560} t={320} ancho={838} color={SOL}>MENOS MUERTES</Afiche></Golpe>
    <Cinta id="z1" f={f} en={C.cierre + 1} y={610} alto={170} largo={MAX} corta={V.muertes + 9} queda={(MAX * T1) / T0} texto="HOMICIDIOS" />
    <Dato x={64} y={830} tam={34}>{`${tasa(T0)} en ${A0}, ${tasa(T1)} en ${A1}`}</Dato>
    <Golpe f={f} en={V.mismos} cx={480} cy={1040} desde={1.3}><Afiche x={64} y={1120} t={250} ancho={838} color={CREMA}>CASI LOS MISMOS ROBOS</Afiche></Golpe>
    <Cinta id="z2" f={f} en={V.mismos} y={1170} alto={170} largo={MAX} corta={V.mismos + 12} queda={(MAX * ROB1) / ROB0} color={CREMA} texto="ROBOS" />
    <Aparece f={f} en={V.mismos}><Dato x={64} y={1390} tam={34}>{`${n0(ROB0)} en ${A0}, ${n0(ROB1)} en ${A1}`}</Dato></Aparece>
    <Dato x={64} y={1520} tam={27}>Cada 100.000 habitantes. Escalas distintas</Dato>
  </Escena>
);
const Final: React.FC<{ f: number }> = ({ f }) => (
  <Escena foto="gotica-callao" f={f} en={C.final} luz={0.75} fuente={null}>
    {f < V.tu - 2 ? <><Cursiva x={62} y={800} t={120} color={CREMA}>Con estos datos</Cursiva><Cursiva x={62} y={940} t={120} color={CREMA}>en la mesa,</Cursiva></> : (
      <>
        <Cursiva x={84} y={480} t={108} color={CREMA}>¿En tu provincia</Cursiva>
        <Cursiva x={62} y={604} t={112} color={CREMA}>te sentís</Cursiva>
        <Golpe f={f} en={V.mas} cx={480} cy={800} desde={1.4}><Afiche x={64} y={1000} t={420} ancho={838} color={SOL}>MÁS SEGURO</Afiche></Golpe>
        <Aparece f={f} en={V.contrario}><Cursiva x={62} y={1130} t={98} color={CREMA}>o todo lo contrario?</Cursiva></Aparece>
        <Golpe f={f} en={V.leemos} cx={300} cy={1300} desde={1.2}><Cursiva x={62} y={1350} t={130} color={SOL}>Te leemos.</Cursiva></Golpe>
      </>
    )}
  </Escena>
);

const FORMA_CTES = FORMAS.find((g) => g.properties.codigo_indec === "18") as never;
const siluetaCorrientes = geoPath(geoMercator().fitExtent([[470, 440], [930, 960]], FORMA_CTES))(FORMA_CTES) ?? "";
const Escenas: React.FC<{ f: number }> = ({ f }) => {
  if (f < C.siente) return <Gancho f={f} />;
  if (f < C.pista) return <Ventanas f={f} />;
  if (f < C.robos) return <Pista f={f} />;
  if (f < C.pais) return <AntesDespues id="r" f={f} en={C.robos} foto="gotica-corrientes" v0={ROB0} v1={ROB1} k={MAX / ROB0} dice0={V.r0} dice1={V.r1} cambia={V.r1 - 2} c0={n0(ROB0)} c1={n0(ROB1)} color={CREMA} texto="ROBOS" titulo={<><Afiche x={64} y={390} t={132} ancho={250} color={CREMA}>ROBOS</Afiche><Cursiva x={340} y={386} t={84} color={CREMA}>en el país</Cursiva></>} rotulo="robos cada 100.000 habitantes" pie={<Rotulo y={1500} t={27} op={tramo(f, V.r0, V.r0 + 6)}>Otra escala: hay muchos más robos que homicidios</Rotulo>} />;
  if (f < C.todas) return <AntesDespues id="p" f={f} en={C.pais} foto="gotica-cuba" v0={T0} v1={T1} k={U} dice0={V.p0} dice1={V.p1} cambia={V.p1 - 2} cintaEn={C.pais + 2} c0={tasa(T0)} c1={tasa(T1)} texto="HOMICIDIOS" titulo={<Titular t={84}>en cambio,</Titular>} rotulo={MEDIDA} pie={null} />;
  if (f < C.corrientes) return <Todas f={f} />;
  if (f < C.mapa) return <AntesDespues id="c" f={f} en={C.corrientes} foto="gotica-callao" v0={t("18", A0)} v1={t("18", A1)} k={U} dice0={V.c0} dice1={V.c1} cambia={V.c1 - 2} c0={tasa(t("18", A0))} c1={tasa(t("18", A1))} texto="HOMICIDIOS" titulo={<Titular t={84}>Corrientes</Titular>} rotulo={MEDIDA} detras={<><Rayado /><path d={siluetaCorrientes} fill="url(#rayado)" opacity={0.35} stroke={CREMA} strokeWidth={4} /></>} pie={<Golpe f={f} en={V.lidera} cx={480} cy={1400} desde={1.25}><Afiche x={64} y={1500} t={210} ancho={838} color={CREMA}>LIDERA EL DESCENSO</Afiche></Golpe>} />;
  if (f < C.ba) return <Llamativo f={f} />;
  if (f < C.sf) return <Puestos f={f} />;
  if (f < C.nueve) return <SantaFe f={f} />;
  if (f < C.hoy) return <Nueve f={f} />;
  if (f < C.cierre) return <Hoy f={f} />;
  if (f < C.final) return <Cierre f={f} />;
  return <Final f={f} />;
};
// Los golpes de cámara: solo donde algo se corta o se cae
const GOLPES: [number, number][] = [[V.menos, 0.6], [V.mitad, 1], [V.casi, 0.5], [V.p1, 0.9], [V.c1, 0.6], [V.golpe + 6, 1.1], [V.muertes + 9, 0.5]];

// `sinImagen` no dibuja nada: para exportar solo el sonido, que así tarda segundos
export const ReelCinta: React.FC<{ guias: boolean; sinImagen?: boolean }> = ({ guias, sinImagen }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      {sinImagen ? null : (
        <>
          <AbsoluteFill style={{ transform: sacudida(f, GOLPES) }}><AbsoluteFill style={{ transform: "scale(1.03)" }}><Escenas f={f} /></AbsoluteFill></AbsoluteFill>
          <Firma color={CREMA} />
          <CierreReel desde={V.datina} />
        </>
      )}
      <GuiaZonasSeguras visible={guias} />
      <SonidoReel voz="voz/homicidios.wav" tiempos={voz} musica={null} efectos={[]} />
      <Audio src={staticFile("sonidos/reel-cinta.wav")} volume={0.6 * VOLUMEN_VOZ} />
    </AbsoluteFill>
  );
};
