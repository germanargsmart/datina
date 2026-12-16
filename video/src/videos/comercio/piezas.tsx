// Lo que comparten los dos reels de comercio exterior (19 de diciembre de 2026): "¿Qué vendemos los argentinos al mundo?"
// (../exportaciones-reel) y "¿Quién nos compra y qué se lleva?" (../compradores-reel). Fondos de color, firma, fuente y
// títulos que se escriben con la voz, copiados de ../voto-reel/ReelVoto.tsx, que no los exporta. El sistema visual es el de
// ../pbi-reels/sistema.tsx, sin tocarlo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { LogoDatina } from "../../estilo/datina";
import { SolDeMayo } from "../../estilo/sol";
import type { Efecto } from "../otros-datos/voz";
import { Entra, letra, REEL, Resalte, sale, suave, tramo, useReel } from "../pbi-reels/sistema";

export const CX = 487; // el medio de la zona segura

export const Lienzo: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", ...style }}>
    {children}
  </svg>
);
export const Panel: React.FC<{ y?: number; h?: number; color: string }> = ({ y = 0, h = 1920, color }) => {
  const { u } = useReel();
  return <div style={{ position: "absolute", left: 0, top: y * u, width: "100%", height: h * u, backgroundColor: color }} />;
};
// Una trama de puntos muy tenue sobre todos los colores, la del fondo de los reels
export const Trama: React.FC = () => (
  <Lienzo>
    <defs>
      <pattern id="comercio-trama" width={30} height={30} patternUnits="userSpaceOnUse">
        <circle cx={15} cy={15} r={1.5} fill={REEL.tinta} opacity={0.1} />
      </pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#comercio-trama)" />
  </Lienzo>
);
export const Firma: React.FC<{ color: string }> = ({ color }) => {
  const { u, izq, arriba, t } = useReel();
  return (
    <div style={{ position: "absolute", left: izq - 8 * u, top: arriba - 6 * u, display: "flex", alignItems: "center", gap: 6 * u }}>
      <SolDeMayo t={t} tamano={70 * u} />
      <LogoDatina alto={48 * u} color={color} />
    </div>
  );
};
export const Fuente: React.FC<{ f: number; desde: number; texto: string; color?: string; caja?: boolean }> = ({ f, desde, texto, color = REEL.tinta, caja }) => {
  const { u, izq, ancho, abajo, H } = useReel();
  return (
    <div style={{ position: "absolute", left: izq, width: ancho, bottom: H - abajo, opacity: tramo(f, desde, 8), ...letra(27 * u, 650), color }}>
      {/* sobre un mapa, en una etiqueta para que se lea */}
      <span style={caja ? { display: "inline-block", backgroundColor: REEL.papel, color: REEL.tinta, padding: `${5 * u}px ${12 * u}px`, borderRadius: 8 * u } : undefined}>Fuente: {texto}</span>
    </div>
  );
};
export const Sobrelinea: React.FC<{ f: number; desde: number; color?: string; children: React.ReactNode }> = ({ f, desde, color = REEL.tinta, children }) => {
  const { u, izq, ancho, arriba } = useReel();
  return (
    <Entra f={f} desde={desde} duracion={8} sube={14 * u} style={{ position: "absolute", left: izq, top: arriba + 76 * u, width: ancho }}>
      <div style={{ ...letra(31 * u, 750), color, letterSpacing: "0.06em", textTransform: "uppercase" }}>{children}</div>
    </Entra>
  );
};

export type PalabraTitulo = { texto: string; desde: number; resalte?: boolean };
// Un título que se escribe con la voz: cada palabra entra en su cuadro. Las de `resalte` van pasadas por el marcador
export const TituloConVoz: React.FC<{ f: number; palabras: PalabraTitulo[]; tamano?: number; color?: string; top?: number }> = ({ f, palabras, tamano = 82, color = REEL.tinta, top = 334 }) => {
  const { u, izq, ancho } = useReel();
  const grupos: PalabraTitulo[][] = [];
  for (const p of palabras) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && p.resalte && ultimo[0].resalte) ultimo.push(p);
    else grupos.push([p]);
  }
  const palabra = (p: PalabraTitulo) => {
    const k = tramo(f, p.desde, 5, sale);
    return (
      <span key={`${p.texto}-${p.desde}`} style={{ display: "inline-block", opacity: k, translate: `0px ${(1 - k) * 18 * u}px` }}>
        {p.texto}
      </span>
    );
  };
  const separadas = (g: PalabraTitulo[]) => g.flatMap((p, i) => (i ? [" ", palabra(p)] : [palabra(p)]));
  return (
    <div style={{ position: "absolute", left: izq, top: top * u, width: ancho, ...letra(tamano * u, 900, 76), lineHeight: 1, color }}>
      {grupos.map((g, i) => (
        <React.Fragment key={i}>
          {i ? " " : null}
          {g[0].resalte ? (
            <span style={{ color: REEL.tinta }}>
              <Resalte k={tramo(f, g[0].desde - 4, g[g.length - 1].desde - g[0].desde + 7, suave)}>{separadas(g)}</Resalte>
            </span>
          ) : (
            separadas(g)
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// El título de la portada, entero en el cuadro 0
export const TituloPortada: React.FC<{ renglones: { texto: string; resalte?: boolean }[]; tamano?: number }> = ({ renglones, tamano = 118 }) => {
  const { u, izq, ancho } = useReel();
  return (
    <div style={{ position: "absolute", left: izq, top: 316 * u, width: ancho, ...letra(tamano * u, 900, 72), lineHeight: 0.97, textTransform: "uppercase", letterSpacing: "-0.005em" }}>
      {renglones.map((r) => (
        <div key={r.texto} style={{ color: r.resalte ? REEL.tinta : REEL.papel, whiteSpace: "nowrap" }}>
          {r.resalte ? <Resalte k={1}>{r.texto}</Resalte> : r.texto}
        </div>
      ))}
    </div>
  );
};

// Una escena entra como una hoja de color que sube o se corre y tapa a la anterior, sin fundido
export const ENTRA_ESCENA = 8;
export const Hoja: React.FC<{ frame: number; f: number; desde: number; hasta: number; lado?: "abajo" | "derecha"; children: React.ReactNode }> = ({ frame, f, desde, hasta, lado = "abajo", children }) => {
  if (frame < desde || frame >= hasta + ENTRA_ESCENA + 2) return null;
  const falta = (1 - tramo(f, desde, ENTRA_ESCENA, suave)) * 100;
  return <AbsoluteFill style={{ clipPath: lado === "abajo" ? `inset(${falta}% 0 0 0)` : `inset(0 0 0 ${falta}%)` }}>{children}</AbsoluteFill>;
};

export const dato = (desde: number, volumen = 0.3): Efecto => ({ archivo: "caja-dato", desde, volumen });
export const tic = (desde: number, volumen = 0.22): Efecto => ({ archivo: "tick-dato", desde, volumen });
export const camara = (desde: number, volumen = 0.24): Efecto => ({ archivo: "whoosh-camara", desde, volumen });
