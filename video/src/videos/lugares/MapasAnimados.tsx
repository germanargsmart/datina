// Pruebas de las piezas animadas de lugares (piezas.tsx) con los datos de natalidad de las maquetas: el mapa gris con
// degradé (G) y el satélite sin cuadro (C) que eligió el autor el 12/12/2026. Ocho segundos cada una, para ver la
// entrada y el final quieto. Ninguna cifra a mano: salen de src/datos/natalidad.json con src/estilo/textos.ts.
import React from "react";
import datos from "../../datos/natalidad.json";
import { pct, variacion } from "../../estilo/textos";
import type { Marcas } from "../natalidad40/Natalidad40";
import { fuenteGris, fuenteSat, notaGris, PREGUNTA, PREGUNTA_SAT, primeras } from "./Maquetas";
import { type Fila, MapaGrisAnimado, momentosGris, momentosSatelite, SateliteAnimado } from "./piezas";

const FILAS: Fila[] = datos.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.variacion }));
// entran de la que menos bajó a la que más: la mayor baja queda para el final
const hastaLaMayor = (n: number) => [...primeras(n)].reverse().map((p) => p.codigo);
const ROTULOS_GRIS = hastaLaMayor(5);
const ROTULOS_SAT = hastaLaMayor(3);

export const DURACION_LUGARES = 240;
// para la hoja de contacto: el comienzo y el primer rótulo
export const marcasMapaGris: Marcas = { escenas: [0, momentosGris(ROTULOS_GRIS.length).rotulos[0]], cierre: DURACION_LUGARES };
export const marcasSatelite: Marcas = { escenas: [0, momentosSatelite(ROTULOS_SAT.length).rotulos[0]], cierre: DURACION_LUGARES };

export const PruebaMapaGris: React.FC<{ marcas?: Marcas }> = () => (
  <MapaGrisAnimado
    filas={FILAS}
    rotulos={ROTULOS_GRIS}
    cifra={variacion}
    leyenda={{ titulo: "Cuánto bajó", formato: pct }}
    nota={notaGris(ROTULOS_GRIS.length)}
    pregunta={PREGUNTA}
    fuente={fuenteGris}
  />
);

export const PruebaSatelite: React.FC<{ marcas?: Marcas }> = () => <SateliteAnimado filas={FILAS} rotulos={ROTULOS_SAT} cifra={variacion} pregunta={PREGUNTA_SAT} fuente={fuenteSat} />;
