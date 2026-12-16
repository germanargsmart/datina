// El reel de homicidios entero (22 de diciembre de 2026: "Dale, ármalo. Ponelo en el copy nunca en el video a los créditos").
// Los primeros 336 cuadros son el gancho aprobado, sin cambios. Después, la misma regla en todas las escenas: la luz es la tasa.
// La línea punteada es cómo era, y la luz, cómo es. Pocos golpes: solo la caída de Santa Fe sacude la cámara.
import React from "react";
import { geoMercator, geoPath } from "d3-geo";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import datos from "../../datos/homicidios.json";
import VOZ from "../../datos/homicidios-v3-40s-grave-palabras-final.json";
import provinciasGeo from "../../datos/provincias.json";
import { DATINA } from "../../estilo/datina";
import { n0, tasa } from "../../estilo/textos";
import { GuiaZonasSeguras } from "../../estilo/zonas";
import { Afiche, CREMA, Cursiva, Firma, Fuente, Lienzo, mono, saira, textura } from "../comercio-afiches/materiales";
import { VOLUMEN_VOZ } from "../otros-datos/voz";
import type { VozEditada } from "../natalidad40/tiempos";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import { A0, A1, azar, DURACION_GANCHO, FUENTE, Golpe, sacudida, T0, tope, tramo } from "./ganchos/comun";
import { CX, CY, Foto, Lluvia, NEGRO, Noche, R0, Rotulo } from "./ganchos/Noche";

const voz = VOZ as unknown as VozEditada;
const SOL = DATINA.sol;
const fuente = FUENTE.replace("Fuente: ", "");

// ─── Los tiempos: el cuadro en que la voz dice cada palabra. Si la voz cambia, frena ───────────────────────────────
const dice = (i: number, texto: string) => {
  const p = VOZ.palabras[i];
  if (p.texto !== texto) throw new Error(`La palabra ${i} es "${p.texto}", no "${texto}"`);
  return Math.round((p.inicioMs * 30) / 1000);
};
const V = {
  robos: dice(28, "robos,"), menor: dice(32, "menor:"), r0: dice(34, "873"), r1: dice(36, "778."),
  vuelta: dice(37, "Volvamos"), homicidios: dice(40, "homicidios."), enLas: dice(41, "En"), provincias: dice(43, "provincias,"), promedio: dice(45, "promedio"), p0: dice(48, "6,4"), p1: dice(50, "3."), v23: dice(53, "23"), de24: dice(56, "24"),
  mayor: dice(59, "mayor"), corrientes: dice(64, "Corrientes:"), c0: dice(66, "5,5"), c1: dice(68, "0,9."),
  ba: dice(69, "Buenos"), ahora: dice(79, "ahora"),
  sf: dice(82, "Santa"), reves: dice(86, "revés:"), a2023: dice(88, "2023"), superaba: dice(89, "superaba"), a2024: dice(95, "2024,"), golpe: dice(97, "golpe,"), s0: dice(100, "10,9"), s1: dice(102, "4,9."),
  nueve: dice(103, "Nueve"), victimas: dice(107, "víctimas"), fueron: dice(112, "fueron"),
  hoy: dice(115, "Hoy,"), segunda: dice(119, "segunda,"), detras: dice(120, "detrás"), nqn: dice(122, "Neuquén."),
  concl: dice(123, "En"), mejoramos: dice(125, "mejoramos."), pero: dice(126, "Pero"), no: dice(129, "no"),
  como: dice(132, "¿Cómo"), tu: dice(136, "tu"), datina: dice(140, "Estos"),
};
const CORTE = { robos: DURACION_GANCHO, mapa: V.vuelta - 4, corrientes: V.mayor - 5, ba: V.ba - 3, sf: V.sf - 3, nueve: V.nueve - 3, hoy: V.hoy - 3, concl: V.concl - 3, final: V.como - 3 };
const LEEMOS = V.datina - 37;
export const DURACION_HOMICIDIOS = duracionReel(voz, V.datina);
// Cada rótulo se ve entero 1,2 s antes de irse
for (const [que, entra, sale] of [
  ["778", V.r1 + 1, CORTE.mapa], ["HOMICIDIOS", V.homicidios + 1, CORTE.corrientes], ["promedio", V.p1 + 1, CORTE.corrientes], ["23 de 24", V.v23 + 1, CORTE.corrientes], ["0,9", V.c1 + 1, CORTE.ba], ["el orden de 2000", CORTE.ba + 6, V.ahora - 6], ["cuarta", V.ahora + 6, CORTE.sf],
  ["4,9", V.s1 + 1, CORTE.nueve], ["220 de 243", V.fueron + 9, CORTE.hoy], ["segunda", V.segunda + 1, CORTE.concl], ["no termina", V.no + 1, CORTE.final], ["te leemos", LEEMOS + 1, V.datina],
] as const) if (sale - entra < 36) throw new Error(`"${que}" se ve ${sale - entra} cuadros`);

