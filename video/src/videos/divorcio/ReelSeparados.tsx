// El reel "¿Hay más separados y divorciados que antes?" (22 de diciembre de 2026). El texto y los tres primeros cuadros los
// aprobó el autor. Un solo objeto y un solo gráfico: la torta, donde cada porción mide su grupo.
import React from "react";
import { Easing, Img, useCurrentFrame } from "remotion";
import datos from "../../datos/divorcio-cuadros.json";
import tiempos from "../../datos/divorcio-40s-grave-palabras-final.json";
import guion from "../../datos/divorcio-voz.json";
import { DATINA } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Lienzo, TINTA, tramo, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { Rotulo } from "../voto-reel/papeles";
import { CIUDADES, CONTORNOS, RADIO } from "./mapa";
import { controlarLectura, type EscenaReel, Montaje, papel } from "./montaje";
import { COLOR, Entre, Fondo, GLASEADO, Muneco, Nota, Pareja, pieza, type Porcion, type Quien, SOMBRA, SUAVE, Torta, va } from "./piezas";

const VOZ = tiempos as VozEditada;
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/divorcio-propuesta.md");
const M = {
  separados: cue("pregunta", "separados"), de: cue("ocho", "De"), ciudades: cue("ocho", "de", 2), ocho: cue("ocho", "8"),
  casi: cue("igual", "Casi"), mismos: cue("igual", "mismos"), decada: cue("igual", "hace"),
  lo: cue("giro", "Lo"), el: cue("giro", "cambió"), matrimonio: cue("giro", "matrimonio"),
  mira: cue("edad", "Mirá"), entre: cue("edad", "entre"), en2016: cue("antes", "En"), mitad: cue("antes", "casi"), estaba: cue("antes", "estaba"), antes: cue("antes", "47%"),
  ahora: cue("hoy", "Ahora"), tercio: cue("hoy", "un"), hoy: cue("hoy", "32%"),
  siguen: cue("separados", "Los"), uno: cue("separados", "siguen"), diez: cue("separados", "diez"),
  crecieron: cue("conviven", "Crecieron"), sin: cue("conviven", "sin"), del: cue("conviven", "26%"), al: cue("conviven", "al"), conviven: cue("conviven", "36%"),
  ya: cue("superan", "Ya"), superan: cue("superan", "a"), y: cue("mapa", "Y"), en: cue("mapa", "en"), treinta: cue("mapa", "31"), mide: cue("mapa", "mide"),
  entonces: cue("entonces", "Entonces"), noEsta: cue("entonces", "diferencia"), losSep: cue("entonces", "separados"), esta: cue("entonces", "está", 2), libreta: cue("entonces", "libreta"),
};
enOrden(Object.values(M));
const FIN = momentosCierreSitio(cue);
export const DURACION_SEPARADOS = duracionCierreSitio(VOZ, FIN);
const C = { ocho: M.de - 5, igual: M.decada - 2, giro: M.lo - 5, edad: M.mira - 5, antes: M.en2016 - 5, hoy: M.ahora - 5, separados: M.siguen - 5, conviven: M.crecieron - 5, superan: M.ya - 5, mapa: M.y - 5, entonces: M.entonces - 5, libreta: M.esta - 3 };
controlarLectura([
  ["La pregunta", 0, C.ocho], ["De cada 100 adultos", C.ocho, M.casi], ["El 8", M.ocho + 8, C.igual], ["Separados y divorciados", M.ocho + 8, C.igual],
  ["Casi los mismos", M.casi, C.giro], ["7,7%", C.igual + 6, C.giro], ["8,2%", C.igual, C.giro], ["Que hace una década", C.igual + 6, C.giro],
  ["El matrimonio", M.el + 12, C.edad], ["Entre 40 y 49", M.entre + 9, C.antes], ["Estaba casada", M.estaba + 12, C.hoy], ["47%", M.antes + 12, M.ahora + 6],
  ["Un tercio", M.tercio + 12, C.separados], ["32%", M.hoy + 12, C.separados], ["Uno de cada diez", M.uno + 12, C.conviven], ["Separados 10%", C.separados + 18, C.conviven],
  ["Sin libreta", M.sin + 12, C.superan], ["26%", M.del - 4, M.al + 3], ["36%", M.al + 14, C.superan], ["A los matrimonios", M.superan + 9, C.mapa], ["Separados y solteros", C.superan + 14, C.mapa],
  ["Las 31 ciudades", M.en + 12, C.entonces], ["No está en los separados", M.noEsta + 12, C.libreta], ["8% y 8%", M.noEsta + 12, C.libreta],
  ["Está en la libreta", M.libreta + 8, FIN.desde + 14], ["34% y 27%", M.esta + 14, FIN.desde + 14],
]);

