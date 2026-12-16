// Las piezas propias del reel del voto en versión de afiches (20 de diciembre de 2026): la urna de cartón, los sobres, la gente,
// los carteles y el papel rasgado. Todas con las texturas del repositorio, salvo la urna, que es una foto. Por qué son así: DIRECCION.md
import React, { useId } from "react";
import { AbsoluteFill, Easing, Img, random } from "remotion";
import { CREMA, foto, Lienzo, posado, saira, textura, TINTA, tramo, useF } from "../comercio-afiches/materiales";
import type { Silueta } from "./siluetas";

export const NARANJA = "#f0861a"; // solo la gente (REGLAS.md, tabla de colores)
export const SALE = Easing.bezier(0.23, 1, 0.32, 1); // lo que entra
export const CRUZA = Easing.bezier(0.77, 0, 0.175, 1); // lo que ya está y cambia de lugar
export const idLimpio = (s: string) => s.replace(/:/g, "");
const azar = (semilla: string | number, a: number, b: number) => a + (b - a) * random(`voto-${semilla}`);

// Entra corto y sin rebote: rótulos y bajadas. Las palabras grandes usan `Cae`
export const Asoma: React.FC<{ en: number; dura?: number; dy?: number; origen?: string; children: React.ReactNode }> = ({ en, dura = 10, dy = 34, origen = "30% 50%", children }) => {
  const k = tramo(useF() ?? 1e4, en, dura, SALE);
  if (k <= 0) return null;
  return <AbsoluteFill style={{ opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * dy}px) scale(${0.96 + 0.04 * k})`, transformOrigin: origen }}>{children}</AbsoluteFill>;
};

// El cartón o el papel que cubre una pieza: la misma textura, corrida para que dos piezas juntas no se vean iguales
export const Textura: React.FC<{ de: "kraft.jpg" | "papel.png"; ancho?: number; x?: number; y?: number; modo?: React.CSSProperties["mixBlendMode"] }> = ({ de, ancho = 1080, x = 0, y = 0, modo }) => (
  <Img src={textura(de)} style={{ position: "absolute", left: -x, top: -y, width: ancho, height: (ancho * 16) / 9, maxWidth: "none", mixBlendMode: modo }} />
);

// ─── La gente ───────────────────────────────────────────────────────────────────────────────────────────────────
// Una figura de 1 de ancho con el centro de los pies en (0, 0), cortada de un solo tijeretazo: cabeza, cuello y hombros en una
// pieza, con distintos peinados. Las que llevan el brazo en alto van solo en la multitud
const BUSTO = "M-.47 0C-.47-.34-.41-.5-.21-.56-.13-.58-.11-.62-.11-.69-.22-.77-.25-.88-.23-1-.2-1.16-.1-1.22 0-1.22S.2-1.16.23-1C.25-.88.22-.77.11-.69.11-.62.13-.58.21-.56.41-.5.47-.34.47 0Z";
const PELO_LARGO = "M-.47 0C-.47-.32-.42-.45-.26-.5-.19-.52-.2-.55-.25-.56-.34-.57-.36-.62-.31-.7-.27-.78-.27-.88-.26-1-.24-1.18-.12-1.25 0-1.25S.24-1.18.26-1C.27-.88.27-.78.31-.7.36-.62.34-.57.25-.56.2-.55.19-.52.26-.5.42-.45.47-.32.47 0Z";
const BRAZO = "M.24-.48C.35-.62.4-.82.41-1.08.38-1.2.41-1.28.46-1.28S.54-1.2.51-1.08C.53-.8.54-.46.44-.14Z";
const RULOS = "M-.31-1C-.36-1.2-.18-1.34 0-1.31.2-1.34.36-1.18.31-.98.34-.84.22-.74.1-.76H-.1C-.24-.74-.34-.86-.31-1Z";
const RODETE = "M-.11-1.18C-.14-1.32-.05-1.38.02-1.38S.16-1.3.12-1.17Z";
export const FORMAS = [BUSTO, PELO_LARGO, BUSTO + RODETE, BUSTO + RULOS, BUSTO, PELO_LARGO];
export const FORMAS_CHICAS = [BUSTO, BUSTO, BUSTO + RODETE, BUSTO + RULOS]; // a 20 píxeles, el pelo largo no se entiende
// La luz de la multitud: cada fila se oscurece hacia abajo, donde la tapa la de adelante
export const LuzGente: React.FC = () => <defs><linearGradient id="luz-gente" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor="#5a2600" stopOpacity={0} /><stop offset="1" stopColor="#5a2600" stopOpacity={0.42} /></linearGradient></defs>;
export const Gente: React.FC<{ x: number; y: number; ancho: number; semilla: number; k?: number; filo?: number }> = ({ x, y, ancho, semilla, k = 1, filo = 0 }) => {
  if (k <= 0) return null;
  const formas = filo ? FORMAS : FORMAS_CHICAS;
  const d = formas[Math.floor(azar(`f${semilla}`, 0, formas.length))] + (filo && azar(`b${semilla}`, 0, 1) > 0.8 ? BRAZO : "");
  const espejo = azar(`e${semilla}`, 0, 1) > 0.5 ? -1 : 1;
  const t = ancho * azar(`t${semilla}`, 0.95, 1.03);
  return (
    <g transform={`translate(${x} ${y - (1 - k) * ancho * 1.6}) rotate(${azar(`g${semilla}`, -4, 4)}) scale(${t * espejo} ${t})`} opacity={Math.min(1, k * 2)}>
      {filo ? <path d={d} fill="#000" opacity={0.32} transform={`translate(${0.05 * espejo} 0.05)`} stroke="#000" strokeWidth={filo} /> : null}
      {filo ? <path d={d} fill={CREMA} stroke={CREMA} strokeWidth={filo} strokeLinejoin="round" /> : null}
      <path d={d} fill={NARANJA} />
      <path d={d} fill="#5a2600" opacity={azar(`l${semilla}`, 0, 0.15)} />
      {filo ? <path d={d} fill="url(#luz-gente)" /> : null}
    </g>
  );
};

// ─── Los sobres ─────────────────────────────────────────────────────────────────────────────────────────────────
// Un sobre de papel con la provincia impresa. Ocupa el cuadro (0, 0, w, h) de un svg propio
export const Sobre: React.FC<{ w: number; h: number; sello?: Silueta; medida?: number; tinta: string; selloY?: number; texto?: string }> = ({ w, h, sello, medida = 0, tinta, selloY = 0.63, texto }) => {
  const id = idLimpio(useId());
  const solapa = Math.min(h * 0.46, w * 0.36);
  const e = medida / 1000;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id={`c${id}`}><rect width={w} height={h} rx={5} /></clipPath>
        <clipPath id={`f${id}`}><path d={`M0 0 H${w} L${w / 2 + 12} ${solapa - 5} Q${w / 2} ${solapa} ${w / 2 - 12} ${solapa - 5} Z`} /></clipPath>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.02} /><stop offset="1" stopColor="#5a4320" stopOpacity={0.13} /></linearGradient>
        <filter id={`s${id}`} x="-10%" y="-10%" width="120%" height="160%"><feDropShadow dx={0} dy={5} stdDeviation={4} floodColor="#000" floodOpacity={0.4} /></filter>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}><image href={textura("gasto.png")} x={0} y={0} width={Math.max(w, 420)} height={Math.max(h, 420) * 1.6} preserveAspectRatio="none" /></mask>
      </defs>
      <g clipPath={`url(#c${id})`}>
        <rect width={w} height={h} fill="#fbf6ea" />
        <path d={`M0 ${h} L${w / 2} ${solapa * 0.92} L${w} ${h}`} fill="none" stroke="#7a6440" strokeOpacity={0.22} strokeWidth={2.5} />
        <rect width={w} height={h} fill={`url(#l${id})`} />
        <image href={textura("papel.png")} width={w} height={h} preserveAspectRatio="xMidYMid slice" opacity={0.6} style={{ mixBlendMode: "multiply" }} />
        <g filter={`url(#s${id})`}>
          <g clipPath={`url(#f${id})`}>
            <rect width={w} height={solapa} fill="#fffaf0" />
            <image href={textura("papel.png")} y={-h * 0.4} width={w} height={h * 1.6} preserveAspectRatio="none" opacity={0.45} style={{ mixBlendMode: "multiply" }} />
          </g>
        </g>
      </g>
      <g mask={`url(#m${id})`}>
        {sello ? <path d={sello.d} fill={tinta} transform={`translate(${w / 2 - (sello.w * e) / 2} ${h * selloY - (sello.h * e) / 2}) scale(${e})`} /> : null}
        {texto ? <text x={w / 2} y={h * 0.86} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={h * 0.36} fill={tinta}>{texto}</text> : null}
      </g>
    </svg>
  );
};

