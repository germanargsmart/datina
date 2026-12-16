// El cierre de todos los videos: el sol, DATINA y datina.com.ar en blanco, sin nada más escrito. La voz dice "Estos y otros datos, encontralos
// en la página de datina.com.ar" (CIERRE, en scripts/guion-comun.mjs) y esa frase NO se escribe. El autor, 26 de diciembre de 2026: "sacá esa
// portada con las leyendas negras de las reglas y que para todos los videos del futuro solo quede datina y datina.com.ar en blanco".
//   const FIN = momentosCierreSitio(cue);                       // cuándo dice la voz cada parte
//   export const DURACION = duracionCierreSitio(VOZ, FIN);      // frena si el final queda corto
//   <CierreSitio momentos={FIN} />
import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { CierreSol } from "../../estilo/datina";
import type { VozEditada } from "../natalidad40/tiempos";
import { enOrden } from "../otros-datos/voz";
import { duracionReel, VELOCIDAD_CIERRE } from "./sistema";

export const SITIO = "datina.com.ar";
export const FRASE_CIERRE = `Estos y otros datos, encontralos en la página de ${SITIO}.`;
const LECTURA = 36; // 1,2 s
const ESCRITA = Math.ceil(100 / VELOCIDAD_CIERRE); // cuándo termina de aparecer la dirección en CierreSol

export type MomentosCierre = { desde: number; encontralos: number; sitio: number };
export const momentosCierreSitio = (cue: (id: string, palabra: string, vez?: number) => number, id = "datina"): MomentosCierre => {
  const m = { desde: cue(id, "Estos"), encontralos: cue(id, "encontralos"), sitio: cue(id, SITIO) };
  enOrden([m.desde, m.encontralos, m.sitio]);
  return m;
};
export const duracionCierreSitio = (voz: VozEditada, m: MomentosCierre) => {
  const duracion = duracionReel(voz, m.desde);
  if (duracion - (m.desde + ESCRITA) < LECTURA) throw new Error("La dirección no se ve entera 1,2 s antes del final");
  return duracion;
};

export const CierreSitio: React.FC<{ momentos: MomentosCierre }> = ({ momentos: m }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Sequence from={m.desde} durationInFrames={Math.max(1, durationInFrames - m.desde)} layout="none">
      <CierreSol velocidad={VELOCIDAD_CIERRE} />
    </Sequence>
  );
};
