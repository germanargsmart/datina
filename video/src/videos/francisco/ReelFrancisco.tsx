// PRUEBA para el A/B del gancho (22 de diciembre de 2026). Dos versiones iguales salvo la primera frase y su portada.
// Voz sintética libre, solo para probar. La foto no tiene licencia comprobada: está en public/comercio-fotos/, que no se sube.
// La línea A como recorrido: un vagón con 100 adultos y cada estación es un año. Guion: guiones/francisco-propuesta.md
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import datos from "./datos.json";
import guiones from "./guiones.json";
import tiemposA from "./tiempos-a.json";
import tiemposB from "./tiempos-b.json";
import tiemposC from "./tiempos-c.json";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Escena, Firma, Fuente, Lienzo, mono, posado, Reloj, saira, textura, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import type { VozEditada } from "../natalidad40/tiempos";
import { CierreReel, duracionReel, REEL, SonidoReel } from "../pbi-reels/sistema";
import { Asoma, Rasgado, Rotulo, SALE } from "../voto-reel/papeles";

export type Version = "a" | "b" | "c" | "d"; // c y d: el título del autor. c, portada de templos. d, la de Francisco
const AZUL = REEL.azul;
const CELESTE = "#4fa9de";
const SOL = REEL.sol;
const TIEMPOS: Record<Version, VozEditada> = { a: tiemposA as unknown as VozEditada, b: tiemposB as unknown as VozEditada, c: tiemposC as unknown as VozEditada, d: tiemposC as unknown as VozEditada };
type Anio = keyof typeof datos.anios;
const n = (a: Anio, i: "catolicos" | "evangelicos" | "sin_religion") => Math.round(datos.anios[a][i]);
const texto = (id: string) => guiones.resto.find((x) => x.id === id)?.texto ?? "";
if (
  !texto("eligieron").includes(`${n("2013", "catolicos")} se decían`) || texto("respuesta") !== `${n("2024", "catolicos")}.` ||
  !texto("evangelicos").includes(`de ${n("2013", "evangelicos")} a ${n("2024", "evangelicos")}`) ||
  !texto("sin").includes(`de ${n("2013", "sin_religion")} a ${n("2024", "sin_religion")}`) || !texto("antes").includes(`eran ${n("1995", "catolicos")}`)
) throw new Error("La voz dice otra cosa que los datos");

// La versión C no nombra a Francisco en el título: lo presenta la frase de 2013
const CAMBIA: Partial<Record<Version, Record<string, string>>> = { c: guiones.c.cambia, d: guiones.c.cambia };
if (!guiones.c.cambia.eligieron.includes(`${n("2013", "catolicos")} se decían`)) throw new Error("La voz de C dice otra cosa que los datos");
const momentos = (v: Version) => {
  const resto = guiones.resto.map((x) => ({ ...x, texto: CAMBIA[v]?.[x.id] ?? x.texto }));
  const { cue } = tiemposDeVoz([{ id: "pregunta", texto: guiones[v === "d" ? "c" : v].pregunta }, ...resto], TIEMPOS[v], "guiones/francisco-propuesta.md");
  const M = {
    vagon: cue("vagon", "Imaginate"), cien: cue("vagon", "100"), pais: cue("vagon", "todo"),
    en2013: cue("eligieron", "En"), eligieron: cue("eligieron", "cuando"), c77: cue("eligieron", String(n("2013", "catolicos"))),
    y: cue("falta", "Y"), a2024: cue("falta", "2024"), c63: cue("respuesta", String(n("2024", "catolicos"))),
    evan: cue("evangelicos", "Los"), siete: cue("evangelicos", String(n("2013", "evangelicos"))), nueve: cue("evangelicos", String(n("2024", "evangelicos"))),
    grupo: cue("sin", "El"), noTiene: cue("sin", "no"), trece: cue("sin", String(n("2013", "sin_religion"))), v26: cue("sin", String(n("2024", "sin_religion"))),
    pero: cue("antes", "Pero"), en1995: cue("antes", "1995"), c87: cue("antes", String(n("1995", "catolicos"))),
    entonces: cue("entonces", "Entonces"), papa: cue("entonces", "con"), siguieron: cue("entonces", "siguieron"), mayoria: cue("entonces", "mayoría"), aunque: cue("entonces", "aunque"),
    familia: cue("familia", "Y"), cambio: cue("familia", "cambió"), abuelos: cue("familia", "abuelos"), leemos: cue("leemos", "Te"), datina: cue("datina", "Datina"),
  };
  enOrden(Object.values(M));
  return M;
};
type M = ReturnType<typeof momentos>;
export const duracionFrancisco = (v: Version) => duracionReel(TIEMPOS[v], momentos(v).datina);

