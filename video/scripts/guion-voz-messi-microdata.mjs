// Escribe el guion del reel "¿Qué lo hace a Messi el mejor futbolista de la historia?" (20 de diciembre de 2026). El autor pidió más
// microdata que el guion anterior (guion-voz-messi.mjs, que queda como estaba). El video es MessiReel (src/videos/messi-reel/).
// El hilo son tres trabajos (definir, asistir y gambetear) en los Mundiales, donde hay registro desde 1966. La voz dice solo lo
// que no cambia entre fuentes: los totales de gambetas no coinciden (137 o 140) y van sin cifra.
//
// Uso, desde video/:  node scripts/guion-voz-messi-microdata.mjs
// Lee: datos/futbol/ (ver ORIGEN.md).  Escribe: guiones/messi-microdata-voz.md y lo que lee el video (src/datos/messi-microdata*.json)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (n) => fileURLToPath(new URL(`../${n}`, import.meta.url));
const datos = (n) => tabla(ruta(`datos/futbol/${n}.csv`));
const ext = Object.fromEntries(datos("externos").map((f) => [f.id, Number(f.valor)]));
const filas = datos("messi_microdata");
const m = Object.fromEntries(filas.map((f) => [f.id, { ...f, messi: Number(f.messi), otro_valor: Number(f.otro_valor) }]));

const PJ_MARADONA = ext.mundiales_partidos_maradona;

// ─── Los controles ───
const pases = datos("futbol_mundiales_asistencias");
const contar = (q) => pases.filter((p) => p.asistente === q).length;
const G = datos("futbol_mundiales_goles").filter((g) => g.goleador === "Lionel Messi" && g.en_contra !== "sí").length;
const A = contar("Lionel Messi");
const MARADONA = contar("Diego Maradona");
if (ext.mundiales_goles_mbappe !== G + 1) falla("Messi hizo un gol menos que Mbappé en los Mundiales");
if (A !== m.pases_gol.messi || MARADONA !== m.pases_gol.otro_valor) falla("Las asistencias de Datina y las de Opta no coinciden");
if (m.gambetas.messi <= 130 || m.gambetas.otro_valor >= 130) falla("Messi pasó el récord de gambetas de Maradona");
if (m.remates_2022.messi <= 50) falla("Más de la mitad de los remates argentinos de 2022");
const TITULOS = datos("messi_titulos");
if (TITULOS.length !== m.titulos.messi || m.titulos.otro_valor >= TITULOS.length) falla("La lista de títulos no suma el récord");
const jugados = datos("messi_mundiales_partidos").filter((p) => p.jugo_messi === "sí");
const GANADOS = jugados.filter((p) => p.resultado === "ganó").length;
const PENALES = jugados.filter((p) => p.penales === "ganó").length;
if (jugados.length !== ext.mundiales_partidos_messi || GANADOS !== m.victorias_mundiales.messi) falla("Las victorias de Messi en Mundiales no coinciden con la fuente");
for (const f of filas) {
  if (!f.url.startsWith("https://") || !f.corte || !f.fuente || !["alta", "media"].includes(f.confianza)) throw new Error(`Fila mal armada: ${f.id}`);
  const menosEsMejor = f.id === "minutos";
  const gana = menosEsMejor ? Number(f.messi) < Number(f.otro_valor) : Number(f.messi) > Number(f.otro_valor);
  if (f.otro && f.id !== "remates_2026" && !gana) falla(`Messi está adelante en ${f.medida}`);
}

