// Escribe el texto de la voz de "¿Qué vendemos los argentinos al mundo?", segunda versión (20 de diciembre de 2026). El autor
// pidió sacar "medido en plata" (son porcentajes de la canasta exportadora), decir solo "carne" y sumar de qué provincias sale
// cada producto. Las cuentas del total nacional las controla guion-voz-exportaciones-incognita.mjs, que sigue siendo el de la
// primera versión: acá se leen sus datos y se suman los de las provincias.
//
// Uso, desde video/:  node scripts/guion-voz-exportaciones-canasta.mjs
// Lee:     src/datos/exportaciones-incognita.json, src/datos/origen-comercio.json (scripts/preparar-origen-comercio.py)
//          y datos/exportaciones/indec_complejos_2025*.csv
// Escribe: guiones/exportaciones-canasta-voz.md y src/datos/exportaciones-canasta*.json
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE_ANTERIOR as CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (n) => JSON.parse(readFileSync(join(video, "src", "datos", `${n}.json`), "utf8"));
const pais = leer("exportaciones-incognita");
const origen = leer("origen-comercio");
const usd = Object.fromEntries(["indec_complejos_2025.csv", "indec_complejos_2025_detalle.csv"].flatMap((a) => tabla(join(video, "datos", "exportaciones", a)).map((f) => [f.complejo ?? f.dato, Number(f.millones_usd)])));
const { soja, petroleo, autos, carne, anio } = pais;

// ─── Lo que tiene que ser cierto ────────────────────────────────────────────────────────────────────────────────
for (const [clave, dato] of [["Soja", soja], ["Petrolero-petroquímico", petroleo], ["Automotriz", autos], ["Carne bovina", carne]])
  if (Math.abs((usd[clave] / usd["Total de exportaciones"]) * 100 - dato.pct) > 0.01) falla(`La parte de ${clave}`);