const FUENTE = `INDEC, EPH (${datos.antes.anio} y ${datos.anio}), 31 aglomerados urbanos`;
const CA = datos.periodos.ciudadesAntes;
const LUEGO = "segundo trimestre de";
const G = (["casados", "solteros", "viudos", "separados_divorciados", "conviven"] as const);
type Grupos = Record<(typeof G)[number], number>;
const mezcla = (k: number): Grupos => Object.fromEntries(G.map((g) => [g, datos.antes.de40a49[g] + (datos.de40a49[g] - datos.antes.de40a49[g]) * k])) as Grupos;

// ─── Diez pares de muñecos por torta, uno por cada 10% ───────────────────────────────────────────────────────────────────
// Cuántos le tocan a cada grupo: primero los dieces enteros, y los que faltan a los que quedaron más cerca del siguiente
const cuantos = (g: Grupos): Grupos => {
  const n = Object.fromEntries(G.map((k) => [k, Math.floor(g[k] / 10)])) as Grupos;
  const faltan = 10 - G.reduce((s, k) => s + n[k], 0);
  [...G].sort((a, b) => (g[b] % 10) - (g[a] % 10)).slice(0, faltan).forEach((k) => { n[k] += 1; });
  return n;
};
const [ANTES, HOY] = [cuantos(datos.antes.de40a49), cuantos(datos.de40a49)];
// El asiento de cada uno, [x, pie], en la torta de antes y en la de hoy
type Asiento = [number, number];
const ASIENTOS: Record<"casados" | "conviven" | "separados_divorciados" | "solteros", { quien: Quien; h: number; antes: Asiento[]; hoy: Asiento[] }> = {
  casados: { quien: "par-casados", h: 166, antes: [[624, 884], [770, 912], [626, 1056], [780, 1078], [622, 1226]], hoy: [[620, 880], [766, 908], [622, 1050]] },
  conviven: { quien: "par-conviven", h: 166, antes: [[388, 862], [250, 896], [386, 1030]], hoy: [[388, 862], [250, 896], [336, 1034], [188, 1052]] },
  separados_divorciados: { quien: "par-separados", h: 172, antes: [[344, 1196]], hoy: [[380, 1292]] },
  solteros: { quien: "par-solteros", h: 166, antes: [[540, 1296]], hoy: [[526, 1298], [634, 1308]] },
};
for (const g of Object.keys(ASIENTOS) as (keyof typeof ASIENTOS)[]) {
  if (ASIENTOS[g].antes.length !== ANTES[g] || ASIENTOS[g].hoy.length !== HOY[g]) throw new Error(`Cambió cuántos pares le tocan a "${g}": ${ANTES[g]} y ${HOY[g]}. Hay que rehacer sus asientos.`);
}
// Los de un grupo. `k` va de 0 (antes) a 1 (hoy): los que siguen se corren, los que sobran se van y los que faltan caen
const Sentados: React.FC<{ de: keyof typeof ASIENTOS; en: number; k: number; suma?: number; foco?: number }> = ({ de, en, k, suma = 1e9, foco = 1 }) => {
  const { quien, h, antes, hoy } = ASIENTOS[de];
  return (
    <>{Array.from({ length: Math.max(antes.length, hoy.length) }, (_, i) => {
      const [a, b] = [antes[i] ?? hoy[i], hoy[i] ?? antes[i]];
      const nuevo = i >= antes.length;
      return nuevo && k <= 0 ? null : <Muneco key={i} quien={quien} h={h * foco} x={a[0] + (b[0] - a[0]) * k} pie={a[1] + (b[1] - a[1]) * k} en={nuevo && suma < 1e9 ? suma : en + i * 3} sale={i >= hoy.length ? Math.min(1, k * 1.25) : 0} />;
    })}</>
  );
};

