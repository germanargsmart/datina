// El reel entero: una sola ruta y una cámara que viaja por ella de escena en escena, con las luces de la foto en movimiento.
// Los tiempos y el control de lectura: tiempos.ts. Las escenas: luces.tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import { camara, dato, tic } from "../comercio/piezas";
import { CREMA, Firma, Reloj } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { CierreSitio } from "../pbi-reels/cierre-sitio";
import { SonidoReel } from "../pbi-reels/sistema";
import * as L from "./luces";
import { ARCHIVO_VOZ, C, E, ESCENAS, FIN, hastaDe, type IdEscena, M, VOZ } from "./tiempos";
import { SALE, viaje } from "./viaje";

const ESCENA: Record<IdEscena, React.FC> = {
  crisis: L.Crisis, silencio: L.Silencio, portada: L.Portada, lleva: L.Lleva, todo: L.Todo, freno: L.Freno, mismos: L.Mismos, poblacion: L.Poblacion, donde: L.Donde, otros: L.Otros, cien: L.Cien,
  desempleo: L.Desempleo, catorce: L.Catorce, pregunta: L.Pregunta,
};
const { camaraEn, viajes } = viaje(ESCENAS, C, hastaDe, L.CAMARA);
const EFECTOS: Efecto[] = [
  ...viajes.map((id) => camara(C[id] - SALE, 0.2)), camara(FIN.desde - 10, 0.22),
  dato(E.portada.noCrece, 0.28), ...[2, 6, 10, 14].map((d) => tic(E.lleva.a2012 + d, 0.2)), dato(E.lleva.catorce, 0.28),
  tic(M.cayo, 0.24), tic(M.volvio, 0.24), tic(M.hasta + 12, 0.24), dato(E.freno.freno, 0.26), tic(E.freno.techo, 0.24),
  dato(E.mismos.millones, 0.3), tic(E.mismos.a2012, 0.26), tic(E.otros.p29, 0.28), dato(E.otros.p46, 0.3),
  tic(E.cien.n48, 0.28), tic(E.cien.n25, 0.28), tic(E.cien.n27, 0.28), dato(E.desempleo.p83, 0.28), tic(E.desempleo.p83 + 22, 0.26), dato(E.catorce.casi, 0.28), dato(E.pregunta.freno, 0.28),
];
export const Reel: React.FC<{ musica?: IdMusica | null; soloSonido?: boolean }> = ({ musica = "temptingSecrets", soloSonido }) => {
  const f = useCurrentFrame(), id = ESCENAS.filter((e) => f >= C[e]).at(-1)!, Esc = ESCENA[id];
  const sonido = <SonidoReel voz={ARCHIVO_VOZ} tiempos={VOZ} musica={musica} efectos={EFECTOS} />;
  if (soloSonido) return sonido;
  return (
    <AbsoluteFill style={{ backgroundColor: "#070b2c" }}>
      {f < FIN.desde + 34 ? (
        <Reloj.Provider value={f}>
          <L.Ruta c={camaraEn(f)} f={f} />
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
