// El reel corto del empleo en blanco: una sola ruta y una cámara que viaja por ella de escena en escena (../empleo-en-blanco/viaje.ts)
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import { camara, dato, tic } from "../comercio/piezas";
import { CREMA, Firma, Reloj } from "../comercio-afiches/materiales";
import { Ruta } from "../empleo-en-blanco/luces";
import { SALE, viaje } from "../empleo-en-blanco/viaje";
import type { Efecto } from "../otros-datos/voz";
import { CierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel } from "../pbi-reels/sistema";
import * as S from "./escenas";
import { ARCHIVO_VOZ, C, E, ESCENAS, FIN, hastaDe, type IdEscena, M, VOZ } from "./tiempos";

const ESCENA: Record<IdEscena, React.FC> = {
  techo: S.Techo, seis: S.Seis, poblacion: S.Poblacion, lugar: S.Lugar, desempleo: S.Desempleo, respuesta: S.Respuesta, sumaron: S.Sumaron, mapa: S.Mapa, cien: S.Cien, catorce: S.Catorce, pregunta: S.Pregunta,
};
const { camaraEn, viajes } = viaje(ESCENAS, C, hastaDe, S.CAMARA);
const EFECTOS: Efecto[] = [
  ...viajes.map((id) => camara(C[id] - SALE, 0.2)), camara(FIN.desde - 10, 0.22),
  dato(M.choco, 0.32), dato(E.seis.millones, 0.3), tic(E.seis.a2012, 0.24), tic(E.lugar.fin, 0.26), dato(E.desempleo.p83, 0.28), tic(E.desempleo.p83 + 20, 0.26),
  dato(E.respuesta.otro, 0.26), tic(E.sumaron.publico, 0.26), dato(E.sumaron.p66, 0.3), dato(E.mapa.partido, 0.26), tic(E.cien.n48, 0.28), tic(E.cien.n25, 0.28), tic(E.cien.n27, 0.28),
  ...[2, 6, 10, 14].map((d) => tic(E.catorce.a2012 + d, 0.2)), dato(E.catorce.catorce, 0.28), dato(E.pregunta.contratar, 0.28),
];
export const Reel: React.FC<{ musica?: IdMusica | null; soloSonido?: boolean }> = ({ musica = "temptingSecrets", soloSonido }) => {
  const f = useCurrentFrame(), Esc = ESCENA[ESCENAS.filter((e) => f >= C[e]).at(-1)!];
  const sonido = <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica={musica} efectos={EFECTOS} />;
  if (soloSonido) return sonido;
  return (
    <AbsoluteFill style={{ backgroundColor: "#070b2c" }}>
      {f < FIN.desde + 34 ? (
        <Reloj.Provider value={f}>
          <Ruta c={camaraEn(f)} f={f} />
          <Esc />
          <Firma color={CREMA} />
        </Reloj.Provider>
      ) : null}
      <CierreSitio momentos={FIN} />
      {sonido}
    </AbsoluteFill>
  );
};
export const marcas = { escenas: ESCENAS.map((e) => C[e]), cierre: FIN.desde };