// ─── 1. La pregunta: los muñequitos se separan con la torta ─────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useF()!;
  const e = 0.98;
  // juntos en el primer cuadro, y con "separados" cada mitad se va para su lado
  const k = va(f, M.separados, 16, 0, 1, Easing.out(Easing.back(1.4)));
  const lejos = va(f, M.separados + 16, C.ocho - M.separados - 16, 0, 14);
  const mitad = (lado: 1 | -1) => ({ position: "absolute", top: 742, transform: `translateX(${lado * (84 * (1 - k) - lejos)}px) rotate(${-lado * 1.6 * k}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(16px 22px 16px rgba(30,0,8,.5))" }) as const;
  return (
    <Fondo color={COLOR.frambuesa} oscuro>
      <Lienzo style={SOMBRA}>
        <Cursiva x={62} y={390} t={124} color={CREMA}>¿Hay más</Cursiva>
        <Afiche x={60} y={600} t={262} ancho={846} color={DATINA.sol}>SEPARADOS</Afiche>
        <Cursiva x={62} y={694} t={81} color={CREMA}>y divorciados que antes?</Cursiva>
      </Lienzo>
      <Img src={pieza("torta-novio")} style={{ left: 508, width: 810 * e, ...mitad(-1) }} />
      <Img src={pieza("torta-novia")} style={{ left: -112, width: 660 * e, ...mitad(1) }} />
    </Fondo>
  );
};

// ─── 2 y 3. Ocho de cada cien, casi como antes ──────────────────────────────────────────────────────────────────
const Ocho: React.FC = () => {
  const f = useF()!;
  const v = datos.adultos.separados_divorciados;
  const k = tramo(f, M.ocho, 10, Easing.out(Easing.back(1.5)));
  return (
    <Fondo color={COLOR.celeste} fuente={FUENTE}>
      <Entre b={M.casi}><Lienzo style={SUAVE}><Cursiva x={62} y={360} t={82} color={TINTA}>De cada 100 adultos</Cursiva></Lienzo></Entre>
      <Entre a={M.casi}><Lienzo style={SUAVE}><Cursiva x={62} y={360} t={96} color={TINTA}>Casi los mismos</Cursiva></Lienzo></Entre>
      <Entre a={M.ciudades} b={M.casi}><Lienzo style={SUAVE}><Cursiva x={62} y={444} t={82} color={TINTA}>de las ciudades,</Cursiva></Lienzo></Entre>
      <Cae en={C.ocho} desde="abajo"><Torta cx={487} cy={1096} r={312} desde={0.4} porciones={[{ valor: v, color: k > 0 ? GLASEADO.separados : undefined, corre: 120 * k }, { valor: 100 - v }]} /></Cae>
      <Cae en={M.ocho - 3} centro="20% 36%"><Lienzo style={SUAVE}><Afiche x={62} y={862} t={560} color={CREMA}>{n0(v)}</Afiche></Lienzo></Cae>
      <Cae en={M.ocho - 4} centro="62% 34%"><Rotulo centrado x={676} y={618} t={52} fondo={CREMA} color={TINTA} giro={-3}>SEPARADOS Y DIVORCIADOS</Rotulo></Cae>
      <Muneco quien="par-separados" x={692} pie={934} h={240} en={M.ocho + 6} />
      <Nota y={1494} color={TINTA}>{pct(v)} de las personas de 18 años o más, {LUEGO} {datos.anio}</Nota>
    </Fondo>
  );
};
// Dos porciones de la misma torta, de costado para que se vea el corte: la de antes y la de hoy. `x` es la punta
const Igual: React.FC = () => {
  const lados = [{ anio: datos.antes.anio, v: datos.antes.adultos.separados_divorciados, x: 84, en: C.igual - 6, desde: "izquierda" }, { anio: datos.anio, v: datos.adultos.separados_divorciados, x: 512, en: C.igual - 12, desde: "derecha" }] as const;
  return (
    <Fondo color={COLOR.celeste} fuente={FUENTE}>
      <Lienzo style={SUAVE}><Cursiva x={62} y={360} t={96} color={TINTA}>Casi los mismos</Cursiva></Lienzo>
      <Cae en={C.igual - 6} centro="45% 27%"><Lienzo style={SUAVE}><Afiche x={60} y={558} t={196} ancho={846} color={CREMA}>QUE HACE UNA DÉCADA</Afiche></Lienzo></Cae>
      {lados.map(({ anio, v, x, en, desde }) => (
        <Cae key={anio} en={en} desde={desde}>
          <Torta cx={x} cy={730} r={530} alto={112} desde={Math.PI * (1 - v / 100) - 0.6} porciones={[{ valor: v, color: GLASEADO.separados }, { valor: 100 - v, oculta: true }]} />
          <Rotulo centrado x={x + 200} y={948} t={104} fondo={CREMA} color={TINTA} giro={x < 487 ? -3 : 2}>{pct(v)}</Rotulo>
          <Muneco quien="par-separados" x={x + 200} pie={960} h={312} en={en + 5} />
          <Rotulo centrado x={x + 200} y={1352} t={62} fondo={TINTA} color={CREMA} giro={x < 487 ? 2 : -2}>{anio}</Rotulo>
        </Cae>
      ))}
      <Nota y={1494} color={TINTA}>Separados y divorciados de 18 años o más, {LUEGO} cada año</Nota>
    </Fondo>
  );
};

// ─── 4. Lo que cambió ───────────────────────────────────────────────────────────────────────────────────────────
const Giro: React.FC = () => {
  const f = useF()!;
  const r = va(f, C.giro, C.edad - C.giro, 392, 412, Easing.linear);
  return (
    <Fondo color={COLOR.frambuesa} oscuro>
      <Lienzo style={SOMBRA}><Cursiva x={62} y={380} t={112} color={CREMA}>Lo que cambió es</Cursiva></Lienzo>
      <Cae en={M.el} centro="45% 26%"><Lienzo style={SOMBRA}><Afiche x={60} y={590} t={262} ancho={846} color={DATINA.sol}>EL MATRIMONIO</Afiche></Lienzo></Cae>
      <Torta cx={487} cy={1130} r={r} alto={96} porciones={[{ valor: 100 }]} />
      <Cae en={M.matrimonio - 6} desde="cerca" centro="45% 60%"><Pareja x={228} y={742} w={296} /></Cae>
    </Fondo>
  );
};

// ─── 5 a 10. De 40 a 49: la misma torta va y viene entre 2016 y 2026 ────────────────────────────────────────────
const Edad: React.FC = () => {
  const f = useF()!;
  // 0 es 2016 y 1 es 2026. Vuelve un momento a 2016 para mostrar de dónde vienen los que conviven
  const k = f < C.conviven ? va(f, M.ahora + 6, M.hoy - M.ahora - 2, 0, 1) : f < M.al ? va(f, C.conviven, 12, 1, 0) : va(f, M.al + 2, 12, 0, 1);
  const g = mezcla(k);
  const [a49, a16] = [k > 0.5, k <= 0.5];
  const casados = tramo(f, M.mitad, 12, Easing.out(Easing.back(1.4)));
  const sep = tramo(f, C.separados + 4, 10);
  const conv = tramo(f, C.conviven + 4, 10);
  const todos = tramo(f, C.superan, 10);
  const color = (on: number, c: string, base: string = GLASEADO.resto) => (casados <= 0 ? undefined : on > 0 ? c : base);
  // la de los separados sale un poco mientras se habla de ella
  const saleSep = 22 * sep * (1 - conv);
  const porciones: Porcion[] = [
    { valor: g.casados, corre: 62 * casados },
    { valor: g.solteros, color: color(todos, GLASEADO.solteros) },
    { valor: g.viudos, color: color(todos, GLASEADO.viudos) },
    { valor: g.separados_divorciados, color: color(sep, GLASEADO.separados), corre: saleSep },
    { valor: g.conviven, color: color(conv, GLASEADO.conviven), corre: 40 * conv },
  ];
  const anio = a49 ? datos.anio : datos.antes.anio;
  return (
    <Fondo color={COLOR.azul} oscuro fuente={FUENTE}>
      <Titulos />
      <Torta cx={487} cy={1062} r={338} porciones={porciones} />
      <Entre a={M.mitad}>
        <Sentados de="casados" en={M.mitad} k={k} />
      </Entre>
      <Entre a={C.conviven + 4}><Sentados de="conviven" en={C.conviven + 4} k={k > 0 && f < M.al ? 0 : k} suma={M.al + 8} /></Entre>
      <Entre a={C.separados + 8}><Sentados de="separados_divorciados" en={C.separados + 8} k={k} foco={va(f, C.conviven, 10, 1.5, 1)} /></Entre>
      <Entre a={C.superan + 2}><Sentados de="solteros" en={C.superan + 2} k={1} /></Entre>
      <Entre a={M.antes}><Cifra x={776 + 6 * k} y={1162 - 176 * k} v={g.casados} en={M.antes} giro={2}>CASADOS</Cifra></Entre>
      <Entre a={C.separados + 6} b={C.conviven}><Cae en={C.separados + 6} centro="25% 66%"><Rotulo centrado x={300} y={1312} t={64} fondo={CREMA} color={TINTA} giro={-2}>{`SEPARADOS ${n0(datos.de40a49.separados_divorciados)}%`}</Rotulo></Cae></Entre>
      <Entre a={M.del - 16}><Cifra x={196} y={1062} v={g.conviven} en={M.del - 16} giro={-3}>CONVIVEN</Cifra></Entre>
      <Entre a={C.superan}><Cae en={C.superan + 2} centro="43% 70%">
        <Rotulo centrado x={330} y={1330} t={36} fondo={CREMA} color={TINTA} giro={-2}>{`SEPARADOS ${n0(g.separados_divorciados)}%`}</Rotulo>
        <Rotulo centrado x={606} y={1330} t={36} fondo={CREMA} color={TINTA} giro={2}>{`SOLTEROS ${n0(g.solteros)}%`}</Rotulo>
      </Cae></Entre>
      <Entre a={C.antes + 3} b={C.superan}><Rotulo x={64} y={636} t={72} fondo={a16 ? CREMA : DATINA.sol} color={TINTA} giro={-3}>{anio}</Rotulo></Entre>
      <Nota y={1494} color={CREMA}>{f >= C.separados && f < C.conviven
        ? `De 40 a 49 años, separados y divorciados: ${pct(datos.antes.de40a49.separados_divorciados)} en ${datos.antes.anio} y ${pct(datos.de40a49.separados_divorciados)} en ${datos.anio}. Cada par de muñecos, cerca del 10%`
        : `De 40 a 49 años, ${LUEGO} ${f < C.antes ? datos.anio : anio}${f >= C.superan ? `. Viudos: ${n0(g.viudos)}%` : ""}${f >= C.antes ? ". Cada par de muñecos, cerca del 10%" : ""}`}</Nota>
    </Fondo>
  );
};
const Cifra: React.FC<{ x: number; y: number; v: number; en: number; giro: number; children: string }> = ({ x, y, v, en, giro, children }) => (
  <Cae en={en} centro={`${(x / 1080) * 100}% ${(y / 1920) * 100 + 5}%`}>
    <Rotulo centrado x={x} y={y} t={120} fondo={CREMA} color={TINTA} giro={giro}>{`${n0(v)}%`}</Rotulo>
    <Rotulo centrado x={x} y={y + 152} t={52} fondo={TINTA} color={CREMA} giro={giro}>{children}</Rotulo>
  </Cae>
);
// Los títulos de cada frase: el renglón en cursiva con la primera palabra y el grande con la suya
const LISTA: { a: number; b: number; arriba: string; t: number; en: number; grande: string }[] = [
  { a: 0, b: C.antes, arriba: "Mirá a los que tienen", t: 92, en: M.entre - 3, grande: "ENTRE 40 Y 49" },
  { a: C.antes, b: C.hoy, arriba: `En ${datos.antes.anio}, casi la mitad`, t: 88, en: M.estaba, grande: "ESTABA CASADA" },
  { a: C.hoy, b: C.separados, arriba: "Ahora, cerca de", t: 100, en: M.tercio, grande: "UN TERCIO" },
  { a: C.separados, b: C.conviven, arriba: "Los separados siguen siendo", t: 72, en: M.uno, grande: "UNO DE CADA DIEZ" },
  { a: C.conviven, b: C.superan, arriba: "Crecieron los que conviven", t: 74, en: M.sin, grande: "SIN LIBRETA" },
  { a: C.superan, b: 1e9, arriba: "Ya superan", t: 100, en: M.superan - 3, grande: "A LOS MATRIMONIOS" },
];
const Titulos: React.FC = () => (
  <>{LISTA.map((l) => (
    <Entre key={l.grande} a={l.a} b={l.b}>
      <Cae en={Math.max(l.a, C.edad) - 5} centro="30% 18%"><Lienzo style={SOMBRA}><Cursiva x={62} y={372} t={l.t} color={CREMA}>{l.arriba}</Cursiva></Lienzo></Cae>
      <Cae en={l.en} centro="45% 27%"><Lienzo style={SOMBRA}><Afiche x={60} y={590} t={262} ancho={846} color={DATINA.sol}>{l.grande}</Afiche></Lienzo></Cae>
    </Entre>
  ))}</>
);

// ─── 11. Las 31 ciudades ────────────────────────────────────────────────────────────────────────────────────────
const porcionChica = (r: number, falta: number) => {
  const a = Math.max(0.0001, falta) * 2 * Math.PI;
  return `M0 0L${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}A${r} ${r} 0 ${a < Math.PI ? 1 : 0} 1 0 ${-r}Z`;
};
const Mapa: React.FC = () => {
  const f = useF()!;
  const saca = va(f, M.treinta, 14, 0, 1);
  return (
    <Fondo color={COLOR.teja} oscuro fuente={`INDEC, EPH (${CA[0]} a ${CA[1]} y ${datos.periodos.ciudadesHoy})`}>
      <Lienzo style={SOMBRA}><Cursiva x={62} y={360} t={92} color={CREMA}>Y hay menos casados</Cursiva></Lienzo>
      <Cae en={M.en} centro="45% 24%"><Lienzo style={SOMBRA}><Afiche x={60} y={546} t={226} ancho={846} color={DATINA.sol}>{`EN LAS ${datos.ciudades.length} CIUDADES`}</Afiche></Lienzo></Cae>
      <Lienzo>
        <defs>{CIUDADES.map((c) => <clipPath key={c.codigo} id={`ci${c.codigo}`}><path d={porcionChica(RADIO, c.falta * saca)} /></clipPath>)}</defs>
        <g fill="#8a3520" stroke="#c9694b" strokeWidth={1.6} strokeLinejoin="round" style={SOMBRA}>{CONTORNOS.map((d, i) => <path key={i} d={d} />)}</g>
        {CIUDADES.map((c) => (Math.hypot(c.x - c.px, c.y - c.py) > 8 ? <path key={c.codigo} d={`M${c.px} ${c.py}L${c.x} ${c.y}`} stroke={CREMA} strokeWidth={2.5} strokeOpacity={f > C.mapa + 20 ? 0.8 : 0} /> : null))}
        {CIUDADES.map((c, i) => {
          const k = tramo(f, C.mapa + 6 + i * 0.9, 8, Easing.out(Easing.back(1.7)));
          return k <= 0 ? null : (
            <g key={c.codigo} transform={`translate(${c.x} ${c.y}) scale(${k})`}>
              <circle r={RADIO + 3} cx={2} cy={5} fill="#2b0f07" fillOpacity={0.45} /><circle r={RADIO + 1.5} fill="#6a2614" />
              <g clipPath={`url(#ci${c.codigo})`}><image href={pieza("torta-arriba")} x={-RADIO * 1.1} y={-RADIO * 1.1} width={RADIO * 2.2} height={RADIO * 2.2} /></g>
            </g>
          );
        })}
      </Lienzo>
      <Nota y={1490} color={CREMA}><div style={{ width: 846 }}>Cada torta, los casados de 18 años o más entre {CA[0]} y {CA[1]}. Lo que le falta es la baja hasta {datos.periodos.ciudadesHoy}</div></Nota>
    </Fondo>
  );
};

