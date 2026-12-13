// El arranque de NatalidadCompleto: el satélite (pedido del autor del 13 de diciembre de 2026: el mapa gris del
// comienzo era "un mapa gris nomás" y quería algo más llamativo. Eligió esta entre tres maquetas: puntos, contador y
// satélite). La primera parte, la del país, pasa sobre la imagen de la NASA:
// - la cámara arranca dentro del país y se aleja hasta mostrarlo entero ("Alejarse desde dentro de un país (E)"),
// - cuando la voz dice "Argentina" se dibuja el borde del país en sol y se pinta apenas,
// - el título y el detalle de los nacimientos van sobre hojas de papel, como los rótulos sobre el satélite,
// - antes del corte a las jurisdicciones la imagen y las hojas se funden y queda el mapa gris de una sola pieza, que está
//   debajo con la misma proyección: el borde del país cae justo sobre la silueta gris.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import { geoTransverseMercator } from "d3-geo";
import { PAPEL } from "../../estilo/papel";
import { DATINA } from "../../estilo/datina";
import { FondoSatelital } from "../../estilo/satelital";
import { geo } from "../lugares/Bocetos";
import { OSCURO } from "../lugares/mapas";
import { clamp, tramo, useMapaGris } from "../lugares/piezas";

// Los momentos de la primera parte, de la voz: "Argentina" y el corte a las jurisdicciones
export type MomentosPais = { titulo: number; argentina: number; fin: number };

// "Alejarse desde dentro de un país (E)": 90 cuadros, con las claves medidas
const ALEJA = { cuadros: [0, 24, 27, 30, 36, 45, 54, 63, 72, 81, 90], escala: [3.3, 2.45, 2.28, 2.02, 1.79, 1.47, 1.32, 1.19, 1.11, 1.04, 1] };
export const DURACION_ALEJA = ALEJA.cuadros.at(-1)!;
// La imagen se calcula al doble del cuadro, para que la cámara empiece cerca sin que se vea borrosa
const NITIDEZ = 2;
// "Escala al entrar (A, tarjeta)": la hoja del título, con las claves medidas por pose (como en EncabezadoAnimado)
const TARJETA = [0.64, 0.81, 0.9, 0.94, 0.97, 0.99, 1];
// La imagen y las hojas se funden en 14 cuadros y terminan 4 antes del corte
export const FUNDIDO = { antes: 18, dura: 14 };

export const ArranqueSatelite: React.FC<{ f: number; m: MomentosPais; rotulos: string[] }> = ({ f, m, rotulos }) => {
  const { fps } = useVideoConfig();
  const { W, H, L, z, proyeccion, camino, referencia } = useMapaGris(rotulos);
  // la misma proyección del mapa gris, al doble
  const doble = useMemo(() => {
    const [tx, ty] = proyeccion.translate();
    return geoTransverseMercator()
      .rotate(proyeccion.rotate())
      .scale(proyeccion.scale() * NITIDEZ)
      .translate([tx * NITIDEZ, ty * NITIDEZ]);
  }, [proyeccion]);
  const caminos = useMemo(() => geo.features.map((g) => camino(g) ?? ""), [camino]);
  // la cámara se aleja desde el centro del país
  const [cx, cy] = useMemo(() => camino.centroid(geo), [camino]);
  const escala = interpolate(f, ALEJA.cuadros, ALEJA.escala, clamp);
  const aclara = tramo(f, 0, 15, Easing.out(Easing.cubic)); // la imagen se aclara al empezar, como en SateliteAnimado
  const borde = tramo(f, m.argentina, 14, Easing.inOut(Easing.cubic)); // como los límites de SateliteAnimado
  const pinta = tramo(f, m.argentina + 6, 10, Easing.out(Easing.quad));
  const funde = tramo(f, m.fin - FUNDIDO.antes, FUNDIDO.dura, Easing.inOut(Easing.quad));
  if (funde >= 1) return null;
  // las dos hojas entran como la del título de EncabezadoAnimado: crecen pose por pose
  const hoja = (desde: number): React.CSSProperties => {
    const pose = Math.floor(((f - desde) * 12) / fps);
    return {
      position: "absolute",
      background: PAPEL,
      boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
      rotate: "-0.6deg",
      opacity: pose < 0 ? 0 : Math.min(1, (pose + 1) / 2),
      scale: pose < TARJETA.length - 1 ? String(TARJETA[Math.max(0, pose)]) : undefined,
    };
  };
  const dibujado = borde < 1 ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - borde } : {};
  return (
    <AbsoluteFill style={funde > 0 ? { opacity: 1 - funde } : undefined}>
      <AbsoluteFill style={{ background: OSCURO }} />
      <AbsoluteFill style={escala !== 1 ? { scale: String(escala), transformOrigin: `${cx}px ${cy}px` } : undefined}>
        <FondoSatelital id="satelite-argentina" proyeccion={doble} W={W * NITIDEZ} H={H * NITIDEZ} clave={`${W}x${H}-${proyeccion.scale()}-x${NITIDEZ}`} style={{ width: W, height: H }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(10,20,28,${0.22 + 0.38 * (1 - aclara)})` }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            {/* lo de afuera del país: así se ve solo su borde, sin los límites entre provincias */}
            <mask id="afuera-del-pais" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <rect x={0} y={0} width={W} height={H} fill="#ffffff" />
              {caminos.map((d, i) => (
                <path key={i} d={d} fill="#000000" stroke="#000000" strokeWidth={0.0015 * L} />
              ))}
            </mask>
          </defs>
          {/* el relleno en un grupo, para que no se vean las uniones entre provincias */}
          <g opacity={0.28 * pinta}>
            {caminos.map((d, i) => (
              <path key={i} d={d} fill={DATINA.sol} stroke={DATINA.sol} strokeWidth={0.0015 * L} />
            ))}
          </g>
          <g mask="url(#afuera-del-pais)">
            {caminos.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={DATINA.sol} strokeWidth={(0.008 * L) / escala} strokeLinejoin="round" {...dibujado} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      {/* la hoja del título: el texto lo pone el video encima, en el mismo lugar que en las otras partes */}
      <div
        style={{
          ...hoja(m.titulo),
          left: z.left - 0.035 * L,
          top: z.top - 0.025 * L,
          width: W - z.left - z.right - 0.17 * W + 0.07 * L,
          height: 0.33 * L,
        }}
      />
      {/* la hoja del detalle del país */}
      <div
        style={{
          ...hoja(m.argentina - 4),
          left: referencia.x - 0.025 * W,
          top: referencia.y - 0.018 * H,
          width: W - z.right - referencia.x + 0.04 * W,
          height: 0.2 * H,
        }}
      />
    </AbsoluteFill>
  );
};