// ─── Los datos ────────────────────────────────────────────────────────────────────────────────────────────────────
type Prov = { codigo: string; nombre: string; anios: Record<string, { tasa: number; victimas: number }> };
const PROV = datos.provincias as unknown as Prov[];
const prov = (c: string) => PROV.find((p) => p.codigo === c)!;
const t = (c: string, a: number) => prov(c).anios[String(a)].tasa;
const deSerie = (s: { anio: number }[], a: number) => s.find((x) => x.anio === a)! as unknown as { tasa: number; robos: number };
const [ROB0, ROB1] = [deSerie(datos.serie, A0).robos, deSerie(datos.serie, A1).robos];
const [PRO0, PRO1] = [deSerie(datos.promedio, A0).tasa, deSerie(datos.promedio, A1).tasa];
const PAIS1 = deSerie(datos.serie, A1).tasa;
const orden = (a: number) => [...PROV].sort((x, y) => t(y.codigo, a) - t(x.codigo, a));
const [ORD0, ORD1] = [orden(A0), orden(A1)];
const SUBE = PROV.filter((p) => t(p.codigo, A1) > t(p.codigo, A0));
const MAXIMA = [...PROV].sort((x, y) => t(x.codigo, A1) / t(x.codigo, A0) - t(y.codigo, A1) / t(y.codigo, A0))[0];
const SALTO = datos.salto;
const SF = datos.santaFe as { menos: number; menosPais: number; parte: number };
const cumple = SUBE.length === 1 && SUBE[0].codigo === "38" && MAXIMA.codigo === "18" && ORD0[0].codigo === "06" && ORD1[3].codigo === "06" && ORD1[0].codigo === "58" && ORD1[1].codigo === "82" && Math.round(SF.parte * 10) === 9 && t("82", SALTO - 1) > t("82", A0);
if (!cumple) throw new Error("Cambiaron los datos: la voz ya no dice la verdad");
const MEDIDA = "víctimas cada 100.000 habitantes";

// ─── Piezas ───────────────────────────────────────────────────────────────────────────────────────────────────────
const PIE = [1010, 2060];
const Foco: React.FC<{ x?: number; y?: number; r: number; brillo?: number; haz?: boolean }> = ({ x = CX, y = CY, r, brillo = 1, haz = true }) => {
  const [dx, dy] = [x - PIE[0], y - PIE[1]];
  const d = Math.hypot(dx, dy);
  const [b, a, l] = [Math.atan2(dy, dx), Math.asin(r / d), Math.sqrt(d * d - r * r)];
  const [p, q] = [b - a, b + a].map((g) => `${PIE[0] + l * Math.cos(g)} ${PIE[1] + l * Math.sin(g)}`);
  const id = `haz${Math.round(x)}`;
  return (
    <g opacity={brillo}>
      {haz ? (
        <>
          <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={PIE[0]} cy={PIE[1]} r={d}><stop offset="0" stopColor={SOL} stopOpacity={0.5} /><stop offset="1" stopColor={SOL} stopOpacity={0.1} /></radialGradient>
          <path d={`M${PIE[0]} ${PIE[1]}L${p}L${q}Z`} fill={`url(#${id})`} />
        </>
      ) : null}
      <image href={textura("reflector.webp")} x={x - (600 * r) / 440} y={y - (600 * r) / 440} width={(1200 * r) / 440} height={(1200 * r) / 440} />
    </g>
  );
};
const Aro: React.FC<{ x?: number; y?: number; r: number; op: number }> = ({ x = CX, y = CY, r, op }) => <circle cx={x} cy={y} r={r} fill="none" stroke={CREMA} strokeWidth={5} strokeDasharray="20 16" opacity={op} />;
const Dato: React.FC<{ x: number; y: number; tam?: number; ancla?: "start" | "middle" | "end"; op?: number; color?: string; children: React.ReactNode }> = ({ x, y, tam = 36, ancla = "start", op = 1, color = CREMA, children }) => (
  <text x={x} y={y} textAnchor={ancla} fontFamily={mono} fontWeight={700} fontSize={tam} fill={color} opacity={op}>{children}</text>
);
// Desde las provincias, cada escena vuelve a decir qué se mide ("no se si es robo ni es homicidio", el autor, 25/12/2026): va siempre
// en el mismo lugar, en amarillo, y al lado, en cursiva, de qué se habla
const Titular: React.FC<{ t?: number; op?: number; children?: string }> = ({ t: tam = 100, op = 1, children }) => (
  <>
    <Afiche x={64} y={390} t={132} ancho={430} color={SOL}>HOMICIDIOS</Afiche>
    {children ? <g opacity={op}><Cursiva x={518} y={386} t={tam} color={CREMA}>{children}</Cursiva></g> : null}
  </>
);
const late = (f: number) => 1 + 0.025 * Math.sin(f * 0.9) + 0.02 * Math.sin(f * 2.3);
const Fondo: React.FC<{ id: "gotica-callao" | "gotica-cuba" | "gotica-corrientes"; f: number; en: number; luz: number; children?: React.ReactNode }> = ({ id, f, en, luz, children }) => (
  <>
    <AbsoluteFill style={{ opacity: luz }}><Foto id={id} f={f} en={en} desde={1.14} origen={id === "gotica-cuba" ? "45% 62%" : "50% 45%"} /></AbsoluteFill>
    {children ? <Lienzo>{children}</Lienzo> : null}
    <Lluvia f={f} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,8,.45) 0%, rgba(5,6,8,0) 22%, rgba(5,6,8,0) 62%, rgba(5,6,8,.72) 74%, rgba(5,6,8,.9) 100%)" }} />
  </>
);

