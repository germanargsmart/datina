// Escribe el guion del reel "¿Es Messi el mejor futbolista de la historia?" (20 de diciembre de 2026). Solo texto: sin voz ni
// video. El autor pidió "por qué Messi es el mejor de la historia": el título va como pregunta porque hay medidas en las que
// otro está adelante, y el guion empieza por ellas. La voz dice solo lo que vale con todas las fuentes: los goles de carrera
// cambian cada semana y según quién cuente, así que van sin cifra.
//
// Uso, desde video/:  node scripts/guion-voz-messi.mjs
// Lee: datos/futbol/ (ver ORIGEN.md).  Escribe: guiones/messi-voz.md
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (n) => fileURLToPath(new URL(`../${n}`, import.meta.url));
const datos = (n) => tabla(ruta(`datos/futbol/${n}.csv`));
const ext = Object.fromEntries(datos("externos").map((f) => [f.id, Number(f.valor)]));

// ─── Las cuentas ───
const MESSI = "Lionel Messi";
const goles = datos("futbol_mundiales_goles");
const pases = datos("futbol_mundiales_asistencias");
const deMessi = goles.filter((g) => g.goleador === MESSI && g.en_contra !== "sí");
const G = deMessi.length;
const A = pases.filter((p) => p.asistente === MESSI).length;
const TOTAL = G + A;
const DEBUT = Math.min(...deMessi.map((g) => Number(g.anio)));
const EQUIPO = goles.filter((g) => Number(g.anio) >= DEBUT).length;
const parte = TOTAL / EQUIPO;
const propios = datos("futbol_mundiales").filter((m) => m.instancia === "campeon" && Number(m.anio) >= DEBUT).length;
console.log(`Messi: ${G} goles y ${A} asistencias, ${TOTAL} de ${EQUIPO} (${n1(parte * 100)}%) desde ${DEBUT}`);
if (TOTAL !== ext.mundiales_participaciones_messi) falla("Los goles y las asistencias de Messi no dan lo mismo que la fuente del récord");
if (parte < 0.45 || parte >= 0.5) falla("Casi la mitad de los goles de la Selección");
if (!(ext.goles_cristiano > ext.goles_messi && ext.goles_cristiano_rsssf > ext.goles_messi_rsssf)) falla("Cristiano Ronaldo hizo más goles que Messi");
if (ext.mundiales_pele !== 3 || propios !== 1) falla("Pelé ganó tres Mundiales y Messi, uno");

const TITULO = "¿Es Messi el mejor futbolista de la historia?";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 900, texto: TITULO, golpe: "",
    ve: "Recortes de foto de Messi, Pelé, Maradona y Cristiano Ronaldo, pegados como figuritas en un álbum. La de Messi todavía no está pegada" },
  { id: "goles", paso: "Lo que no lidera", pausa: 900, texto: "En goles, Cristiano Ronaldo lo supera.", golpe: "supera.",
    ve: `La figurita de Cristiano Ronaldo pasa adelante: "Goles oficiales de carrera: Cristiano Ronaldo ${n0(ext.goles_cristiano)}, Messi ${n0(ext.goles_messi)}", con la fecha de corte` },
  { id: "copas", paso: "Lo que no lidera", pausa: 1200, texto: "Y Pelé ganó tres Copas del Mundo. Messi, una.", golpe: "tres",
    ve: "La figurita de Pelé con tres copas y la de Messi con una" },
  { id: "pero", paso: "El giro", pausa: 900, texto: "Pero mirá qué pasa en los Mundiales si también contás los pases.", golpe: "pases.",
    ve: "La cancha de papel vista desde arriba. Una línea de hilo une al que pasa con el que define" },
  { id: "suma", paso: "El dato", pausa: 1300, texto: `Hizo ${G} goles y dio ${A} asistencias: participó en ${TOTAL}.`, golpe: `${TOTAL}`,
    ve: `Se pegan ${G} pelotas y después ${A} hilos: "${G} goles + ${A} asistencias = ${TOTAL}, en ${ext.mundiales_partidos_messi} partidos de Mundiales, 2006 a 2026"` },
  { id: "record", paso: "El tamaño", pausa: 1200, texto: `Desde ${ext.registro_asistencias}, cuando se empezó a llevar la cuenta, nadie llegó a tanto.`, golpe: "nadie",
    ve: `Una línea de tiempo que empieza en ${ext.registro_asistencias}. Antes, la franja va rayada: "Sin registro de asistencias"` },
  { id: "mitad", paso: "El dato de Datina", pausa: 1400, texto: `Casi la mitad de los goles mundialistas argentinos desde ${DEBUT} pasó por él.`, golpe: "mitad",
    ve: `Las ${EQUIPO} pelotas de la Argentina en Mundiales desde ${DEBUT}. Se pintan de celeste las ${TOTAL} en las que participó: "${TOTAL} de ${EQUIPO}"` },
  { id: "entonces", paso: "La respuesta", pausa: 1500, texto: "Entonces: otros definieron más. Definir y asistir tanto en Copas del Mundo, nadie.", golpe: "nadie.",
    ve: `La figurita de Messi se pega en el álbum. Arriba, la conclusión: "El que participó en más goles en los Mundiales, desde ${ext.registro_asistencias}"` },
  { id: "comentarios", paso: "Cierre", pausa: 300, texto: "¿Para vos alcanza para ser el mejor?", golpe: "", ve: `La pregunta, grande, con las cuatro figuritas abajo. Chico: "Balones de Oro: Messi ${ext.balones_messi}, Cristiano Ronaldo ${ext.balones_segundo}"` },
  ...CIERRE,
];
controlarFrases(frases, [TITULO], { tema: ["gol"] });
const d = duracion(frases, { [TOTAL]: "treintaytres", [G]: "veintiun", [A]: "doce", 1966: "milnovecientossesentayseis", 2006: "dosmilseis" });

