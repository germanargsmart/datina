// La fuente de cada parte de los videos de otros datos (PetroleoViaje y PensionesMil): abajo del todo, en los últimos
// renglones de la zona segura, y en letra chica. Pedido del autor del 14/12/2026: "la fuente la pasás abajo del todo
// cuando no se superponga con imágenes o información y lo ponés en pequeño". Es la excepción al piso de 0,033 L de los
// rótulos: la fuente la pidió chica. Cada escena deja libre su franja (todo lo demás termina en `pisoFuente`) y la
// fuente entra cuando lo que tiene detrás ya no es una foto.
import React from "react";
import { useVideoConfig } from "remotion";
import { cajaFuente, zonas } from "../../estilo/zonas";
import { Bajada } from "../lugares/piezas";
import { COURIER, GRIS } from "../natalidad40/piezas";
import { PAPEL } from "../../estilo/papel";
import { renglones } from "./letra";

export const TAM_FUENTE = 0.025; // en fracción de L: la de siempre debajo de la pregunta (27 px en un cuadro de 1080)
const ALTO_RENGLON = 1.3;
const AIRE = 0.012; // lo que queda libre entre lo de arriba y la fuente, en fracción de H

const anchoDe = (W: number, H: number, ancho?: number) => {
  const caja = cajaFuente(W, H, { zonaSegura: true });
  return ancho ?? W - caja.left - caja.right;
};

// La línea por encima de la cual va todo lo demás de la escena. `ancho`: si la fuente no usa todo el ancho seguro.
export const pisoFuente = (texto: string, W: number, H: number, ancho?: number) => {
  const L = Math.min(W, H);
  const caja = cajaFuente(W, H, { zonaSegura: true });
  const n = renglones(texto, TAM_FUENTE * L, anchoDe(W, H, ancho));
  return H - caja.bottom - n * TAM_FUENTE * L * ALTO_RENGLON - AIRE * H;
};

// Dónde termina la pregunta de EncabezadoAnimado cuando va sin la fuente: arriba de la zona segura, el relleno de la hoja
// (con `papel`) y sus renglones en Playfair (0,075 L con interlineado 1,08). Playfair no es monoespaciada: `lineas` se
// cuenta mirando el cuadro, y las guías de la hoja de contacto muestran si algo la pisa.
export const finPregunta = (lineas: number, papel: boolean, W: number, H: number, tamano = 0.075) => {
  const L = Math.min(W, H);
  const arriba = zonas(W, H)?.top ?? 0.035 * L;
  return arriba + (papel ? 2 * 0.025 * L : 0) + lineas * tamano * L * 1.08;
};

// El cuadro en que entraba la fuente debajo de la pregunta: cinco cuadros después de su última palabra
export const trasPregunta = (tiempos: number[]) => tiempos[tiempos.length - 1] + 5;

// `fondo`: el papel tapa de a poco lo que hay detrás de la franja (un mapa de fondo, que no es información), para que la
// fuente no quede encima
export const FuenteAbajo: React.FC<{ f: number; desde: number; texto: string; ancho?: number; fondo?: boolean }> = ({
  f,
  desde,
  texto,
  ancho,
  fondo = false,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const caja = cajaFuente(W, H, { zonaSegura: true });
  const piso = pisoFuente(texto, W, H, ancho);
  return (
    <>
      {fondo ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: piso - 0.02 * H,
            width: W,
            height: H - piso + 0.02 * H,
            background: `linear-gradient(rgba(249,247,231,0), ${PAPEL} ${0.03 * H}px)`,
          }}
        />
      ) : null}
      <Bajada
      f={f}
      desde={desde}
      L={L}
      H={H}
      style={{
        position: "absolute",
        left: caja.left,
        bottom: caja.bottom,
        width: anchoDe(W, H, ancho),
        fontFamily: COURIER,
        fontStyle: "italic",
        fontSize: TAM_FUENTE * L,
        lineHeight: ALTO_RENGLON,
        color: GRIS,
      }}
    >
      {texto}
      </Bajada>
    </>
  );
};
