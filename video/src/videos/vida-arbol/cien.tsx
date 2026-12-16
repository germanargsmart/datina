// La cobertura en cien arbolitos (idea del autor, 27 de diciembre de 2026): cada lugar llega con un acercamiento, se prenden los árboles de
// quienes tienen cobertura, y al alejarse ocupa su renglón. Los tres terminan uno debajo del otro. Sin voz todavía.
//   Pinturas: scripts/vida-arbol (cien_* de cada lugar y rec_portada, pasados a .jpg, y animar.py chico: el arbolito es el árbol grande de los años, achicado). La cámara va continua, como los paneos de
//   mapas de estilo/01-base.md, y todo lo demás a 12 poses por segundo.
import React, { useId } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import cobertura from "../../datos/cobertura-24.json";
import { LogoDatina } from "../../estilo/datina";
import { Afiche, Cursiva } from "../../estilo/letras";
import { enPoses } from "../../estilo/reloj";
import { SolDeMayo } from "../../estilo/sol";
import { conGuias } from "../../estilo/zonas";
import { mono } from "../comercio-afiches/materiales";
import type { Campo as Tiempo } from "./voces";

const TINTA = "#1d2a40", CREMA = "#fff8e8";
const con = (c: string) => Math.round(cobertura.find((j) => j.codigo === c)!.con);
const LUGARES = [
  { nombre: ["Ciudad de", "Buenos Aires"], pintura: "cien_caba", arbol: "caba", tono: TINTA, claro: 0.22, con: con("02") },
  { nombre: ["Córdoba"], pintura: "cien_cordoba", arbol: "cordoba", tono: "#56640f", claro: 0.22, con: con("14") },
  { nombre: ["Chaco"], pintura: "cien_chaco", arbol: "chaco", tono: "#17633f", claro: 0.42, con: con("22") },
];
// Tiempos, en cuadros a 30 por segundo
const INTRO = 96, PINTA = 14, ENTRA = 28, ARBOL = 34, PLANTA = 16, POR_CUADRO = 2.1, MIRA = 42, SALE = 30, FINAL = 96;
const tiempos: Tiempo[] = (() => {
  let t = INTRO;
  return LUGARES.map((l) => {
    const pinta = t, entra = t + PINTA - 4, planta = entra + ENTRA + ARBOL, prende = planta + PLANTA + 6, listo = prende + Math.ceil(l.con / POR_CUADRO), sale = listo + MIRA;
    t = sale + SALE + 4;
    return { pinta, entra, llega: entra + ENTRA, planta, prende, listo, sale, fin: sale + SALE };
  });
})();
export const DURACION_CIEN = tiempos[2].fin + FINAL;

// El campo pintado mide 2110 x 1920 y los árboles tienen su centro en (1510, CY). De cerca se ve a escala 1, y en su renglón, a escala K
const CX = 1510, CY = 1140, K = 0.43, PASO_X = 87, PASO_Y = 89, ALTO_ARBOL = 91;
const RENGLON = { x: 60, w: 890, h: 402, y0: 316, dy: 414 };
const CAMARA = Easing.bezier(0.6, 0, 0.3, 1);
const topes = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// x, y: el pie del tronco. El dibujo mide lo mismo de ancho que de alto
const Arbolito: React.FC<{ x: number; y: number; alto: number; arbol: string; dibujo?: number; prendido: boolean }> = ({ x, y, alto, arbol, dibujo = 0, prendido }) => (
  <image href={staticFile(`arbolito-${arbol}-${prendido ? "si" : "no"}-${dibujo}${alto > 170 ? "" : "-ch"}.png`)} x={x - (alto * 1180) / 2400} y={y - alto * 0.958} width={(alto * 1180) / 1200} height={alto} />
);

