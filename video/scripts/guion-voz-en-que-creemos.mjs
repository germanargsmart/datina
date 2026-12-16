// El reel "¿En qué creemos los argentinos?" (22 de diciembre de 2026). El autor eligió el guion B de
// guiones/en-que-creemos-propuesta.md, con "adultos argentinos" y dos partes del A: el papa y el territorio.
//
// Uso, desde video/:  node scripts/guion-voz-en-que-creemos.mjs
// Lee:     mapa_creencias_encuestas.csv y mapa_creencias_regiones.csv del sitio (si esta rama no los tiene, de origin/main)
//          y src/datos/religiones-del-mundo.json
// Escribe: guiones/en-que-creemos-voz.md y src/datos/en-que-creemos*.json
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const aca = (r) => fileURLToPath(new URL(r, import.meta.url));
const sitio = (n) => {
  const ruta = aca(`../../sitio/datos/${n}.csv`);
  if (existsSync(ruta)) return tabla(ruta);
  const copia = join(mkdtempSync(join(tmpdir(), "creencias-")), `${n}.csv`);
  writeFileSync(copia, execFileSync("git", ["show", `origin/main:sitio/datos/${n}.csv`], { cwd: aca("../..") }));
  return tabla(copia);
};
const encuestas = sitio("mapa_creencias_encuestas").filter((f) => f.serie === "Latinobarómetro");
const regiones = sitio("mapa_creencias_regiones").filter((f) => f.fuente === "Latinobarómetro" && f.indicador === "catolicos");
const mundo = JSON.parse(readFileSync(aca("../src/datos/religiones-del-mundo.json"), "utf8"));

const de = (indicador, anio) => Number(encuestas.find((f) => f.indicador === indicador && Number(f.anio) === anio)?.porcentaje ?? falla(`${indicador} de ${anio}`));
const [DESDE, PAPA, HASTA] = [1995, 2013, 2024];
if (Math.max(...encuestas.map((f) => Number(f.anio))) !== HASTA) falla(`${HASTA} es la última encuesta`);
const sin = { antes: de("sin_religion", DESDE), hoy: de("sin_religion", HASTA) };
const catolicos = { antes: de("catolicos", DESDE), papa: de("catolicos", PAPA), hoy: de("catolicos", HASTA) };
const PERIODO = regiones.map((f) => f.periodo).sort().at(-1);
const region = (t) => regiones.find((f) => f.periodo === PERIODO && f.territorio === t);
const porRegion = regiones.filter((f) => f.periodo === PERIODO && f.territorio !== "Argentina").sort((a, b) => b.porcentaje - a.porcentaje);
if (porRegion[0].territorio !== "Noroeste" || porRegion.at(-1).territorio !== "Patagonia") falla("El Noroeste es la región con más católicos y la Patagonia, la que menos");
const [NOA, PAT] = ["Noroeste", "Patagonia"].map((t) => Number(region(t).porcentaje));
if (sin.hoy < 24 || sin.hoy > 27) falla("Uno de cada cuatro no tiene religión");
const evangelicos = de("evangelicos", HASTA);
const resto = 100 - catolicos.hoy - sin.hoy - evangelicos;
const otrasPew = mundo.judios.argentina + mundo.musulmanes.argentina + mundo.otras.argentina;
if (resto >= 3 || otrasPew >= 3) falla("Los otros credos, juntos, no llegan al 3%");
if (mundo.musulmanes.argentina >= 1 || Math.abs(mundo.musulmanes.mundo - 25) > 2) falla("El islam: uno de cada cuatro en el mundo, menos del 1% acá");
if (mundo.enDios.some((d) => d.porcentaje < 75)) falla("En Dios, la gran mayoría");

