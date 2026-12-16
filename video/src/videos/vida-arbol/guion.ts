// Lo que dice la voz en cada escena de los reels de la vida como un árbol, con las cifras de los datos. Es el texto del mock up aprobado por el autor el 27 de
// diciembre de 2026, con el paso a la cobertura y el final que eligió el 28 (ese día, a la tarde: sin "Si la mortalidad se mantuviera como en 2022", con qué es la cobertura y con el final "Contame..."), y de acá lo toma scripts/guion-voz-vida-arbol.mjs para la voz. Los tiempos de cada palabra, en voces.ts
import cobertura from "../../datos/cobertura-24.json";
import vida from "../../datos/esperanza-vida.json";

const anios = (c: string) => Math.round(vida.jurisdicciones.find((j) => j.codigo === c)!.anios);
const con = (c: string) => Math.round(cobertura.find((j) => j.codigo === c)!.con);
export const ACENTO = "#1a5632"; // las palabras fuertes: verde bosque de la misma pintura (28 de diciembre. Antes, el violeta y el ladrillo, que al autor le pareció violento)
export const LUGARES = [
  { id: "caba", nombre: "Ciudad de Buenos Aires", anios: anios("02"), con: con("02"), tono: "#1d2a40" },
  { id: "cordoba", nombre: "Córdoba", anios: anios("14"), con: con("14"), tono: "#5c6b14" },
  { id: "chaco", nombre: "Chaco", anios: anios("22"), con: con("22"), tono: "#17633f" },
];
const [A, B, C] = LUGARES;
// La altura de cada árbol, con la diferencia ampliada 4 veces ("más exagerada", el autor, 28 de diciembre de 2026). El mismo número está en AUM de scripts/vida-arbol/cobertura.py
export const AMPLIADA = 4;
export const altura = (i: number) => 1 - AMPLIADA * (1 - LUGARES[i].anios / LUGARES[0].anios);
export const BRECHA = A.anios - C.anios;
export const PERIODO = vida.fin.periodo;
export const VOCES = [
  "En la Argentina, el lugar donde nacés puede definir cuántos años vivís.",
  `No es una exageración: según los datos del INDEC, la diferencia en la esperanza de vida llega a más de ${BRECHA} años.`,
  `Una persona nacida en la Ciudad de Buenos Aires viviría, en promedio, ${A.anios} años.`,
  `En Córdoba, ${B.anios}.`,
  `En Chaco, ${C.anios}.`,
  "¿Por qué tanta diferencia?",
  "Una explicación posible: la cobertura de salud, sea obra social, prepaga o plan estatal.",
  `En la Ciudad de Buenos Aires, la tienen ${A.con} de cada 100 personas.`,
  `En Córdoba, ${B.con}.`,
  `En Chaco, ${C.con}.`,
  "Tres realidades muy distintas dentro del mismo país.",
  "Contame de qué otra provincia querés saber.",
  "Estos y otros datos, encontralos en la página de datina.com.ar.",
];
