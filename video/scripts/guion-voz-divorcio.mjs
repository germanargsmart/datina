// La propuesta del reel "¿Hay más separados y divorciados que antes?" (22 de diciembre de 2026). Texto aprobado, sin voz.
// Uso, desde video/:  node scripts/guion-voz-divorcio.mjs
// Lee:     datos/divorcio/eph_estado_conyugal_serie.csv, eph_estado_conyugal_edad.csv y eph_casados_aglomerados.csv (las arma datos/divorcio/eph_edad.py)
// Escribe: guiones/divorcio-propuesta.md, src/datos/divorcio-voz.json y src/datos/divorcio-palabras-borrador.json (los tiempos, hasta que haya voz)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const aca = (r) => fileURLToPath(new URL(r, import.meta.url));
const estados = tabla(aca("../datos/divorcio/eph_estado_conyugal_edad.csv"));
const serie = tabla(aca("../datos/divorcio/eph_estado_conyugal_serie.csv"));
const zonas = tabla(aca("../datos/divorcio/eph_casados_aglomerados.csv"));
const [DESDE, HASTA] = ["2016T2", "2026T2"];
if (estados.map((f) => f.periodo).sort().at(-1) !== HASTA) falla(`${HASTA} es el último trimestre`);
const de = (periodo, edad) => {
  const f = estados.find((x) => x.periodo === periodo && x.edad === edad) ?? falla(`${periodo}, ${edad}`);
  return Object.fromEntries(Object.entries(f).map(([k, v]) => [k.replace("_pct", ""), Number(v)]));
};
const [adAntes, adHoy, antes, hoy, entero] = [de(DESDE, "18 o más"), de(HASTA, "18 o más"), de(DESDE, "40 a 49"), de(HASTA, "40 a 49"), de("2025", "40 a 49")];
const SEP = "separados_divorciados";
const millones = (p) => n1(serie.find((f) => f.trimestre === p).separados_divorciados_miles / 1000);
const distinto = (a, b, k) => Math.abs(b[k] - a[k]) > Math.hypot(a[`${k}_margen`], b[`${k}_margen`]);

if (n0(adHoy[SEP]) !== n0(adAntes[SEP]) || distinto(adAntes, adHoy, SEP)) falla("Los separados y divorciados pesan casi lo mismo entre los adultos");
if (!distinto(adAntes, adHoy, "casados") || adHoy.casados > adAntes.casados) falla("Hay menos casados entre los adultos");
if (!distinto(adAntes, adHoy, "conviven") || adHoy.conviven < adAntes.conviven) falla("Hay más convivientes entre los adultos");
if (!distinto(antes, hoy, "casados") || hoy.casados > antes.casados) falla("Hay menos casados de 40 a 49");
if (Math.abs(antes[SEP] - 10) > 1.5 || Math.abs(hoy[SEP] - 10) > 1.5 || distinto(antes, hoy, SEP)) falla("Uno de cada diez separados, de 40 a 49");
if (!distinto(antes, hoy, "conviven") || [hoy, entero].some((x) => x.conviven_menos_casados <= x.margen_conviven_menos_casados)) falla("De 40 a 49, los que conviven superan a los casados");
if (Math.abs(antes.casados - 50) > 5 || Math.abs(hoy.casados - 33.3) > 3) falla("Casi la mitad y cerca de un tercio de casados, de 40 a 49");
if (!distinto(antes, hoy, "solteros") || hoy.solteros < antes.solteros) falla("También hay más solteros de 40 a 49");
if (zonas.length !== 31 || zonas.some((z) => Number(z.diferencia_puntos) >= 0)) falla("Los casados bajan en las 31 zonas");
const claras = zonas.filter((z) => -Number(z.diferencia_puntos) > Number(z.margen_diferencia)).length;

