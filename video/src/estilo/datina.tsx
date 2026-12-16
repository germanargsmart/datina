// Identidad de Datina en los videos (video/REGLAS.md, "Identidad"): colores, logo, firma fija y cierre.
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { enPoses } from "./reloj";
import { SolDeMayo } from "./sol";
import { lugarFirma } from "./zonas";

// Las mismas letras que sirve el sitio (scripts/fuentes/web/, copiadas a public/fuentes/), variables en peso.
export const robotoFlex = "Datina Roboto Flex";
export const robotoMono = "Datina Roboto Mono";
loadFont({ family: robotoFlex, url: staticFile("fuentes/roboto-flex-latin.woff2"), weight: "100 1000" });
loadFont({ family: robotoMono, url: staticFile("fuentes/roboto-mono-latin.woff2"), weight: "100 700" });

// Los mismos valores que :root en scripts/datina.css.
export const DATINA = {
  celeste: "#74acdf",
  celesteFuerte: "#2c74b5",
  celesteSuave: "#dcebf8",
  sol: "#f6b40e",
  solFuerte: "#b27a00",
  azul: "#2c74b5",
  tinta: "#18212b",
  rojo: "#c8102e",
  rojoOscuro: "#8a1422",
};

const formato = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
// Pesos sin decimales, redondeo a la unidad (mitad hacia arriba para valores positivos).
export const pesos = (valor: number) => `$${formato.format(Math.round(valor))}`;

// "DATINA" con el gorro sobre la I, como .marca en datina.css. `alto` es el cuerpo de la letra en px.
export const LogoDatina: React.FC<{ alto: number; color: string; gorroEnColor?: boolean }> = ({
  alto,
  color,
  gorroEnColor = true,
}) => (
  <span
    style={{
      fontFamily: robotoFlex,
      fontWeight: 500,
      fontSize: alto,
      lineHeight: 1,
      letterSpacing: "0.01em",
      textTransform: "uppercase",
      // la marca del sitio es angosta: "wdth" 25 y "opsz" 144, como .barra .marca y .pie-sitio .marca (pedido del autor
      // del 12 de diciembre de 2026: en los videos salía con el ancho normal)
      fontVariationSettings: '"wdth" 25, "opsz" 144',
      color,
      whiteSpace: "nowrap",
      display: "inline-block",
    }}
  >
    Dat
    <span style={{ position: "relative", display: "inline-block" }}>
      i
      <svg
        viewBox="0 0 40 40"
        style={{
          position: "absolute",
          left: "50%",
          bottom: "0.72em",
          width: "0.44em",
          height: "0.44em",
          overflow: "visible",
          translate: "-50% 0",
          rotate: "-8deg",
          transformOrigin: "50% 100%",
        }}
      >
        <path
          fill={gorroEnColor ? DATINA.rojo : color}
          d="M8.5,33 C7.6,23.5 9.6,14.6 16,8.6 C21.2,3.8 29.4,2.8 34.6,6.8 C38.2,9.6 38,14.8 34.6,16.6 C32.2,17.9 29.6,16.8 28.6,14.6 C27.9,13.1 26.4,12.3 24.8,12.8 C29.4,17.4 31.6,24.4 31.6,33 Z"
        />
        {gorroEnColor ? (
          <path d="M13.2,27 C13,20.6 14.8,15.2 18.6,11.4" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={1.6} strokeLinecap="round" />
        ) : null}
        <path
          fill={gorroEnColor ? DATINA.rojoOscuro : color}
          d="M6.4,31.2 Q20,29.4 33.6,31.2 L33.6,36.6 Q20,38.4 6.4,36.6 Z"
        />
      </svg>
    </span>
    na
  </span>
);

// Firma fija arriba a la derecha durante todo el video. Con `zonaSegura`, en vertical va en la esquina de la zona segura
// (zonas.tsx), donde no la tapan los botones de Reels ni de TikTok (decisión del autor del 11 de diciembre de 2026). Va
// apagado en los videos hechos antes de esa fecha, cuyos titulares llegan hasta arriba: el sol del sitio en su color, girando y pestañeando
// (sin cara se perdería en un tamaño tan chico, pero se ve), y "DATINA" con su gorro, en gris al 70%.
// Medidas con el lado corto (L), así no cambia de tamaño entre horizontal y vertical.
export const FirmaDatina: React.FC<{ color?: string; zonaSegura?: boolean }> = ({ color = "#7d7b72", zonaSegura = false }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const t = enPoses(frame, fps) / fps;
  return (
    <div style={{ position: "absolute", ...lugarFirma(W, H, zonaSegura), display: "flex", alignItems: "center", gap: 0.008 * L }}>
      <SolDeMayo t={t} tamano={0.085 * L} />
      <span style={{ opacity: 0.7 }}>
        <LogoDatina alto={0.036 * L} color={color} />
      </span>
    </div>
  );
};

