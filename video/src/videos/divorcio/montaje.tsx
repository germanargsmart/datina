// Lo que comparten los dos reels sobre separaciones: las escenas en su orden, el cierre, el sonido y los controles.
// Los separados ya tienen voz. Los hijos van con tiempos de borrador (scripts/guion-voz-divorcio-chicos.mjs) y `voz` en null.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import { Reloj, TINTA } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import type { Efecto } from "../otros-datos/voz";
import { CierreSitio, type MomentosCierre } from "../pbi-reels/cierre-sitio";
import { SonidoReel } from "../pbi-reels/sistema";
import { asienta, temblor } from "./piezas";

export const papel = (desde: number, volumen = 0.3): Efecto => ({ archivo: "papel", desde, volumen });
// Cada escena: cuándo empieza y qué se ve. En orden, y la última termina con el cierre
export type EscenaReel = [number, React.FC];
// Cada rótulo se ve entero 1,2 s antes de su corte: [nombre, cuándo está entero, cuándo se va]
export const controlarLectura = (rotulos: [string, number, number][]) => {
  const cortos = rotulos.filter(([, a, b]) => b - a < 36).map(([n, a, b]) => `${n}: ${b - a}`);
  if (cortos.length) throw new Error(`Se ven enteros menos de 36 cuadros: ${cortos.join(", ")}`);
};
export const Montaje: React.FC<{ escenas: EscenaReel[]; golpes: [number, number][]; fin: MomentosCierre; voz: string | null; tiempos: VozEditada; musica: IdMusica; efectos: Efecto[]; guias?: boolean }> = ({ escenas, golpes, fin, voz, tiempos, musica, efectos, guias }) => {
  const f = useCurrentFrame();
  const [desde, Esc] = escenas.filter(([en]) => f >= en).at(-1)!;
  // mientras tiembla va un pelo más grande, para que no asome el fondo en los bordes
  const tiembla = temblor(f, golpes);
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      {f < fin.desde + 30 ? (
        <Reloj.Provider value={f}>
          <AbsoluteFill style={{ transform: `${tiembla} scale(${asienta(f, desde) * (tiembla ? 1.022 : 1)})` }}><Esc /></AbsoluteFill>
        </Reloj.Provider>
      ) : null}
      <CierreSitio momentos={fin} />
      <SonidoReel voz={voz} tiempos={tiempos} musica={musica} efectos={efectos} />
      {guias ? <div style={{ position: "absolute", left: 64, right: 170, top: 200, bottom: 320, border: "4px dashed #c8102e" }} /> : null}
    </AbsoluteFill>
  );
};
