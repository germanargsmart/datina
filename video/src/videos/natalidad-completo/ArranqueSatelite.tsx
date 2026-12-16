// El arranque de NatalidadCompleto: el satélite (pedido del autor del 13 de diciembre de 2026: el mapa gris del
// comienzo era "un mapa gris nomás" y quería algo más llamativo. Eligió esta entre tres maquetas: puntos, contador y
// satélite). La primera parte, la del país, pasa sobre la imagen de la NASA:
// - la cámara arranca dentro del país y se aleja hasta mostrarlo entero ("Alejarse desde dentro de un país (E)"),
// - cuando la voz dice "Argentina" se dibuja el borde del país en sol y se pinta apenas,
// - el título y el detalle de los nacimientos van sobre hojas de papel, para que se lean sobre la imagen (los rótulos del
//   satélite C van sin cuadro, pero estos son bloques de texto: el autor eligió la maqueta con las hojas),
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
export type MomentosPais = { argentina: number; fin: number };

// "Alejarse desde dentro de un país (E)": 90 cuadros, con las claves medidas
export const ALEJA = { cuadros: [0, 24, 27, 30, 36, 45, 54, 63, 72, 81, 90], escala: [3.3, 2.45, 2.28, 2.02, 1.79, 1.47, 1.32, 1.19, 1.11, 1.04, 1] };
export const DURACION_ALEJA = ALEJA.cuadros.at(-1)!;
// La imagen se calcula al doble del cuadro, para que la cámara empiece cerca sin que se vea borrosa
const NITIDEZ = 2;
// "Escala al entrar (A, tarjeta)": la hoja del detalle, con las claves medidas por pose
const TARJETA = [0.64, 0.81, 0.9, 0.94, 0.97, 0.99, 1];
// El alto de la hoja del detalle del país, que lleva DetallePais (en NatalidadCompleto): 0,2 H hasta que el autor pidió
// letras más grandes (13/12/2026)
export const ALTO_HOJA_DETALLE = 0.31;
// La imagen y las hojas se funden en 14 cuadros y terminan 4 antes del corte
export const FUNDIDO = { antes: 18, dura: 14 };
// "Objeto: sale por un borde acelerando" (E, estilo/02-movimiento.md, "Salidas"): cuánto se corrió a la derecha, en px
export const salePorElBorde = (f: number, desde: number, W: number) => W * tramo(f, desde, 5, Easing.in(Easing.quad));

// `altoTitulo`: el alto de la hoja del título, en partes del lado corto (0,33 si no se dice: la pregunta y su fuente).
// NatalidadPreguntas lo agranda porque debajo de la pregunta lleva también el nombre de la parte
// `capa`: "fondo" dibuja todo menos la hoja del título, y "hoja", solo esa hoja. Sirven para mover la cámara sobre el
// satélite con la pregunta quieta arriba (NatalidadPrueba, 15/12/2026). Sin decirlo, las dos juntas, como siempre
// `corte`: el cuadro, en el reloj de este componente, en que la imagen y las hojas se van de golpe en lugar de fundirse.
// Es el corte por coincidencia T15 (estilo/03-transiciones.md), en prueba en NatalidadCortoCorte (15/12/2026). Sin
// decirlo, se funden como siempre
// `saleDetalle`: el cuadro, en el mismo reloj, en que la hoja del detalle sale por el borde derecho (salePorElBorde),
// antes del corte. Sin decirlo, se queda
export const ArranqueSatelite: React.FC<{
  f: number;
  m: MomentosPais;
  rotulos: string[];
  altoTitulo?: number;
  capa?: "todo" | "fondo" | "hoja";
  corte?: number;
  saleDetalle?: number;
  // Lo que va entre el satélite y las hojas (las nubes de NatalidadGanchos): recibe la escala de la cámara que se aleja
  // y el punto desde el que se aleja. Sin esto, nada cambia
  nubes?: (escala: number, cx: number, cy: number) => React.ReactNode;
}> = ({
  f,
  m,
  rotulos,
  altoTitulo = 0.33,
  capa = "todo",
  corte,
  saleDetalle,
  nubes,
}) => {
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
  const funde = corte === undefined ? tramo(f, m.fin - FUNDIDO.antes, FUNDIDO.dura, Easing.inOut(Easing.quad)) : f >= corte ? 1 : 0;
  if (funde >= 1) return null;
  // la hoja del título está desde el primer cuadro (la voz empieza en el cuadro 1 y la pregunta tiene que leerse desde
  // su primera palabra), y la del detalle crece pose por pose, ya opaca: a medio fundir sobre la imagen se veía gris
  const hoja = (desde: number | null): React.CSSProperties => {
    const pose = desde === null ? TARJETA.length : Math.floor(((f - desde) * 12) / fps);
    return {
      position: "absolute",
      background: PAPEL,
      boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
      rotate: "-0.6deg",
      opacity: pose < 0 ? 0 : 1,
      scale: pose < TARJETA.length - 1 ? String(TARJETA[Math.max(0, pose)]) : undefined,
    };
  };
  const dibujado = borde < 1 ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - borde } : {};
  // la hoja del título: el texto lo pone el video encima, en el mismo lugar que en las otras partes
  const hojaTitulo = (
    <div
      style={{
        ...hoja(null),
        left: z.left - 0.035 * L,
        top: z.top - 0.025 * L,
        width: W - z.left - z.right - 0.17 * W + 0.07 * L,
        height: altoTitulo * L,
      }}
    />
  );
  if (capa === "hoja") return <AbsoluteFill style={funde > 0 ? { opacity: 1 - funde } : undefined}>{hojaTitulo}</AbsoluteFill>;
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
      {nubes ? nubes(escala, cx, cy) : null}
      {capa === "todo" ? hojaTitulo : null}
      {/* la hoja del detalle del país */}
      <div
        style={{
          ...hoja(m.argentina - 4),
          translate: saleDetalle === undefined || f < saleDetalle ? undefined : `${salePorElBorde(f, saleDetalle, W)}px 0px`,
          left: referencia.x - 0.025 * W,
          top: referencia.y - 0.018 * H,
          // con las barras a todo el ancho, un poco más a la derecha para que les quede el mismo margen que a la izquierda
          width: W - z.right - referencia.x + 0.052 * W,
          height: ALTO_HOJA_DETALLE * H,
        }}
      />
    </AbsoluteFill>
  );
};
