// Las pensiones por invalidez con el formato de los afiches (22 de diciembre de 2026). Pedido del autor: "adaptemos pensiones por
// invalidez, quedó con un formato muy viejo, pero creo que es un video muy bien logrado, quizás recortar la última parte".
// La misma voz de PensionesPreguntas, sin otros países ni el repaso (scripts/guion-voz-pensiones-corto.mjs). Los cuadritos de aquel
// video son acá carpetas de expediente: cada pila mide su dato. Ninguna figura de persona ni silla de ruedas.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, useCurrentFrame } from "remotion";
import datos from "../../datos/pensiones-invalidez.json";
import guion from "../../datos/pensiones-corto-voz.json";
import tiempos from "../../datos/pensiones-corto-40s-claudio-palabras-editadas.json";
import { DATINA } from "../../estilo/datina";
import { n0, n1, pct } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Etiqueta, Firma, foto, Fuente, Lienzo, mapaDe, mono, posado, PROVINCIAS, Recorte, Reloj, saira, textura, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, SonidoReel } from "../pbi-reels/sistema";
import { Rotulo, Textura } from "../voto-reel/papeles";
import { PAIS } from "../voto-reel/siluetas";

const VOZ = tiempos as unknown as VozEditada;
const CELESTE = "#4fa9de";
const AZUL = "#2467a6";
const ARENA = "#e9dabb";
const LADRILLO = "#b5532f";
const SOL = DATINA.sol;

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
const S = datos.serie;
const INI = S[0];
const MAX = S.reduce((a, b) => (b.pensiones > a.pensiones ? b : a));
const POST = S.filter((s) => s.anio > MAX.anio);
const HOY = S[S.length - 1];
const VECES = Math.round(MAX.pensiones / INI.pensiones);
const prov = (codigo: string) => {
  const p = datos.provincias.find((x) => x.codigo === codigo);
  if (!p) throw new Error(`Falta la jurisdicción ${codigo}`);
  return p;
};
const [BA, CHACO, CORDOBA, SANTIAGO, SANTA_FE, CABA, TDF] = ["06", "22", "14", "86", "82", "02", "94"].map(prov);
const orden = [...datos.provincias].sort((a, b) => b.pensiones - a.pensiones);
const cambio = (p: { pensiones: number; pensionesAnioAnt: number }) => (p.pensiones / p.pensionesAnioAnt - 1) * 100;
const BAJA = datos.provincias.reduce((a, b) => (cambio(b) < cambio(a) ? b : a));
const mil = (v: number) => n0(Math.round(v / 1000));
const millones = (v: number) => n1(v / 1e6);
const PARTE = Math.round(datos.paisPensiones / BA.pensiones);
if (!(guion.pregunta === "¿Cuántas pensiones por invalidez paga el Estado?" && VECES === guion.multiplico && MAX.anio === guion.max && INI.anio === guion.ini
  && POST.every((s, i) => s.pensiones < [MAX, ...POST][i].pensiones) && orden[0] === BA && orden[1] === CHACO && orden.at(-1) === TDF && PARTE === 4 && CHACO.pensiones > CORDOBA.pensiones
  && SANTIAGO.pensiones > SANTA_FE.pensiones + CABA.pensiones && BAJA === SANTIAGO && datos.provincias.every((p) => cambio(p) < 0) && guion.provMes === datos.provMes && guion.provAnio === datos.provAnio))
  throw new Error("Los datos ya no dicen lo que dice la voz");