// ─── 12. Entonces: la misma torta de todos los adultos, antes y ahora ───────────────────────────────────────────
const Entonces: React.FC = () => {
  const f = useF()!;
  const [sep, lib] = [tramo(f, M.noEsta, 10), tramo(f, M.esta, 12, Easing.out(Easing.back(1.4)))];
  const lados = [{ anio: datos.antes.anio, a: datos.antes.adultos, x: 268 }, { anio: datos.anio, a: datos.adultos, x: 706 }];
  return (
    <Fondo color={COLOR.frambuesa} oscuro fuente={FUENTE}>
      <Entre b={C.libreta}>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={372} t={88} color={CREMA}>La gran diferencia</Cursiva></Lienzo>
        <Cae en={M.noEsta} centro="45% 24%"><Lienzo style={SOMBRA}>
          <Cursiva x={62} y={470} t={88} color={CREMA}>no está en</Cursiva>
          <Afiche x={60} y={640} t={215} ancho={846} color={CREMA}>LOS SEPARADOS</Afiche>
        </Lienzo></Cae>
      </Entre>
      <Entre a={C.libreta}>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={390} t={124} color={CREMA}>está en</Cursiva></Lienzo>
        <Cae en={M.libreta - 4} centro="45% 27%"><Lienzo style={SOMBRA}><Afiche x={60} y={630} t={290} ancho={846} color={DATINA.sol}>LA LIBRETA</Afiche></Lienzo></Cae>
      </Entre>
      {lados.map(({ anio, a, x }) => {
        const cifra = lib > 0 ? a.casados : a.separados_divorciados;
        return (
          <React.Fragment key={anio}>
            <Torta cx={x} cy={1010} r={186} alto={52} porciones={[
              { valor: a.casados, corre: 34 * lib }, { valor: a.solteros + a.viudos, color: GLASEADO.resto },
              { valor: a.separados_divorciados, color: sep > 0 ? GLASEADO.separados : GLASEADO.resto, corre: 34 * sep * (1 - lib) }, { valor: a.conviven, color: GLASEADO.resto },
            ]} />
            <Entre a={M.noEsta} b={M.esta}><Muneco quien="par-separados" x={x - 118} pie={1062} h={172} en={M.noEsta + 3} /></Entre>
            {lib > 0 ? <Cae en={M.esta}><Pareja x={x + 26} y={800} w={92} /></Cae> : null}
            <Rotulo x={x - 200} y={742} t={54} fondo={TINTA} color={CREMA} giro={-2}>{anio}</Rotulo>
            <Entre a={M.noEsta}>
              <Cae en={lib > 0 ? M.esta + 2 : M.noEsta} centro={`${(x / 1080) * 100}% 70%`}>
                <Rotulo centrado x={x} y={1262} t={104} fondo={CREMA} color={TINTA} giro={x < 487 ? -2 : 2}>{`${n0(cifra)}%`}</Rotulo>
                <Rotulo centrado x={x} y={1392} t={42} fondo={TINTA} color={CREMA} giro={x < 487 ? -2 : 2}>{lib > 0 ? "CASADOS" : "SEPARADOS"}</Rotulo>
              </Cae>
            </Entre>
          </React.Fragment>
        );
      })}
      <Nota y={1494} color={CREMA}>De 18 años o más, {LUEGO} cada año</Nota>
    </Fondo>
  );
};