const Fondo: React.FC<{ color: string; firma: string; fuente?: string; children: React.ReactNode }> = ({ color, firma, fuente, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.2} />
    {fuente ? <Fuente texto={datos.fuente} color={fuente} caja={fuente === CREMA} /> : null}
    <Firma color={firma} />
  </AbsoluteFill>
);
const Francisco: React.FC<{ x: number; y: number; w: number; giro?: number }> = ({ x, y, w, giro = 0 }) => {
  const f = useF() ?? 0;
  return <Img src={staticFile("comercio-fotos/francisco-recorte.png")} style={{ position: "absolute", left: x, top: y, width: w, maxWidth: "none", transform: `rotate(${giro + 0.6 * Math.sin(posado(f) * 0.09)}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.42))" }} />;
};

// Los templos de la portada, todos argentinos y con el mismo tratamiento: ninguna religión se destaca. x e y: la esquina de abajo a
// la izquierda. Los de atrás, primero. De dónde sale cada foto y su licencia: ESTADO.md
const TEMPLOS = [
  { id: "mezquita", fila: 0, x: 22, y: 1430, w: 400, en: -20, giro: -0.8 },
  { id: "lujan", fila: 0, x: 398, y: 1440, w: 322, en: 4, giro: 0.5 },
  { id: "evangelica", fila: 0, x: 706, y: 1445, w: 278, en: -20, giro: 1.1 },
  { id: "sinagoga", fila: 1, x: 26, y: 1722, w: 244, en: -20, giro: -1 },
  { id: "budista", fila: 1, x: 688, y: 1724, w: 356, en: 22, giro: 1 },
  { id: "salta", fila: 1, x: 508, y: 1722, w: 254, en: 16, giro: 0.7 },
  { id: "ortodoxa", fila: 1, x: 238, y: 1726, w: 312, en: 10, giro: -0.5 },
];
const Templos: React.FC<{ fila: number }> = ({ fila }) => {
  const f = useF() ?? 0;
  return (
    <>
      {TEMPLOS.filter((t) => t.fila === fila).map((t) => {
        const q = 1 - tramo(f, t.en, 11, Easing.out(Easing.back(1.4)));
        return (
          <div key={t.id} style={{ position: "absolute", left: t.x, bottom: 1920 - t.y, width: t.w, transform: `translateY(${q * 1100}px) rotate(${t.giro + q * 6 + 0.35 * Math.sin(posado(f) * 0.08 + t.x)}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 12px 12px rgba(0,0,0,.45))" }}>
            <Img src={staticFile(`comercio-fotos/templos/${t.id}.png`)} style={{ width: t.w, display: "block" }} />
          </div>
        );
      })}
    </>
  );
};
// Francisco entra en su año: "En 2013, cuando eligieron a Francisco"
const Eleccion: React.FC<{ m: M }> = ({ m }) => {
  const f = useF() ?? 0;
  const sale = interpolate(posado(f), [m.c77 - 11, m.c77 - 3], [0, 1], { ...tope, easing: Easing.in(Easing.cubic) });
  if (f < m.en2013 - 5 || sale >= 1) return null;
  const entra = 1 - tramo(f, m.en2013 - 5, 9);
  return (
    <AbsoluteFill style={{ transform: `translateY(${entra * 1920 - sale * 1960}px)`, boxShadow: "0 0 60px rgba(0,0,0,.6)" }}>
      <Fondo color={CELESTE} firma={TINTA}>
        <Lienzo><circle cx={500} cy={1225} r={362} fill={SOL} /></Lienzo>
        <Francisco x={-30} y={920} w={1140} />
        <Rasgado borde={1690} tapa="abajo" color={AZUL} semilla="anden" />
        <Asoma en={m.en2013}><Lienzo><Cursiva x={60} y={382} t={112} color={TINTA}>En 2013</Cursiva></Lienzo></Asoma>
        <Cae en={m.eligieron}><Lienzo><Afiche x={62} y={560} t={196} ancho={846} color={TINTA}>ELIGIERON A</Afiche><Afiche x={62} y={780} t={236} ancho={846} color={CREMA}>FRANCISCO</Afiche></Lienzo></Cae>
      </Fondo>
    </AbsoluteFill>
  );
};