// Cierre con el sol: un Sol de Mayo gigante, más grande que el cuadro, se cierra de afuera hacia adentro como un
// iris (los rayos entran desde los bordes y el disco se achica dejando ver la escena de abajo), le aparece la cara,
// guiña un ojo y debajo sale el logo. Se pone ENCIMA de la última escena, que sigue debajo. Dura 150 cuadros a 30.
export const DURACION_CIERRE_SOL = 150;
// `velocidad` lo acelera sin cambiar las poses por segundo: a 1,5 dura 100 cuadros (el video de natalidad de 40 s).
// `sinDireccion`: sin el "datina.com.ar" chico debajo del logo, para el cierre que lo escribe grande (CierreSitio)
export const CierreSol: React.FC<{ fondo?: string; colorLogo?: string; colorTexto?: string; velocidad?: number; sinDireccion?: boolean }> = ({
  fondo = DATINA.celeste,
  colorLogo = "#ffffff",
  colorTexto = "rgba(255,255,255,0.92)",
  velocidad = 1,
  sinDireccion = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const f = enPoses(frame, fps) * velocidad;
  const t = f / fps;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  const cx = W / 2;
  const cy = H * (H > W ? 0.43 : 0.42);
  const tamanoFinal = 0.62 * L; // lado del viewBox del sol al terminar
  const u = tamanoFinal / 200; // px por unidad del sol
  const lejos = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const escalaInicial = (lejos / (30 * u)) * 1.08; // el disco empieza más grande que el cuadro
  const escala = interpolate(f, [0, 42], [escalaInicial, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const radioHueco = 30 * u * escala;
  const disco = interpolate(f, [38, 46], [0, 1], clamp); // el disco se llena de sol
  const caraEscala = interpolate(f, [44, 58], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const caraOpacidad = interpolate(f, [44, 50], [0, 1], clamp);
  const guino = interpolate(f, [70, 74, 82, 87], [0, 1, 1, 0], clamp);
  const sonrisa = interpolate(f, [68, 74, 86, 94], [0, 1, 1, 0.4], clamp);
  const inclinacion = interpolate(f, [68, 74, 86, 94], [0, -7, -7, 0], clamp);
  const giroExtra = interpolate(f, [0, 42], [-120, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const logo = interpolate(f, [90, 100], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lado = tamanoFinal * escala;

  return (
    <AbsoluteFill>
      {/* afuera del iris: el fondo celeste con la ráfaga del sitio; adentro, un hueco que deja ver la escena */}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <mask id="iris-sol">
            <rect width={W} height={H} fill="#fff" />
            <circle cx={cx} cy={cy} r={radioHueco} fill="#000" />
          </mask>
        </defs>
        <rect width={W} height={H} fill={fondo} mask="url(#iris-sol)" />
      </svg>
      {/* el sol: mientras el disco es un hueco solo se ven los rayos, la ráfaga y el borde del disco */}
      <SolDeMayo
        t={t}
        tamano={lado}
        rafaga="#ffffff"
        discoOpacidad={disco}
        cara={caraOpacidad > 0}
        caraEscala={caraEscala}
        caraOpacidad={caraOpacidad}
        guino={guino}
        sonrisa={sonrisa}
        inclinacion={inclinacion}
        giroExtra={giroExtra}
        style={{ position: "absolute", left: cx - lado / 2, top: cy - lado / 2 }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cy + tamanoFinal * 0.5 + 0.02 * L,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0.025 * L,
          opacity: logo,
          translate: `0px ${(1 - logo) * 0.03 * L}px`,
        }}
      >
        <LogoDatina alto={0.15 * L} color={colorLogo} />
        {sinDireccion ? null : <span style={{ fontFamily: robotoMono, fontSize: 0.04 * L, color: colorTexto, letterSpacing: "0.02em" }}>datina.com.ar</span>}
      </div>
    </AbsoluteFill>
  );
};
