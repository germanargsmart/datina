// Piezas de afiche para SalariosCollage (pedido del autor del 20 de diciembre de 2026: las portadas como las de los
// reels de comercio exterior, con más colores y un conteo de números más natural).
// - Fondo: un color lleno con papel encima (textura propia hecha con ruido, fibras y manchitas: public/collage/
//   papel-afiche-sombra.png, negro con la transparencia de lo oscuro del papel, como multiplicar sin modo de fusión).
// - Afiche: la palabra grande, en Saira Condensed 900, estirada al ancho pedido y un poco gastada.
// - Cursiva: el texto que la acompaña, en Piazzolla itálica 800.
// - Rodillo: una cifra que gira dígito por dígito como un cuentakilómetros y frena con una curva de salida fuerte.
import React from "react";
import { Easing, Img, staticFile } from "remotion";
import { loadFont as cargarSaira } from "@remotion/google-fonts/SairaCondensed";
import { loadFont as cargarPiazzolla } from "@remotion/google-fonts/Piazzolla";
import { loadFont as cargarChivoMono } from "@remotion/google-fonts/ChivoMono";
import { pesos } from "../../estilo/datina";

const sub = { subsets: ["latin", "latin-ext"] as ("latin" | "latin-ext")[] };
export const saira = cargarSaira("normal", { weights: ["600", "800", "900"], ...sub }).fontFamily;
export const piazzolla = cargarPiazzolla("italic", { weights: ["800"], ...sub }).fontFamily;
export const mono = cargarChivoMono("normal", { weights: ["500", "700"], ...sub }).fontFamily;
export const CREMA = "#f6eedb";

// Curvas de la guía de animación: salida fuerte para lo que entra, entrada y salida fuerte para lo que se mueve
export const salida = Easing.bezier(0.23, 1, 0.32, 1);
export const vaivenSuave = Easing.bezier(0.77, 0, 0.175, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x));
export const avance = (t: number, desde: number, dur: number) => cl((t - desde) / dur);

export const Fondo: React.FC<{ color: string }> = ({ color }) => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundColor: color }} />
    {/* el papel: sombra negra con transparencia, que da lo mismo que multiplicar la textura sin modo de fusión
        (con mix-blend-mode, Chrome dejaba capas sin dibujar en algunos cuadros a tamaño real) */}
    <Img src={staticFile("collage/papel-afiche-sombra.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
  </>
);

// Filtro de la letra gastada: el ruido fino abre agujeritos en la tinta y corre apenas el borde
export const FiltrosAfiche: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="afiche-gastada" x="-2%" y="-10%" width="104%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency={0.55} numOctaves={2} seed={11} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -11 0 0 0 7.1" result="m" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={2.5} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
    </defs>
  </svg>
);

// Entrada de afiche: aparece un poco más grande y se asienta (nunca desde cero), con opacidad en el primer tramo
export const Entra: React.FC<{ t: number; en: number; dur?: number; desdeEscala?: number; dy?: number; origen?: string; children: React.ReactNode }> = ({
  t,
  en,
  dur = 0.45,
  desdeEscala = 1.08,
  dy = 0,
  origen = "50% 50%",
  children,
}) => {
  const p = avance(t, en, dur);
  if (p <= 0) return null;
  const e = salida(p);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: cl(p / 0.35),
        transformOrigin: origen,
        transform: `translateY(${(dy * (1 - e)).toFixed(1)}px) scale(${(desdeEscala + (1 - desdeEscala) * e).toFixed(4)})`,
      }}
    >
      {children}
    </div>
  );
};

