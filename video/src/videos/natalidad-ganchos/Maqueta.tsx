// Maqueta en cuadro fijo (15 de diciembre de 2026) de dos pedidos del autor para el video de natalidad con ganchos:
// "nubes medias de tipo collage" sobre el satélite y "alguna flecha de baja que llame la atención". Se dibujan encima
// de un cuadro de NatalidadPreguntas (el video que eligió), sin tocarlo. Las nubes son papel recortado propio (como
// PapelRasgado del petróleo): sin imágenes de afuera. No es el video: es para elegir antes de grabar la voz nueva.
import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { SOL } from "../../estilo/sol";
import { marcasNatalidadPreguntas, NatalidadPreguntas } from "../natalidad-preguntas/NatalidadPreguntas";
import { Flecha, NUBES_MAQUETA as NUBES, NubeCollage } from "./piezas";

export const MaquetaNubesFlecha: React.FC<{ flecha: "curva" | "recta" }> = ({ flecha }) => {
  const [W, H] = [1080, 1920];
  return (
    <AbsoluteFill>
      <Freeze frame={340}>
        <NatalidadPreguntas musica="tangoDeManzana" marcas={marcasNatalidadPreguntas} />
      </Freeze>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {NUBES.map((n) => (
          <NubeCollage key={n.id} {...n} />
        ))}
        {flecha === "curva" ? (
          // del final de la barra de 2014 al final de la de 2024: la caída dibujada sobre las barras
          <Flecha d="M 952 1224 C 990 1268, 900 1332, 800 1330" punta={[800, 1330]} angulo={Math.PI} H={H} color={SOL.borde} />
        ) : (
          // una flecha recta hacia abajo, al costado de las cifras, de 2014 a la caja
          <Flecha d="M 930 1150 L 930 1500" punta={[930, 1500]} angulo={Math.PI / 2} H={H} color={SOL.borde} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