const TITULO = "¿En qué creemos los argentinos?";
const CONCLUSION = "¿Qué cambió entre las creencias de tus abuelos y las tuyas?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "", ve: "El collage de templos de todo el país" },
  { id: "dios", paso: "Lo que se espera", pausa: 1100, texto: "En Dios, la gran mayoría.", golpe: "mayoría.", ve: `Una vela de ${n1(mundo.enDios[0].porcentaje)}% sobre su silueta de 100%, con rayos de luz detrás. Chico: ${n1(mundo.enDios[0].porcentaje)}% (CONICET, ${mundo.enDios[0].anio}) y ${mundo.enDios[1].porcentaje}% (Pew, ${mundo.enDios[1].anio})` },
  { id: "distinto", paso: "El giro", pausa: 1000, texto: "Pero creer no es lo mismo que tener religión.", golpe: "religión.", ve: "El papel se rasga en dos: arriba CREER, con la vela. Abajo TENER RELIGIÓN, con los templos" },
  { id: "antes", paso: "El dato", pausa: 700, texto: `En ${DESDE}, el ${n0(sin.antes)}% de los adultos argentinos no tenía ninguna.`, golpe: `${n0(sin.antes)}%`, ve: `Desde acá, la altura de cada vela es el porcentaje, sobre su silueta de 100%. Sin religión, ${DESDE}: ${n0(sin.antes)}%` },
  { id: "hoy", paso: "El dato", pausa: 1200, texto: `En ${HASTA}, el ${n0(sin.hoy)}%: uno de cada cuatro.`, golpe: `${n0(sin.hoy)}%:`, ve: `Al lado, la vela de ${HASTA}: ${n0(sin.hoy)}%. Chapa: 1 de cada 4` },
  { id: "papa", paso: "El papa", pausa: 900, texto: "En el medio de ese cambio, un argentino llegó a ser papa.", golpe: "papa.", ve: "El retrato de Francisco en collage" },
  { id: "era", paso: "El papa", pausa: 700, texto: `Era ${PAPA}, y los católicos eran el ${n0(catolicos.papa)}% del país.`, golpe: `${n0(catolicos.papa)}%`, ve: `Velas de católicos. ${PAPA}: ${n0(catolicos.papa)}%. Chico, al costado, ${DESDE}: ${n0(catolicos.antes)}%` },
  { id: "ahora", paso: "El papa", pausa: 1200, texto: `En ${HASTA}, el ${n0(catolicos.hoy)}%.`, golpe: `${n0(catolicos.hoy)}%.`, ve: `La vela de ${HASTA}, más baja: ${n0(catolicos.hoy)}%` },
  { id: "evangelicos", paso: "Los otros credos", pausa: 600, texto: `Los evangélicos son el ${n0(evangelicos)}%.`, golpe: `${n0(evangelicos)}%.`, ve: `Un templo evangélico y su vela. ${HASTA}: ${n0(evangelicos)}%` },
  { id: "otros", paso: "Los otros credos", pausa: 900, texto: "Judíos, musulmanes, budistas y otros credos, juntos, no llegan al 3%.", golpe: "3%.", ve: `La sinagoga, la mezquita y el templo budista, del mismo tamaño, con su nombre. Chico: judíos ${n1(mundo.judios.argentina)}%, musulmanes ${n1(mundo.musulmanes.argentina)}% y budistas menos de 0,1% (Pew, ${mundo.anio}, todas las edades)` },
  { id: "islam", paso: "El mundo", pausa: 600, texto: "En el mundo, el islam reúne a una de cada cuatro personas.", golpe: "cuatro", ve: `Dos velas a la misma escala. El mundo: ${n1(mundo.musulmanes.mundo)}% (${mundo.anio}, todas las edades)` },
  { id: "aca", paso: "El mundo", pausa: 1200, texto: "Acá, a menos del 1%.", golpe: "1%.", ve: `La Argentina: ${n1(mundo.musulmanes.argentina)}% (${mundo.anio}, todas las edades)` },
  { id: "territorio", paso: "El territorio", pausa: 700, texto: "Y el territorio cuenta dos historias.", golpe: "dos", ve: "El mapa del país con las dos regiones pintadas" },
  { id: "noroeste", paso: "El territorio", pausa: 600, texto: `En el Noroeste, el ${n0(NOA)}% es católico.`, golpe: `${n0(NOA)}%`, ve: `Se enciende el Noroeste y su vela: ${n0(NOA)}% de católicos (${PERIODO.replace("-", " a ")})` },
  { id: "patagonia", paso: "El territorio", pausa: 1300, texto: `En la Patagonia, el ${n0(PAT)}%.`, golpe: `${n0(PAT)}%.`, ve: `Se enciende la Patagonia y su vela: ${n0(PAT)}% de católicos (${PERIODO.replace("-", " a ")})` },
  { id: "abuelos", paso: "El cierre", pausa: 1000, texto: "¿Qué cambió entre las creencias de tus abuelos y las tuyas?", golpe: "abuelos", ve: "Dos velas iguales, sin cifra: TUS ABUELOS y VOS" },
  ...CIERRE,
];
const TEMA = ["creer", "argen"]; // familias, como las nombra variedad.mjs
controlarFrases(frases, [CONCLUSION], { tema: TEMA });
const EN_LETRAS = { 1: "uno", 3: "tres", 9: "nueve", 1995: "milnovecientosnoventaycinco", 2013: "dosmiltrece", 2024: "dosmilveinticuatro", 6: "seis", 26: "veintiseis", 77: "setentaysiete", 63: "sesentaytres", 80: "ochenta", 55: "cincuentaycinco" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);
writeFileSync(aca("../guiones/en-que-creemos-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-en-que-creemos.mjs\`: no se edita a mano. El autor eligió el 22 de diciembre de 2026 el guion B con dos partes del A ("combiná guiones para sacar lo mejor"), sacó la frase de Uruguay y pidió iterarlo. Se probó en dos vueltas con seis lectores simulados: orientan, no son público real. Si cambia una cifra o una palabra, la toma ya no sirve.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

Lo que se ve es una propuesta, sin aprobar. Sin siluetas de personas.

${tablaFrases(frases)}

## En qué se apoya

- **La Argentina:** Latinobarómetro, 18 años o más. Sin religión (ninguna, ateos y agnósticos): ${n1(sin.antes)}% en ${DESDE} y ${n1(sin.hoy)}% en ${HASTA}. Católicos: ${n1(catolicos.antes)}%, ${n1(catolicos.papa)}% en ${PAPA} y ${n1(catolicos.hoy)}%.
- **Las regiones:** católicos, encuestas de ${region("Noroeste").anios.split(" ").join(", ")} juntas. Noroeste ${n1(NOA)}% (margen ${n1(Number(region("Noroeste").margen))}), Patagonia ${n1(PAT)}% (margen ${n1(Number(region("Patagonia").margen))}).
- **Evangélicos y otros credos:** Latinobarómetro ${HASTA}: ${n1(evangelicos)}% y ${n1(resto)}%, que incluye a testigos de Jehová, cultos afroamericanos, creyentes sin iglesia y un caso sin respuesta. En esa muestra no hubo casos anotados como judíos, y no separa a musulmanes ni budistas. Pew sí los estima para la Argentina en ${mundo.anio}: judíos ${n1(mundo.judios.argentina)}%, musulmanes ${n1(mundo.musulmanes.argentina)}%, otras ${n1(mundo.otras.argentina)}%, budistas e hindúes menos de 0,1% cada uno. Con las dos fuentes, el total no llega al 3%.
- **Los evangélicos cambian según la encuesta:** Pew da 16% en 2024 y el CONICET, 15,3% en 2019. El guion usa una sola fuente para que las partes sumen 100.
- **El islam:** ${mundo.fuente}, ${mundo.poblacion}, ${mundo.anio}: ${n1(mundo.musulmanes.mundo)}% en el mundo y ${n1(mundo.musulmanes.argentina)}% en la Argentina. Misma fuente y mismo año.
- **Se sacó "Casi igual que en el mundo entero":** ${mundo.cuidado}
- **"En Dios, la gran mayoría":** ${mundo.enDios.map((d) => `${n1(d.porcentaje)}% en ${d.anio} (${d.fuente})`).join(" y ")}.
- **No tener religión no es no creer en Dios:** una parte de ese grupo cree.
- **El papa es una fecha, no una causa:** la baja venía de antes, y la pantalla muestra también ${DESDE}.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
escribirParaVideo("en-que-creemos", { titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: TEMA, enLetras: EN_LETRAS,
  datos: { evangelicos, desde: DESDE, papa: PAPA, hasta: HASTA, sinReligion: sin, catolicos, periodo: PERIODO, regiones: porRegion.map((f) => ({ nombre: f.territorio, porcentaje: Number(f.porcentaje), margen: Number(f.margen) })), mundo } });
