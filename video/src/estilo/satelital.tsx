// Fondo satelital de los mapas (tratamiento "Atlas", pedido del autor del 12/12/2026 con la referencia de Vox Atlas):
// una imagen de la NASA en proyección equirectangular (licencias.ts) reproyectada píxel por píxel con la misma
// proyección de d3 que dibuja las provincias encima, así los límites coinciden siempre. Los límites y los nombres
// salen de la geometría del sitio, nunca de la imagen.
import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import type { GeoProjection } from "d3-geo";
import { IMAGENES, type IdImagen, type Imagen } from "./licencias";

// Lo que cubre la imagen de origen, en grados (oeste y este de −180 a 180, norte y sur de 90 a −90)
export type Limites = { oeste: number; este: number; norte: number; sur: number };

export const LIMITES: Partial<Record<IdImagen, Limites>> = {
  "satelite-argentina": { oeste: -130, este: -10, norte: 12, sur: -80 },
  "satelite-antartida": { oeste: -180, este: 180, norte: -50, sur: -90 },
};

export const FondoSatelital: React.FC<{
  id: IdImagen;
  proyeccion: GeoProjection;
  W: number;
  H: number;
  clave: string; // cambia cuando cambia la proyección (para no recalcular en cada cuadro)
  style?: React.CSSProperties;
}> = ({ id, proyeccion, W, H, clave, style }) => {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [espera] = useState(() => delayRender(`Fondo satelital ${String(id)}`));
  const limites = LIMITES[id];
  if (!limites) throw new Error(`${String(id)} no tiene sus límites en LIMITES (satelital.tsx)`);

  useEffect(() => {
    const imagen: Imagen = (IMAGENES as Record<string, Imagen>)[id as string];
    const img = new Image();
    img.onload = () => {
      const fuente = document.createElement("canvas");
      fuente.width = img.width;
      fuente.height = img.height;
      const cf = fuente.getContext("2d", { willReadFrequently: true });
      const destino = lienzo.current?.getContext("2d");
      if (!cf || !destino) return continueRender(espera);
      cf.drawImage(img, 0, 0);
      const origen = cf.getImageData(0, 0, img.width, img.height).data;
      const salida = destino.createImageData(W, H);
      const pxGrado = img.width / (limites.este - limites.oeste);
      const pyGrado = img.height / (limites.norte - limites.sur);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const ll = proyeccion.invert?.([x + 0.5, y + 0.5]);
          if (!ll) continue;
          const [lon, lat] = ll;
          if (!Number.isFinite(lon) || lon < limites.oeste || lon > limites.este || lat > limites.norte || lat < limites.sur) continue;
          // bilineal
          const fx = (lon - limites.oeste) * pxGrado - 0.5;
          const fy = (limites.norte - lat) * pyGrado - 0.5;
          const x0 = Math.max(0, Math.min(img.width - 2, Math.floor(fx)));
          const y0 = Math.max(0, Math.min(img.height - 2, Math.floor(fy)));
          const tx = Math.min(1, Math.max(0, fx - x0));
          const ty = Math.min(1, Math.max(0, fy - y0));
          const o = (y * W + x) * 4;
          for (let c = 0; c < 3; c++) {
            const a = origen[(y0 * img.width + x0) * 4 + c];
            const b = origen[(y0 * img.width + x0 + 1) * 4 + c];
            const d = origen[((y0 + 1) * img.width + x0) * 4 + c];
            const e = origen[((y0 + 1) * img.width + x0 + 1) * 4 + c];
            salida.data[o + c] = (a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty;
          }
          salida.data[o + 3] = 255;
        }
      }
      destino.putImageData(salida, 0, 0);
      continueRender(espera);
    };
    img.onerror = () => {
      throw new Error(`No se pudo cargar ${imagen.archivo}`);
    };
    img.src = staticFile(`imagenes/${imagen.archivo}`);
    // la proyección cambia de objeto en cada render: `clave` dice cuándo cambió de verdad
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, W, H, clave]);

  return <canvas ref={lienzo} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, ...style }} />;
};