const TITULO = "¿Hay más separados y divorciados que antes?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "Una torta de casamiento vista desde arriba. Un cuchillo la corta. La pregunta, grande" },
  { id: "ocho", paso: "La respuesta", pausa: 500, texto: `De cada 100 adultos de las ciudades, ${n0(adHoy[SEP])}.`, golpe: `${n0(adHoy[SEP])}.`, ve: `La torta es el 100% de los adultos. Se separa una porción fina: ${n0(adHoy[SEP])} DE CADA 100. Chico: ${n1(adHoy[SEP])}% en 2026. Abajo, desde acá: INDEC, 31 aglomerados urbanos, segundo trimestre de 2016 y 2026` },
  { id: "igual", paso: "La respuesta", pausa: 900, texto: "Casi los mismos que hace una década.", golpe: "mismos", ve: `Al lado, la porción de 2016, del mismo tamaño. Chico: ${n1(adAntes[SEP])}%` },
  { id: "giro", paso: "El giro", pausa: 800, texto: "Lo que cambió es el matrimonio.", golpe: "matrimonio.", ve: "Las dos porciones se corren y quedan los muñequitos de la torta, en el centro" },
  { id: "edad", paso: "La edad", pausa: 500, texto: "Mirá a los que tienen entre 40 y 49.", golpe: "40", ve: "Torta nueva, solo de esa edad: DE 40 A 49 AÑOS" },
  { id: "antes", paso: "El dato", pausa: 700, texto: `En 2016, casi la mitad estaba casada: el ${n0(antes.casados)}%.`, golpe: `${n0(antes.casados)}%.`, ve: `La porción de los casados, con los muñequitos arriba, ocupa casi media torta: ${n0(antes.casados)}%` },
  { id: "hoy", paso: "El dato principal", pausa: 1200, texto: `Ahora, cerca de un tercio: el ${n0(hoy.casados)}%.`, golpe: `${n0(hoy.casados)}%.`, ve: `El cuchillo le saca una parte. La cifra, muy grande: ${n0(hoy.casados)}%` },
  { id: "separados", paso: "Lo que no pasó", pausa: 700, texto: "Los separados siguen siendo uno de cada diez.", golpe: "diez.", ve: `Su porción queda quieta. Chico: ${n1(antes[SEP])}% en 2016 y ${n1(hoy[SEP])}% en 2026` },
  { id: "conviven", paso: "Lo que creció", pausa: 600, texto: `Crecieron los que conviven sin libreta: del ${n0(antes.conviven)}% al ${n0(hoy.conviven)}%.`, golpe: `${n0(hoy.conviven)}%.`, ve: `Entra otra porción, sin muñequitos: ${n0(antes.conviven)}% y ${n0(hoy.conviven)}%` },
  { id: "superan", paso: "Lo que creció", pausa: 900, texto: "Ya superan a los matrimonios.", golpe: "superan", ve: `Las dos porciones, una al lado de la otra: CONVIVEN ${n0(hoy.conviven)}%, CASADOS ${n0(hoy.casados)}%. Chico, los solteros: ${n0(antes.solteros)}% y ${n0(hoy.solteros)}%` },
  { id: "mapa", paso: "El territorio", pausa: 1000, texto: `Y hay menos casados en las ${zonas.length} ciudades que mide el INDEC.`, golpe: `${zonas.length}`, ve: `El mapa del país con ${zonas.length} tortas chicas: a cada una le falta una porción. Chico: 31 aglomerados urbanos, adultos casados, 2016 a 2018 contra 2025` },
  { id: "entonces", paso: "Entonces", pausa: 1000, texto: "Entonces: la gran diferencia no está en los separados, está en la libreta.", golpe: "libreta.", ve: `Las tortas de todos los adultos, 2016 y 2026. La porción de los separados, igual. La de los casados, de ${n0(adAntes.casados)}% a ${n0(adHoy.casados)}%` },
  // Sin pregunta ni "Te leemos": el autor, 22 de diciembre de 2026, "solo dejá esto y otros datos"
  ...CIERRE.filter((f) => f.id === "datina"),
];
controlarFrases(frases, [], { tema: ["separ", "casad"] });
const EN_LETRAS = { 8: "ocho", 40: "cuarenta", 49: "cuarentaynueve", 2016: "dosmildieciseis", 47: "cuarentaysiete", 100: "cien", 32: "treintaydos", 26: "veintiseis", 36: "treintayseis", 31: "treintayuna" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);
const par = (a, b, k) => `${n1(a[k])}% en 2016 y ${n1(b[k])}% en 2026 (márgenes de ${n1(a[`${k}_margen`])} y ${n1(b[`${k}_margen`])} puntos)`;