const MES = `${datos.provMes} de ${datos.provAnio}`;
const ORG = "Secretaría de Seguridad Social";

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/pensiones-corto-voz.md");
const M = {
  pensiones: cue("serie.pregunta", "pensiones"), estado: cue("serie.pregunta", "Estado?"),
  en: cue("serie.crecieron", "En"), setenta: cue("serie.crecieron", mil(INI.pensiones)), en24: cue("serie.crecieron", "En", 2), uno: cue("serie.crecieron", millones(MAX.pensiones)), multi: cue("serie.crecieron", "multiplicaron"), por: cue("serie.crecieron", "por", 2), desde: cue("serie.crecieron", "Desde"), bajaron: cue("serie.crecieron", "bajaron"),
  conocen: cue("serie.que", "conocen"), disc: cue("serie.que", "discapacidad:"), paga: cue("serie.que", "paga"), noPueden: cue("serie.que", "no"), noTienen: cue("serie.que", "no", 2),
  mayo: cue("mapa.primera", "En"), ba: cue("mapa.primera", "Buenos"), cifraBA: cue("mapa.primera", mil(BA.pensiones)), una: cue("mapa.primera", "una"), cuatro: cue("mapa.primera", "cuatro"),
  la: cue("mapa.segunda", "La"), chaco: cue("mapa.segunda", "Chaco"), cifraCh: cue("mapa.segunda", mil(CHACO.pensiones)), cba: cue("mapa.segunda", "Córdoba"), veces: cue("mapa.segunda", "más", 2),
  sgo: cue("mapa.santiago", "Santiago"), cifraS: cue("mapa.santiago", mil(SANTIAGO.pensiones)), sf: cue("mapa.santiago", "Santa"), caba: cue("mapa.santiago", "CABA"),
  menos: cue("mapa.menor", "La"), tdf: cue("mapa.menor", "Tierra"), cifraT: cue("mapa.menor", n0(TDF.pensiones)),
  entre: cue("mapa.bajaron", "Entre"), bajan: cue("mapa.bajaron", "bajaron"), todas: cue("mapa.bajaron", "todas"), donde: cue("mapa.bajaron", "Donde"), sgo2: cue("mapa.bajaron", "Santiago"), cuatroP: cue("mapa.bajaron", pct(-cambio(BAJA))),
  estas: cue("cierre.personas", "Estas"), cuentan: cue("cierre.personas", "pensiones"), noCuantas: cue("cierre.personas", "no"),
  que: cue("cierre.comentarios", "¿Qué"), datoP: cue("cierre.comentarios", "dato"), dejalo: cue("cierre.comentarios", "Dejalo"), datina: cue("cierre.datina", "Conocé"),
};
enOrden(Object.values(M));
const CIERRE = M.datina + 4;
const C = { serie: M.en - 5, que: M.conocen - 5, ba: M.mayo - 5, chaco: M.la - 4, sgo: M.sgo - 4, tdf: M.menos - 5, bajan: M.entre - 2, limite: M.estas - 5, pregunta: M.que - 4 };
export const DURACION = duracionReel(VOZ, CIERRE);
const SE_VE: [string, number, number][] = [
  ["76 mil", M.setenta + 7, M.en24], ["1,2 millones", M.uno + 7, M.multi - 3], ["Por 16", M.por + 7, C.que], ["Bajaron", M.desde + 10, C.que],
  ["Discapacidad", M.disc + 7, C.ba], ["Otros ingresos", M.noTienen + 7, C.ba], ["287 mil", M.cifraBA + 7, C.chaco], ["Una de cada cuatro", M.una + 12, C.chaco],
  ["Córdoba", M.cba + 7, C.sgo], ["Más de tres veces", M.veces + 7, C.sgo], ["Santa Fe y CABA", M.sf + 16, C.tdf], ["1.304", M.cifraT + 7, C.bajan],
  ["En todas y en CABA", M.todas + 7, C.limite], ["4% menos", M.sgo2 + 12, C.limite], ["Pensiones", M.cuentan + 7, C.pregunta], ["No personas", M.noCuantas + 9, C.pregunta], ["Dejalo", M.dejalo + 3, CIERRE],
];
const cortos = SE_VE.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
if (cortos.length) throw new Error(`Se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const Papel: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ left: -40, top: -40, width: 1160, height: 2000, backgroundColor: color }}><Capa src={textura("papel.png")} modo="multiply" /></AbsoluteFill>;
const Rayas: React.FC<{ o?: number }> = ({ o = 0.24 }) => <Capa src={textura("plastico.png")} opacidad={o} />;
const Chapa: React.FC<{ x: number; y: number; t: number; fondo?: string; color?: string; giro?: number; children: React.ReactNode }> = (p) => <Rotulo centrado {...p}>{p.children}</Rotulo>;
const Titulo: React.FC<{ children: React.ReactNode }> = ({ children }) => <Lienzo style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,.3))" }}>{children}</Lienzo>;
const Nota: React.FC<{ y: number; x?: number; ancho?: number; color?: string; children: React.ReactNode }> = ({ y, x = 64, ancho = 880, color = TINTA, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, fontFamily: mono, fontWeight: 700, fontSize: 27, lineHeight: 1.32, color }}>{children}</div>
);
const PISO = 1500;
const Piso: React.FC<{ y?: number }> = ({ y = PISO }) => <div style={{ position: "absolute", left: -40, right: -40, top: y, height: 1960 - y, background: "rgba(20,12,5,.2)" }} />;

// Una carpeta de expediente acostada: el cartón, las hojas que asoman y la lengüeta. `h` es su alto a escala
const TONOS = ["#c79a62", "#bd8d55", "#d0a56e", "#b98850"];
const Carpeta: React.FC<{ semilla: string; w: number; h: number; tinte?: string; simple?: boolean }> = ({ semilla, w, h, tinte, simple }) => {
  const r = (k: string) => random(`${semilla}${k}`);
  const color = tinte ?? TONOS[Math.floor(r("t") * TONOS.length)];
  const hojas = Math.min(h * 0.3, 14);
  return (
    <div style={{ position: "relative", width: w, height: h, transform: simple ? undefined : `rotate(${((r("g") - 0.5) * 1.1).toFixed(2)}deg)` }}>
      <div style={{ position: "absolute", left: w * 0.025, right: w * 0.035, top: h * 0.32, height: hojas, background: "repeating-linear-gradient(180deg,#fffaf0 0 2px,#d9cfbd 2px 3px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.36, backgroundColor: color, borderRadius: 2, overflow: "hidden", boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)" }}>{simple ? null : <Textura de="kraft.jpg" x={r("x") * 500} y={r("y") * 900} modo="multiply" />}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: Math.max(1, h * 0.94 - h * 0.32 - hojas), backgroundColor: color, borderRadius: 2, filter: "brightness(.86)", boxShadow: simple ? "0 1px 1px rgba(0,0,0,.4)" : "4px 4px 5px rgba(0,0,0,.35)" }} />
      {simple ? null : <div style={{ position: "absolute", left: w * (0.1 + r("l") * 0.5), top: h * 0.1, width: w * 0.2, height: h * 0.68, backgroundColor: CREMA, borderRadius: 2, boxShadow: "0 1px 2px rgba(0,0,0,.4)" }} />}
    </div>
  );
};
// Una pila parada en `piso`: `valor` / `unidad` carpetas de `u` píxeles. La última, tan fina como su fracción
const Pila: React.FC<{ id: string; x: number; valor: number; unidad: number; u: number; w: number; piso?: number; en?: number; paso?: number; tinte?: string; simple?: boolean }> = ({ id, x, valor, unidad, u, w, piso = PISO, en, paso = 2, tinte, simple }) => {
  const f = useF() ?? 1e4;
  const total = valor / unidad;
  return (
    <>
      {Array.from({ length: Math.ceil(total) }, (_, i) => {
        const h = u * Math.min(1, total - i);
        const k = en === undefined ? 1 : tramo(f, en + i * paso, 7, Easing.in(Easing.quad));
        if (k <= 0) return null;
        const corre = simple ? 0 : (random(`${id}c${i}`) - 0.5) * w * 0.07;
        return <div key={i} style={{ position: "absolute", left: x - w / 2 + corre, top: piso - u * i - h - (1 - k) * 1500 }}><Carpeta semilla={`${id}${i}`} w={w} h={h} tinte={tinte} simple={simple} /></div>;
      })}
    </>
  );
};
const GOLPES: [number, number][] = [[M.uno, 1.1], [M.por + 2, 1.2], [M.disc, 0.8], [M.cifraBA, 0.9], [M.chaco, 0.8], [M.cifraS, 0.6], [M.cifraT, 0.7], [M.bajan, 0.8], [M.cuentan, 0.8]];
const sacude = (f: number) => {
  let x = 0, y = 0;
  for (const [en, fuerza] of GOLPES) {
    const t = posado(f) - en;
    if (t < 0 || t > 12) continue;
    const k = fuerza * 20 * Math.exp(-t / 3.4);
    x += k * (random(`px${en}${t}`) * 2 - 1);
    y += k * (random(`py${en}${t}`) * 2 - 1);
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
};

// ─── 1. La portada: el horizonte de carpetas es la serie de verdad, un año por pila ─────────────────────────────
const Portada: React.FC = () => {
  const f = useF() ?? 0;
  const p = posado(f);
  const zoom = interpolate(p, [C.serie - 10, C.serie], [1, 5], { ...tope, easing: Easing.in(Easing.cubic) });
  const late = (en: number) => 1 + 0.045 * Math.sin(Math.PI * tramo(f, en - 2, 11, Easing.linear));
  const paso = 1080 / S.length;
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "0% 98%" }}>
      <Papel color={SOL} />
      {S.map((s, i) => <Pila key={s.anio} id={`h${s.anio}`} x={paso * (i + 0.5)} valor={s.pensiones} unidad={50000} u={28} w={paso - 3} piso={1920} simple />)}
      <Titulo><Cursiva x={62} y={385} t={138} color={TINTA}>¿Cuántas</Cursiva></Titulo>
      <AbsoluteFill style={{ transform: `scale(${late(M.pensiones)})`, transformOrigin: "45% 31%" }}><Titulo><Afiche x={60} y={690} t={345} ancho={888} color={TINTA}>PENSIONES</Afiche></Titulo></AbsoluteFill>
      <Titulo><Cursiva x={62} y={815} t={118} color={TINTA}>por invalidez</Cursiva></Titulo>
      <AbsoluteFill style={{ transform: `scale(${late(M.estado)})`, transformOrigin: "45% 50%" }}><Titulo><Afiche x={60} y={1065} t={265} ancho={888} color={AZUL}>PAGA EL ESTADO?</Afiche></Titulo></AbsoluteFill>
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 2. De 76 mil a 1,2 millones, y la baja ─────────────────────────────────────────────────────────────────────
const U1 = 33;
const PISO1 = 1440;
const Serie: React.FC = () => {
  const f = useF() ?? 0;
  const lejos = tramo(f, M.en24 - 4, 13, Easing.inOut(Easing.cubic));
  const z = 3.1 - 2.1 * lejos;
  const X = [165, 415, 640, 850];
  const tras24 = f >= M.en24;
  const chapa = (y: number, x: number, t: string, fondo: string, giro: number) => <Chapa x={x} y={y} t={62} fondo={fondo} giro={giro}>{t}</Chapa>;
  return (
    <AbsoluteFill>
      <Papel color={ARENA} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${40 - 38 * (1 - lejos)}px ${PISO1}px` }}>
        <Piso y={PISO1} />
        <Pila id="ini" x={X[0]} valor={INI.pensiones} unidad={50000} u={U1} w={190} piso={PISO1} en={C.serie - 6} />
        <Pila id="max" x={X[1]} valor={MAX.pensiones} unidad={50000} u={U1} w={200} piso={PISO1} en={M.en24 + 2} paso={1.3} />
        {POST.map((s, i) => <Pila key={s.anio} id={`p${s.anio}`} x={X[2 + i]} valor={s.pensiones} unidad={50000} u={U1} w={190} piso={PISO1} en={M.desde - 8 + i * 5} paso={0.4} />)}
      </AbsoluteFill>
      {tras24 ? (
        <>
          <Cae en={M.en24 + 10} desde="abajo">{chapa(1458, X[0], String(INI.anio), CREMA, -2)}</Cae>
          <Cae en={M.en24 + 4} desde="abajo">{chapa(1458, X[1], String(MAX.anio), SOL, 2)}</Cae>
          {POST.map((s, i) => <Cae key={s.anio} en={M.desde + i * 3} desde="abajo">{chapa(1458, X[2 + i], String(s.anio), CREMA, i ? 2 : -2)}</Cae>)}
          <Cae en={M.multi - 2}><Chapa x={X[1]} y={1320} t={58} giro={-3}>{`${millones(MAX.pensiones)} millones`}</Chapa></Cae>
        </>
      ) : null}
      {!tras24 ? (
        <>
          <Titulo><Cursiva x={62} y={385} t={130} color={TINTA}>{`En ${INI.anio}`}</Cursiva></Titulo>
          <Cae en={M.setenta - 3} centro="45% 33%"><Titulo><Afiche x={60} y={760} t={430} ancho={800} color={AZUL}>{`${mil(INI.pensiones)} MIL`}</Afiche><Cursiva x={62} y={900} t={118} color={TINTA}>por mes</Cursiva></Titulo></Cae>
        </>
      ) : f < M.multi - 3 ? (
        <>
          <Titulo><Cursiva x={62} y={345} t={100} color={TINTA}>{`En ${MAX.anio}`}</Cursiva></Titulo>
          <Cae en={M.uno - 3} centro="45% 25%"><Titulo><Afiche x={60} y={595} t={280} ancho={888} color={AZUL}>{`${millones(MAX.pensiones)} MILLONES`}</Afiche></Titulo></Cae>
        </>
      ) : (
        <>
          <Titulo><Cursiva x={62} y={345} t={100} color={TINTA}>Se multiplicaron</Cursiva></Titulo>
          <Cae en={M.por - 3} centro="35% 25%"><Titulo><Afiche x={60} y={605} t={300} ancho={600} color={AZUL}>{`POR ${VECES}`}</Afiche></Titulo></Cae>
        </>
      )}
      {f >= M.en24 + 16 && f < M.desde - 9 ? <Nota x={590} y={1270} ancho={340}>1 carpeta = {n0(50000)} pensiones por mes</Nota> : null}
      {f >= M.desde - 9 ? <Cae en={M.desde}><Chapa x={748} y={1290} t={46} fondo={TINTA} color={CREMA} giro={-2}>Desde entonces, bajaron</Chapa></Cae> : null}
      <Rayas />
      <Fuente texto={`${ORG} (${INI.anio} a ${HOY.anio})`} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 3. Qué son: tres hojas del expediente ──────────────────────────────────────────────────────────────────────