// ─── La urna ────────────────────────────────────────────────────────────────────────────────────────────────────
// La foto de una urna argentina de verdad, de 2019 (el autor pidió bajarla el 21/12/2026), recortada por
// scripts/preparar-urna-voto.py, que también le armó la tapa con la ranura y dice dónde quedó cada cosa. Todo en partes del ancho
const FOTO = { ranura: [[0.3066, 0.1318], [0.6877, 0.0755], [0.737, 0.0867], [0.3552, 0.1436]], etiqueta: [[0.513, 0.6817], [0.8701, 0.5793], [0.5013, 1.1089]] } as const; // la ranura: atrás, atrás, adelante, adelante
const CENTRO = [0, 1].map((e) => FOTO.ranura.reduce((t, p) => t + p[e], 0) / 4);
const CAIDA = (FOTO.ranura[2][1] - FOTO.ranura[3][1]) / (FOTO.ranura[2][0] - FOTO.ranura[3][0]); // la pendiente de la ranura
export const URNA = {
  giro: (Math.atan(CAIDA) * 180) / Math.PI,
  ranura: (ancho: number) => FOTO.ranura.map(([x, y]) => [(x - CENTRO[0]) * ancho, (y - CENTRO[1]) * ancho] as const),
};
// (x, y) es el centro de la ranura en el cuadro. Lo que va adentro (`children`) se dibuja desde ahí
export const Urna: React.FC<{ x: number; y: number; ancho: number; baja?: number; impresa: Silueta; children?: React.ReactNode }> = ({ x, y, ancho, baja = 0, impresa, children }) => {
  const id = idLimpio(useId());
  const [o, a, b] = FOTO.etiqueta.map(([px, py]) => [px * ancho, py * ancho]);
  const e = 88 / impresa.h; // la etiqueta mide 100 por 120
  return (
    <div style={{ position: "absolute", left: x, top: y + baja, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -CENTRO[0] * ancho, top: -CENTRO[1] * ancho, width: ancho, filter: "drop-shadow(0 22px 26px rgba(0,0,0,.5))" }}>
        <Img src={foto("urna-2019")} style={{ width: ancho, display: "block" }} />
        <svg width={ancho} height={ancho * 1.5714} style={{ position: "absolute", inset: 0 }}>
          <defs><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={100} height={120}><image href={textura("gasto.png")} width={100} height={178} preserveAspectRatio="none" /></mask></defs>
          <g transform={`matrix(${(a[0] - o[0]) / 100} ${(a[1] - o[1]) / 100} ${(b[0] - o[0]) / 120} ${(b[1] - o[1]) / 120} ${o[0]} ${o[1]})`} style={{ mixBlendMode: "multiply" }}>
            <g mask={`url(#${id})`}><path d={impresa.d} fill="#2c74b5" transform={`translate(${50 - (impresa.w * e) / 2} 16) scale(${e})`} /></g>
          </g>
        </svg>
      </div>
      {children}
    </div>
  );
};
// Lo que ya pasó por la ranura no se ve: tapa todo lo que queda debajo de su borde de adelante
export const PorLaRanura: React.FC<{ ancho: number; corta: boolean; children: React.ReactNode }> = ({ ancho, corta, children }) => {
  const [, , , [bx, by]] = URNA.ranura(ancho);
  const en = (px: number) => (700 + by + (px - 700 - bx) * CAIDA).toFixed(1);
  return <div style={{ position: "absolute", left: -700, top: -700, width: 1400, height: 1400, clipPath: corta ? `polygon(0 0, 1400px 0, 1400px ${en(1400)}px, 0 ${en(0)}px)` : undefined }}>{children}</div>;
};