// Antes y después en un solo reflector: se prende con la primera cifra, se apaga y vuelve con la segunda
const AntesDespues: React.FC<{ f: number; en: number; foto: "gotica-callao" | "gotica-cuba" | "gotica-corrientes"; v0: number; v1: number; c0: string; c1: string; k: number; dice0: number; dice1: number; titulo: React.ReactNode; cartel: string; cartelEn: number; rotulo: string; ancho0: number; detras?: React.ReactNode }> = (p) => {
  const { f, dice0, dice1 } = p;
  const [r0, r1] = [p.k * Math.sqrt(p.v0), p.k * Math.sqrt(p.v1)];
  const corte = dice1 - 9;
  const nueva = f >= dice1;
  const prendida = (f >= dice0 && f < corte) || nueva;
  const r = nueva ? r1 * (1 + 0.3 * Math.exp(-(f - dice1) / 2.5)) : r0;
  const ancho1 = Math.min(p.ancho0, r1 * 1.52);
  const alto = (a: number, texto: string) => a / (texto.length * 0.355);
  const [t0, t1] = [alto(p.ancho0, p.c0), alto(ancho1, p.c1)];
  return (
    <AbsoluteFill>
      <Fondo id={p.foto} f={f} en={p.en} luz={prendida ? 0.85 : 0.42}>
        {p.detras}
        {prendida ? <Foco r={r} brillo={(nueva ? tramo(f, dice1 - 1, dice1 + 3) : tramo(f, dice0 - 1, dice0 + 3)) * late(f)} /> : null}
      </Fondo>
      <Lienzo>
        {p.titulo}
        {f < corte ? <Golpe f={f} en={dice0} cx={CX} cy={CY} desde={1.3}><Afiche x={CX - p.ancho0 / 2} y={CY + t0 * 0.34} t={t0} ancho={p.ancho0} color={NEGRO}>{p.c0}</Afiche></Golpe> : null}
        {nueva ? (
          <>
            <Aro r={r0} op={tramo(f, dice1 + 2, dice1 + 8)} />
            <Dato x={940} y={446} tam={40} ancla="end" op={tramo(f, dice1 + 2, dice1 + 8)}>{`${A0}: ${p.c0}`}</Dato>
            <Golpe f={f} en={dice1} cx={CX} cy={CY} desde={1.3}><Afiche x={CX - ancho1 / 2} y={CY + t1 * 0.34} t={t1} ancho={ancho1} color={NEGRO}>{p.c1}</Afiche></Golpe>
          </>
        ) : null}
        <Golpe f={f} en={p.cartelEn} cx={480} cy={1400} desde={1.25}><Afiche x={64} y={1482} t={214} ancho={838} color={CREMA}>{p.cartel}</Afiche></Golpe>
        <Rotulo y={1536} t={31} op={tramo(f, dice0, dice0 + 8)}>{p.rotulo}</Rotulo>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};

// ─── El mapa de luces ─────────────────────────────────────────────────────────────────────────────────────────────
type Geo = { features: { type: "Feature"; properties: { codigo_indec: string }; geometry: { type: "MultiPolygon"; coordinates: number[][][][] } }[] };
const FORMAS = (provinciasGeo as unknown as Geo).features.map((g) => ({ ...g, geometry: { ...g.geometry, coordinates: g.geometry.coordinates.filter((q) => q[0].every(([lon, lat]) => (lon < -55 || lat > -50) && lat > -56)) } }));
const proy = geoMercator().fitExtent([[400, 440], [948, 1530]], { type: "FeatureCollection", features: FORMAS } as never);
const camino = geoPath(proy);
const LUCES = FORMAS.map((g) => {
  const c = g.properties.codigo_indec;
  // En Tierra del Fuego el medio cae en el mar, por las Malvinas: la luz va en la Isla Grande
  return { c, d: camino(g as never) ?? "", p: c === "94" ? proy([-67.6, -54.2])! : camino.centroid(g as never) };
});
if (LUCES.length !== 24) throw new Error("Faltan jurisdicciones en el mapa");
const punto = (c: string) => LUCES.find((l) => l.c === c)!.p;
const Mapa: React.FC<{ f: number; valor: (c: string) => number; brillo: (c: string, i: number) => number; k: number; realza?: string[] }> = ({ f, valor, brillo, k, realza = [] }) => (
  <g>
    {LUCES.map((l) => <path key={l.c} d={l.d} fill={realza.includes(l.c) ? "#4a3a10" : "#14181e"} stroke="#5d6672" strokeWidth={1.6} strokeLinejoin="round" />)}
    {LUCES.map((l, i) => <g key={l.c} opacity={brillo(l.c, i) * late(f + i * 7)}><image href={textura("reflector.webp")} x={l.p[0] - (600 * k * Math.sqrt(valor(l.c))) / 440} y={l.p[1] - (600 * k * Math.sqrt(valor(l.c))) / 440} width={(1200 * k * Math.sqrt(valor(l.c))) / 440} height={(1200 * k * Math.sqrt(valor(l.c))) / 440} /></g>)}
  </g>
);
const Provincias: React.FC<{ f: number }> = ({ f }) => {
  const corte = V.p1 - 10;
  const nueva = f >= V.p1;
  const sube = SUBE[0].codigo;
  const op = tramo(f, V.v23 + 8, V.v23 + 18);
  const [jx, jy] = punto(sube);
  // HOMICIDIOS entra grande cuando la voz lo dice, y sube a su lugar de título mientras se prende el mapa
  const s = interpolate(f, [V.enLas - 7, V.enLas + 3], [0, 1], { ...tope, easing: (x) => 1 - (1 - x) ** 3 });
  const de = (a: number, b: number) => a + (b - a) * s;
  return (
    <AbsoluteFill>
      <Fondo id="gotica-cuba" f={f} en={CORTE.mapa} luz={0.42} />
      <Lienzo>
        <g opacity={s}><Mapa f={f} k={14.5} valor={(c) => t(c, nueva ? A1 : A0)} realza={f >= V.v23 + 8 ? [sube] : []}
          brillo={(_, i) => (f < corte ? tramo(f, V.enLas + i * 1.4, V.enLas + 6 + i * 1.4) : nueva ? tramo(f, V.p1, V.p1 + 4) : 0)} /></g>
        <g opacity={tramo(f, CORTE.mapa, CORTE.mapa + 5) * (1 - s)}><Cursiva x={62} y={700} t={140} color={CREMA}>Volvamos a los</Cursiva></g>
        <Golpe f={f} en={V.homicidios} cx={480} cy={900} desde={1.25}><Afiche x={64} y={de(1010, 390)} t={de(360, 132)} ancho={de(838, 430)} color={SOL}>HOMICIDIOS</Afiche></Golpe>
        <g opacity={tramo(f, V.enLas + 1, V.enLas + 7)}><Cursiva x={518} y={386} t={58} color={CREMA}>en las provincias,</Cursiva></g>
        <Dato x={64} y={680} tam={34} op={tramo(f, V.promedio, V.promedio + 8)}>promedio</Dato>
        {f < corte ? <Golpe f={f} en={V.p0} cx={210} cy={850} desde={1.3}><Afiche x={64} y={950} t={330} ancho={300} color={CREMA}>{tasa(PRO0)}</Afiche></Golpe> : null}
        <Golpe f={f} en={V.p1} cx={150} cy={850} desde={1.3}><Afiche x={64} y={950} t={330} color={SOL}>{tasa(PRO1)}</Afiche></Golpe>
        <Dato x={214} y={940} tam={30} op={tramo(f, V.p1 + 2, V.p1 + 8)}>{`${A0}: ${tasa(PRO0)}`}</Dato>
        <Dato x={64} y={1046} tam={28} op={tramo(f, V.p0, V.p0 + 8)}>víctimas cada</Dato>
        <Dato x={64} y={1084} tam={28} op={tramo(f, V.p0, V.p0 + 8)}>100.000 habitantes</Dato>
        <Golpe f={f} en={V.v23} cx={200} cy={1280} desde={1.3}><Afiche x={64} y={1370} t={330} color={SOL}>{n0(PROV.length - SUBE.length)}</Afiche></Golpe>
        <Dato x={64} y={1430} tam={36} op={tramo(f, V.v23 + 2, V.v23 + 8)}>{`de las ${PROV.length}`}</Dato>
        <Dato x={64} y={1474} tam={36} op={tramo(f, V.v23 + 2, V.v23 + 8)}>bajaron</Dato>
        <g opacity={op}>
          <path d={`M372 494H${jx - 40}L${jx - 22} ${jy}`} stroke={CREMA} strokeWidth={3} fill="none" />
          <Dato x={64} y={486} tam={30}>Jujuy subió:</Dato>
          <Dato x={64} y={526} tam={30}>{`de ${tasa(t(sube, A0))} a ${tasa(t(sube, A1))}`}</Dato>
        </g>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};
const Hoy: React.FC<{ f: number }> = ({ f }) => {
  const [s, n] = [punto("82"), punto("58")];
  const [os, on] = [tramo(f, V.hoy, V.hoy + 5), tramo(f, V.detras, V.detras + 6)];
  return (
    <AbsoluteFill>
      <Fondo id="gotica-cuba" f={f} en={CORTE.hoy} luz={0.42} />
      <Lienzo>
        <Mapa f={f} k={19} valor={(c) => t(c, A1)} realza={["82", ...(f >= V.detras ? ["58"] : [])]} brillo={(c) => (c === "82" ? os : c === "58" ? 0.3 + 0.7 * on : 0.3)} />
        <Titular t={51}>hoy, por habitante,</Titular>
        <Golpe f={f} en={V.segunda} cx={210} cy={600} desde={1.3}><Afiche x={64} y={660} t={200} ancho={350} color={SOL}>SEGUNDA</Afiche></Golpe>
        <g opacity={on}><Cursiva x={62} y={748} t={74} color={CREMA}>detrás de</Cursiva><Cursiva x={62} y={826} t={74} color={CREMA}>Neuquén</Cursiva></g>
        <g opacity={os}><Dato x={s[0] + 48} y={s[1] - 4} tam={29}>Santa Fe</Dato><Dato x={s[0] + 48} y={s[1] + 38} tam={40} color={SOL}>{tasa(t("82", A1))}</Dato></g>
        <g opacity={on}><Dato x={n[0] + 54} y={n[1] - 4} tam={34}>Neuquén</Dato><Dato x={n[0] + 54} y={n[1] + 38} tam={40} color={SOL}>{tasa(t("58", A1))}</Dato></g>
        <Dato x={64} y={1440} tam={28}>víctimas cada</Dato>
        <Dato x={64} y={1478} tam={28}>{`100.000 hab., ${A1}`}</Dato>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};

// ─── Buenos Aires: del primer puesto al cuarto ────────────────────────────────────────────────────────────────────
const Puestos: React.FC<{ f: number }> = ({ f }) => {
  const nueva = f >= V.ahora;
  const k = tramo(f, V.ahora - 5, V.ahora + 6);
  const y = (i: number) => 590 + i * 200;
  const lista = (nueva ? ORD1 : ORD0).slice(0, 5);
  const op = nueva ? tramo(f, V.ahora, V.ahora + 6) : tramo(f, CORTE.ba, CORTE.ba + 6) * (1 - tramo(f, V.ahora - 6, V.ahora - 1));
  const Fila: React.FC<{ c: string; yy: number; color: string; valor: number }> = ({ c, yy, color, valor }) => (
    <>
      <text x={200} y={yy} fontFamily={saira} fontWeight={900} fontSize={128} fill={color}>{prov(c).nombre}</text>
      <text x={940} y={yy} textAnchor="end" fontFamily={saira} fontWeight={900} fontSize={128} fill={color}>{tasa(valor)}</text>
      <rect x={200} y={yy + 24} width={(740 * valor) / T_MAX} height={14} fill={color} />
    </>
  );
  const yBA = y(3 * k);
  const vBA = nueva ? t("06", A1) : t("06", A0);
  return (
    <AbsoluteFill>
      <Fondo id="gotica-corrientes" f={f} en={CORTE.ba} luz={0.45} />
      <Lienzo>
        <Titular>{`en ${nueva ? A1 : A0}`}</Titular>
        {lista.map((p, i) => <text key={i} x={64} y={y(i)} fontFamily={saira} fontWeight={900} fontSize={128} fill={CREMA} opacity={0.45}>{i + 1}</text>)}
        <g opacity={0.5 * op}>{lista.map((p, i) => (p.codigo === "06" ? null : <Fila key={p.codigo} c={p.codigo} yy={y(i)} color={CREMA} valor={t(p.codigo, nueva ? A1 : A0)} />))}</g>
        <radialGradient id="halo"><stop offset="0" stopColor={SOL} stopOpacity={0.34} /><stop offset="1" stopColor={SOL} stopOpacity={0} /></radialGradient>
        <ellipse cx={540} cy={yBA - 40} rx={640} ry={190} fill="url(#halo)" opacity={late(f)} />
        <Fila c="06" yy={yBA} color={SOL} valor={vBA} />
        <Rotulo y={1530} t={31} op={1}>{MEDIDA}</Rotulo>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};
const T_MAX = t("06", A0);

// ─── Santa Fe: una ciudad donde cada torre es un año ───────────────────────────────────────────────────────────────
const [PISO, ALTO] = [1410, 60];
const ANIOS = Array.from({ length: SALTO - A0 + 1 }, (_, i) => A0 + i);
const PASO = 838 / ANIOS.length;
const ventanas = (anio: number) => {
  let d = "";
  for (let fila = 0; fila < 60; fila++) for (let col = 0; col < 3; col++) if (azar(`v${anio}-${fila}-${col}`, 0, 1) < 0.68) d += `M${4 + col * 8.4} ${-14 - fila * 16}h5v8h-5z`;
  return d;
};
const VENTANAS = Object.fromEntries(ANIOS.map((a) => [a, ventanas(a)]));
const Torre: React.FC<{ anio: number; tasaAlto: number; luz: number; fuerte?: boolean }> = ({ anio, tasaAlto, luz, fuerte }) => {
  const h = tasaAlto * ALTO;
  const w = PASO - 4;
  if (h < 1) return null;
  return (
    <g transform={`translate(${64 + (anio - A0) * PASO} ${PISO})`}>
      <clipPath id={`torre${anio}`}><rect x={0} y={-h} width={w} height={h} /></clipPath>
      <rect x={0} y={-h} width={w} height={h} fill={fuerte ? "#3b2f0c" : "#0c0f14"} stroke={fuerte ? SOL : "#4b5460"} strokeWidth={fuerte ? 3 : 1.5} />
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
    <AbsoluteFill>
      <Fondo id="gotica-cuba" f={f} en={CORTE.sf} luz={0.7} />
      <AbsoluteFill style={{ background: "#dfeaf6", opacity: rayo * 0.5 }} />
      <Lienzo>
        {ANIOS.map((a, i) => {
          if (a === SALTO) return segunda ? <Torre key={a} anio={a} tasaAlto={cae} luz={0.95 * late(f)} fuerte /> : null;
          const sube = tramo(f, CORTE.sf + 2 + i, CORTE.sf + 12 + i);
          const fuerte = (a === A0 && !segunda) || (a === SALTO - 1 && f >= V.a2023);
          return <Torre key={a} anio={a} tasaAlto={t("82", a) * sube} luz={fuerte ? 0.95 : segunda ? 0.2 : 0.7} fuerte={fuerte} />;
        })}
        {f >= V.golpe + 6 && roto < 0.9 ? Array.from({ length: 22 }, (_, i) => {
          const r = azar(`tr${i}`, 5, 15);
          return <rect key={i} width={r} height={r * 0.7} fill={i % 3 ? "#5a626d" : SOL} transform={`translate(${64 + 24.5 * PASO + azar(`tx${i}`) * 300 * roto} ${PISO - despues * ALTO - azar(`th${i}`, 100, 620) * roto + 1500 * roto * roto}) rotate(${azar(`tg${i}`) * 600 * roto})`} />;
        }) : null}
        <path d={`M64 ${PISO}H902`} stroke={CREMA} strokeWidth={4} />
        <Titular />
        <Cursiva x={62} y={504} t={segunda ? 92 : 84} color={CREMA}>{segunda ? `En ${SALTO}, de golpe,` : "Santa Fe fue al revés:"}</Cursiva>
        {segunda ? null : (
          <g opacity={tramo(f, V.reves, V.reves + 8)}>
            <path d={`M64 ${yBase}H902`} stroke={CREMA} strokeWidth={5} strokeDasharray="20 16" />
            <rect x={60} y={yBase - 58} width={208} height={46} fill={NEGRO} opacity={0.85} />
            <Dato x={68} y={yBase - 24} tam={34}>{`${A0}: ${tasa(t("82", A0))}`}</Dato>
          </g>
        )}
        <g opacity={tramo(f, V.a2023, V.a2023 + 6)}>
          <rect x={x23 + PASO - 236} y={PISO - antes * ALTO - 66} width={236} height={46} fill={NEGRO} opacity={0.85} />
          <Dato x={x23 + PASO - 6} y={PISO - antes * ALTO - 30} tam={36} ancla="end" color={SOL}>{`${SALTO - 1}: ${tasa(antes)}`}</Dato>
        </g>
        {f < V.s1 - 4 ? <Golpe f={f} en={V.s0} cx={330} cy={1020} desde={1.3}><Afiche x={64} y={1150} t={440} ancho={560} color={CREMA}>{tasa(antes)}</Afiche></Golpe> : null}
        <Golpe f={f} en={V.s1} cx={290} cy={1020} desde={1.3}><Afiche x={64} y={1150} t={440} ancho={450} color={SOL}>{tasa(despues)}</Afiche></Golpe>
        <Dato x={64} y={1456} tam={30}>{A0}</Dato>
        <Dato x={902} y={1456} tam={30} ancla="end">{segunda ? SALTO : SALTO - 1}</Dato>
        <Rotulo y={1530} t={31} op={1}>{MEDIDA}</Rotulo>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};

const Nueve: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <Fondo id="gotica-callao" f={f} en={CORTE.nueve} luz={0.45} />
    <Lienzo>
      <Titular />
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = [140 + (i % 5) * 171.5, 510 + Math.floor(i / 5) * 180];
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={70} fill="#10141a" stroke={CREMA} strokeOpacity={0.6} strokeWidth={4} strokeDasharray={i === 9 ? "12 10" : undefined} />
            {i < 9 ? <Foco x={x} y={y} r={70} haz={false} brillo={tramo(f, V.nueve + i * 2.5, V.nueve + 3 + i * 2.5) * late(f + i * 5)} /> : null}
          </g>
        );
      })}
      <Golpe f={f} en={V.nueve + 2} cx={480} cy={1000} desde={1.25}><Afiche x={64} y={1060} t={330} ancho={838} color={SOL}>NUEVE DE CADA DIEZ</Afiche></Golpe>
      <g opacity={tramo(f, V.victimas, V.victimas + 8)}><Cursiva x={62} y={1190} t={78} color={CREMA}>víctimas menos en el país</Cursiva></g>
      <g opacity={tramo(f, V.fueron, V.fueron + 8)}>
        <Cursiva x={62} y={1290} t={78} color={CREMA}>fueron de Santa Fe</Cursiva>
        <Dato x={64} y={1420} tam={38}>{`${n0(SF.menos)} de ${n0(SF.menosPais)},`}</Dato>
        <Dato x={64} y={1470} tam={38}>{`entre ${SALTO - 1} y ${SALTO}`}</Dato>
      </g>
    </Lienzo>
    <Fuente texto={fuente} />
  </AbsoluteFill>
);