const Hoja: React.FC<{ y: number; giro: number; arriba: string; children: React.ReactNode; fondo?: string }> = ({ y, giro, arriba, children, fondo = CREMA }) => (
  <div style={{ position: "absolute", left: 72, top: y, width: 830, transform: `rotate(${giro}deg)`, backgroundColor: fondo, boxShadow: "0 16px 24px rgba(0,0,0,.5)", padding: "18px 34px 24px", boxSizing: "border-box", color: TINTA, overflow: "hidden" }}>
    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 34 }}>{arriba}</div>
    <div style={{ marginTop: 6 }}>{children}</div>
    <Img src={textura("papel.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply" }} />
  </div>
);
const Linea: React.FC<{ t?: number; children: React.ReactNode }> = ({ t = 72, children }) => <div style={{ fontFamily: saira, fontWeight: 900, fontSize: t, lineHeight: 1 }}>{children}</div>;
const Que: React.FC = () => (
  <AbsoluteFill>
    <Papel color={TINTA} />
    <Pila id="que" x={500} valor={HOY.pensiones} unidad={200000} u={62} w={1240} piso={2010} />
    <Titulo><Cursiva x={62} y={345} t={78} color={CREMA}>Se conocen como pensiones</Cursiva><Cursiva x={62} y={432} t={78} color={CREMA}>por</Cursiva></Titulo>
    <Cae en={M.disc - 3} centro="45% 32%"><Titulo><Afiche x={60} y={690} t={300} ancho={888} color={SOL}>DISCAPACIDAD</Afiche></Titulo></Cae>
    <Cae en={M.paga - 3} desde="izquierda" giro={-6}><Hoja y={770} giro={-1.6} arriba="Las paga"><Linea t={118}>ANSES</Linea></Hoja></Cae>
    <Cae en={M.noPueden - 3} desde="derecha" giro={6}><Hoja y={985} giro={1.3} arriba="A quienes" fondo="#e3c79a"><Linea>No pueden trabajar por una incapacidad</Linea></Hoja></Cae>
    <Cae en={M.noTienen - 3} desde="izquierda" giro={-6}><Hoja y={1262} giro={-1.2} arriba="y"><Linea>No tienen otros ingresos que alcancen</Linea></Hoja></Cae>
    <Rayas o={0.18} />
  </AbsoluteFill>
);