const nombres = (d) => d.provincias.map((p) => p.nombre).join(", ");
if (nombres(origen.soja) !== "Buenos Aires, Córdoba, Santa Fe") falla("Dónde se cosecha la soja");
const cosecha = origen.soja.provincias.reduce((s, p) => s + p.pct, 0);
if (cosecha < 60) falla("La soja se cosecha principalmente en tres provincias");
const elaborada = ((usd["Harina y pellets de soja"] + usd["Aceite de soja"]) / usd.Soja) * 100;
if (elaborada < 60) falla("La mayor parte de la soja viaja hecha harina y aceite");
const neuquen = origen.petroleo.provincias[0];
if (neuquen.nombre !== "Neuquén" || neuquen.pct <= 52) falla("La mayoría sale de Neuquén");
if (nombres(origen.autos) !== "Buenos Aires, Córdoba") falla("De dónde salen los vehículos");
const vehiculos = usd["Vehículos para transporte de mercancías"] + usd["Vehículos para transporte de personas"];
if (vehiculos <= usd["Carne y cuero bovinos"]) falla("Se exportan más vehículos que carne");
// lo que dice el cuadro final del reel: el maíz, y el oro y la plata, superan a la carne
for (const c of ["Maicero", "Oro y plata"]) if (!(usd[c] > usd["Carne bovina"])) falla(`${c} supera a la carne`);

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Qué vendemos los argentinos al mundo?";
const CONCLUSION = "Al mundo le vendemos más vehículos que carne y, sobre todo, soja";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "", ve: "Afiche amarillo: la pregunta con letras de afiche y cursiva, y un buque de Rosario que entra por abajo, sobre un río de papel" },
  { id: "total", paso: "Qué se cuenta", pausa: 600, texto: `Esta es la canasta exportadora de ${anio}.`, golpe: "canasta", ve: "Una mesa de papel madera: caen los recortes de la soja, el petróleo, la camioneta y la vaca, todavía sin cifras" },
  { id: "soja", paso: "La que todos esperan", pausa: 450, texto: `La soja, ${soja.n}%.`, golpe: `${soja.n}%.`, ve: `Los porotos llenan la pantalla: "Soja, ${soja.n}%, del valor exportado"` },
  { id: "cosecha", paso: "De dónde sale", pausa: 250, texto: "Se cosecha, principalmente, en Buenos Aires, Córdoba y Santa Fe,", golpe: "Santa", ve: "La etiqueta de embarque con el mapa: cada provincia se pinta con su nombre y su parte de la cosecha" },
  { id: "harina", paso: "Cómo sale", pausa: 850, texto: "y la mayor parte viaja hecha harina y aceite.", golpe: "harina", ve: `En la misma etiqueta: "Sale, sobre todo, como harina y aceite"` },
  { id: "petroleo", paso: "La segunda", pausa: 450, texto: `El petróleo, el gas y sus derivados, ${petroleo.n}%.`, golpe: `${petroleo.n}%.`, ve: "Petróleo líquido y una cigüeña que sube y baja" },
  { id: "neuquen", paso: "De dónde sale", pausa: 900, texto: "La mayoría sale de Neuquén.", golpe: "Neuquén.", ve: `La silueta de Neuquén con la foto de una torre adentro: "${Math.round(neuquen.pct)}% de los combustibles y la energía exportados"` },
  { id: "autos", paso: "La tercera", pausa: 450, texto: `Autos, camionetas y autopartes, ${autos.n}%.`, golpe: `${autos.n}%.`, ve: "Afiche celeste: una camioneta recortada entra de costado" },
  { id: "fabricas", paso: "De dónde sale", pausa: 900, texto: "Salen, sobre todo, de Buenos Aires y Córdoba.", golpe: "Córdoba.", ve: "La etiqueta con las dos provincias pintadas en el mapa, y un camión cargado de autos" },
  { id: "falta", paso: "Lo que falta", pausa: 900, texto: "¿Y la famosa carne?", golpe: "carne?", ve: "Afiche rojo: las vacas miran a cámara, con CARNE repetido detrás del film" },
  { id: "respuesta", paso: "La respuesta", pausa: 1200, texto: `${carne.n}%.`, golpe: `${carne.n}%.`, ve: `La etiqueta cae de golpe: "Carne vacuna, ${carne.n}%", con su origen` },
  { id: "significa", paso: "Qué significa", pausa: 1300, texto: "Entonces: al mundo le vendemos más vehículos que carne y, sobre todo, soja.", golpe: "soja.", ve: `Los recortes en fila, con una barra del material de cada uno: ${soja.n}%, ${petroleo.n}%, ${autos.n}% y ${carne.n}%` },
  { id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Qué te sorprendió?", golpe: "", ve: "La pregunta para los comentarios, grande" },
  ...CIERRE,
];
controlarFrases(frases, [CONCLUSION], { tema: ["vender"] });
const EN_LETRAS = { [anio]: "dosmilveinticinco", 25: "veinticinco", 14: "catorce", 10: "diez", 5: "cinco" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

writeFileSync(join(video, "guiones", "exportaciones-canasta-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-exportaciones-canasta.mjs\` con los datos del INDEC y de Agricultura: no se edita a mano. Es la segunda versión, del 20 de diciembre de 2026. La propuesta que leyó el autor está en \`exportaciones-v2-propuesta.md\`.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

${tablaFrases(frases)}

## En qué se apoya

- **Soja, ${n1(soja.pct)}%.** Las tres provincias suman ${n1(cosecha)}% de la cosecha 2024/25 (${origen.soja.provincias.map((p) => `${p.nombre} ${n1(p.pct)}%`).join(", ")}). Es dónde se cosecha, no desde dónde se exporta. La harina y el aceite son ${n1(elaborada)}% de lo que exporta la cadena.
- **Petróleo, gas y derivados, ${n1(petroleo.pct)}%.** Neuquén es el ${n1(neuquen.pct)}% de los combustibles y la energía exportados en ${anio}. Contra la cadena entera, con la petroquímica, es el 52%.
- **Autos, camionetas y autopartes, ${n1(autos.pct)}%.** El INDEC da el origen por provincia de a un semestre: Buenos Aires y Córdoba son las dos primeras en el primero de 2025 y en el de 2026. Por eso van sin cifra.
- **Carne vacuna, ${n1(carne.pct)}%.** Es la sexta: antes están también el maíz, y el oro y la plata. Su origen (Buenos Aires y Santa Fe) es el de todas las carnes, con la de ave.
- **"Más vehículos que carne", nunca "más autos que carne":** los autos solos son la mitad. Lo que más suma son las camionetas.
- Es la parte del valor exportado, no del peso. Son bienes, sin servicios.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
escribirParaVideo("exportaciones-canasta", { titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["vender"], enLetras: EN_LETRAS, datos: pais });
