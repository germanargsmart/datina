// La propuesta del reel "¿Con quién viven los chicos cuando una pareja se separa?" (22 de diciembre de 2026). Texto aprobado, sin voz.
// Uso, desde video/:  node scripts/guion-voz-divorcio-chicos.mjs
// Lee:     datos/divorcio/eph_hijos_separados.csv (la arma datos/divorcio/eph_hijos.py)
// Escribe: guiones/divorcio-chicos-propuesta.md, src/datos/divorcio-chicos-voz.json y src/datos/divorcio-chicos-palabras-borrador.json (los tiempos, hasta que haya voz)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const aca = (r) => fileURLToPath(new URL(r, import.meta.url));
const filas = tabla(aca("../datos/divorcio/eph_hijos_separados.csv"));
const de = (grupo, periodo = "2025") => {
  const f = filas.find((x) => x.grupo.startsWith(grupo) && x.periodo === periodo) ?? falla(`${grupo}, ${periodo}`);
  return { pct: Number(f.pct), margen: Number(f.margen), miles: Number(f.miles) };
};
const [hoy, antes, bebes, primaria, adolescentes] = [de("chicos con"), de("chicos con", "2016 a 2019"), de("chicos de 0"), de("chicos de 6"), de("chicos de 13")];
const [ellas, ellos] = [de("mujeres"), de("varones")];
const solteros = de("sumando solteros");
// Una baja vale si supera el margen de la diferencia
const baja = (a, b) => a.pct - b.pct > Math.hypot(a.margen, b.margen);
const madre = Number(n0(hoy.pct));

if (!baja(antes, hoy) || antes.pct - hoy.pct > 6) falla("Bajó un poco desde 2016 a 2019");
if (!baja(bebes, adolescentes)) falla("Baja con la edad");
if (solteros.pct < 80) falla("Sumando solteros sigue siendo la gran mayoría");
if (Math.abs(ellas.pct - 70) > 3) falla("Siete de cada diez mujeres");
if (Math.abs(ellos.pct - 25) > 3) falla("La cuarta parte de los varones");

const TITULO = "¿Con quién viven los chicos cuando una pareja se separa?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "Una mochila de colegio en el piso, entre dos puertas cerradas. La pregunta, grande" },
  { id: "madre", paso: "La respuesta", pausa: 700, texto: `De cada 100, ${madre} están con la madre.`, golpe: `${madre}`, ve: `Se abre una puerta y entran las mochilas: ${madre} DE CADA 100. Abajo, desde acá: menores de 18 que viven con su madre o su padre separado, sin otra pareja en la casa. INDEC, 31 aglomerados urbanos, 2025` },
  { id: "padre", paso: "La respuesta", pausa: 900, texto: `Con el padre, ${100 - madre}.`, golpe: `${100 - madre}.`, ve: `Se abre la otra puerta: ${100 - madre} DE CADA 100. Las cien mochilas quedan repartidas` },
  { id: "tiempo", paso: "El tiempo", pausa: 500, texto: "¿Cambió con el tiempo?", golpe: "", ve: "Las mochilas de hoy se corren y aparecen al lado las de antes" },
  { id: "antes", paso: "El tiempo", pausa: 900, texto: `Un poco: entre 2016 y 2019 eran ${n0(antes.pct)}.`, golpe: `${n0(antes.pct)}.`, ve: `DE ${n0(antes.pct)} A ${madre}. Unas pocas mochilas cruzan de una puerta a la otra` },
  { id: "crecen", paso: "La edad", pausa: 500, texto: "¿Y con la edad?", golpe: "", ve: "Una mochila de jardín crece hasta ser una de secundario" },
  { id: "bebes", paso: "La edad", pausa: 500, texto: `Hasta los 5 años, ${n0(bebes.pct)}.`, golpe: `${n0(bebes.pct)}.`, ve: `HASTA LOS 5 AÑOS: ${n0(bebes.pct)} DE CADA 100, CON LA MADRE` },
  { id: "adolescentes", paso: "La edad", pausa: 900, texto: `En la adolescencia, ${n0(adolescentes.pct)}.`, golpe: `${n0(adolescentes.pct)}.`, ve: `DE 13 A 17 AÑOS: ${n0(adolescentes.pct)} DE CADA 100, CON LA MADRE` },
  { id: "adultos", paso: "El otro lado", pausa: 500, texto: "Ahora mirá a los separados de entre 30 y 49.", golpe: "30", ve: "Las puertas se dan vuelta: del otro lado están los adultos. DE 30 A 49 AÑOS" },
  { id: "ellas", paso: "El otro lado", pausa: 600, texto: "Siete de cada diez mujeres están al frente de un hogar con hijos menores.", golpe: "Siete", ve: `Diez puertas, siete con una mochila colgada. Chico: ${n0(ellas.pct)}%, jefas de un hogar con al menos un hijo de menos de 18` },
  { id: "ellos", paso: "El otro lado", pausa: 1100, texto: "De los varones, la cuarta parte.", golpe: "cuarta", ve: `Cuatro puertas, una con una mochila colgada. Chico: ${n0(ellos.pct)}%, jefes de un hogar con al menos un hijo de menos de 18` },
  { id: "limite", paso: "Lo que no se sabe", pausa: 1000, texto: "La encuesta anota una sola casa: no dice quiénes reparten la semana.", golpe: "semana.", ve: "Una mochila va y viene entre las dos puertas, sin cifra" },
  { id: "entonces", paso: "Entonces", pausa: 1100, texto: "Entonces: con papá viven algunos más, pero la gran mayoría sigue con mamá.", golpe: "mamá.", ve: `Las cien mochilas otra vez, ${madre} de un lado y ${100 - madre} del otro` },
  // Sin pregunta ni "Te leemos": el autor, 22 de diciembre de 2026, "solo dejá esto y otros datos"
  ...CIERRE.filter((f) => f.id === "datina"),
];
controlarFrases(frases, [], { tema: ["chico"] });
const EN_LETRAS = { 100: "cien", 86: "ochentayseis", 14: "catorce", 2016: "dosmildieciseis", 2019: "dosmildiecinueve", 90: "noventa", 91: "noventayuno", 5: "cinco", 85: "ochentaycinco", 30: "treinta", 49: "cuarentaynueve" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);
const con = (x) => `${n1(x.pct)}% (margen de ${n1(x.margen)} puntos)`;

