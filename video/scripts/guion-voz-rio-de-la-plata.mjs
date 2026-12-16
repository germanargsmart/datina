// Escribe el guion del reel "¿Por qué el Río de la Plata es tan bueno en el fútbol?" (20 de diciembre de 2026). Solo texto: sin
// voz ni video. El autor preguntó si hay evidencia sobre la alimentación y la carne: hay un solo estudio directo, que da una
// correlación. Mide toda la carne y no solo la vacuna, así que acá no entra ninguna cifra de carne vacuna.
//
// Uso, desde video/:  node scripts/guion-voz-rio-de-la-plata.mjs
// Lee: datos/futbol/ (ver ORIGEN.md).  Escribe: guiones/rio-de-la-plata-voz.md
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (n) => fileURLToPath(new URL(`../${n}`, import.meta.url));
const datos = (n) => tabla(ruta(`datos/futbol/${n}.csv`));
const ext = Object.fromEntries(datos("externos").map((f) => [f.id, Number(f.valor)]));

// ─── Las cuentas ───
const pob = Object.fromEntries(datos("onu_poblacion_2026").map((f) => [f.pais, Number(f.poblacion)]));
const gente = pob.Argentina + pob.Uruguay;
const parte = gente / pob.Mundo;
const ARG = datos("futbol_mundiales").filter((m) => m.instancia === "campeon").length;
const COPAS = ARG + ext.mundiales_uruguay;
const esperados = parte * ext.mundiales_jugados;
console.log(`${n1(gente / 1e6)} millones, ${n1(parte * 100)}% del mundo, ${COPAS} de ${ext.mundiales_jugados}, por población ${esperados.toFixed(2)}`);
if (parte >= 0.01) falla("Menos del 1% del mundo");
if (esperados >= 0.5) falla("Por población no les tocaría ninguno");
const carne = datos("fao_carne_total");
const kg = (pais, anio) => Number((carne.find((f) => f.pais === pais && Number(f.anio) === anio) ?? falla(`La carne de ${pais}`)).kg_por_habitante);
const puesto = (pais, anio) => carne.find((f) => f.pais === pais && Number(f.anio) === anio).puesto;
for (const a of [2000, 2024]) for (const p of ["Argentina", "Uruguay"]) if (kg("United States", a) <= kg(p, a)) falla("Estados Unidos come más carne que la Argentina y Uruguay");
const LIGA = Math.min(...datos("futbol_titulos").map((t) => Number(t.anio)));
const CLASICO = ext.primer_partido;
if (!(LIGA < CLASICO && CLASICO < 1930)) falla("Jugaban entre ellos antes del primer Mundial");