type Letra = { x: number; y: number; tam: number; color: string; ancho?: number; ancla?: "start" | "middle" | "end"; children: React.ReactNode };
export const Afiche: React.FC<Letra & { gastada?: boolean }> = ({ x, y, tam, color, ancho, ancla = "start", gastada = true, children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <text
      x={x}
      y={y}
      fontFamily={saira}
      fontWeight={900}
      fontSize={tam}
      fill={color}
      textAnchor={ancla}
      letterSpacing={-0.01 * tam}
      textLength={ancho}
      lengthAdjust={ancho ? "spacingAndGlyphs" : undefined}
      filter={gastada ? "url(#afiche-gastada)" : undefined}
    >
      {children}
    </text>
  </svg>
);
export const Cursiva: React.FC<Letra> = ({ x, y, tam, color, ancla = "start", children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <text x={x} y={y} fontFamily={piazzolla} fontStyle="italic" fontWeight={800} fontSize={tam} fill={color} textAnchor={ancla} letterSpacing={-0.01 * tam}>
      {children}
    </text>
  </svg>
);
export const Mono: React.FC<Letra & { peso?: number }> = ({ x, y, tam, color, ancla = "start", peso = 700, children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <text x={x} y={y} fontFamily={mono} fontWeight={peso} fontSize={tam} fill={color} textAnchor={ancla}>
      {children}
    </text>
  </svg>
);

const COLUMNA = 0.54; // ancho de cada dígito, en em (las cifras de Saira son tabulares)
const ALTO = 1.15; // alto de la ventanita de cada dígito, en em
// Cuánto dura el giro de cada columna: lo mismo que usa Rodillo, para que los sonidos caigan con los dígitos
export const DUR_RODILLO = 1.25;
// Los momentos en que suena un clic mientras la cifra gira: cada vez que el último dígito pasa de un número al
// siguiente, hasta 9 clics, cada vez más espaciados porque la cifra frena.
export const clicsRodillo = (en: number, cifras: number, dur = DUR_RODILLO) => {
  const arranca = en + (cifras - 1) * 0.05;
  const d = dur;
  const out: number[] = [];
  for (let i = 1; i <= 9; i++) {
    let a = 0, b = 1;
    for (let k = 0; k < 30; k++) {
      const m = (a + b) / 2;
      if (salida(m) < i / 10) a = m;
      else b = m;
    }
    out.push(arranca + a * d);
  }
  return out;
};
// Cuentakilómetros: cada dígito gira desde el de la cifra anterior (o desde cero) hasta el suyo. Los de la izquierda
// arrancan primero y frenan antes, los de la derecha dan una vuelta más y llegan últimos: así se lee como una cifra
// que se acomoda y no como números al azar. Sube si la cifra nueva es mayor y baja si es menor.
// Los separadores y el signo no giran. Si la cifra anterior tiene otra cantidad de dígitos, se parte de ceros y
// cada columna aparece al arrancar.
// `formato` escribe la cifra (pesos, si no se dice otra cosa): los dígitos giran y el resto queda quieto.
export const Rodillo: React.FC<{ t: number; en: number; valor: number; desde?: number; dur?: number; tam: number; color: string; peso?: number; formato?: (v: number) => string }> = ({
  t,
  en,
  valor,
  desde,
  dur = DUR_RODILLO,
  tam,
  color,
  peso = 900,
  formato = pesos,
}) => {
  const fin = formato(valor);
  const ini = desde === undefined ? null : formato(desde);
  const mismo = ini !== null && ini.length === fin.length;
  const sube = desde === undefined || valor >= desde;
  const cifras = [...fin].filter((c) => /\d/.test(c)).length;
  let j = -1;
  return (
    <span style={{ display: "inline-flex", fontFamily: saira, fontWeight: peso, fontSize: tam, lineHeight: `${ALTO}em`, color, fontVariantNumeric: "tabular-nums" }}>
      {[...fin].map((c, i) => {
        if (!/\d/.test(c)) {
          return (
            <span key={i} style={{ display: "inline-block", width: c === "$" ? "0.5em" : c === "%" ? "0.62em" : "0.22em", textAlign: "center" }}>
              {c}
            </span>
          );
        }
        j += 1;
        const b = Number(c);
        const a = mismo ? Number(ini[i]) : 0;
        const vueltas = j >= cifras - 3 ? 1 : 0;
        const tramo = sube ? (((b - a) % 10) + 10) % 10 : -((((a - b) % 10) + 10) % 10);
        const dist = tramo + (sube ? 10 : -10) * vueltas;
        const arranca = en + j * 0.05;
        const p = avance(t, arranca, dur * (0.62 + (0.38 * j) / Math.max(1, cifras - 1)));
        const pos = a + dist * salida(p);
        const base = Math.floor(pos);
        const frac = pos - base;
        const dig = (n: number) => ((n % 10) + 10) % 10;
        const ve = mismo ? 1 : cl(avance(t, arranca, 0.12));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              position: "relative",
              width: `${COLUMNA}em`,
              height: `${ALTO}em`,
              overflow: "hidden",
              opacity: ve,
              maskImage: "linear-gradient(to bottom, transparent 0%, #000 9%, #000 91%, transparent 100%)",
            }}
          >
            {frac < 0.001 ? (
              <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center" }}>{dig(base)}</span>
            ) : (
              <>
                <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", transform: `translateY(${(-frac * ALTO).toFixed(3)}em)` }}>{dig(base)}</span>
                <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", transform: `translateY(${((1 - frac) * ALTO).toFixed(3)}em)` }}>{dig(base + 1)}</span>
              </>
            )}
          </span>
        );
      })}
    </span>
  );
};
