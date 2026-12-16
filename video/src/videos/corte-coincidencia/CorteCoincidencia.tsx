// Prueba del corte por coincidencia (pedido del autor del 15 de diciembre de 2026, informe v8: "Probarlo aparte"): del
// satélite al mapa gris con el mismo encuadre, y el corte seco en la pose de mayor velocidad de un movimiento de cámara,
// a 12 poses por segundo. La receta es la que mostró Chris Moran sobre un corte de Vox. No se publica y no está en el
// catálogo de transiciones hasta que la miró el autor: el 15/12/2026 eligió "alejarse", que pasó a ser T15 en
// estilo/03-transiciones.md.
//
// - El satélite y el mapa gris salen de la misma proyección (useMapaGris), como en ArranqueSatelite: el borde del país
//   cae justo sobre la silueta gris.
// - Los dos van dentro de la misma capa que se agranda, así el encuadre coincide en el corte. El papel, la cuadrícula y
//   la firma quedan quietos afuera, como en la cámara a Tierra del Fuego de NatalidadCompleto.
// - La escala es una sola, de pose en pose (`AVANCE`): acelera en 3 poses, salta lo más grande en la pose del corte y
//   frena en 8 (unos 20 cuadros, lo que tarda en frenar la escena que entra en el empuje de escala T3). La escala se
//   reparte en proporción (logarítmica), para que el acercamiento se vea parejo. El mapa gris termina en escala 1, en su
//   lugar de siempre.
// - "alejarse": el satélite empieza más cerca (1,8) y la cámara se aleja hasta el país entero. En la pose del corte la
//   escala cambia un 11%, como el empuje de escala T3 (de 1 a 1,08 y a 1,2 en 2 o 3 poses).
// - "acercarse": el satélite empieza más lejos (1 / 1,15, con imagen de sobra alrededor) y la cámara se acerca. Es lo más
//   lejos que se puede: más lejos, asoma arriba del cuadro el borde norte de la imagen de la NASA (12° de latitud norte),
//   como una franja lisa (con 0,8 se veía entera, con 1 / 1,2 quedaban 11 píxeles, 15/12/2026). Por eso en el corte la
//   escala cambia solo un 2,5%. Para acercarse más haría falta otro recorte del satélite, más grande.
// - "fundido": el paso de hoy, sin cámara, con el satélite que se funde en 14 cuadros y termina 4 antes del corte
//   (FUNDIDO de ArranqueSatelite), para comparar.
//
// Los valores son nuestros: no se midieron en el video de Vox (para eso hay que bajarlo, y el autor no lo pidió).
// Sin cifras, sin texto y sin sonido: solo el paso de una imagen a la otra.
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { geoTransverseMercator } from "d3-geo";
import { Cuadricula, Papel } from "../../estilo/papel";
import { DATINA, FirmaDatina } from "../../estilo/datina";
import { FondoSatelital } from "../../estilo/satelital";
import { enPoses, pose } from "../../estilo/reloj";
import type { Marcas } from "../natalidad40/Natalidad40";
import { geo } from "../lugares/Bocetos";
import { MapaGris, OSCURO } from "../lugares/mapas";
import { tramo, useMapaGris } from "../lugares/piezas";

export type Sentido = "alejarse" | "acercarse" | "fundido";

const FPS = 30;
const POSES = 12;
// Un segundo quieto en el satélite antes de moverse
const INICIO = 30;
// Cuánto avanzó la cámara al empezar cada pose, de 0 a 1: 3 poses acelerando, el salto del corte y 8 frenando. Es la
// escala de T15, y la usa también la prueba en NatalidadCorto (NatalidadCortoCorte)
export const AVANCE = [0, 0.03, 0.1, 0.24, 0.42, 0.58, 0.71, 0.81, 0.88, 0.93, 0.965, 0.985, 1];
export const POSE_CORTE = 4;
// Cada paso: la escala del satélite al empezar (el mapa gris termina en 1), la imagen de sobra alrededor del cuadro (por
// lado, para que el satélite lo cubra entero cuando la escala es menor que 1) y a cuántas veces el cuadro se calcula la
// imagen (2 en "alejarse", como ArranqueSatelite, para que de cerca no se vea borrosa)
const PASO: Record<Sentido, { desde: number; sobra: number; nitidez: number }> = {
  alejarse: { desde: 1.8, sobra: 0, nitidez: 2 },
  acercarse: { desde: 1 / 1.15, sobra: 0.2, nitidez: 1 },
  fundido: { desde: 1, sobra: 0, nitidez: 1 },
};

const inicioDePose = (n: number) => Math.ceil((n * FPS) / POSES);
const POSE_INICIO = pose(INICIO, FPS);
export const CORTE = inicioDePose(POSE_INICIO + POSE_CORTE);
const FIN_CAMARA = inicioDePose(POSE_INICIO + AVANCE.length - 1);
// Los límites entre provincias aparecen después de un momento quieto en el mapa gris
const BORDES = FIN_CAMARA + 24;
export const DURACION_CORTE = BORDES + 12 + 36;

