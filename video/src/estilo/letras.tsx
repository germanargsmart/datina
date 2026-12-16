// Las letras de Datina para los videos, con nombre (el autor, 27 de diciembre de 2026). Se elige una por video y no se mezclan.
//   "Afiche": la palabra clave enorme, angosta y gastada (Saira Extra Condensed 900, en mayúsculas) y lo demás en Piazzolla cursiva 800.
//             La de los reels de exportaciones, en qué creemos y los demás de esa familia.
//   "Libro":  todo en Piazzolla recta 800, con mayúsculas y minúsculas, sin gastar. La del primer mock up de la vida como un árbol.
// En las dos, las notas y la fuente van en Chivo Mono. Son letras hechas en la Argentina y de uso libre (SIL Open Font License).
import React from "react";
import { mono, piazzolla, saira } from "../videos/comercio-afiches/materiales";

export { Afiche, Cursiva } from "../videos/comercio-afiches/materiales";

type Estilo = Pick<React.CSSProperties, "fontFamily" | "fontWeight" | "fontStyle" | "textTransform" | "letterSpacing" | "lineHeight">;
export type LetraDatina = { nombre: string; clave: Estilo; texto: Estilo; nota: Estilo };
const nota: Estilo = { fontFamily: mono, fontWeight: 500 };
const recta: Estilo = { fontFamily: piazzolla, fontWeight: 800, letterSpacing: "-0.012em", lineHeight: 1.02 };
export const LETRAS_DATINA = {
  afiche: { nombre: "Afiche", clave: { fontFamily: saira, fontWeight: 900, textTransform: "uppercase", lineHeight: 0.84 }, texto: { fontFamily: piazzolla, fontWeight: 800, fontStyle: "italic", letterSpacing: "-0.02em" }, nota },
  libro: { nombre: "Libro", clave: recta, texto: recta, nota },
} satisfies Record<string, LetraDatina>;

// El título en letra Libro. En letra Afiche se arma con <Afiche> y <Cursiva>, adentro de un <Lienzo>
export const Libro: React.FC<{ x: number; y: number; t: number; ancho: number; color: string; children: React.ReactNode }> = ({ x, y, t, ancho, color, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, textWrap: "balance", fontSize: t, color, ...LETRAS_DATINA.libro.clave }}>{children}</div>
);