writeFileSync(ruta("guiones/messi-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-messi.mjs\` con los datos de \`datos/futbol/\`: no se edita a mano. Solo texto, sin aprobar, sin voz ni video.

**La idea en una línea:** Messi no es el que más goles hizo ni el que más Mundiales ganó. Pero cuando además de los goles se cuentan los pases, en los Mundiales nadie llega a su número. Entonces, la discusión pasa a ser qué hace al mejor.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${d.palabras} palabras, unos ${Math.round(d.voz)} s de voz y ${Math.round(d.reel)} s de reel (estimado).

## La voz y la pantalla

Un álbum de figuritas. Cada medida pega una figurita distinta, y la de Messi se pega recién al final.

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: Opta, Mart Jürisoo, IFFHS y France Football (2026)".

## Las cifras

| Medida | Messi | Quién va primero | Corte |
|---|---|---|---|
| Goles más asistencias en Mundiales, desde ${ext.registro_asistencias} | ${TOTAL} (${G} + ${A}) | Messi | Mundial 2026 |
| Parte de los goles argentinos en Mundiales desde ${DEBUT} | ${TOTAL} de ${EQUIPO} (${n1(parte * 100)}%) | Cuenta de Datina | Mundial 2026 |
| Balones de Oro | ${ext.balones_messi} | Messi. El segundo, Cristiano Ronaldo, ${ext.balones_segundo} | 26/10/2026 |
| Goles en Mundiales | ${G} | Mbappé, ${ext.mundiales_goles_mbappe} | Mundial 2026 |
| Goles oficiales de carrera (IFFHS) | ${n0(ext.goles_messi)} | Cristiano Ronaldo, ${n0(ext.goles_cristiano)} | 16/12/2026 |
| Mundiales ganados | ${propios} | Pelé, ${ext.mundiales_pele} | Mundial 2026 |

## Lo que hay que saber antes de grabar

- **"El mejor de la historia" no se puede demostrar con datos.** No encontramos ningún estudio revisado por pares que compare a jugadores de distintas épocas. Por eso el video dice en qué es primero, en qué no, y deja la palabra "mejor" para los comentarios.
- **No decir "el máximo goleador de los Mundiales".** Lo fue durante el torneo de 2026, hasta que Mbappé lo pasó.
- **Por partido, Messi no es primero.** Sus ${TOTAL} son en ${ext.mundiales_partidos_messi} partidos. Mbappé ya tiene ${ext.mundiales_goles_mbappe} goles en 22. Por eso la pantalla muestra los partidos.
- **El récord vale desde ${ext.registro_asistencias}.** De los Mundiales anteriores, que incluyen dos de los tres que ganó Pelé, no hay registro de asistencias.
- **"Participó en casi la mitad" cuenta todos los goles argentinos desde ${DEBUT},** también los de partidos que Messi no jugó y los que hicieron en contra los rivales. No cuenta las definiciones por penales.
- **Los Balones de Oro van en pantalla y en la descripción, no en la voz:** son un premio de toda la carrera y cortaban el hilo de los Mundiales.
- **Pelé y Maradona no podían ganar el Balón de Oro.** Hasta 1994 era solo para europeos. En 2016 France Football revisó los años anteriores a 1995 y calculó que Pelé habría ganado 7 y Maradona, 2. Va en la descripción, o alguien lo va a decir en los comentarios.
- **Los goles de carrera cambian cada semana,** y cada fuente cuenta distinto (la RSSSF da ${n0(ext.goles_cristiano_rsssf)} y ${n0(ext.goles_messi_rsssf)}). Van solo en pantalla, con su fecha, y se revisan el día de publicar. Lo que dice la voz vale con las dos fuentes.
- **La cantidad de títulos quedó afuera:** las fuentes dan entre 45 y 49. Está resuelto en \`messi-microdata-voz.md\`: son 48.
- **Fotos:** tienen que ser libres (dominio público, CC0 o CC BY). La cara de Messi que usa Deportes hay que revisarla, porque el sitio también acepta CC BY-SA.

## Otras dos premisas, si esta no convence

1. **La edad:** a los 39 años fue el goleador argentino del Mundial 2026, con 8 goles, más que en cualquiera de los cinco anteriores. Título: "¿Cuándo jugó Messi su mejor Mundial?".
2. **Messi y Maradona:** participaron en ${TOTAL} y ${goles.filter((g) => g.goleador === "Diego Maradona").length + pases.filter((p) => p.asistente === "Diego Maradona").length} goles en Mundiales, y en el de 1986 Maradona estuvo en 10 de 14. Título: "¿Quién pesó más en la Selección, Messi o Maradona?".
`);
console.log(`${d.palabras} palabras, ${n1(d.voz)} s de voz, ${n1(d.reel)} s de reel`);