writeFileSync(aca("../guiones/divorcio-propuesta.md"), `# Propuesta: ${TITULO}

La escribe \`node scripts/guion-voz-divorcio.mjs\`: no se edita a mano. 22 de diciembre de 2026. **Texto aprobado por el autor ese día ("Apruebo los dos"). Sin voz y sin video.** Es el primero de la línea de [divorcio-linea-instagram.md](divorcio-linea-instagram.md). El autor sacó la parte de la ley y la herencia ese mismo día.

**Premisa:** Y hay menos casados que hace diez años. Pero los separados y divorciados pesan casi lo mismo. Entonces la diferencia está en los que viven en pareja sin casarse y en los solteros, que crecieron.

**La respuesta que se cae:** "hay menos matrimonios porque todos se divorcian". La segunda frase muestra que los separados y divorciados casi no aumentaron.

**La cifra principal:** de 40 a 49 años, de ${n0(antes.casados)} a ${n0(hoy.casados)} casados de cada 100.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

Una sola imagen para todo el video: **la torta de casamiento vista desde arriba**, que es también el gráfico. Cada porción es un grupo y la torta entera es el 100%. Torta, cuchillo y muñequitos, en fotos recortadas. Es una propuesta: antes de armarlo van dos o tres cuadros fijos.

${tablaFrases(frases)}

## De dónde sale

INDEC, Encuesta Permanente de Hogares, bases de microdatos publicadas en indec.gob.ar, segundo trimestre de 2016 y de 2026, 31 aglomerados urbanos, donde vive el 65% de la población. Cálculo propio, con márgenes de error aproximados.

- **Separados y divorciados, 18 años o más:** ${par(adAntes, adHoy, SEP)}.
- **Casados, 18 años o más:** ${par(adAntes, adHoy, "casados")}.
- **Conviven sin casarse, 18 años o más:** ${par(adAntes, adHoy, "conviven")}.
- **De 40 a 49 años, casados:** ${par(antes, hoy, "casados")}.
- **De 40 a 49, conviven:** ${par(antes, hoy, "conviven")}.
- **De 40 a 49, separados y divorciados:** ${par(antes, hoy, SEP)}.
- **De 40 a 49, solteros:** ${par(antes, hoy, "solteros")}.
- **No es un salto de un trimestre:** con los cuatro de 2025 juntos, de 40 a 49 hay ${n1(entero.casados)}% de casados y ${n1(entero.conviven)}% que conviven.
- **Las 31 zonas:** adultos casados, tres segundos trimestres juntos (2016, 2017 y 2018) contra todo 2025. Bajan en las 31, y en ${claras} la baja supera el margen de error. En la voz van sin orden: las diferencias entre zonas son chicas.

## Lo que hay que cuidar

- **No dice que haya menos divorcios.** La encuesta cuenta cómo está hoy cada persona: quien se divorció y volvió a formar pareja figura como casado o como conviviente. Por eso la voz habla de separados y nunca de cuántos se divorcian por año.
- **"De cada 100" no se puede sacar.** En cantidad hay más, en parte porque creció la población: de ${millones(DESDE)} a ${millones(HASTA)} millones.
- **La encuesta junta separados y divorciados.** Por eso el título nombra a los dos.
- **"Superan" es por poco:** de 40 a 49, los que conviven le sacan ${n1(hoy.conviven_menos_casados)} puntos a los casados en 2026, con un margen de ${n1(hoy.margen_conviven_menos_casados)}. En todo 2025, ${n1(entero.conviven_menos_casados)}, con un margen de ${n1(entero.margen_conviven_menos_casados)}. Vale solo para esa edad.
- **"Separado" es lo que contesta cada persona:** un año después, el 24% de los varones y el 19% de las mujeres que habían dicho separado contestan soltero (\`datos/divorcio/eph_panel.py\`). La comparación entre años vale si la gente contesta igual que antes, y por eso la voz no habla de rupturas.
- **Sin causas:** la voz no dice por qué la gente se casa menos.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel, ${claras} zonas claras`);
escribirParaVideo("divorcio", { titulo: TITULO, conclusion: frases.find((f) => f.id === "entonces").texto, frases, temaVariedad: { tema: ["separ", "casad"] }, enLetras: EN_LETRAS });
