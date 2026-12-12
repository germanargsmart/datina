// Piezas del estilo "Vox" de Datina (video/estilo/07-datina.md, "Video con voz, estilo Vox"): papel rasgado,
// figuras, sello, máquina de escribir y marcador. Todas reciben `f`, el cuadro a 12 poses por segundo de su escena.
import { PAPEL } from "../../estilo/papel";
import React from "react";
import { Easing, interpolate, random } from "remotion";
import { loadFont as cargarPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as cargarAnton } from "@remotion/google-fonts/Anton";
import { loadFont as cargarCourier } from "@remotion/google-fonts/CourierPrime";
import { DATINA } from "../../estilo/datina";
import { pct as pctSitio } from "../../estilo/textos";
import { cajaFuente } from "../../estilo/zonas";

export const PLAYFAIR = cargarPlayfair("italic", { weights: ["800"], subsets: ["latin"] }).fontFamily;
export const ANTON = cargarAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const COURIER = cargarCourier("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

export const TINTA = "#211d19";
export const GRIS = "#6b675c";
export const FANTASMA = "#9b968a";
export const OCDE = "#7a4fa0"; // --ocde de scripts/datina.css: el violeta es solo para la OCDE
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Las cifras, con las funciones del sitio (src/estilo/textos.ts). `pct` sin signo: el signo lo pone `variacion`.
export { n0, n1, variacion } from "../../estilo/textos";
export const pct = (v: number) => pctSitio(Math.abs(v));

// Llegada en `poses` cuadros desde `desde`, con salida suave. 0 antes, 1 al terminar.
export const llegada = (f: number, desde: number, duracion = 6) =>
  interpolate(f, [desde, desde + duracion], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

// Contorno de papel rasgado: rectángulo con los bordes elegidos dentados (ruido con semilla).
const rasgado = (w: number, h: number, semilla: string, arriba: boolean, abajo: boolean, L: number) => {
  const pasos = 28;
  const amp = 0.012 * L;
  const r = (i: number, lado: string) => Math.abs((random(`${semilla}-${lado}-${i}`) - 0.5) * 2 * amp);
  const pts: string[] = [];
  for (let i = 0; i <= pasos; i++) pts.push(`${(w * i) / pasos},${arriba ? r(i, "a") : 0}`);
  for (let i = pasos; i >= 0; i--) pts.push(`${(w * i) / pasos},${h - (abajo ? r(i, "b") : 0)}`);
  return pts.join(" ");
};

export const Tira: React.FC<{
  w: number;
  h: number;
  L: number;
  color: string;
  semilla: string;
  arriba?: boolean;
  abajo?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w, h, L, color, semilla, arriba = true, abajo = true, children, style }) => (
  <div style={{ position: "absolute", width: w, height: h, ...style }}>
    <svg width={w} height={h} style={{ position: "absolute", overflow: "visible", filter: `drop-shadow(0 ${0.006 * L}px ${0.004 * L}px rgba(0,0,0,0.25))` }}>
      <polygon points={rasgado(w, h, semilla, arriba, abajo, L)} fill={color} />
    </svg>
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

// Figura de un chico o una chica en una caja de 100 x 150 (cabeza grande, como un dibujo de chicos): llena en
// naranja, vacía como un fantasma del color del papel, o llena a medias (de izquierda a derecha). Tres dibujos que se
// alternan con la semilla: un nene con un mechón, una nena con colitas y vestido, y un nene que saluda.
export const NARANJA = "#f0861a"; // del lado del sol de la paleta, para los chicos
export const NARANJA_TEXTO = "#a85300"; // el mismo tono, oscuro para que se lea sobre el papel (4,9 a 1)
export const VACIO = "#e2dccb";

const brazo = (x: number, y: number, giro: number) => (
  <rect x={x - 5} y={y - 3} width="10" height="34" rx="5" transform={`rotate(${giro} ${x} ${y})`} />
);
const DIBUJOS = [
  // nene
  <>
    <circle cx="50" cy="32" r="22" />
    <path d="M37 17 Q45 2 60 11 Q53 13 50 19 Z" />
    <path d="M31 62 Q50 54 69 62 L71 102 L29 102 Z" />
    {brazo(34, 64, 24)}
    {brazo(66, 64, -24)}
    <rect x="37" y="96" width="11" height="46" rx="5.5" />
    <rect x="52" y="96" width="11" height="46" rx="5.5" />
  </>,
  // nena
  <>
    <circle cx="27" cy="27" r="9" />
    <circle cx="73" cy="27" r="9" />
    <circle cx="50" cy="32" r="22" />
    <path d="M34 60 Q50 53 66 60 L80 112 Q50 118 20 112 Z" />
    {brazo(36, 63, 28)}
    {brazo(64, 63, -28)}
    <rect x="38" y="108" width="10" height="34" rx="5" />
    <rect x="52" y="108" width="10" height="34" rx="5" />
  </>,
  // nene que saluda
  <>
    <circle cx="50" cy="32" r="22" />
    <path d="M40 15 Q50 4 62 14 Q54 14 50 18 Z" />
    <path d="M31 62 Q50 54 69 62 L71 102 L29 102 Z" />
    {brazo(34, 64, 22)}
    {brazo(66, 64, -150)}
    <rect x="37" y="96" width="11" height="46" rx="5.5" />
    <rect x="52" y="96" width="11" height="46" rx="5.5" />
  </>,
];

export const Figura: React.FC<{ tam: number; lleno: number; color?: string; semilla: number }> = ({ tam, lleno, color = NARANJA, semilla }) => {
  const giro = (random(`giro-${semilla}`) - 0.5) * 8;
  const dibujo = DIBUJOS[Math.floor(random(`chico-${semilla}`) * DIBUJOS.length)];
  const id = `media-${semilla}-${Math.round(tam)}`;
  return (
    <svg width={tam} height={tam * 1.5} viewBox="0 0 100 150" style={{ rotate: `${giro}deg`, overflow: "visible" }}>
      <defs>
        <clipPath id={id}>
          <rect x="0" y="-20" width={100 * lleno} height="190" />
        </clipPath>
      </defs>
      {lleno < 1 ? <g fill={VACIO}>{dibujo}</g> : null}
      {lleno > 0 ? (
        <g clipPath={`url(#${id})`} fill={color}>
          {dibujo}
        </g>
      ) : null}
    </svg>
  );
};

// Sello en sol que cae girado: grande y transparente, en 4 poses queda en su lugar.
export const Sello: React.FC<{ f: number; desde: number; L: number; texto: string; color?: string; tinta?: string; tam?: number; giro?: number; style?: React.CSSProperties }> = ({
  f,
  desde,
  L,
  texto,
  color = DATINA.sol,
  tinta = TINTA,
  tam = 0.11,
  giro = -7,
  style,
}) => {
  if (f < desde) return null;
  const k = interpolate(f, [desde, desde + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return (
    <div
      style={{
        position: "absolute",
        rotate: `${giro}deg`,
        scale: String(1.9 - 0.9 * k),
        opacity: Math.min(1, k * 2),
        background: color,
        padding: `${0.008 * L}px ${0.028 * L}px`,
        fontFamily: ANTON,
        fontSize: tam * L,
        color: tinta,
        lineHeight: 1.08,
        boxShadow: `0 ${0.006 * L}px ${0.01 * L}px rgba(0,0,0,0.25)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {texto}
    </div>
  );
};

// Texto a máquina: aparece de a letras desde `desde`, a `ritmo` letras por cuadro.
export const aMaquina = (texto: string, f: number, desde: number, ritmo = 0.9) =>
  f < desde ? "" : texto.slice(0, Math.floor((f - desde) * ritmo) + 1);

// Marcador en sol que pasa por debajo de un texto, de izquierda a derecha, en 5 poses.
export const Marcado: React.FC<{ f: number; desde: number; L: number; children: React.ReactNode }> = ({ f, desde, L, children }) => {
  const k = interpolate(f, [desde, desde + 6], [0, 100], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${DATINA.sol}, ${DATINA.sol})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${k}% 100%`,
        padding: `0 ${0.01 * L}px`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

// Palabra del titular que sube y aparece en 4 poses desde su momento.
export const Palabra: React.FC<{ f: number; desde: number; L: number; children: React.ReactNode }> = ({ f, desde, L, children }) => {
  const k = interpolate(f, [desde, desde + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <span
      style={{
        display: "inline-block",
        opacity: f < desde ? 0 : Math.min(1, k * 2.5),
        translate: `0px ${(1 - k) * 0.04 * L}px`,
        rotate: `${(1 - k) * -3}deg`,
      }}
    >
      {children}
    </span>
  );
};

export const Titular: React.FC<{ L: number; W: number; H: number; top: number; tam?: number; children: React.ReactNode }> = ({
  L,
  W,
  top,
  tam = 0.085,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0.07 * W,
      width: 0.86 * W,
      fontFamily: PLAYFAIR,
      fontStyle: "italic",
      fontWeight: 800,
      fontSize: tam * L,
      lineHeight: 1.14,
      color: TINTA,
    }}
  >
    {children}
  </div>
);

// La fuente. Con `arriba` (una fracción del alto) va debajo del título, más grande y en cursiva, como en los gráficos
// de Vox (opción A, elegida por el autor el 12/12/2026), sobre un poco de papel para que no la tape lo que hay detrás.
export const Fuente: React.FC<{ W: number; H: number; L: number; arriba?: number; children: React.ReactNode }> = ({ W, H, L, arriba, children }) =>
  arriba === undefined ? (
    <div style={{ position: "absolute", ...cajaFuente(W, H), fontFamily: COURIER, fontSize: 0.021 * L, color: GRIS }}>
      {children}
    </div>
  ) : (
    <div style={{ position: "absolute", left: 0.07 * W, top: arriba * H, maxWidth: 0.86 * W, paddingRight: 0.015 * W, background: PAPEL, fontFamily: COURIER, fontStyle: "italic", fontSize: 0.027 * L, lineHeight: 1.3, color: GRIS }}>
      {children}
    </div>
  );