const ESCENAS: EscenaReel[] = [[0, Pregunta], [C.ocho, Ocho], [C.igual, Igual], [C.giro, Giro], [C.edad, Edad], [C.mapa, Mapa], [C.entonces, Entonces]];
const GOLPES: [number, number][] = [[M.separados + 3, 9], [M.ocho + 3, 10], [M.matrimonio + 2, 9], [M.antes + 3, 8], [M.hoy + 3, 10], [M.conviven + 3, 9], [M.treinta + 2, 7], [M.libreta, 10]];
const EFECTOS: Efecto[] = [
  papel(M.separados, 0.36), papel(C.ocho), dato(M.ocho, 0.38), papel(C.igual), tic(C.igual + 6), camara(C.giro, 0.26), dato(M.matrimonio, 0.3),
  papel(C.edad), tic(M.entre), papel(M.mitad, 0.34), ...[3, 9].map((t) => tic(M.mitad + t, 0.2)), dato(M.antes, 0.34), camara(M.ahora + 6, 0.24), dato(M.hoy, 0.4), tic(C.separados + 6, 0.3), dato(M.diez, 0.26),
  camara(C.conviven, 0.22), tic(M.del, 0.3), dato(M.conviven, 0.38), papel(C.superan), papel(C.mapa), ...CIUDADES.filter((_, i) => i % 4 === 0).map((_, i) => tic(Math.round(C.mapa + 6 + i * 3.6), 0.13)), dato(M.treinta, 0.34),
  camara(C.entonces, 0.26), tic(M.noEsta, 0.3), papel(M.esta, 0.32), dato(M.libreta, 0.4),
];
export const ReelSeparados: React.FC<{ guias?: boolean }> = ({ guias }) => {
  useCurrentFrame();
  return <Montaje escenas={ESCENAS} golpes={GOLPES} fin={FIN} voz="voz/divorcio-40s-grave-final.wav" tiempos={VOZ} musica="tangoDeManzana" efectos={EFECTOS} guias={guias} />;
};