writeFileSync(aca("../guiones/divorcio-chicos-propuesta.md"), `# Propuesta: ${TITULO}

La escribe \`node scripts/guion-voz-divorcio-chicos.mjs\`: no se edita a mano. 22 de diciembre de 2026. **Texto aprobado por el autor ese día ("Apruebo los dos"). Sin voz y sin video.** Es el segundo de la línea de [divorcio-linea-instagram.md](divorcio-linea-instagram.md).

**Premisa:** Y cuando una pareja se separa, los chicos viven casi siempre con la madre. Pero algo se movió: con el padre viven unos pocos más que antes. Entonces el cambio existe, y es chico.

**La cifra principal:** ${madre} de cada 100 con la madre.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

Una sola imagen: **las mochilas de colegio y dos puertas**, que son también el gráfico. Cada mochila es uno de cada cien chicos. Mochilas y puertas en fotos recortadas. Antes de armarlo van dos o tres cuadros fijos.

${tablaFrases(frases)}

## De dónde sale

INDEC, Encuesta Permanente de Hogares, bases de microdatos publicadas en indec.gob.ar, 31 aglomerados urbanos, donde vive el 65% de la población. Los cuatro trimestres de 2025, y los segundos trimestres de 2016 a 2019 juntos para comparar. **El INDEC no publica esta cifra: es un cálculo propio de Datina con sus bases.** Los márgenes son aproximados.

- **Con la madre, 2025:** ${con(hoy)}. Son unos ${n0(hoy.miles)}.000 chicos, sumando los dos lados.
- **Con la madre, 2016 a 2019:** ${con(antes)}. La baja, de ${n1(antes.pct - hoy.pct)} puntos, supera por poco su margen, de ${n1(Math.hypot(antes.margen, hoy.margen))}. Por eso la voz dice "un poco".
- **Por edad, 2025:** hasta los 5 años, ${con(bebes)}. De 6 a 12, ${con(primaria)}. De 13 a 17, ${con(adolescentes)}. Entre el primer grupo y el último, la baja también supera por poco el margen.
- **Sumando a los que contestan "soltero", 2025:** ${con(solteros)}. El resultado no depende de cómo se nombre cada uno.
- **Separados de 30 a 49 que son jefes de un hogar con un hijo de menos de 18, 2025:** mujeres, ${con(ellas)}. Varones, ${con(ellos)}. La cuenta es sobre todos los separados de esa edad, tengan o no hijos.

## Lo que hay que cuidar

- **A quiénes cuenta:** a los chicos que viven en un hogar encabezado por su madre o su padre, separado o divorciado y sin pareja en la casa. No entran los que viven en lo de un abuelo ni los hijos de quien ya tiene otra pareja en la casa. Va escrito chico en la pantalla.
- **El cuidado compartido no se ve:** la encuesta anota a cada chico en una sola casa. Por eso la voz lo dice.
- **No es solo divorcio:** entran las parejas que convivían sin casarse. Por eso el título dice "se separa".
- **En el medio hubo variaciones:** en 2021, en pandemia, la cifra dio ${n1(de("chicos con", "2021T2").pct)}%, con un margen de ${n1(de("chicos con", "2021T2").margen)} puntos. No alcanza para hablar de un cambio.
- **Sin causas ni juicio:** la voz no dice por qué ni si está bien o mal.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
escribirParaVideo("divorcio-chicos", { titulo: TITULO, conclusion: frases.find((f) => f.id === "entonces").texto, frases, temaVariedad: { tema: ["chico"] }, enLetras: EN_LETRAS });
