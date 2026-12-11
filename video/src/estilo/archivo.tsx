// Recorte de una imagen de archivo (grabado, mapa viejo, foto de época) como un papel pegado sobre la escena:
// pasada a tinta o a duotono celeste o sol, con borde rasgado, sombra, una rotación fija y el crédito al pie.
// El original no se toca: todo el tratamiento es del código (06-imagenes.md). Solo imágenes del registro de
// licencias.ts (decisión del autor del 11 de diciembre de 2026: el archivo es una opción de cada video).
import React from "react";
import { Img, random, staticFile, useVideoConfig } from "remotion";
import { DATINA, robotoMono } from "./datina";
import { credito, IMAGENES, type IdImagen, type Imagen } from "./licencias";
import { PAPEL } from "./papel";

export type Tratamiento = "tinta" | "celeste" | "sol";

// Color de las sombras de cada tratamiento. Las luces van al papel.
const OSCURO: Record<Tratamiento, string> = { tinta: DATINA.tinta, celeste: DATINA.celesteFuerte, sol: DATINA.solFuerte };

const canal = (hex: string, i: number) => (parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255).toFixed(3);

// Borde rasgado en los cuatro lados, siempre igual para la misma semilla.
const borde = (semilla: string) => {
  const pts: string[] = [];
  const n = 24;
  const d = (i: number, lado: string) => (random(`${semilla}-${lado}-${i}`) * 1.8).toFixed(2);
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${d(i, "arriba")}%`);
  for (let i = 0; i <= n; i++) pts.push(`${100 - Number(d(i, "derecha"))}% ${((i / n) * 100).toFixed(2)}%`);
  for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${100 - Number(d(i, "abajo"))}%`);
  for (let i = n; i >= 0; i--) pts.push(`${d(i, "izquierda")}% ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(", ")})`;
};

export const RecorteArchivo: React.FC<{
  id: IdImagen;
  ancho: number; // px del cuadro
  tratamiento?: Tratamiento;
  rotacion?: number; // grados; sin valor, entre −2,5 y 2,5 según el id
  conCredito?: boolean;
  style?: React.CSSProperties; // para ubicarlo (position, left, top...)
}> = ({ id, ancho, tratamiento = "tinta", rotacion, conCredito = true, style }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const imagen: Imagen = (IMAGENES as Record<string, Imagen>)[id as string];
  const giro = rotacion ?? (random(`${String(id)}-giro`) - 0.5) * 5;
  const filtro = `archivo-${String(id)}-${tratamiento}`;
  const o = OSCURO[tratamiento];
  const tabla = (i: number) => `${canal(o, i)} ${canal(PAPEL, i)}`;
  return (
    <div style={{ width: ancho, rotate: `${giro}deg`, ...style }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={filtro} colorInterpolationFilters="sRGB">
          {/* a gris, un poco más de contraste y después cada gris entre el color oscuro y el papel */}
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={1.12} intercept={-0.06} />
            <feFuncG type="linear" slope={1.12} intercept={-0.06} />
            <feFuncB type="linear" slope={1.12} intercept={-0.06} />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="table" tableValues={tabla(0)} />
            <feFuncG type="table" tableValues={tabla(1)} />
            <feFuncB type="table" tableValues={tabla(2)} />
          </feComponentTransfer>
        </filter>
      </svg>
      {/* la sombra afuera y el recorte adentro: si fueran en la misma capa, el recorte cortaría la sombra */}
      <div style={{ filter: `drop-shadow(${0.004 * L}px ${0.008 * L}px ${0.01 * L}px rgba(0,0,0,0.28))` }}>
        <div style={{ clipPath: borde(String(id)), backgroundColor: PAPEL, padding: 0.012 * L }}>
          <Img src={staticFile(`imagenes/${imagen.archivo}`)} style={{ width: "100%", display: "block", filter: `url(#${filtro})` }} />
        </div>
      </div>
      {conCredito ? (
        <div style={{ marginTop: 0.008 * L, fontFamily: robotoMono, fontSize: 0.016 * L, lineHeight: 1.3, color: DATINA.tinta, opacity: 0.7 }}>
          {credito(imagen)}
        </div>
      ) : null}
    </div>
  );
};