// Con `reel`, dentro del recorrido completo: el renglón dice qué cobertura es, porque ahí no va la presentación del comienzo
const Campo: React.FC<{ i: number; tiempos: Tiempo[]; reel?: boolean }> = ({ i, tiempos, reel }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), id = useId().replace(/:/g, "");
  const l = LUGARES[i], t = tiempos[i], g = enPoses(f, fps), ritmo = l.con / (t.listo - t.prende);
  if (f < t.pinta || tiempos.some((o, k) => k > i && f >= o.llega && f < o.sale)) return null;
  const p = f < t.sale ? interpolate(f, [t.entra, t.llega], [0, 1], { ...topes, easing: CAMARA }) : interpolate(f, [t.sale, t.fin], [1, 0], { ...topes, easing: CAMARA });
  // La cámara: la escala va por potencias, así el acercamiento se siente parejo, y mientras se mira sigue acercándose apenas
  const espera = interpolate(f, [t.llega, t.sale], [0, 0.012], topes) * (f < t.sale ? 1 : p);
  const esc = K * Math.pow(1 / K, p) * (1 + espera), q = (esc / (1 + espera) - K) / (1 - K);
  const y0 = RENGLON.y0 + i * RENGLON.dy, r = { x: lerp(RENGLON.x, 0, q), y: lerp(y0, 0, q), w: lerp(RENGLON.w, 1080, q), h: lerp(RENGLON.h, 1920, q) };
  const cx = lerp(RENGLON.x + RENGLON.w - 214, 487, q), cy = lerp(y0 + RENGLON.h / 2, CY, q);
  const prendidos = Math.min(l.con, Math.max(0, Math.floor((g - t.prende) * ritmo)));
  const lejos = interpolate(q, [0.02, 0.3], [1, 0], topes) * (f >= t.sale ? 1 : 0), cerca = interpolate(q, [0.72, 0.97], [0, 1], topes), dato = f < t.sale ? interpolate(g, reel ? [t.prende - 6, t.prende] : [t.planta - 2, t.planta + 8], [0, 1], topes) : 1;
  const brota = (fi: number, c: number) => t.planta + (reel ? fi * 0.7 + c * 0.2 : fi * 1.4 + c * 0.35), tarda = reel ? 6 : 7, desde = (en?: number) => reel && en !== undefined && f < t.sale ? interpolate(g, [en, en + 5], [0, 1], topes) : 1;
  // Primero, el árbol del lugar solo y grande, el mismo de los años. Después se achica hasta el primer lugar y aparecen los otros noventa y nueve
  const grande = interpolate(g, [t.llega - 14, t.llega - 2], [0, 1], { ...topes, easing: Easing.out(Easing.cubic) }), baja = interpolate(g, [t.planta - 10, t.planta + 2], [0, 1], { ...topes, easing: Easing.inOut(Easing.cubic) });
  const gx = lerp(CX, CX - 4.5 * PASO_X, baja), gy = lerp(CY + 420, CY - 4.5 * PASO_Y + 42, baja), galto = lerp(880 * grande, ALTO_ARBOL, baja);
  const cuenta = f >= t.listo ? l.con : prendidos;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <clipPath id={`c${id}`}><rect x={r.x} y={r.y} width={r.w} height={r.h} rx={lerp(20, 0, q)} /></clipPath>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = interpolate(g, [t.pinta + k * 2, t.pinta + k * 2 + 9], [0, 1], { ...topes, easing: Easing.out(Easing.cubic) }), y = r.y + (r.h * (k + 0.5)) / 5;
            const x0 = r.x - 60, x1 = r.x + r.w + 60, va = k % 2 === 0;
            return a > 0 ? <path key={k} d={va ? `M ${x0} ${y} H ${lerp(x0, x1, a)}` : `M ${x1} ${y} H ${lerp(x1, x0, a)}`} stroke="#fff" strokeWidth={r.h / 5 + 14} strokeLinecap="round" /> : null;
          })}
        </mask>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6f2c8" stopOpacity={0} /><stop offset="0.06" stopColor="#f6f2c8" /><stop offset="0.68" stopColor="#f6f2c8" /><stop offset="1" stopColor="#f6f2c8" stopOpacity={0} /></linearGradient>
        <linearGradient id={`s${id}`}><stop offset="0" stopColor="#123020" stopOpacity={0.62} /><stop offset="0.42" stopColor="#123020" stopOpacity={0.42} /><stop offset="0.56" stopColor="#123020" stopOpacity={0} /></linearGradient>
      </defs>
      {q < 0.98 && f >= t.pinta + PINTA ? [3, 7, 12].map((k) => <rect key={k} x={r.x - k / 2} y={r.y + k / 2} width={r.w + k} height={r.h + k} rx={20 + k} fill="#1c2a40" opacity={0.09} />) : null}
      <g mask={f < t.pinta + PINTA + 6 ? `url(#m${id})` : undefined}>
        <g clipPath={`url(#c${id})`}>
          <g transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-CX} ${-CY})`}>
            <image href={staticFile(`${l.pintura}.jpg`)} width={2110} height={1920} />
            <rect y={690} width={2110} height={1230} fill={`url(#p${id})`} opacity={l.claro} />
            {grande > 0 && baja < 1 ? <image href={staticFile(`anim-grande-${l.arbol}.webp`)} x={gx - (galto * 1180) / 2400} y={gy - galto * 0.958} width={(galto * 1180) / 1200} height={galto} /> : null}
            {Array.from({ length: 100 }, (_, n) => {
              const c = n % 10, fi = Math.floor(n / 10), s = `${l.pintura}${n}`;
              const nace = n === 0 ? (baja >= 1 ? 1 : 0) : interpolate(g, [brota(fi, c), brota(fi, c) + tarda], [0, 1], { ...topes, easing: Easing.out(Easing.cubic) });
              if (nace <= 0) return null;
              const si = n < prendidos, edad = g - (t.prende + n / ritmo), salto = si ? interpolate(edad, [0, 3, 9], [1.22, 1.12, 1], topes) : 1;
              return <Arbolito key={n} x={CX + (c - 4.5) * PASO_X + (random(s) - 0.5) * 6} y={CY + (fi - 4.5) * PASO_Y + 42 + (random(`${s}y`) - 0.5) * 4} alto={ALTO_ARBOL * nace * salto} dibujo={Math.floor(random(`${s}d`) * 2)} arbol={l.arbol} prendido={si} />;
            })}
          </g>
          {lejos > 0 ? <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#s${id})`} opacity={lejos} /> : null}
        </g>
      </g>
      {cerca > 0 ? (
        <g opacity={cerca} style={{ filter: "drop-shadow(0 0 12px rgba(255,250,235,.8))" }}>
          <g opacity={desde(t.nombra)}><Cursiva x={62} y={290} t={64} color={TINTA}>{l.nombre.join(" ")}</Cursiva></g>
          <g opacity={dato}>
          <Afiche x={160} y={474} t={218} ancla="middle" color={l.tono}>{cuenta}</Afiche>
          <Afiche x={276} y={474} t={130} ancho={380} color={TINTA}>DE CADA 100</Afiche>
          {reel ? <g opacity={desde(t.tienen)}><Cursiva x={62} y={536} t={42} color={TINTA}>tienen obra social, prepaga o plan estatal</Cursiva></g> : <Cursiva x={62} y={536} t={50} color={TINTA}>tienen cobertura de salud</Cursiva>}
          </g>
        </g>
      ) : null}
      {lejos > 0 ? (
        <g opacity={lejos} style={{ filter: "drop-shadow(0 2px 8px rgba(10,30,20,.6))" }}>
          {l.nombre.map((n, k) => <Cursiva key={n} x={r.x + 32} y={r.y + (l.nombre.length === 2 ? 66 : 92) + k * 48} t={l.nombre.length === 2 ? 48 : 60} color={CREMA}>{n}</Cursiva>)}
          <Afiche x={r.x + 32} y={r.y + 298} t={232} color={CREMA}>{l.con}</Afiche>
          <Afiche x={r.x + 34} y={r.y + 368} t={74} color={CREMA} gastada={false}>DE CADA 100</Afiche>
        </g>
      ) : null}
    </svg>
  );
};