// Los controles de la receta: el corte en el borde de una pose y el salto más grande justo en el corte
if (enPoses(INICIO, FPS) !== INICIO || enPoses(CORTE, FPS) !== CORTE) throw new Error("El movimiento y el corte tienen que empezar en el borde de una pose");
const SALTOS = AVANCE.slice(1).map((a, i) => a - AVANCE[i]);
if (SALTOS.some((s) => s <= 0)) throw new Error("La cámara tiene que avanzar en cada pose, siempre para el mismo lado");
if (SALTOS.indexOf(Math.max(...SALTOS)) !== POSE_CORTE - 1) throw new Error("El salto más grande tiene que ser el de la pose del corte");

// Cuánto avanzó la cámara en el cuadro `frame`, de 0 a 1
const avance = (frame: number) => {
  const n = pose(frame, FPS) - POSE_INICIO;
  return n < 0 ? 0 : n >= AVANCE.length ? 1 : AVANCE[n];
};

export const marcasCorte: Marcas = { escenas: [0, CORTE], cierre: DURACION_CORTE };

export const CorteCoincidencia: React.FC<{ sentido: Sentido; marcas?: Marcas }> = ({ sentido }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fps !== FPS) throw new Error("La prueba del corte está calculada a 30 cuadros por segundo");
  const f = enPoses(frame, fps);
  const { W, H, L, proyeccion, camino } = useMapaGris([]);
  const { desde, sobra, nitidez } = PASO[sentido];
  // la misma proyección, corrida por la imagen de sobra y más nítida
  const ancha = useMemo(() => {
    const [tx, ty] = proyeccion.translate();
    return geoTransverseMercator()
      .rotate(proyeccion.rotate())
      .scale(proyeccion.scale() * nitidez)
      .translate([(tx + sobra * W) * nitidez, (ty + sobra * H) * nitidez]);
  }, [proyeccion, W, H, sobra, nitidez]);
  const caminos = useMemo(() => geo.features.map((g) => camino(g) ?? ""), [camino]);
  const [cx, cy] = useMemo(() => camino.centroid(geo), [camino]);

  // de `desde` a 1, en proporción
  const escala = desde * Math.pow(1 / desde, avance(frame));
  // el satélite tiene que cubrir el cuadro entero alrededor del centro del país
  if (escala < 1) {
    const cubre = [cx - (cx + sobra * W) * escala <= 0, cx + (W * (1 + sobra) - cx) * escala >= W, cy - (cy + sobra * H) * escala <= 0, cy + (H * (1 + sobra) - cy) * escala >= H];
    if (cubre.includes(false)) throw new Error("Al satélite le falta imagen alrededor: subir `sobra` en PASO");
  }
  const fundido = sentido === "fundido";
  const funde = fundido ? tramo(f, CORTE - 18, 14, Easing.inOut(Easing.quad)) : f >= CORTE ? 1 : 0;
  const bordes = tramo(f, BORDES, 12, Easing.out(Easing.quad));
  const gris = funde > 0;
  const satelite = funde < 1;

  return (
    <AbsoluteFill>
      {gris ? (
        <>
          <Papel />
          <Cuadricula W={W} H={H} />
        </>
      ) : null}
      <AbsoluteFill style={escala !== 1 ? { scale: String(escala), transformOrigin: `${cx}px ${cy}px` } : undefined}>
        {gris ? <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set()} bordes={bordes} /> : null}
        {satelite ? (
          <AbsoluteFill style={funde > 0 ? { opacity: 1 - funde } : undefined}>
            <div style={{ position: "absolute", left: -sobra * W, top: -sobra * H, width: W * (1 + 2 * sobra), height: H * (1 + 2 * sobra), background: OSCURO }}>
              <FondoSatelital
                id="satelite-argentina"
                proyeccion={ancha}
                W={Math.round(W * (1 + 2 * sobra) * nitidez)}
                H={Math.round(H * (1 + 2 * sobra) * nitidez)}
                clave={`${W}x${H}-${proyeccion.scale()}-sobra${sobra}-x${nitidez}`}
                style={{ width: W * (1 + 2 * sobra), height: H * (1 + 2 * sobra) }}
              />
              {/* el velo de ArranqueSatelite, ya aclarado */}
              <div style={{ position: "absolute", inset: 0, background: "rgba(10,20,28,0.22)" }} />
            </div>
            <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
              <defs>
                {/* lo de afuera del país: así se ve solo su borde, sin los límites entre provincias */}
                <mask id="corte-afuera-del-pais" maskUnits="userSpaceOnUse" x={-sobra * W} y={-sobra * H} width={W * (1 + 2 * sobra)} height={H * (1 + 2 * sobra)}>
                  <rect x={-sobra * W} y={-sobra * H} width={W * (1 + 2 * sobra)} height={H * (1 + 2 * sobra)} fill="#ffffff" />
                  {caminos.map((d, i) => (
                    <path key={i} d={d} fill="#000000" stroke="#000000" strokeWidth={0.0015 * L} />
                  ))}
                </mask>
              </defs>
              <g opacity={0.28}>
                {caminos.map((d, i) => (
                  <path key={i} d={d} fill={DATINA.sol} stroke={DATINA.sol} strokeWidth={0.0015 * L} />
                ))}
              </g>
              <g mask="url(#corte-afuera-del-pais)">
                {caminos.map((d, i) => (
                  <path key={i} d={d} fill="none" stroke={DATINA.sol} strokeWidth={(0.008 * L) / escala} strokeLinejoin="round" />
                ))}
              </g>
            </svg>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      <FirmaDatina zonaSegura />
    </AbsoluteFill>
  );
};