const Conclusion: React.FC<{ f: number }> = ({ f }) => {
  const R = 200;
  const Par: React.FC<{ x: number; v0: number; v1: number; c0: string; c1: string; nombre: string }> = ({ x, v0, v1, c0, c1, nombre }) => {
    const r = R * Math.sqrt(v1 / v0);
    const a = r * 1.45;
    const tam = a / (c1.length * 0.355);
    return (
      <>
        <Dato x={x} y={490} ancla="middle" tam={40}>{nombre}</Dato>
        <Dato x={x} y={536} ancla="middle" tam={32}>{`${A0}: ${c0}`}</Dato>
        <Foco x={x} y={770} r={r} brillo={late(f)} haz={false} />
        <Aro x={x} y={770} r={R} op={1} />
        <Afiche x={x - a / 2} y={770 + tam * 0.34} t={tam} ancho={a} color={NEGRO}>{c1}</Afiche>
      </>
    );
  };
  return (
    <AbsoluteFill>
      <Fondo id="gotica-callao" f={f} en={CORTE.concl} luz={0.45} />
      <Lienzo>
        <Cursiva x={62} y={390} t={74} color={CREMA}>En homicidios</Cursiva>
        <g opacity={tramo(f, V.mejoramos - 2, V.mejoramos + 5)}><Cursiva x={526} y={390} t={74} color={SOL}>mejoramos.</Cursiva></g>
        <Par x={270} v0={T0} v1={PAIS1} c0={tasa(T0)} c1={tasa(PAIS1)} nombre="homicidios" />
        <g opacity={0.25 + 0.75 * tramo(f, V.pero, V.pero + 6)}><Par x={730} v0={ROB0} v1={ROB1} c0={n0(ROB0)} c1={n0(ROB1)} nombre="robos" /></g>
        <g opacity={tramo(f, V.pero, V.pero + 8)}><Cursiva x={62} y={1150} t={100} color={CREMA}>Pero la seguridad</Cursiva></g>
        <Golpe f={f} en={V.no} cx={480} cy={1360} desde={1.25}><Afiche x={64} y={1430} t={330} ancho={838} color={SOL}>NO TERMINA AHÍ</Afiche></Golpe>
        <Dato x={64} y={1530} tam={26}>{`${A1}, cada 100.000 habitantes. Escalas distintas`}</Dato>
      </Lienzo>
      <Fuente texto={fuente} />
    </AbsoluteFill>
  );
};
const Final: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <Fondo id="gotica-callao" f={f} en={CORTE.final} luz={0.75} />
    <Lienzo>
      <Cursiva x={62} y={620} t={140} color={CREMA}>¿Cómo lo ves</Cursiva>
      <Golpe f={f} en={V.tu - 2} cx={480} cy={850} desde={1.25}><Afiche x={64} y={950} t={350} ancho={838} color={SOL}>EN TU PROVINCIA?</Afiche></Golpe>
      <g opacity={tramo(f, LEEMOS - 6, LEEMOS)}><Cursiva x={62} y={1130} t={120} color={CREMA}>Te leemos.</Cursiva></g>
    </Lienzo>
  </AbsoluteFill>
);