// ─── El cartel ──────────────────────────────────────────────────────────────────────────────────────────────────
// Un cartel de cartón con su palo, como los que levanta la gente. (x, y) es el medio de abajo del cartel
export const Cartel: React.FC<{ x: number; y: number; w: number; h: number; palo: number; giro?: number; children: React.ReactNode }> = ({ x, y, w, h, palo, giro = 0, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transform: `rotate(${giro}deg)`, transformOrigin: `50% ${h + palo}px`, filter: "drop-shadow(0 14px 12px rgba(0,0,0,.4))" }}>
    <div style={{ position: "absolute", left: w / 2 - w * 0.03, top: h * 0.4, width: Math.max(9, w * 0.06), height: h * 0.6 + palo, background: "linear-gradient(90deg,#8a5d2c,#d9a866 45%,#7b5023)" }} />
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: "polygon(0.6% 1.5%, 40% 0, 99% 1%, 100% 48%, 99.3% 99%, 55% 100%, 1% 98.5%, 0 50%)" }}>
      <Textura de="kraft.jpg" x={x * 0.3} y={y * 0.3} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 22px rgba(80,45,10,.4), inset 0 0 2px rgba(60,30,5,.8)" }} />
    </div>
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

// ─── El papel rasgado ───────────────────────────────────────────────────────────────────────────────────────────
// Una hoja de color que termina en un borde roto, con el labio blanco del papel. `borde`: a qué altura, y qué lado queda tapado
const dientes = (n: number, semilla: string, fuerza: number) => Array.from({ length: n }, (_, i) => azar(`${semilla}${i}`, -fuerza, fuerza) + Math.sin(i * 0.35 + semilla.length) * fuerza * 0.8);
export const Rasgado: React.FC<{ borde: number; tapa: "arriba" | "abajo"; color: string; semilla: string }> = ({ borde, tapa, color, semilla }) => {
  const id = idLimpio(useId());
  const linea = (s: string, corre: number, fuerza: number) => dientes(56, s, fuerza).map((v, i) => `L${i * 20 - 10} ${(borde + corre + v).toFixed(1)}`).join(" ");
  const fin = tapa === "arriba" ? -40 : 2200;
  const signo = tapa === "arriba" ? 1 : -1;
  const hoja = (s: string, corre: number, fuerza: number) => `M-10 ${fin} ${linea(s, corre, fuerza)} L1100 ${fin}Z`;
  return (
    <Lienzo style={{ filter: `drop-shadow(0 ${signo * 9}px 10px rgba(0,0,0,.34))` }}>
      <defs><clipPath id={id}><path d={hoja(semilla, 0, 7)} /></clipPath></defs>
      <path d={hoja(`${semilla}b`, signo * 13, 8)} fill="#fffaf0" />
      <g clipPath={`url(#${id})`}>
        <rect x={-10} y={tapa === "arriba" ? -40 : borde - 60} width={1110} height={tapa === "arriba" ? borde + 100 : 2300 - borde} fill={color} />
        <image href={textura("papel.png")} width={1080} height={1920} preserveAspectRatio="none" style={{ mixBlendMode: "multiply" }} />
      </g>
    </Lienzo>
  );
};
// Lo mismo, de costado: lo que está a la derecha de `borde`
export const RasgadoDerecha: React.FC<{ borde: number; color: string; semilla: string }> = ({ borde, color, semilla }) => {
  const id = idLimpio(useId());
  const hoja = (s: string, corre: number, fuerza: number) => `M1200 -40 ${dientes(102, s, fuerza).map((v, i) => `L${(borde + corre + v).toFixed(1)} ${i * 20 - 40}`).join(" ")} L1200 2000Z`;
  return (
    <Lienzo style={{ filter: "drop-shadow(-8px 0 9px rgba(0,0,0,.32))" }}>
      <defs><clipPath id={id}><path d={hoja(semilla, 0, 6)} /></clipPath></defs>
      <path d={hoja(`${semilla}b`, -11, 7)} fill="#fffaf0" />
      <g clipPath={`url(#${id})`}>
        <rect x={borde - 60} y={-40} width={1200} height={2040} fill={color} />
        <image href={textura("papel.png")} width={1080} height={1920} preserveAspectRatio="none" style={{ mixBlendMode: "multiply" }} />
      </g>
    </Lienzo>
  );
};
// Una etiqueta chica de papel, para nombrar una cosa
export const Rotulo: React.FC<{ x: number; y: number; t?: number; giro?: number; fondo?: string; color?: string; centrado?: boolean; children: React.ReactNode }> = ({ x, y, t = 46, giro = 0, fondo = CREMA, color = TINTA, centrado, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `${centrado ? "translateX(-50%) " : ""}rotate(${giro}deg)`, backgroundColor: fondo, color, fontFamily: saira, fontWeight: 900, fontSize: t, lineHeight: 1, padding: `${t * 0.16}px ${t * 0.34}px ${t * 0.2}px`, whiteSpace: "nowrap", boxShadow: "0 8px 10px rgba(0,0,0,.35)", display: "flex", alignItems: "center", gap: t * 0.25 }}>{children}</div>
);
export { posado };