// ─── 1. La portada: lo único que cambia entre A y B ───────────────────────────────────────────────────────────
const Portada: React.FC<{ v: Version }> = ({ v }) => {
  const f = useF() ?? 0;
  const zoom = interpolate(f, [0, 150], [1, 1.07], tope);
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "45% 75%" }}>
        <Lienzo><circle cx={500} cy={1225} r={interpolate(tramo(f, -4, 14, SALE), [0, 1], [290, v === "c" ? 400 : 362])} fill={SOL} /></Lienzo>
        {v === "c" ? <><Templos fila={0} /><Rasgado borde={1405} tapa="abajo" color="#2f7fb8" semilla="loma" /><Templos fila={1} /></> : <Francisco x={-30} y={920} w={1140} />}
      </AbsoluteFill>
      <Rasgado borde={1690} tapa="abajo" color={AZUL} semilla="anden" />
      <Lienzo>
        {v === "a" ? (
          <>
            <Cursiva x={60} y={366} t={100} color={TINTA}>¿Hubo más</Cursiva>
            <Afiche x={62} y={566} t={236} ancho={846} color={CREMA}>CATÓLICOS</Afiche>
            <Cursiva x={60} y={654} t={80} color={TINTA}>en la Argentina durante</Cursiva>
            <Afiche x={62} y={796} t={158} ancho={846} color={TINTA}>EL PAPADO DE FRANCISCO?</Afiche>
          </>
        ) : v === "c" || v === "d" ? (
          <>
            <Cursiva x={60} y={366} t={100} color={TINTA}>¿En qué</Cursiva>
            <Afiche x={62} y={566} t={236} ancho={846} color={CREMA}>CREEMOS</Afiche>
            <Cursiva x={60} y={644} t={80} color={TINTA}>los</Cursiva>
            <Afiche x={62} y={806} t={196} ancho={846} color={TINTA}>ARGENTINOS?</Afiche>
          </>
        ) : (
          <>
            <Cursiva x={60} y={366} t={88} color={TINTA}>Con un papa argentino,</Cursiva>
            <Afiche x={62} y={544} t={206} ancho={846} color={TINTA}>LA ARGENTINA</Afiche>
            <Cursiva x={60} y={628} t={80} color={TINTA}>se volvió</Cursiva>
            <Afiche x={62} y={806} t={200} ancho={846} color={CREMA}>MENOS CATÓLICA</Afiche>
          </>
        )}
      </Lienzo>
    </Fondo>
  );
};