const TITULO = "¿Por qué el Río de la Plata es tan bueno en el fútbol?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "",
    ve: "Foto del río desde arriba, marrón, con las dos orillas. Encima, una pelota de cuero vieja" },
  { id: "gente", paso: "El tamaño", pausa: 900, texto: "Entre la Argentina y Uruguay suman menos del 1% de los habitantes del mundo.", golpe: "1%",
    ve: `El mapa del mundo en papel, con los dos países en celeste: "${n0(gente / 1e6)} millones de personas, ${n1(parte * 100)}% de la población mundial, 2026"` },
  { id: "tocaria", paso: "Lo que les tocaría", pausa: 1000, texto: "Por población, no les tocaría salir campeones nunca.", golpe: "nunca.",
    ve: `${ext.mundiales_jugados} copas en fila, todas grises: "Mundiales masculinos, 1930 a 2026"` },
  { id: "tienen", paso: "Lo que tienen", pausa: 1300, texto: `Pero entre los dos ganaron ${COPAS} de los ${ext.mundiales_jugados} Mundiales.`, golpe: `${COPAS}`,
    ve: `Se pintan ${COPAS} copas: "Uruguay 1930 y 1950, Argentina 1978, 1986 y 2022"` },
  { id: "sospecha", paso: "La respuesta que todos esperan", pausa: 900, texto: "La primera sospechosa es la carne.", golpe: "carne.",
    ve: "Foto recortada de una parrilla con humo. Un hilo rojo la une con la pelota, como en un tablero de detective" },
  { id: "estudio", paso: "La evidencia", pausa: 1300, texto: "Un estudio encontró un vínculo: donde se come mucha, nacen más figuras.", golpe: "vínculo:",
    ve: `Puntos por país: "Carne de todo tipo por habitante (2000) y nominados al Balón de Oro (2016 a 2019)". Al lado, "Documento de trabajo, sin revisión de pares"` },
  { id: "pero", paso: "El giro", pausa: 900, texto: "Pero Estados Unidos nos supera en consumo y nunca salió campeón masculino.", golpe: "nunca",
    ve: `Dos platos con el peso de la carne: "Estados Unidos ${n0(kg("United States", 2024))} kilos, Argentina ${n0(kg("Argentina", 2024))}, Uruguay ${n0(kg("Uruguay", 2024))}. Carne de todo tipo por habitante, 2024". El hilo rojo se afloja` },
  { id: "sola", paso: "Qué significa", pausa: 1100, texto: "O sea, con eso solo no alcanza.", golpe: "alcanza.",
    ve: "El hilo rojo se corta. Sobre la parrilla, escrito a mano: \"Una pista, no la causa\"" },
  { id: "tradicion", paso: "Lo mejor respaldado", pausa: 1000, texto: "Varias investigaciones apuntan a otra cosa: la tradición.", golpe: "tradición.",
    ve: "Fotos viejas de equipos de las dos orillas, en blanco y negro, que se apilan" },
  { id: "ligas", paso: "La prueba", pausa: 1300, texto: `Ya en ${CLASICO} jugaban entre ellos, ${1930 - CLASICO} años antes del primer Mundial.`, golpe: `${CLASICO}`,
    ve: `Línea de tiempo: "${LIGA}, primera liga argentina. ${ext.liga_uruguaya}, primera liga uruguaya. ${CLASICO}, Uruguay 0, Argentina 6, en Montevideo. 1930, primer Mundial"` },
  { id: "entonces", paso: "La respuesta", pausa: 1500, texto: "Entonces: ninguna pista alcanza sola, pero la tradición tiene mejores pruebas que la carne.", golpe: "tradición",
    ve: "Dos hilos llegan a la pelota: uno grueso desde las fotos viejas y uno fino desde la parrilla. La conclusión reemplaza al título" },
  { id: "comentarios", paso: "Cierre", pausa: 300, texto: "¿Vos qué pensás: asado, potrero o club?", golpe: "", ve: "La pregunta, grande, con tres recortes: el asado, el potrero y el escudo de un club" },
  ...CIERRE,
];
controlarFrases(frases, [TITULO], { tema: ["mundi"] });
const d = duracion(frases, { 1: "uno", [COPAS]: "cinco", [ext.mundiales_jugados]: "veintitres", [CLASICO]: "milnovecientosdos", [1930 - CLASICO]: "veintiocho" });
const fila = (p, n) => `| ${n} | ${n1(kg(p, 2000))} (${puesto(p, 2000)}) | ${n1(kg(p, 2024))} (${puesto(p, 2024)}) |`;

