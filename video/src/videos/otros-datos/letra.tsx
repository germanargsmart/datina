// La letra de los videos de otros datos (PetroleoViaje y PensionesMil). El 14/12/2026 al autor le dijeron que las
// letras chicas no se leían: los nombres, las notas y las fuentes iban de 0,0175 a 0,027 L (de 7 a 10 px en un
// celular), por debajo de los 0,033 L que había pedido el 13/12 para los rótulos de NatalidadCompleto. Dos juegos para
// elegir, en fracción de L (el lado corto: 1080 en vertical). A: los nombres en 0,034 L. B: en 0,04 L (la elegida por
// el autor el 14/12/2026, la que usan los dos videos; A queda para comparar). Los dos con los
// textos más cortos que hacen falta para que entren. Las cifras en Anton y los títulos no cambian. La fuente no está acá:
// va abajo del todo y chica (fuente.tsx).
import React, { createContext, useContext } from "react";

export type Letra = "a" | "b";

export const LETRAS: Record<Letra, { nombre: number; nota: number; tira: number; cifraChica: number }> = {
  a: { nombre: 0.034, nota: 0.03, tira: 0.034, cifraChica: 0.05 },
  b: { nombre: 0.04, nota: 0.035, tira: 0.04, cifraChica: 0.056 },
};

const Contexto = createContext<Letra>("b");

// Los renglones de cada texto, parejos (pedido del autor del 14/12/2026, "balanceá un poco más el texto"): el navegador
// reparte las palabras para que el último renglón no quede con una sola ("De cada 10 / barriles"). Deja la misma cantidad
// de renglones que el corte de siempre, así que renglones() y los "no entran" de cada escena siguen valiendo. Se hereda:
// alcanza con ponerlo acá, en un div que no arma caja (display: contents) y no cambia ninguna posición.
export const ConLetra: React.FC<{ letra: Letra; children: React.ReactNode }> = ({ letra, children }) => (
  <Contexto.Provider value={letra}>
    <div style={{ display: "contents", textWrap: "balance" }}>{children}</div>
  </Contexto.Provider>
);

export const useLetra = () => LETRAS[useContext(Contexto)];

// Cuántos renglones ocupa un texto en Courier Prime, que es monoespaciada (cada letra avanza 0,6 de su tamaño), cortando
// entre palabras como el navegador. `tam` y `ancho` en píxeles.
export const renglones = (texto: string, tam: number, ancho: number) => {
  const porRenglon = Math.floor(ancho / (0.6 * tam));
  let n = 1;
  let largo = 0;
  for (const p of texto.split(" ")) {
    const conEsta = largo ? largo + 1 + p.length : p.length;
    if (conEsta > porRenglon && largo) {
      n++;
      largo = p.length;
    } else largo = conEsta;
  }
  return n;
};