// ─── 4. Buenos Aires ────────────────────────────────────────────────────────────────────────────────────────────
const silueta = (codigo: string, w: number, h: number) => mapaDe([codigo], w, h).find((p) => p.codigo === codigo)!.d;
const D_BA = silueta("06", 620, 640);
const D_TDF = silueta("94", 640, 430);
const BuenosAires: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Titulo><Cursiva x={62} y={340} t={86} color={CREMA}>{`En ${MES}`}</Cursiva></Titulo>
      <Cae en={M.ba - 3} centro="45% 25%"><Titulo><Afiche x={60} y={575} t={270} ancho={888} color={SOL}>BUENOS AIRES</Afiche></Titulo></Cae>
      <Cae en={M.ba + 3} desde="abajo" giro={4}><Lienzo><Recorte d={D_BA} relleno={foto("llanura-pampeana")} x={90} y={625} escala={1} caja={{ x: -300, y: -30, w: 1240, h: 720 }} /></Lienzo></Cae>
      <Cae en={M.cifraBA - 3} centro="66% 46%"><Chapa x={665} y={810} t={168} giro={-3}>{`${mil(BA.pensiones)} mil`}</Chapa></Cae>
      {Array.from({ length: PARTE }, (_, i) => <Pila key={i} id={`q${i}`} x={170 + i * 226} valor={1} unidad={1} u={92} w={206} piso={1490} en={M.una - 4 + i * 4} tinte={i === 0 ? SOL : "#8fa9bf"} />)}
      <Cae en={M.una + 3} centro="60% 68%"><Titulo><Cursiva x={300} y={1370} t={84} color={CREMA}>1 de cada 4 del país</Cursiva></Titulo></Cae>
      {f >= M.una + 6 ? <Nota y={1524} color={CREMA}>{`De ${millones(datos.paisPensiones)} millones de pensiones, ${MES}`}</Nota> : null}
      <Rayas o={0.2} />
      <Fuente texto={`${ORG} (${MES})`} />
    </AbsoluteFill>
  );
};