writeFileSync(ruta("guiones/rio-de-la-plata-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-rio-de-la-plata.mjs\` con los datos de \`datos/futbol/\`: no se edita a mano. Solo texto, sin aprobar, sin voz ni video.

**La idea en una línea:** dos países que juntos no llegan al 1% del mundo ganaron ${COPAS} de ${ext.mundiales_jugados} Mundiales. Pero la explicación que todos esperan, la carne, tiene un solo estudio y no alcanza. Entonces, ninguna pista alcanza sola, y la tradición es la que tiene más respaldo.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${d.palabras} palabras, unos ${Math.round(d.voz)} s de voz y ${Math.round(d.reel)} s de reel (estimado).

## La voz y la pantalla

Un tablero de detective: un hilo rojo une la pelota con cada sospechoso.

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: FIFA, ONU, FAO, RSSSF y Rossi y Ruzzier (2022)".

## ¿Hay evidencia sobre la carne?

**Sí, un estudio, y muestra una relación, no una causa.** Es "Making a Maradona", de Martín Rossi y Christian Ruzzier, de la Universidad de San Andrés (2022). [Leerlo](https://rednie.eco.unc.edu.ar/files/DT/161.pdf)

- **Qué comparó:** cuánta carne se comía en cada país en 2000 y dónde nacieron los 59 nominados al Balón de Oro de 2016 a 2019.
- **Qué encontró:** los países que más carne comen tienen más nominados, también al tener en cuenta la población, el ingreso, el interés por el fútbol y el continente. De los 59, el 85% nació en el tercio de países que más carne come.
- **Qué proponen los autores:** la carne barata mejora la alimentación en la infancia y, con ella, la atención y la memoria que pide el juego. Es una hipótesis: no saben qué comió cada jugador.
- **Cuánto explica:** entre el 12% y el 18% de las diferencias entre países, según la versión de la cuenta. El resto queda sin explicar.
- **Qué límites tiene:** no pasó por revisión de pares, son pocos jugadores y no tiene en cuenta la tradición ni los clubes. El grupo que más carne come incluye a Francia, Italia, España y Portugal.
- **Mide toda la carne, no la vacuna.** Con esa medida, la Argentina está entre los países que más comen, pero no primera, y Uruguay queda más abajo (en 2000, igual dentro del tercio que más comía, como dice el estudio):

| País | Kilos por habitante en 2000 (puesto) | Kilos en 2024 (puesto) |
|---|---|---|
${fila("United States", "Estados Unidos")}
${fila("Spain", "España")}
${fila("Argentina", "Argentina")}
${fila("Uruguay", "Uruguay")}
${fila("Brazil", "Brasil")}

**Y para rendir en la cancha,** el consenso de nutrición de la UEFA (2021) pone primero a los hidratos de carbono. La proteína hace falta, pero también llega con lácteos, huevos o soja. [Leerlo](http://pstorage-loughborough-53465.s3.amazonaws.com/25584260/UEFAUNMARKEDACcETP.pdf)

## Lo que hay que saber antes de grabar

- **El título habla del fútbol y no de "los mejores jugadores".** La prueba que entra en un reel, los Mundiales, mide selecciones. Con jugadores el caso es más flojo: ningún nacido en Uruguay ganó el Balón de Oro, y 8 de los 11 que ganaron nacidos en la Argentina son de Messi.
- **Para la descripción, un dato de jugadores:** la Argentina es el tercer país con más futbolistas en el exterior (1.016 el 1 de mayo de 2026), detrás de Brasil (1.455) y Francia (1.275). [CIES](https://football-observatory.com/IMG/sites/b5wp/2025/wp546/en/)
- **"Masculino" no se puede sacar.** La selección femenina de Estados Unidos ganó cuatro Mundiales.
- **Estados Unidos muestra que la carne sola no alcanza.** No prueba que no influya: un solo país no desmiente un promedio.
- **"La tradición" sale de varios estudios sobre selecciones,** de los que se leyó solo el resumen: Gelade y Dobson (2007), Macmillan y Smith (2007) y Torgler (2006). También cuentan cuánta gente juega, la riqueza y el clima. Y hay algo circular: ganar también hace tradición.
- **La tradición tampoco alcanza sola.** Inglaterra tiene la liga más vieja, de 1888, y ganó un solo Mundial. Por eso la voz dice "ninguna pista alcanza sola" y "mejores pruebas", nunca "la causa".
- **Los estudios no miden lo mismo:** el de la carne mira dónde nacen los mejores jugadores, y los de la tradición, qué selecciones ganan. Ninguno de los de la tradición probó la carne.
- **El partido de 1902** fue Uruguay 0, Argentina 6, el 20 de julio. La RSSSF lo anota como el primero entre selecciones fuera de las Islas Británicas. [RSSSF](https://rsssf.org/tablesa/argurures.html)
- **El potrero quedó para los comentarios:** es una explicación creíble, pero no encontramos ningún estudio que la mida acá.
- **"Por población, no les tocaría salir campeones nunca" es una cuenta nuestra:** el ${n1(parte * 100)}% de ${ext.mundiales_jugados} Mundiales da ${n1(esperados)}. Usa la población de 2026.

## Otras dos premisas, si esta no convence

1. **Solo la carne,** más polémico: "¿La carne hace mejores futbolistas?". Todo el video sobre el estudio, con Estados Unidos como giro.
2. **Solo Uruguay,** la sorpresa más grande: "¿Cómo hizo Uruguay para ganar dos Mundiales?". Tiene ${n1(pob.Uruguay / 1e6)} millones de habitantes.
`);
console.log(`${d.palabras} palabras, ${n1(d.voz)} s de voz, ${n1(d.reel)} s de reel`);