// ─── 2. El vagón: 100 adultos ──────────────────────────────────────────────────────────────────────────────────
const BUSTO = "M-.47 0C-.47-.34-.41-.5-.21-.56-.13-.58-.11-.62-.11-.69-.22-.77-.25-.88-.23-1-.2-1.16-.1-1.22 0-1.22S.2-1.16.23-1C.25-.88.22-.77.11-.69.11-.62.13-.58.21-.56.41-.5.47-.34.47 0Z";
const COLS = 10;
const V = { x: 78, y: 806, w: 824, h: 690, px: 74, py: 63 };
const PERSONAS = Array.from({ length: 100 }, (_, i) => ({ x: V.x + 79 + (i % COLS) * V.px, y: V.y + 82 + Math.floor(i / COLS) * V.py }));
const GRIS = "#d9cfb9";
const Vagon: React.FC<{ m: M; v: Version }> = ({ m, v }) => {
  const f = useF() ?? 0;
  const lleno = (desde: number, de: number, a: number, dura = 20) => Math.round(interpolate(posado(f), [desde, desde + dura], [de, a], { ...tope, easing: Easing.out(Easing.quad) }));
  // Cuántos van pintados de celeste. Los demás esperan en papel
  const c13 = n("2013", "catolicos"), c24 = n("2024", "catolicos"), c95 = n("1995", "catolicos");
  const cat = f < m.c77 - 6 ? 0 : f < m.c63 - 4 ? lleno(m.c77 - 6, 0, c13) : f < m.c87 - 6 ? lleno(m.c63 - 4, c13, c24, 16) : lleno(m.c87 - 6, c24, c95);
  const evan = f < m.evan ? 0 : f < m.nueve ? n("2013", "evangelicos") : n("2024", "evangelicos");
  const sin = f < m.trece - 4 ? 0 : f < m.v26 - 3 ? lleno(m.trece - 4, 0, n("2013", "sin_religion"), 10) : lleno(m.v26 - 3, n("2013", "sin_religion"), n("2024", "sin_religion"), 16);
  const fase = f < m.evan ? "cat" : f < m.grupo ? "evan" : f < m.pero ? "sin" : "antes";
  const viaja = Math.max(tramo(f, m.y - 4, 6) - tramo(f, m.a2024, 12), tramo(f, m.pero, 6) - tramo(f, m.en1995 - 3, 12), 1 - tramo(f, m.vagon, 14, SALE));
  const sentido = f > m.pero ? -1 : 1;
  const salto = viaja * 7 * Math.sin(posado(f) * 1.7);
  const entra = (1 - tramo(f, m.vagon - 6, 16, SALE)) * 1150;
  const color = (i: number) => {
    if (fase === "evan") return i >= c24 && i < c24 + evan ? "#f0861a" : i < c24 ? "#a9c9e2" : GRIS;
    if (fase === "sin") return i >= 100 - sin ? SOL : i < c24 ? "#a9c9e2" : GRIS;
    return i < cat ? CELESTE : GRIS;
  };
  const estacion = f < m.en2013 ? null : f < m.y - 4 ? "2013" : f < m.a2024 - 3 ? "" : f < m.pero ? "2024" : f < m.en1995 - 3 ? "" : "1995";
  const golpe = (en: number) => 1 + 0.1 * (f >= en ? interpolate(posado(f), [en, en + 10], [1, 0], { ...tope, easing: SALE }) : 0);
  const Cifra: React.FC<{ en: number; v: React.ReactNode; color: string }> = ({ en, v, color: c }) => (
    <Cae en={en - 4} centro="30% 30%"><AbsoluteFill style={{ transform: `scale(${golpe(en + 8)})`, transformOrigin: "30% 30%" }}><Lienzo><Afiche x={60} y={642} t={330} color={c}>{v}</Afiche></Lienzo></AbsoluteFill></Cae>
  );
  return (
    <Fondo color="#26303b" firma={CREMA} fuente={CREMA}>
      {/* las luces del túnel, que pasan cuando el tren anda */}
      <Lienzo>
        {Array.from({ length: 7 }, (_, i) => {
          const x = ((((i * 230 - sentido * posado(f) * 34) % 1610) + 1610) % 1610) - 260;
          return <rect key={i} x={x} y={748} width={viaja > 0.05 ? 210 : 90} height={16} rx={8} fill={SOL} opacity={0.18 + viaja * 0.75} />;
        })}
        <rect x={0} y={1562} width={1080} height={12} fill="#8b97a3" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={((((i * 78 - sentido * viaja * posado(f) * 20) % 1170) + 1170) % 1170) - 60} y={1574} width={40} height={16} fill="#5b4630" />)}
      </Lienzo>
      <AbsoluteFill style={{ transform: `translate(${entra}px, ${salto}px)` }}>
        <Lienzo style={{ filter: "drop-shadow(0 16px 16px rgba(0,0,0,.5))" }}>
          <defs>
            <pattern id="madera" width={1080} height={1920} patternUnits="userSpaceOnUse"><image href={textura("kraft.jpg")} width={1080} height={1920} preserveAspectRatio="none" /></pattern>
          </defs>
          {[190, 330, 650, 790].map((x) => <g key={x}><circle cx={x} cy={1530} r={36} fill={TINTA} stroke="#8b97a3" strokeWidth={8} /></g>)}
          <path d={`M${V.x} ${V.y + 60}Q${V.x} ${V.y - 22} ${V.x + 90} ${V.y - 26}H${V.x + V.w - 90}Q${V.x + V.w} ${V.y - 22} ${V.x + V.w} ${V.y + 60}V${V.y + V.h}H${V.x}Z`} fill="url(#madera)" stroke={CREMA} strokeWidth={9} />
          <rect x={V.x + 26} y={V.y + 8} width={V.w - 52} height={V.h - 38} rx={16} fill="#5a3417" opacity={0.78} />
          <rect x={V.x} y={V.y + V.h - 24} width={V.w} height={24} fill={AZUL} />
          {PERSONAS.map((p, i) => {
            const k = tramo(f, m.vagon + 8 + (i % 10) * 0.7 + Math.floor(i / 10) * 1.6, 9, SALE);
            const c = color(i);
            const viva = (fase === "evan" && c === "#f0861a") || (fase === "sin" && c === SOL);
            const s = 50 * (viva ? 1.1 : 1) * (random(`t${i}`) * 0.08 + 0.96);
            return k > 0 ? <path key={i} d={BUSTO} fill={c} stroke="#fffaf0" strokeWidth={0.07} transform={`translate(${p.x} ${p.y + (1 - k) * -90}) rotate(${(random(`g${i}`) - 0.5) * 7}) scale(${s})`} opacity={Math.min(1, k * 2)} /> : null;
          })}
        </Lienzo>
      </AbsoluteFill>
      {/* el cartel de la estación */}
      {estacion ? (
        <Cae en={estacion === "2013" ? m.en2013 : estacion === "2024" ? m.a2024 - 3 : m.en1995 - 3} desde={estacion === "1995" ? "izquierda" : "derecha"}>
          <div style={{ position: "absolute", left: 606, top: 292, width: 302, border: `8px solid ${CREMA}`, backgroundColor: AZUL, color: CREMA, textAlign: "center", boxShadow: "0 12px 16px rgba(0,0,0,.45)" }}>
            <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 25, paddingTop: 12 }}>ESTACIÓN</div>
            <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 138, lineHeight: 0.95, paddingBottom: 12 }}>{estacion}</div>
          </div>
        </Cae>
      ) : null}
      {f < m.en2013 ? (
        <>
          <Asoma en={m.vagon}><Lienzo><Cursiva x={60} y={378} t={92} color={CREMA}>Imaginate un vagón</Cursiva></Lienzo></Asoma>
          <Cae en={m.cien - 4}><Lienzo><Afiche x={62} y={590} t={226} ancho={846} color={SOL}>100 ADULTOS</Afiche></Lienzo></Cae>
          <Asoma en={m.pais - 3}><Lienzo><Cursiva x={60} y={682} t={84} color={CREMA}>de todo el país</Cursiva></Lienzo></Asoma>
        </>
      ) : null}
      {f >= m.en2013 && f < m.y - 4 ? (
        <>
          <Asoma en={m.eligieron}><Lienzo><Cursiva x={60} y={366} t={60} color={CREMA}>{v === "c" || v === "d" ? "De cada 100" : "Cuando lo eligieron"}</Cursiva></Lienzo></Asoma>
          <Cifra en={m.c77} v={Math.max(1, cat)} color={CELESTE} />
          <Asoma en={m.c77 + 8}><Lienzo><Cursiva x={360} y={644} t={80} color={CREMA}>católicos</Cursiva></Lienzo></Asoma>
        </>
      ) : null}
      {f >= m.y - 4 && f < m.c63 - 4 ? <Asoma en={m.y - 2}><Lienzo><Cursiva x={60} y={420} t={104} color={CREMA}>Y en 2024:</Cursiva></Lienzo></Asoma> : null}
      {f >= m.c63 - 4 && f < m.evan - 3 ? (
        <>
          <Cifra en={m.c63} v={cat} color={CELESTE} />
          <Asoma en={m.c63 + 8}><Lienzo><Cursiva x={360} y={644} t={80} color={CREMA}>católicos</Cursiva></Lienzo></Asoma>
        </>
      ) : null}
      {fase === "evan" ? (
        <>
          <Asoma en={m.evan - 2}><Lienzo><Cursiva x={60} y={384} t={84} color={CREMA}>Evangélicos</Cursiva></Lienzo></Asoma>
          <Cae en={m.siete - 4}><Lienzo><Afiche x={60} y={650} t={290} color="#f0861a">{f < m.nueve - 3 ? n("2013", "evangelicos") : `${n("2013", "evangelicos")} A ${n("2024", "evangelicos")}`}</Afiche></Lienzo></Cae>
        </>
      ) : null}
      {fase === "sin" ? (
        <>
          <Asoma en={m.grupo - 2}><Lienzo><Cursiva x={60} y={372} t={74} color={CREMA}>El que creció:</Cursiva></Lienzo></Asoma>
          <Cae en={m.noTiene - 4}><Lienzo><Afiche x={60} y={476} t={112} ancho={510} color={SOL}>SIN RELIGIÓN</Afiche></Lienzo></Cae>
          <Cae en={m.trece - 4}><Lienzo><Afiche x={60} y={716} t={270} color={SOL}>{f < m.v26 - 3 ? n("2013", "sin_religion") : `${n("2013", "sin_religion")} A ${n("2024", "sin_religion")}`}</Afiche></Lienzo></Cae>
        </>
      ) : null}
      {fase === "antes" ? (
        <>
          <Asoma en={m.pero - 2}><Lienzo><Cursiva x={60} y={372} t={74} color={CREMA}>Venía de lejos</Cursiva></Lienzo></Asoma>
          {f >= m.c87 - 6 ? <Cifra en={m.c87} v={cat} color={CELESTE} /> : null}
          <Asoma en={m.c87 + 8}><Lienzo><Cursiva x={360} y={644} t={80} color={CREMA}>católicos</Cursiva></Lienzo></Asoma>
        </>
      ) : null}
      {f >= m.vagon + 40 && f < m.en2013 ? <Asoma en={m.vagon + 40}><Rotulo x={490} y={1500} t={40} centrado>1 figura, 1 de cada 100 adultos</Rotulo></Asoma> : null}
    </Fondo>
  );
};

