// Prueba de las piezas del motor v2 (video/prompts/motor-v2.md, prompt A): papel que hierve, trazos a mano, cámara
// con foco y acercamiento lento, y firma y fuente dentro de la zona segura. No se publica: sirve para mirarlas en el
// Studio y en la hoja de contacto. Las cifras son de muestra y no se muestran como dato.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CamaraEditorial } from "../../estilo/camara";
import { DATINA, FirmaDatina, robotoFlex, robotoMono } from "../../estilo/datina";
import { Cuadricula, Papel, TexturaPapelViva } from "../../estilo/papel";
import { variacion } from "../../estilo/textos";
import { TrazoMarcador } from "../../estilo/trazos";
import { cajaFuente, contenidoSeguro } from "../../estilo/zonas";

export const DURACION_PIEZAS_V2 = 120;

export const PiezasV2: React.FC<{ textura: boolean }> = ({ textura }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const zona = contenidoSeguro(W, H);
  const tam = 0.11 * L;
  const x = zona.x + 0.04 * L;
  const y1 = zona.y + 0.12 * L;
  const y2 = y1 + 1.6 * tam;
  const y3 = y2 + 1.6 * tam;
  const linea = (y: number, texto: string, color: string = DATINA.tinta) => (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: robotoFlex, fontWeight: 800, fontSize: tam, lineHeight: 1, color }}>
      {texto}
    </div>
  );
  return (
    <AbsoluteFill>
      <Papel />
      {textura ? <TexturaPapelViva semitono /> : null}
      <Cuadricula W={W} H={H} />
      <CamaraEditorial acercamiento={{ modo: "ritmo", desde: 0 }} foco={{ x: W / 2, y: y3, zoom: 1.15, desde: 80, duracion: 18 }} vaiven={0.003}>
        {/* el marcador en sol va debajo del texto */}
        <TrazoMarcador tipo="subrayado" marcador color="sol" x={x} y={y1} ancho={5.4 * tam} alto={0.5 * tam} desde={6} semilla={3} />
        {linea(y1, "Marcador")}
        {linea(y2, "Recuadro")}
        <TrazoMarcador tipo="recuadro" x={x} y={y2} ancho={4.9 * tam} alto={tam} desde={24} semilla={5} hierve />
        {linea(y3, variacion(-46.8), DATINA.celesteFuerte)}
        <TrazoMarcador tipo="tachado" x={x} y={y3} ancho={3.6 * tam} alto={tam} desde={44} color="sol" semilla={7} />
        <TrazoMarcador tipo="circulo" x={x + 4.2 * tam} y={y3} ancho={1.2 * tam} alto={tam} desde={58} semilla={9} hierve />
      </CamaraEditorial>
      <div style={{ position: "absolute", ...cajaFuente(W, H, { zonaSegura: true }), fontFamily: robotoMono, fontSize: 0.021 * L, color: DATINA.tinta, opacity: 0.7 }}>
        Fuente: prueba de piezas, sin datos.
      </div>
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
