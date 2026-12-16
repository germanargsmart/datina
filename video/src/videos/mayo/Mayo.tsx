// "¿Dónde está el pueblo?", 25 de mayo de 1810 en primera persona. Los clips son de Seedance y el sonido se
// mezcla aparte (capturas/revolucion-de-mayo/v2/mezclar.py): acá van la imagen y los nombres escritos a pluma.
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PinyonScript";
import linea from "./linea.json";

const pluma = loadFont("normal", { subsets: ["latin"], weights: ["400"] }).fontFamily;
const TINTA = "#FFF7E6";
const SOMBRA = "0 2px 5px rgba(0,0,0,.75), 0 0 34px rgba(0,0,0,.65)";

type Firma = {
  desde: number;
  hasta: number;
  x: number;
  y: number;
  tam: number;
  texto: string;
  arriba?: string;
  abajo?: string;
  centro?: boolean;
  rubrica?: number; // ancho del trazo final
  fondo?: boolean; // una sombra detrás, cuando el título cae sobre algo claro
  escribe?: number; // segundos que tarda la pluma
};

export const FIRMAS: Firma[] = [
  { desde: 0.25, hasta: 4.0, x: 505, y: 735, tam: 190, texto: "25 de mayo|de 1810", centro: true, escribe: 1.7, rubrica: 520 },
  { desde: 4.45, hasta: 8.0, x: 110, y: 985, tam: 190, texto: "French", arriba: "Domingo", rubrica: 330, escribe: 0.8 },
  { desde: 5.45, hasta: 8.0, x: 485, y: 1240, tam: 190, texto: "Beruti", arriba: "Antonio", rubrica: 400, escribe: 0.8 },
  { desde: 11.65, hasta: 13.65, x: 505, y: 1110, tam: 200, texto: "Leiva", arriba: "Julián de", abajo: "síndico del Cabildo", centro: true, rubrica: 440, escribe: 0.8 },
  { desde: 13.8, hasta: 15.6, x: 505, y: 1040, tam: 190, texto: "¿Dónde está|el pueblo?", centro: true, fondo: true, escribe: 0.75 },
  { desde: 29.1, hasta: 31.05, x: 430, y: 790, tam: 190, texto: "Saavedra", arriba: "Cornelio", abajo: "presidente", centro: true, rubrica: 560, escribe: 0.8 },
  { desde: 31.8, hasta: 35.0, x: 110, y: 1210, tam: 150, texto: "Belgrano", arriba: "Manuel", rubrica: 380, escribe: 0.6 },
  { desde: 32.55, hasta: 35.0, x: 330, y: 960, tam: 150, texto: "Castelli", arriba: "Juan José", rubrica: 340, escribe: 0.6 },
  { desde: 33.25, hasta: 35.0, x: 570, y: 710, tam: 145, texto: "Moreno", arriba: "Mariano", rubrica: 310, escribe: 0.6 },
  { desde: 38.1, hasta: 40.9, x: 530, y: 960, tam: 200, texto: "Estaba ahí.", centro: true, rubrica: 600, escribe: 0.8 },
];

const chica: React.CSSProperties = {
  fontFamily: "RobotoFlexMayo",
  fontSize: 40,
  fontWeight: 520,
  letterSpacing: "0.06em",
  lineHeight: 1,
  textShadow: SOMBRA,
};

const Escrita: React.FC<{ f: Firma }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const s = useCurrentFrame() / fps; // la secuencia arranca con la firma
  const dura = f.hasta - f.desde;
  const e = f.escribe ?? 0.8;
const lineas = f.texto.split("|"); // cada renglón se escribe cuando termina el anterior
  const parte = e / lineas.length;
  const avance = (i: number) => interpolate(s, [i * parte, (i + 1) * parte], [-8, 108], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.1, 0.45, 1) });
  const r = interpolate(s, [e * 0.85, e * 0.85 + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const c = interpolate(s, [e * 0.5, e * 0.5 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sale = interpolate(s, [dura - 0.25, dura], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mascara = (p: number) => `linear-gradient(97deg, #000 ${p}%, transparent ${p + 7}%)`;
  const w = f.rubrica ?? 0;
  return (
    <div
      style={{
        position: "absolute", left: f.x, top: f.y, color: TINTA, opacity: sale, whiteSpace: "nowrap",
        transform: f.centro ? "translateX(-50%)" : undefined, textAlign: f.centro ? "center" : "left",
      }}
    >
      {f.fondo ? <div style={{ position: "absolute", inset: "-150px -190px", opacity: c, background: "radial-gradient(closest-side, rgba(0,0,0,.72), rgba(0,0,0,.6) 45%, transparent)" }} /> : null}
      {f.arriba ? <div style={{ ...chica, opacity: c, marginBottom: -f.tam * 0.05, marginLeft: f.centro ? 0 : 14 }}>{f.arriba}</div> : null}
      {/* el relleno deja lugar a los rulos de las mayúsculas, que la máscara cortaría */}
      {lineas.map((t, i) => (
        <div key={t} style={{ position: "relative", padding: "20px 90px", margin: `-20px -90px ${i < lineas.length - 1 ? -20 - f.tam * 0.18 : -20}px`, WebkitMaskImage: mascara(avance(i)), maskImage: mascara(avance(i)) }}>
          <div style={{ fontFamily: pluma, fontSize: f.tam, lineHeight: 1.18, textShadow: SOMBRA, WebkitTextStroke: `1.6px ${TINTA}` }}>{t}</div>
        </div>
      ))}
      {w ? (
        <svg width={w} height={46} viewBox="0 0 600 46" preserveAspectRatio="none" style={{ display: "block", margin: f.centro ? "-6px auto 0" : "-10px 0 0", overflow: "visible", filter: "drop-shadow(0 2px 4px rgba(0,0,0,.8))" }}>
          <path
            d="M 596 8 C 430 2, 180 10, 20 26 C -10 30, 30 40, 90 30 C 220 12, 380 16, 520 34"
            fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r} opacity={r > 0 ? 1 : 0}
          />
        </svg>
      ) : null}
      {f.abajo ? <div style={{ ...chica, opacity: r, marginTop: 14 }}>{f.abajo}</div> : null}
    </div>
  );
};

// con soloTitulos salen los nombres sobre fondo transparente: ffmpeg los pone sobre los clips, mucho más rápido
export const Mayo: React.FC<{ soloTitulos?: boolean }> = ({ soloTitulos }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const s = frame / fps;
  const cuadro = (t: number) => Math.round(t * fps);
  const negro = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: soloTitulos ? undefined : "#000" }}>
      <style>{`@font-face{font-family:RobotoFlexMayo;src:url(${staticFile("fuentes/roboto-flex-latin.woff2")}) format("woff2");font-weight:100 1000}`}</style>
      {(soloTitulos ? [] : linea.escenas).map((e) => (
        <Sequence key={e.clip} from={cuadro(e.desde)} durationInFrames={cuadro(e.hasta) - cuadro(e.desde)}>
          <OffthreadVideo muted src={staticFile(`clips/${e.clip}.mp4`)} trimBefore={cuadro(e.entra)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.42) 100%)" }} />
      {FIRMAS.map((f) => (
        <Sequence key={f.texto} from={cuadro(f.desde)} durationInFrames={cuadro(f.hasta) - cuadro(f.desde)}>
          <Escrita f={f} />
        </Sequence>
      ))}
      <div style={{ ...chica, position: "absolute", left: 100, top: 262, fontSize: 30, color: TINTA, opacity: interpolate(s, [0.4, 0.8, 3.7, 4.1], [0, 0.95, 0.95, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }) }}>
        Recreación hecha con IA
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};