// El 20 de diciembre de 2026 el autor pidió afirmar: "¿Qué lo hace a Messi el mejor de la historia?", cada paso con su récord y
// con quién se compara, "no tanto por qué dicen que Messi". Salió el giro "Pero eso lo consigue un equipo" y entraron los Balones de Oro.
// El 21 de diciembre de 2026, después de oírlo: "aclará al principio que es el mejor futbolista de la historia, no solo mejor de la historia".
const TITULO = "¿Qué lo hace a Messi el mejor futbolista de la historia?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "",
    ve: "Messi recortado, en el mismo lugar, cambia de camiseta: de los Juegos de 2008 a Qatar 2022" },
  { id: "titulos", paso: "Lo que ganó", pausa: 1500, texto: `Empecemos por los títulos: son ${TITULOS.length}, ningún futbolista juntó tantos.`, golpe: `${TITULOS.length},`,
    ve: `Una línea de tiempo de 2005 a 2026, con un carril por equipo, que suma copas hasta ${TITULOS.length}. Abajo: "Lo sigue Marquinhos, con 43 a 45"` },
  { id: "victorias", paso: "Lo que ganó", pausa: 1500, texto: `En los Mundiales ganó ${GANADOS} partidos, récord. Klose llegó a ${m.victorias_mundiales.otro_valor}.`, golpe: `${GANADOS}`,
    ve: `Sus seis Mundiales, cada uno con su foto y una pelota por partido: ${GANADOS} pintadas de ${jugados.length}. Después entra Klose, con ${m.victorias_mundiales.otro_valor}` },
  { id: "balones", paso: "Lo que ganó", pausa: 1300, texto: `Y suma ${m.balon.messi} Balones de Oro: el que sigue es Cristiano Ronaldo, con ${m.balon.otro_valor}.`, golpe: `${m.balon.messi}`,
    ve: `Messi recortado y ${m.balon.messi} pelotas doradas que caen de a una. Abajo, Cristiano Ronaldo con ${m.balon.otro_valor}` },
  { id: "trabajos", paso: "Lo que hace", pausa: 900, texto: "En la cancha hace de todo: define, habilita y gambetea.", golpe: "todo:",
    ve: "Tres franjas, cada una con una foto de Messi en esa jugada: Goles, Asistencias, Gambetas" },
  // Toda la carrera (pedido del autor del 20/12/2026: "goles y asistencias totales a nivel global")
  { id: "carrera", paso: "Toda la carrera", pausa: 900, texto: `En toda su carrera convirtió ${ext.goles_messi} goles: solo Cristiano lo supera.`, golpe: `${ext.goles_messi}`,
    ve: `Dos barras de goles oficiales que crecen, cada una con su jugador: Messi llega a ${n0(ext.goles_messi)} y Cristiano Ronaldo a ${n0(ext.goles_cristiano)}` },
  { id: "pases", paso: "Toda la carrera", pausa: 900, texto: "Pero en asistencias es récord: lleva 400 y pico.", golpe: "récord:",
    ve: `Encima de cada barra crece la de asistencias: "Más de 400" para Messi y ${n0(ext.asist_cristiano)} para Cristiano Ronaldo. Arriba: "Récord de asistencias: pasó a Puskás, con ${m.asist_carrera.otro_valor}"` },
  { id: "suma", paso: "Toda la carrera", pausa: 1100, texto: "Sumando una cosa y la otra, supera los 1.300: nadie llegó a tanto.", golpe: "1.300:",
    ve: `Una raya en 1.300: la barra de Messi la pasa y la de Cristiano Ronaldo, con unos 1.250, no llega` },
  { id: "doce", paso: "Toda la carrera", pausa: 1200, texto: `Y en 2012 la metió ${m.anio_2012.messi} veces: lo máximo en un año.`, golpe: `${m.anio_2012.messi}`,
    ve: `Un contador y ${m.anio_2012.messi} pelotas que se encienden: desde la ${m.anio_2012.otro_valor + 1} son doradas. Abajo: "Antes: Gerd Müller, ${m.anio_2012.otro_valor} en 1972"` },
  { id: "donde", paso: "Lo que hace", pausa: 800, texto: "Ahora, los Mundiales: desde 1966 se anota cada jugada.", golpe: "1966",
    ve: "Un álbum con una figurita por Mundial, de 1966 a 2026, con la bandera de la sede. Las seis de Messi, en dorado" },
  { id: "goles", paso: "Goles", pausa: 1100, texto: `En goles hizo ${G}: uno menos que Mbappé.`, golpe: `${G}:`,
    ve: `Arriba, "Segundo" con su medalla. Una carrera de pelotas: Mbappé llega a ${ext.mundiales_goles_mbappe} y Messi a ${G}` },
  { id: "asistencias", paso: "Asistencias", pausa: 1500, texto: `En asistencias está arriba de todos: dio ${A}.`, golpe: "arriba",
    ve: `Una cancha con los ${A} pases dibujados, cada uno con quien hizo el gol y el año. Al lado, Maradona con ${MARADONA}` },
  { id: "gambetas", paso: "Gambetas", pausa: 1200, texto: `Y en gambetas dejó atrás a Maradona, que tenía ${m.gambetas.otro_valor}.`, golpe: "atrás",
    ve: `Messi sube esquivando conos, pasa la marca de ${m.gambetas.otro_valor} de Maradona y sigue: "Más de 130"` },
  { id: "qatar", paso: "El tamaño", pausa: 600, texto: "En Qatar, más de la mitad de los remates argentinos pasó por él.", golpe: "mitad",
    ve: `Cien pelotas, cada una el 1% de los remates argentinos de 2022. Se encienden ${n0(m.remates_2022.messi)}` },
  { id: "como", paso: "El tamaño", pausa: 1400, texto: "Los hizo él o dio el último pase.", golpe: "pase.",
    ve: "Messi recortado sobre las pelotas. Sin cifras por grupo" },
  { id: "entonces", paso: "La respuesta", pausa: 1450, texto: "Entonces: segundo, primero y primero.", golpe: "",
    ve: "Goles, asistencias y gambetas, cada una con su medalla cuando la voz dice el puesto" },
  { id: "tres", paso: "La respuesta", pausa: 1500, texto: "En los Mundiales, nadie está tan arriba en las tres a la vez.", golpe: "tres",
    ve: "Los tres puestos se unen a Messi" },
  { id: "comentarios", paso: "Cierre", pausa: 300, texto: "¿Para vos hay alguien mejor?", golpe: "", ve: "La pregunta, grande, con cuatro figuritas para elegir: Cristiano Ronaldo, Maradona, Messi y Pelé" },
  ...CIERRE,
];
if (m.asist_carrera.messi <= 400 || m.contribuciones.messi <= 1300 || ext.goles_cristiano <= ext.goles_messi) falla("Las cifras de toda la carrera");
// Excepción, solo mientras no se grabe de nuevo: "futbolista" va en el título y en la frase siguiente, porque la palabra del título se tomó
// de ahí (scripts/injertar-messi.py). Con otra toma, la segunda pasa a "ningún otro juntó tantos" y el control vuelve a mirar todo.
const paraControlar = frases.map((f) => (f.id === "titulos" ? { ...f, texto: f.texto.replace("ningún futbolista", "ningún") } : f));
controlarFrases(paraControlar, [TITULO], { tema: ["mundi"] });
const EN_LETRAS = { [G]: "veintiuno", [A]: "doce", [m.gambetas.otro_valor]: "cientocinco", [TITULOS.length]: "cuarentayocho", [GANADOS]: "veintitres", [m.victorias_mundiales.otro_valor]: "diecisiete", [m.balon.messi]: "ocho", [m.balon.otro_valor]: "cinco", [ext.goles_messi]: "novecientostreintaysiete", 400: "cuatrocientos", 1: "mil", 300: "trescientos", 2012: "dosmildoce", [m.anio_2012.messi]: "noventayuno", 1966: "milnovecientossesentayseis" };
const d = duracion(frases, EN_LETRAS);