// ─── 5 y 6. Chaco contra Córdoba, y Santiago contra Santa Fe y CABA: la misma escala en las dos ─────────────────
const DIEZ = 10000;
const U2 = 48;
const Chaco: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={LADRILLO} />
      <Piso />
      <Titulo><Cursiva x={62} y={345} t={100} color={CREMA}>La segunda era</Cursiva></Titulo>
      <Cae en={M.chaco - 3} centro="40% 30%"><Titulo><Afiche x={60} y={715} t={440} ancho={760} color={SOL}>CHACO</Afiche></Titulo></Cae>
      <Pila id="cha" x={270} valor={CHACO.pensiones} unidad={DIEZ} u={U2} w={330} en={C.chaco - 2} paso={3} tinte="#e0a733" />
      <Pila id="cba" x={715} valor={CORDOBA.pensiones} unidad={DIEZ} u={U2} w={330} en={M.cba - 16} paso={2} />
      <Cae en={M.cifraCh - 3}><Chapa x={270} y={1230} t={120} giro={-3}>{`${mil(CHACO.pensiones)} mil`}</Chapa></Cae>
      <Cae en={M.cba - 3}><Chapa x={715} y={1230} t={120} giro={2}>{`${mil(CORDOBA.pensiones)} mil`}</Chapa></Cae>
      <Cae en={M.chaco + 2} desde="abajo"><Chapa x={270} y={1420} t={72} fondo={SOL} giro={2}>CHACO</Chapa></Cae>
      <Cae en={M.cba - 1} desde="abajo"><Chapa x={715} y={1420} t={72} giro={-2}>CÓRDOBA</Chapa></Cae>
      <Cae en={M.veces - 3} desde="derecha" giro={4}><Chapa x={662} y={905} t={56} fondo={TINTA} color={CREMA} giro={2}>con más de 3 veces</Chapa><Chapa x={690} y={982} t={56} fondo={TINTA} color={CREMA} giro={-1}>los habitantes de Chaco</Chapa></Cae>
      {f >= M.cifraCh ? <Nota y={PISO + 24} color={CREMA}>{`1 carpeta = ${n0(DIEZ)} pensiones, ${MES}`}</Nota> : null}
      <Rayas />
      <Fuente texto={`${ORG} e INDEC (${datos.provAnio})`} />
    </AbsoluteFill>
  );
};
const Santiago: React.FC = () => {
  const altoSF = (SANTA_FE.pensiones / DIEZ) * U2;
  return (
    <AbsoluteFill>
      <Papel color={ARENA} />
      <Piso />
      <Titulo><Cursiva x={62} y={345} t={100} color={TINTA}>Santiago del Estero</Cursiva></Titulo>
      <Cae en={M.cifraS - 3} centro="40% 30%"><Titulo><Afiche x={60} y={715} t={440} ancho={760} color={AZUL}>{`${mil(SANTIAGO.pensiones)} MIL`}</Afiche></Titulo></Cae>
      <Cae en={M.sf - 14} desde="derecha"><Titulo><Cursiva x={62} y={850} t={100} color={TINTA}>más que Santa Fe</Cursiva><Cursiva x={62} y={955} t={100} color={TINTA}>y CABA juntas</Cursiva></Titulo></Cae>
      <Pila id="sgo" x={270} valor={SANTIAGO.pensiones} unidad={DIEZ} u={U2} w={330} en={C.sgo - 2} paso={3} tinte="#e0a733" />
      <Pila id="sf" x={715} valor={SANTA_FE.pensiones} unidad={DIEZ} u={U2} w={330} en={M.sf - 14} paso={2} />
      <Pila id="caba" x={715} valor={CABA.pensiones} unidad={DIEZ} u={U2} w={330} piso={PISO - altoSF} en={M.sf + 2} paso={3} tinte="#6fb0da" />
      <Cae en={M.sgo + 6} desde="abajo"><Chapa x={270} y={1410} t={62} fondo={SOL} giro={-2}>SANTIAGO DEL E.</Chapa></Cae>
      <Cae en={M.sf - 2} desde="abajo"><Chapa x={715} y={1370} t={58} giro={-2}>{`Santa Fe ${mil(SANTA_FE.pensiones)} mil`}</Chapa></Cae>
      <Cae en={M.sf + 6} desde="derecha"><Chapa x={715} y={1180} t={58} fondo={CELESTE} giro={2}>{`CABA ${mil(CABA.pensiones)} mil`}</Chapa></Cae>
      <Nota y={PISO + 24}>{`1 carpeta = ${n0(DIEZ)} pensiones, ${MES}`}</Nota>
      <Rayas />
      <Fuente texto={`${ORG} (${MES})`} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 7. Tierra del Fuego: a la misma escala no llega ni a una hoja ──────────────────────────────────────────────
const Menor: React.FC = () => {
  const f = useF() ?? 0;
  return (
    <AbsoluteFill>
      <Papel color={CELESTE} />
      <Piso />
      <Titulo><Cursiva x={62} y={345} t={92} color={TINTA}>La que menos tenía</Cursiva></Titulo>
      <Cae en={M.tdf - 3} centro="45% 25%"><Titulo><Afiche x={60} y={555} t={245} ancho={888} color={CREMA}>TIERRA DEL FUEGO</Afiche></Titulo></Cae>
      <Cae en={M.tdf} desde="derecha" giro={4}><Lienzo><Recorte d={D_TDF} relleno={textura("kraft.jpg")} x={300} y={610} escala={0.95} caja={{ x: 0, y: 0, w: 640, h: 640 }} /></Lienzo></Cae>
      <Cae en={M.cifraT - 3} centro="38% 62%"><Titulo><Afiche x={60} y={1370} t={400} ancho={700} color={TINTA}>{n0(TDF.pensiones)}</Afiche></Titulo></Cae>
      <Pila id="tdf" x={410} valor={TDF.pensiones} unidad={DIEZ} u={U2} w={700} en={C.tdf - 4} tinte="#e0a733" simple />
      {f >= M.cifraT ? <Nota y={PISO + 24}>{`A la misma escala, ${MES}`}</Nota> : null}
      <Rayas />
      <Fuente texto={`${ORG} (${MES})`} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 8. Bajaron en todas las provincias y en CABA ───────────────────────────────────────────────────────────────────────────────────────
const Bajaron: React.FC = () => {
  const f = useF() ?? 0;
  const alto = 830;
  const e = alto / PAIS.h;
  const deNorteASur = [...PROVINCIAS].map((p, i) => ({ ...p, i }));
  const despues = f >= M.donde - 3;
  return (
    <AbsoluteFill>
      <Papel color={AZUL} />
      <Titulo><Cursiva x={62} y={335} t={72} color={CREMA}>{`Entre el promedio de ${datos.provAnioAnt}`}</Cursiva><Cursiva x={62} y={412} t={72} color={CREMA}>{`y ${MES}`}</Cursiva></Titulo>
      <Cae en={M.bajan - 3} centro="45% 28%"><Titulo><Afiche x={60} y={650} t={270} ancho={888} color={SOL}>BAJARON</Afiche></Titulo></Cae>
      <Lienzo style={{ filter: "drop-shadow(0 14px 14px rgba(0,0,0,.4))" }}>
        <g transform={`translate(90 700) scale(${e})`}>
          {deNorteASur.map((p) => {
            const k = tramo(f, M.bajan + p.i * 2, 6);
            const top = despues && p.codigo === BAJA.codigo;
            return <path key={p.codigo} d={p.d} fill={top ? SOL : k > 0.5 ? CELESTE : ARENA} stroke={AZUL} strokeWidth={2.5 / e} strokeLinejoin="round" transform={`translate(0 ${((k > 0 && k < 1 ? 14 * Math.sin(Math.PI * k) : 0) / e).toFixed(1)})`} />;
          })}
        </g>
      </Lienzo>
      <Cae en={M.todas - 3} desde="derecha"><Titulo><Cursiva x={545} y={775} t={74} color={CREMA}>en todas las</Cursiva><Cursiva x={545} y={852} t={74} color={CREMA}>provincias</Cursiva><Cursiva x={545} y={929} t={74} color={CREMA}>y en CABA</Cursiva></Titulo></Cae>
      <Cae en={M.donde - 3} desde="derecha"><Titulo><Cursiva x={545} y={1085} t={78} color={CREMA}>Donde más</Cursiva></Titulo></Cae>
      <Cae en={M.sgo2 - 3} desde="derecha" giro={5}><Chapa x={722} y={1125} t={56} fondo={SOL} giro={-2}>SANTIAGO DEL ESTERO</Chapa></Cae>
      <Cae en={M.sgo2 + 2} centro="68% 62%"><Chapa x={722} y={1211} t={108} giro={2}>{`${pct(-cambio(BAJA))} menos`}</Chapa></Cae>
      <Rayas o={0.2} />
      <Fuente texto={`${ORG} (${datos.provAnioAnt} y ${datos.provAnio})`} />
    </AbsoluteFill>
  );
};

// ─── 9. Lo que no cuentan, y cuántas hay hoy ────────────────────────────────────────────────────────────────────
const Limite: React.FC = () => (
  <AbsoluteFill>
    <Papel color={TINTA} />
    <Pila id="fin" x={500} valor={HOY.pensiones} unidad={200000} u={62} w={1240} piso={2010} />
    <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>Estas cifras cuentan</Cursiva></Titulo>
    <Cae en={M.cuentan - 3} centro="45% 28%"><Titulo><Afiche x={60} y={655} t={345} ancho={888} color={SOL}>PENSIONES,</Afiche></Titulo></Cae>
    <Cae en={M.noCuantas - 1} desde="derecha"><Titulo><Cursiva x={62} y={800} t={86} color={CREMA}>no cuántas personas</Cursiva><Cursiva x={62} y={895} t={86} color={CREMA}>tienen una discapacidad</Cursiva></Titulo></Cae>
    <Cae en={C.limite + 8} desde="abajo" giro={5}><Etiqueta x={84} y={1080} w={820} giro={-2} semilla={13} filas={[{ rotulo: `En ${HOY.mes} de ${HOY.anio}`, valor: `${millones(HOY.pensiones)} millones`, grande: true }]} /></Cae>
    <Rayas o={0.18} />
    <div style={{ position: "absolute", left: 64, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 24, color: CREMA }}>{`Fuente: ${ORG} (${HOY.anio})`}</div>
  </AbsoluteFill>
);

// ─── 10. La pregunta para los comentarios ───────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const paso = 1080 / S.length;
  return (
    <AbsoluteFill>
      <Papel color={SOL} />
      {S.map((s, i) => <Pila key={s.anio} id={`h${s.anio}`} x={paso * (i + 0.5)} valor={s.pensiones} unidad={50000} u={18} w={paso - 3} piso={1920} simple />)}
      <Titulo><Cursiva x={62} y={430} t={165} color={TINTA}>¿Qué otro</Cursiva></Titulo>
      <Cae en={M.datoP - 4} centro="40% 35%"><Titulo><Afiche x={60} y={800} t={430} ancho={760} color={TINTA}>DATO</Afiche><Cursiva x={62} y={940} t={98} color={TINTA}>querés que miremos?</Cursiva></Titulo></Cae>
      <Cae en={M.dejalo - 7} desde="abajo" giro={8}><Etiqueta x={84} y={1060} w={800} giro={-3} semilla={21} filas={[{ rotulo: "Dejalo", valor: <span style={{ fontSize: 104, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── El montaje ─────────────────────────────────────────────────────────────────────────────────────────────────
const ESCENAS: [number, React.FC, string][] = [
  [0, Portada, TINTA], [C.serie, Serie, TINTA], [C.que, Que, CREMA], [C.ba, BuenosAires, CREMA], [C.chaco, Chaco, CREMA], [C.sgo, Santiago, TINTA],
  [C.tdf, Menor, TINTA], [C.bajan, Bajaron, CREMA], [C.limite, Limite, CREMA], [C.pregunta, Pregunta, TINTA],
];
const papel = (desde: number, volumen = 0.28): Efecto => ({ archivo: "papel", desde, volumen });
// Pocos golpes, y ninguno en la segunda mitad: el autor pidió sacarlos en Neuquén desde el segundo 33 ("plum plum")
const EFECTOS: Efecto[] = [
  camara(C.serie - 8, 0.24), tic(M.setenta, 0.24), camara(M.en24 - 3, 0.22), dato(M.uno, 0.34), dato(M.por + 1, 0.36), papel(M.desde - 4, 0.24),
  papel(C.que), papel(M.paga - 2), papel(M.noPueden - 2), papel(M.noTienen - 2), papel(C.ba), dato(M.cifraBA, 0.34), tic(M.una, 0.24),
  papel(C.chaco), tic(M.cifraCh, 0.24), tic(M.cba, 0.24), papel(M.veces - 2, 0.22), papel(C.sgo), papel(M.sf - 6, 0.22),
  papel(C.tdf), papel(C.bajan), papel(M.sgo2 - 2, 0.22), camara(C.limite, 0.22), papel(M.noCuantas, 0.22), papel(C.pregunta), papel(M.dejalo - 4, 0.24),
];
export const ReelPensiones: React.FC<{ guias?: boolean }> = ({ guias }) => {
  const f = useCurrentFrame();
  const [desde, Esc, color] = ESCENAS.filter(([en]) => f >= en).at(-1)!;
  const entra = desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <AbsoluteFill style={{ transform: `${sacude(f)} scale(${entra})` }}><Esc /></AbsoluteFill>
        {f < CIERRE + 8 ? <Firma color={color} sinSol={Esc === Portada || Esc === Pregunta} /> : null}
      </Reloj.Provider>
      <CierreReel desde={CIERRE} />
      <SonidoReel voz="voz/pensiones-corto-40s-claudio-editada.wav" tiempos={VOZ} musica="tangoDeManzana" efectos={EFECTOS} />
      {guias ? <div style={{ position: "absolute", left: 60, right: 130, top: 180, bottom: 320, border: "4px dashed #c8102e" }} /> : null}
    </AbsoluteFill>
  );
};