// ─── 3. El recorrido: las tres estaciones a escala ─────────────────────────────────────────────────────────────
const ESC = { piso: 1500, alto: 5.7, x: (a: number) => 130 + ((a - 1995) / 29) * 690 };
const Recorrido: React.FC<{ m: M }> = ({ m }) => {
  const f = useF() ?? 0;
  const puntos = (["1995", "2013", "2024"] as const).map((a) => ({ a, v: n(a, "catolicos"), x: ESC.x(Number(a)), y: ESC.piso - n(a, "catolicos") * ESC.alto }));
  const mitad = ESC.piso - 50 * ESC.alto;
  const avance = interpolate(posado(f), [m.entonces + 4, m.siguieron + 8], [0, 1], { ...tope, easing: Easing.inOut(Easing.quad) });
  return (
    <Fondo color={SOL} firma={TINTA} fuente={TINTA}>
      <Asoma en={m.papa - 3}><Lienzo><Cursiva x={60} y={364} t={82} color={TINTA}>Con un papa de Flores,</Cursiva></Lienzo></Asoma>
      <Asoma en={m.siguieron - 3}><Lienzo><Cursiva x={60} y={450} t={82} color={TINTA}>siguieron siendo</Cursiva></Lienzo></Asoma>
      <Cae en={m.mayoria - 4} centro="45% 30%"><Lienzo><Afiche x={62} y={640} t={228} ancho={846} color={AZUL}>MAYORÍA</Afiche></Lienzo></Cae>
      <Asoma en={m.aunque - 2}><Lienzo><Cursiva x={60} y={724} t={74} color={TINTA}>aunque cada vez menor</Cursiva></Lienzo></Asoma>
      <Lienzo>
        <rect x={60} y={ESC.piso} width={850} height={6} fill={TINTA} />
        <line x1={60} x2={910} y1={mitad} y2={mitad} stroke={TINTA} strokeWidth={4} strokeDasharray="14 12" opacity={0.6} />
        <text x={62} y={mitad + 38} fontFamily={mono} fontWeight={700} fontSize={28} fill={TINTA}>la mitad: 50 de cada 100</text>
        <polyline points={puntos.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={AZUL} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${avance} 2`} />
        {puntos.map((p, i) => {
          const k = tramo(f, m.entonces + 4 + ((m.siguieron + 4 - m.entonces - 4) * i) / 2, 8, SALE);
          return k > 0 ? (
            <g key={p.a} opacity={k}>
              <circle cx={p.x} cy={p.y} r={30 * k} fill={CREMA} stroke={AZUL} strokeWidth={13} />
              <text x={p.x} y={p.y - 48} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={128} fill={TINTA}>{p.v}</text>
              <text x={p.x} y={ESC.piso + 48} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={40} fill={TINTA}>{p.a}</text>
            </g>
          ) : null;
        })}
      </Lienzo>
      <Asoma en={m.entonces + 6}><div style={{ position: "absolute", left: 64, top: 768, fontFamily: mono, fontWeight: 700, fontSize: 28, color: TINTA }}>Católicos, de cada 100 adultos</div></Asoma>
    </Fondo>
  );
};

const Cierre: React.FC<{ m: M }> = ({ m }) => (
  <Fondo color={AZUL} firma={CREMA}>
    <Asoma en={m.familia - 2}><Lienzo><Cursiva x={60} y={400} t={104} color={CREMA}>¿Y en tu</Cursiva></Lienzo></Asoma>
    <Cae en={m.familia + 5}><Lienzo><Afiche x={62} y={624} t={262} ancho={846} color={SOL}>FAMILIA,</Afiche></Lienzo></Cae>
    <Asoma en={m.cambio - 3}><Lienzo><Cursiva x={60} y={736} t={104} color={CREMA}>cambió algo entre</Cursiva></Lienzo></Asoma>
    <Cae en={m.abuelos - 5}><Lienzo><Afiche x={62} y={930} t={216} ancho={846} color={CREMA}>TUS ABUELOS</Afiche><Afiche x={62} y={1130} t={216} ancho={520} color={CREMA}>Y VOS?</Afiche></Lienzo></Cae>
    <Lienzo>
      {[0, 1, 2].map((i) => <path key={i} d={BUSTO} fill={[CELESTE, CREMA, SOL][i]} stroke="#fffaf0" strokeWidth={0.05} transform={`translate(${230 + i * 260} ${1560}) scale(${[230, 210, 230][i]})`} />)}
    </Lienzo>
    <Asoma en={m.leemos - 2}><Rotulo x={490} y={1500} t={62} centrado giro={-2}>Te leemos en los comentarios</Rotulo></Asoma>
  </Fondo>
);

export const ReelFrancisco: React.FC<{ v: Version }> = ({ v }) => {
  const f = useCurrentFrame();
  const m = momentos(v);
  const efectos: Efecto[] = [
    ...[m.vagon - 6, m.y - 4, m.pero, m.entonces - 6, m.familia - 8].map((t) => camara(t)),
    ...(v === "c" ? TEMPLOS.filter((t) => t.en > 0).map((t) => tic(t.en + 6, 0.26)) : []), dato(m.cien, 0.3), ...(v === "c" || v === "d" ? [camara(m.en2013 - 5), dato(m.eligieron + 4, 0.34)] : []), dato(m.c77, 0.34), dato(m.a2024, 0.24), dato(m.c63, 0.42), tic(m.siete, 0.24), tic(m.nueve, 0.28), tic(m.trece, 0.26), dato(m.v26, 0.4), dato(m.en1995, 0.24), dato(m.c87, 0.36), dato(m.mayoria, 0.32), dato(m.abuelos, 0.28), tic(m.leemos, 0.26),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        <Escena desde={0} hasta={m.vagon - 6}><Portada v={v} /></Escena>
        <Escena desde={m.vagon - 6} hasta={m.entonces - 6} lado="abajo"><Vagon m={m} v={v} /></Escena>
        {v === "c" || v === "d" ? <Eleccion m={m} /> : null}
        <Escena desde={m.entonces - 6} hasta={m.familia - 8}><Recorrido m={m} /></Escena>
        <Escena desde={m.familia - 8} hasta={Infinity} lado="izquierda"><Cierre m={m} /></Escena>
      </Reloj.Provider>
      <CierreReel desde={m.datina} />
      <SonidoReel voz={`voz/francisco-prueba-${v === "d" ? "c" : v}.wav`} tiempos={TIEMPOS[v]} musica="tangoDeManzana" efectos={efectos} />
    </AbsoluteFill>
  );
};