// Corrientes, la silueta detrás de la luz
const siluetaCorrientes = geoPath(geoMercator().fitExtent([[36, 440], [974, 1280]], FORMAS.find((g) => g.properties.codigo_indec === "18") as never))(FORMAS.find((g) => g.properties.codigo_indec === "18") as never) ?? "";
const KR = R0 / Math.sqrt(T0); // la misma escala del comienzo

const Escenas: React.FC<{ f: number }> = ({ f }) => {
  if (f < CORTE.mapa) return <AntesDespues f={f} en={CORTE.robos} foto="gotica-callao" v0={ROB0} v1={ROB1} c0={n0(ROB0)} c1={n0(ROB1)} k={R0 / Math.sqrt(ROB0)} dice0={V.r0} dice1={V.r1} titulo={<Cursiva x={62} y={390} t={122} color={CREMA}>{f < V.r0 ? "En robos," : `En robos, ${f < V.r1 - 9 ? A0 : A1}`}</Cursiva>} cartel="EL CAMBIO ES MENOR" cartelEn={V.menor} rotulo="robos cada 100.000 habitantes, otra escala" ancho0={620} />;
  if (f < CORTE.corrientes) return <Provincias f={f} />;
  if (f < CORTE.ba) return <AntesDespues f={f} en={CORTE.corrientes} foto="gotica-cuba" v0={t("18", A0)} v1={t("18", A1)} c0={tasa(t("18", A0))} c1={tasa(t("18", A1))} k={KR} dice0={V.c0} dice1={V.c1} titulo={f < V.c0 - 4 ? <Titular t={62}>la mayor caída,</Titular> : <Titular>{`en ${f < V.c1 - 9 ? A0 : A1}`}</Titular>} cartel="CORRIENTES" cartelEn={V.corrientes} rotulo={MEDIDA} ancho0={540} detras={<path d={siluetaCorrientes} fill="#0a0d12" fillOpacity={0.75} stroke={CREMA} strokeWidth={5} strokeLinejoin="round" />} />;
  if (f < CORTE.sf) return <Puestos f={f} />;
  if (f < CORTE.nueve) return <SantaFe f={f} />;
  if (f < CORTE.hoy) return <Nueve f={f} />;
  if (f < CORTE.concl) return <Hoy f={f} />;
  if (f < CORTE.final) return <Conclusion f={f} />;
  return <Final f={f} />;
};

export const ReelHomicidios: React.FC<{ guias: boolean }> = ({ guias }) => {
  const f = useCurrentFrame();
  const cam = sacudida(f, [[V.golpe + 6, 1.1]]);
  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      {f < DURACION_GANCHO ? <Noche /> : (
        <>
          <AbsoluteFill style={{ transform: cam }}><AbsoluteFill style={{ transform: "scale(1.03)" }}><Escenas f={f} /></AbsoluteFill></AbsoluteFill>
          <Firma color={CREMA} />
        </>
      )}
      <CierreReel desde={V.datina} />
      <GuiaZonasSeguras visible={guias} />
      <SonidoReel voz="voz/homicidios.wav" tiempos={voz} musica={null} efectos={[]} />
      <Audio src={staticFile("sonidos/reel-noche.wav")} volume={0.6 * VOLUMEN_VOZ} />
    </AbsoluteFill>
  );
};
