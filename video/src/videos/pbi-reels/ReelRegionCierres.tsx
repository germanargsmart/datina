// Elegida: "web". Desde ese día es el cierre de todos los videos nuevos (cierre-sitio.tsx).
// Dos pruebas de cierre del reel de la región (PbiReelRegion), pedidas por el autor el 22 de diciembre de 2026: en lugar de "Más
// datos, en Datina.", la voz dice "Estos y otros datos, encontralos en la página de datina.com.ar" (web) y la misma frase con
// "en el link de mi perfil" (perfil). Hasta ahí, el reel es el aprobado, cuadro por cuadro.
// La voz: la frase nueva, grabada con la voz grave y empalmada en la del reel (scripts/empalmar-cierre-region.py).
// Desde el 26/12/2026 las frases ya no se escriben en el cierre (cierre-sitio.tsx): el video publicado las tenía.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { enOrden, tiemposDeVoz } from "../otros-datos/voz";
import guion from "../../datos/pbi-reel-region-voz.json";
import guionPerfil from "../../datos/pbi-region-cierre-perfil-voz.json";
import tiemposPerfil from "../../datos/pbi-region-cierre-perfil-palabras-final.json";
import guionWeb from "../../datos/pbi-region-cierre-web-voz.json";
import tiemposWeb from "../../datos/pbi-region-cierre-web-palabras-final.json";
import { EFECTOS, Escena, LEEMOS_REGION, marcasReelRegion } from "./ReelRegion";
import { CierreSitio, duracionCierreSitio, FRASE_CIERRE, momentosCierreSitio } from "./cierre-sitio";
import { ENTRA_PEDIDO, SonidoReel } from "./sistema";

type Id = "web" | "perfil";
const PERFIL = "en el link de mi perfil";
const armar = (id: Id, frases: typeof guionWeb.frases, palabras: VozEditada) => {
  const nueva = frases.find((x) => x.id === "datina")!;
  const escrita = id === "perfil" ? FRASE_CIERRE.replace(/\.$/, `, ${PERFIL}.`) : FRASE_CIERRE;
  if (nueva.texto !== escrita) throw new Error(`El cierre "${id}" no muestra lo que dice la voz`);
  const { cue } = tiemposDeVoz([...guion.frases.filter((x) => `${x.parte}.${x.id}` !== "cierre.datina"), nueva], palabras, `el cierre "${id}"`);
  const momentos = momentosCierreSitio(cue, "cierre.datina");
  const { desde, sitio } = momentos;
  const perfil = id === "perfil" ? cue("cierre.datina", "en", 2) : null;
  enOrden([LEEMOS_REGION, desde, sitio, ...(perfil === null ? [] : [perfil])]);
  if (desde - (LEEMOS_REGION + ENTRA_PEDIDO) < 36) throw new Error("El pedido de comentarios no se ve entero 1,2 s antes del cierre del sol");
  const duracion = duracionCierreSitio(palabras, momentos);
  return { archivo: `voz/pbi-region-cierre-${id}-final.wav`, palabras, momentos, perfil, duracion };
};
const CIERRES = {
  web: armar("web", guionWeb.frases, tiemposWeb as VozEditada),
  perfil: armar("perfil", guionPerfil.frases, tiemposPerfil as VozEditada),
};
export const DURACION_CIERRE = { web: CIERRES.web.duracion, perfil: CIERRES.perfil.duracion };
export const marcasCierre: Record<Id, Marcas> = {
  web: { ...marcasReelRegion, cierre: CIERRES.web.momentos.desde },
  perfil: { ...marcasReelRegion, cierre: CIERRES.perfil.momentos.desde },
};

const crear = (id: Id) => {
  const Reel: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
    <AbsoluteFill>
      <Escena cierre={<CierreSitio momentos={CIERRES[id].momentos} />} />
      <SonidoReel voz={CIERRES[id].archivo} tiempos={CIERRES[id].palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
  Reel.displayName = `ReelRegionCierre-${id}`;
  return Reel;
};
export const ReelRegionWeb = crear("web");
export const ReelRegionPerfil = crear("perfil");