const f2 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const valor = (v, f) => `${f2.format(Number(v))}${f.medida.includes("(%)") ? "%" : ""}`;
const bloque = (tema) => filas.filter((f) => f.tema === tema).map((f) =>
  `| ${f.medida.replace(" (%)", "")} | **${valor(f.messi, f)}** | ${f.otro ? `${f.otro}, ${valor(f.otro_valor, f)}` : "Sin dato"} | ${f.alcance} | ${f.corte} | [${f.fuente}](${f.url}) | ${f.confianza} |`).join("\n");
const cab = "| Qué mide | Messi | Con quién se compara | Alcance | Corte | Fuente | Confianza |\n|---|---|---|---|---|---|---|";

writeFileSync(ruta("guiones/messi-microdata-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-messi-microdata.mjs\` con los datos de \`datos/futbol/\`: no se edita a mano. Aprobado y grabado con la voz grave el 20 de diciembre de 2026 (\`MessiReel\`). El 21, "futbolista" entró en el título a pedido del autor, con la palabra de la misma toma (\`scripts/injertar-messi.py\`). El primer guion sigue en \`messi-voz.md\`.

**La idea en una línea:** cada paso es un récord con su cifra y con quién se compara: ${TITULOS.length} títulos, ${GANADOS} partidos ganados en Mundiales y ${m.balon.messi} Balones de Oro. Y en los Mundiales, segundo en goles y primero en asistencias y en gambetas, todo a la vez.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${d.palabras} palabras, unos ${Math.round(d.voz)} s de voz y ${Math.round(d.reel)} s de reel (estimado).

## La voz y la pantalla

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: Opta, ESPN, MLS y Mart Jürisoo (2026)".

## La microdata

### Títulos y victorias

${cab}
${bloque("Títulos y victorias")}

Los ${TITULOS.length} títulos: ${[...new Set(TITULOS.map((t) => t.equipo))].map((e) => `${e}, ${TITULOS.filter((t) => t.equipo === e).length}`).join(". ")}. La lista completa está en \`datos/futbol/messi_titulos.csv\`.

En Mundiales jugó ${jugados.length} partidos: ganó ${GANADOS}, empató ${jugados.filter((p) => p.resultado === "empató").length} y perdió ${jugados.filter((p) => p.resultado === "perdió").length}. De los empatados, ganó ${PENALES} por penales.

### Premios

${cab}
${bloque("Premios")}

### En Mundiales

${cab}
${bloque("Mundiales")}

### En clubes y en la Selección

${cab}
${bloque("Carrera")}
${bloque("Clubes")}
${bloque("Selección")}

### Solo contra Cristiano Ronaldo

Salen de messivsronaldo.app, un sitio de aficionados que no dice de dónde toma los datos. Sirven para "más que Cristiano Ronaldo", nunca para "más que nadie", y no van en la voz.

${cab}
${bloque("Contra Cristiano Ronaldo")}

## Donde Messi no es primero

- **Goles en Mundiales:** Mbappé ${ext.mundiales_goles_mbappe}, Messi ${G}. En eliminación directa, Mbappé 14 y Messi 7.
- **Un solo Mundial:** en 1986 Maradona completó 53 gambetas, el récord. Lo máximo de Messi fueron 46, en 2014. En 1986 Maradona también participó en el ${n1(m.remates_2026.otro_valor)}% de los remates argentinos, más que Messi en 2022 y 2026.
- **Asistencias por partido en Mundiales:** Maradona dio ${MARADONA} en ${PJ_MARADONA} partidos (${f2.format(MARADONA / PJ_MARADONA)}) y Messi, ${A} en ${ext.mundiales_partidos_messi} (${f2.format(A / ext.mundiales_partidos_messi)}). Messi gana en el total, Maradona en el promedio. En gambetas pasa lo mismo: ${m.gambetas.otro_valor} en ${PJ_MARADONA} partidos, 5 por partido, contra unas 4 de Messi.
- **Faltas recibidas en Mundiales:** Maradona, 152. Hasta 2021 era más del doble que cualquier otro, y no encontramos el total de Messi.
- **Partidos ganados en toda la carrera:** Cristiano Ronaldo ganó 895 y Messi 793. En porcentaje están casi iguales, 66,3% y 66,8%.
- **Partidos ganados en la Champions:** Cristiano Ronaldo, 115. Messi es quinto, con 95.
- **Finales:** Messi ganó 33 y perdió 14, según Olé. No cuenta la Campeones Cup de 2026: con ella serían 34 ganadas. Cristiano Ronaldo ganó 27 y perdió 15, según Sports Illustrated, con otro criterio.
- **Goles de carrera:** Cristiano Ronaldo, ${n0(ext.goles_cristiano)} contra ${n0(ext.goles_messi)}. También en la Champions, 140 contra 129.
- **Goles por partido de carrera:** Bican, Puskás, Müller y Pelé promedian más.
- **Gambetas cada 90 minutos, de 2012 a 2023, en las cinco grandes ligas:** Messi es 13.º. Gana en cantidad, no en promedio.
- **Goles de tiro libre:** Marcelinho Carioca 78, Messi 76.

## Lo que hay que saber antes de grabar

- **El título afirma que es el mejor, a pedido del autor (20 de diciembre de 2026).** Cada cifra es un récord con su fuente, pero "el mejor" sigue siendo una opinión: por eso el cierre pregunta si hay alguien mejor.
- **En goles no es primero y la voz lo dice:** "uno menos que Mbappé", y en pantalla, "Segundo" con su medalla.
- **Los Balones de Oro son de France Football.** El de 2026 se entregó el 26 de octubre: revisar que siga siendo ${m.balon.messi} contra ${m.balon.otro_valor} el día de publicar.
- **Los ${TITULOS.length} títulos incluyen el Mundial sub-20 de 2005 y los Juegos Olímpicos de 2008.** Circulan otros totales: 45 (sin esos dos ni la Supercopa de España 2005), 47 (sin la Supercopa 2005, a la que no fue convocado) y 49 (con la conferencia de la MLS). Con el recuento más estricto, 45, la ventaja sobre Marquinhos puede ser de uno o ninguna.
- **"Récord" en títulos es un recuento de medios y de la MLS.** No encontramos uno oficial de la FIFA ni de Guinness.
- **Klose llegó a ${m.victorias_mundiales.otro_valor} victorias en Mundiales.** Puede que Mbappé ya lo haya igualado: no decir "el segundo es Klose".
- **El segundo en títulos es Marquinhos, no Dani Alves.** Según la fuente tiene 43, 44 o 45. Sigue jugando y sumó uno en diciembre de 2026: **los títulos de los dos se revisan el día de publicar.**
- **No usar "con Messi y sin Messi":** la Argentina ganó el 63,5% de los partidos que él no jugó desde 2005, casi lo mismo que con él, y la mayoría fueron amistosos.
- **"Nadie está tan arriba en las tres" sale de los puestos en el total, no por partido:** si Messi es primero en dos y segundo en la otra, nadie puede igualarlo en las tres. Vale desde 1966, en Mundiales y para esas tres medidas.
- **La voz da el récord que superó, no el total de Messi,** porque las fuentes no coinciden: 137 según Yahoo, 140 según Sofascore. Todas lo ponen primero, por delante de las 105 de Maradona.
- **Antes de 1966 no hay registro.** Quedan afuera los dos primeros Mundiales que ganó Pelé.
- **"Los hizo él o dio el último pase" cuenta el remate propio y el último pase antes de un remate ajeno,** sea gol o no. En 2022 Opta da ${n0(m.remates_2022.messi)}%. Como control, hicimos la cuenta con los datos abiertos de StatsBomb: 51 de 101 remates, 50,5%, sin las definiciones por penales. La diferencia es de criterio entre proveedores.
- **StatsBomb y Opta cuentan distinto las gambetas:** en Qatar, StatsBomb le da 26 en todo el torneo y Opta, 15 antes de la final. No mezclarlos en una misma placa. Si se usa un dato de StatsBomb en pantalla, su licencia pide mostrar su logo y no permite el uso comercial.
- **Lo que dice "antes de la final" se publicó entre el 15 y el 18 de julio de 2026.** El primer puesto no cambia con un partido más, la cifra puede subir.
- **Lo que van a decir en los comentarios:** en 2026 la Argentina perdió la final con España y Messi erró dos penales en el torneo.
- **Asistencias de carrera:** las cuentas de Messi van de 409 a 451 según el criterio (las de Transfermarkt suman penales provocados) y las de Puskás, de 359 a 404. Por eso la voz dice "400 y pico": con cualquier cuenta es récord desde el 29 de noviembre de 2025.
- **"Nadie llegó a tanto" en goles más asistencias** cuenta partidos oficiales. Pelé tiene más de 1.200 goles si se suman los amistosos, que no entran en ninguna de estas cuentas.
- **Los 91 de 2012 son de partidos oficiales:** 79 con el Barcelona y 12 con la Argentina. Guinness aparte anota 5 en amistosos.
- **Los goles de carrera son los de la IFFHS:** Messi ${ext.goles_messi} y Cristiano Ronaldo ${ext.goles_cristiano}. Con la RSSSF, ${ext.goles_messi_rsssf} y ${ext.goles_cristiano_rsssf}: el orden no cambia.
`);
console.log(`${d.palabras} palabras, ${n1(d.voz)} s de voz, ${n1(d.reel)} s de reel`);

// ─── Lo que lee el video ───
const ANIO = (t) => (/-/.test(t) ? 2000 + Number(t.split("-")[1]) : Number(t)); // "2004-05" termina en 2005
const SEDES = { 2006: ["Alemania", "de"], 2010: ["Sudáfrica", "za"], 2014: ["Brasil", "br"], 2018: ["Rusia", "ru"], 2022: ["Qatar", "qa"], 2026: ["América del Norte", "us"] };
escribirParaVideo("messi-microdata", {
  titulo: TITULO, conclusion: "En los Mundiales, nadie está tan arriba en las tres a la vez", frases, temaVariedad: ["mundi"], enLetras: EN_LETRAS,
  datos: {
    titulos: TITULOS.map((t) => ({ equipo: t.equipo, anio: ANIO(t.temporada) })),
    mundiales: Object.entries(SEDES).map(([anio, [sede, bandera]]) => ({ anio: Number(anio), sede, bandera, partidos: jugados.filter((p) => p.fecha.startsWith(anio)).map((p) => p.resultado) })),
    marquinhos: [43, 45], // según la fuente: ver la tabla de títulos
    ganados: GANADOS, klose: m.victorias_mundiales.otro_valor, balones: m.balon.messi, balonesCristiano: m.balon.otro_valor,
    goles: G, golesMbappe: ext.mundiales_goles_mbappe,
    asistencias: pases.filter((p) => p.asistente === "Lionel Messi").map((p) => ({ anio: Number(p.anio), a: p.goleador.split(" ").slice(1).join(" ") })), asistenciasMaradona: MARADONA,
    gambetasPiso: 130, gambetasMaradona: m.gambetas.otro_valor,
    remates: m.remates_2022.messi,
    carrera: { goles: ext.goles_messi, golesCristiano: ext.goles_cristiano, asistPiso: 400, asist: m.asist_carrera.messi, puskas: m.asist_carrera.otro_valor, asistCristiano: ext.asist_cristiano, suma: 1300, sumaCristiano: m.contribuciones.otro_valor, en2012: m.anio_2012.messi, muller: m.anio_2012.otro_valor },
  },
});