const Sube: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), a = interpolate(enPoses(f, fps), [en, en + 10], [0, 1], { ...topes, easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: a, transform: `translateY(${(1 - a) * 46}px)` }}>{children}</AbsoluteFill>;
};
const L: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 0 12px rgba(255,250,235,.8))" }}>{children}</svg>;

// El tablero con los tres lugares. 
const Tablero: React.FC<{ tiempos: Tiempo[]; reel?: boolean }> = ({ tiempos, reel }) => {
  const f = useCurrentFrame(), activo = f < tiempos[1].pinta ? 0 : f < tiempos[2].pinta ? 1 : 2, orden = [0, 1, 2].filter((i) => i !== activo).concat(activo);
  return (
    <>
      {f >= tiempos[0].sale ? (
        <>
          <L><Afiche x={64} y={286} t={108} ancho={640} color={TINTA} gastada={false}>TIENEN COBERTURA DE SALUD</Afiche></L>
          <div style={{ position: "absolute", left: 64, top: 1562, fontFamily: mono, fontWeight: 500, fontSize: 24, color: TINTA }}>Fuente: INDEC (Censo 2022)</div>
        </>
      ) : null}
      {orden.map((i) => <Campo key={i} i={i} tiempos={tiempos} reel={reel} />)}
    </>
  );
};
// Lo mismo dentro del reel, a partir del cuadro `desde`
export const Campos: React.FC<{ tiempos: Tiempo[]; desde: number }> = ({ tiempos, desde }) => (
  <Sequence from={desde} layout="none"><Img src={staticFile("rec_portada.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} /><Tablero tiempos={tiempos} reel /></Sequence>
);

const Cien: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), g = enPoses(f, fps);
  const intro = interpolate(g, [INTRO - 2, INTRO + 6], [1, 0], topes);
  return (
    <AbsoluteFill>
      <Img src={staticFile("rec_portada.jpg")} style={{ width: 1080, height: 1920 }} />
      {intro > 0 ? (
        <AbsoluteFill style={{ opacity: intro }}>
          <Sube en={-6}><L><Cursiva x={62} y={344} t={118} color={TINTA}>La cobertura</Cursiva></L></Sube>
          <Sube en={-2}><L><Afiche x={64} y={604} t={312} ancho={846} color={LUGARES[0].tono}>DE SALUD</Afiche></L></Sube>
          <Sube en={14}><L>{LUGARES.map((l, i) => <Arbolito key={l.arbol} x={150 + i * 176} y={930} alto={196} arbol={l.arbol} prendido />)}{["tiene obra social,", "prepaga o un", "plan estatal"].map((r, i) => <Cursiva key={r} x={612} y={792 + i * 50} t={43} color={TINTA}>{r}</Cursiva>)}</L></Sube>
          <Sube en={28}><L>{LUGARES.map((l, i) => <Arbolito key={l.arbol} x={150 + i * 176} y={1190} alto={196} arbol={l.arbol} prendido={false} />)}<Cursiva x={612} y={1106} t={43} color={TINTA}>no tiene</Cursiva></L></Sube>
          <Sube en={42}><L><Afiche x={64} y={1396} t={132} ancho={846} color={TINTA}>100 ÁRBOLES = 100 PERSONAS</Afiche></L></Sube>
        </AbsoluteFill>
      ) : null}
      <Tablero tiempos={tiempos} />
      <div style={{ position: "absolute", right: 132, top: 184, display: "flex", alignItems: "center", gap: 8 }}><SolDeMayo t={0} tamano={70} /><LogoDatina alto={44} color={TINTA} /></div>
    </AbsoluteFill>
  );
};
export const CienArbolitos = conGuias(Cien);
