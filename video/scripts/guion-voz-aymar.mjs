// Escribe el guion del reel "¿Quién es el mejor deportista argentino de la historia?". Pedidos del autor:
//   - 20/12/2026: la protagonista es Luciana Aymar y el cierre toma partido para polemizar ("la mejor de todos").
//   - 21/12/2026: ella no sale en la portada (eligió la pregunta sola), una sola pregunta al final, y más datos suyos.
// La pregunta va en masculino genérico a propósito: quien mira piensa en Messi, Maradona o Fangio, y ella aparece en el giro.
//
// Uso, desde video/:  node scripts/guion-voz-aymar.mjs            escribe guiones/aymar-voz.md
//                     node scripts/guion-voz-aymar.mjs --video    escribe también lo que lee el video (src/datos/aymar*.json).
//                     Con un guion nuevo, --video va junto con el cambio de ReelAymar.tsx: si no coinciden, el estudio no abre.
// Lee: datos/deportes/deportistas_candidatas.csv, datos/deportes/externos.csv y datos/futbol/externos.csv (ORIGEN.md)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (n) => fileURLToPath(new URL(`../${n}`, import.meta.url));
const ext = Object.fromEntries(tabla(ruta("datos/futbol/externos.csv")).map((f) => [f.id, Number(f.valor)]));
const dep = Object.fromEntries(tabla(ruta("datos/deportes/externos.csv")).map((f) => [f.id, { ...f, valor: Number(f.valor) }]));
const marcas = tabla(ruta("datos/deportes/deportistas_candidatas.csv")).filter((f) => f.confianza === "alta");
const de = (quien, medida) => {
  const f = marcas.find((m) => m.candidata === quien && m.medida === medida);
  if (!f) falla(`Falta "${medida}" de ${quien}`);
  return f;
};
const entero = (f) => Number(f.valor.match(/^\d+/)?.[0] ?? falla(`"${f.medida}" no empieza con un número`));

// ─── Las cuentas ───
const AY = "Luciana Aymar";
const fih = de(AY, "Jugadora del Año de la FIH");
const FIH = entero(fih);
const BALONES = ext.balones_messi;
const med = de(AY, "Medallas olímpicas");
const MED = entero(med);
const ct = de(AY, "Champions Trophy ganados");
const CT = entero(ct);
const mun = de(AY, "Mundiales ganados");
const MUN = entero(mun);
const TIT = dep.aymar_titulos.valor;
const JP = dep.aymar_juegos_panamericanos.valor;
const CP = dep.aymar_copas_panamericanas.valor;
const PJ = dep.aymar_partidos.valor;
const GOL = dep.aymar_goles.valor;
const EDAD = dep.aymar_edad_ultimo_premio.valor;
const VARON = dep.varon_premios_fih.valor;
if (FIH !== BALONES) falla("Aymar fue elegida la mejor del mundo tantas veces como Messi ganó el Balón de Oro");
if (!/ni hombres ni mujeres/.test(fih.comparacion) || VARON >= FIH) falla("Ningún varón ganó tantas veces el premio de la FIH");
if (MUN + CT + JP + CP !== TIT) falla("Los títulos por torneo suman el total");
if (dep.aymar_figura_mundial_2002.valor + dep.aymar_figura_mundial_2010.valor !== MUN || !/2002 y 2010/.test(mun.valor)) falla("Fue la figura de los dos Mundiales que ganó");
if (!/Guinness/.test(ct.comparacion)) falla("Nadie ganó más veces el Champions Trophy");
if (MED !== 4) falla("Ganó una medalla en cada uno de los cuatro Juegos Olímpicos que jugó");

const TITULO = "¿Quién es el mejor deportista argentino de la historia?";
const frases = [
  { id: "pregunta", paso: "Portada y pregunta", pausa: 900, texto: TITULO, golpe: "",
    ve: "Un afiche de papel con la pregunta sola, en letras grandes. Sin fotos: ella no aparece hasta el giro" },
  { id: "pensaste", paso: "Lo que piensa quien mira", pausa: 500, texto: "Seguro pensaste en Maradona o en Fangio.", golpe: "Fangio.",
    ve: "Se pegan dos figuritas: Maradona y Fangio" },
  { id: "balones", paso: "La vara", pausa: 700, texto: `O en Messi, que ganó ${BALONES} Balones de Oro.`, golpe: `${BALONES}`,
    ve: `La figurita de Messi, un ${BALONES} grande y ${BALONES} balones dorados que caen de a uno` },
  { id: "duena", paso: "El giro", pausa: 700, texto: "Pero ese número tiene otra dueña.", golpe: "dueña.",
    ve: "\"Ese número tiene OTRA DUEÑA\"" },
  { id: "aymar", paso: "El dato", pausa: 700, texto: `${AY} fue elegida ${FIH} veces la mejor jugadora de hockey del mundo.`, golpe: `${FIH}`,
    ve: `Primera vez que se la ve: entra corriendo, recortada, y caen los ${FIH} años del premio` },
  { id: "varones", paso: "El tamaño", pausa: 1300, texto: `El varón que más premios juntó llegó a ${VARON}.`, golpe: `${VARON}`,
    ve: `Dos columnas: Aymar ${FIH}, Jamie Dwyer (Australia) ${VARON}. Abajo, \"NADIE ganó más, ni varones ni mujeres\"` },
  { id: "titulos", paso: "Los títulos", pausa: 500, texto: `Con la Selección levantó ${TIT} títulos.`, golpe: `${TIT}`,
    ve: `Una repisa vacía y un ${TIT} grande. Las copas entran con las frases que siguen` },
  { id: "mundiales", paso: "Los títulos", pausa: 500, texto: `${MUN} fueron Mundiales, y en los dos la eligieron figura.`, golpe: "figura",
    ve: `${MUN} copas con su año, 2002 y 2010, cada una con el sello \"mejor jugadora\"` },
  { id: "champions", paso: "Los títulos", pausa: 500, texto: `Otros ${CT}, Champions Trophy: récord Guinness.`, golpe: "Guinness.",
    ve: `Se suman ${CT} copas` },
  { id: "america", paso: "Los títulos", pausa: 900, texto: `Los ${JP + CP} restantes, en torneos de toda América.`, golpe: `${JP + CP}`,
    ve: `Las últimas ${JP + CP}: ${JP} Juegos Panamericanos y ${CP} Copas Panamericanas. La repisa queda llena` },
  { id: "medallas", paso: "Los Juegos", pausa: 800, texto: `Fue a ${MED} Juegos Olímpicos y siempre volvió con medalla.`, golpe: "siempre",
    ve: `${MED} medallas con su año y su metal: ${med.valor.replace(/^\d+ \((.*)\)$/, "$1")}. Abajo: \"récord argentino, con Carlos Espínola\"` },
  { id: "partidos", paso: "La carrera en números", pausa: 700, texto: `En ${PJ} partidos metió ${GOL} goles.`, golpe: `${GOL}`,
    ve: `${PJ} puntos, uno por partido, y debajo ${GOL} bochas, una por gol` },
  { id: "edad", paso: "La carrera en números", pausa: 1200, texto: `A los ${EDAD} años seguía siendo la número uno.`, golpe: `${EDAD}`,
    ve: `Los ocho años del premio y el último, 2013, más grande: \"${EDAD} años, la mayor en ganar el premio hasta ese momento\". Abajo, una foto suya en juego, con su año (2010)` },
  { id: "retiro", paso: "El final", pausa: 1000, texto: "Y se despidió campeona, con un gol suyo en los penales.", golpe: "campeona,",
    ve: "\"Mendoza, 7 de diciembre de 2014\": un arco, la bocha que entra y el resultado de la definición contra Australia" },
  { id: "entonces", paso: "La respuesta", pausa: 1200, texto: "Entonces: la mejor de todos es Luciana Aymar.", golpe: "todos",
    ve: "La foto de Aymar saludando con la medalla. \"LA MEJOR\"" },
  { id: "comentarios", paso: "Cierre", pausa: 300, texto: "¿Estás de acuerdo?", golpe: "",
    ve: "La pregunta sola, grande, con las cuatro figuritas: Aymar, Fangio, Maradona y Messi" },
  ...CIERRE,
];
controlarFrases(frases, [TITULO], { tema: ["mejor"] });
const EN_LETRAS = { 2: "dos", 4: "cuatro", 5: "cinco", 6: "seis", 8: "ocho", 14: "catorce", 36: "treintayseis", 161: "cientosesentayuno", 376: "trescientossetentayseis" };
// Lo que lee el video (src/datos/aymar*.json): ninguna cifra escrita a mano en el componente
const anios = (v) => [...v.matchAll(/\b(?:19|20)\d\d\b/g)].map((m) => Number(m[0]));
const medallas = [...med.valor.matchAll(/(plata|bronce|oro) ([\d y]+)/g)].flatMap((m) => anios(m[2]).map((anio) => ({ anio, metal: m[1] }))).sort((a, b) => a.anio - b.anio);
if (medallas.length !== MED) falla("Las medallas de Aymar con su año no dan la cuenta");
const aniosDe = (id) => anios(dep[id].que_mide);
const titulos = { mundiales: anios(mun.valor), champions: aniosDe("aymar_champions"), juegos: aniosDe("aymar_juegos_panamericanos"), copas: aniosDe("aymar_copas_panamericanas") };
if (titulos.mundiales.length !== MUN || titulos.champions.length !== CT || titulos.juegos.length !== JP || titulos.copas.length !== CP) falla("Cada título tiene su año");
const final = { favor: dep.aymar_final_favor.valor, contra: dep.aymar_final_contra.valor, lugar: "Mendoza", fecha: dep.aymar_final_favor.que_mide.match(/Mendoza: ([^)]+)\)/)[1] };
if (process.argv.includes("--video")) escribirParaVideo("aymar", {
  titulo: TITULO, conclusion: "la mejor de todos es Luciana Aymar", frases, temaVariedad: ["mejor"], enLetras: EN_LETRAS,
  datos: { cortes: { fih: fih.corte, champions: ct.corte, medallas: med.corte, varon: dep.varon_premios_fih.corte, titulos: dep.aymar_titulos.corte, edad: dep.aymar_edad_ultimo_premio.corte, final: dep.aymar_final_favor.corte }, fih: FIH, fihAnios: anios(fih.valor), balones: BALONES, medallas, titulos: TIT, porTorneo: titulos, partidos: PJ, goles: GOL, edad: EDAD, edadAnio: Number(dep.aymar_edad_ultimo_premio.corte), varon: VARON, final },
});
const d = duracion(frases, EN_LETRAS);

writeFileSync(ruta("guiones/aymar-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-aymar.mjs\` con los datos de \`datos/deportes/\` y \`datos/futbol/\`: no se edita a mano. Segunda versión, aprobada por el autor el 21 de diciembre de 2026. La voz todavía no está grabada.

**La idea en una línea:** quien mira piensa en Messi, Maradona o Fangio. Messi tiene ${BALONES} Balones de Oro, y Luciana Aymar fue elegida ${FIH} veces la mejor jugadora de hockey del mundo. Después vienen sus títulos, sus medallas y su carrera en números, y el cierre toma partido a propósito, para polemizar.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${d.palabras} palabras, unos ${Math.round(d.voz)} s de voz y ${Math.round(d.reel)} s de reel (estimado).

## La portada

La pregunta sola, en un afiche de papel (elegido por el autor el 21 de diciembre de 2026). Aymar no sale en la portada: aparece recién en el giro.

## La voz y la pantalla

${tablaFrases(frases)}


## Las cifras

| Medida | Aymar | Con qué se compara | Fuente y corte |
|---|---|---|---|
| ${fih.medida} | ${fih.valor} | ${fih.comparacion}. Messi: ${BALONES} Balones de Oro | ${fih.fuente}, ${fih.corte}. France Football, 26/10/2026 |
| El varón con más premios de la FIH | | Jamie Dwyer (Australia): ${VARON} | ${dep.varon_premios_fih.fuente}, ${dep.varon_premios_fih.corte} |
| Títulos con la Selección | ${TIT} | ${MUN} Mundiales, ${CT} Champions Trophy, ${JP} Juegos Panamericanos y ${CP} Copas Panamericanas | ${dep.aymar_titulos.fuente} |
| ${mun.medida} | ${mun.valor} | Mejor jugadora de los dos | ESPN, 2002. FIH, 2010 |
| ${ct.medida} | ${ct.valor} (2001 2008 2009 2010 2012 2014) | ${ct.comparacion} | ${ct.fuente}, ${ct.corte} |
| Juegos Panamericanos y Copas Panamericanas | ${JP} (1999 2003 2007) y ${CP} (2001 2004 2013) | | ${dep.aymar_juegos_panamericanos.fuente}. ${dep.aymar_copas_panamericanas.fuente} |
| ${med.medida} | ${med.valor} | ${med.comparacion} | ${med.fuente}, ${med.corte} |
| Partidos y goles | ${PJ} y ${GOL} | | ${dep.aymar_partidos.fuente}. Goles: ${dep.aymar_goles.fuente} |
| Edad en su último premio | ${EDAD} | La mayor en ganarlo hasta ese momento | ${dep.aymar_edad_ultimo_premio.fuente}, ${dep.aymar_edad_ultimo_premio.corte} |
| Despedida | 7 de diciembre de 2014, a los 37 años | 1 a 1 con Australia y 3 a 1 en los penales. Hizo el primero | Gobierno de Mendoza, Guinness y Diario de Cuyo |

## Lo que hay que saber antes de grabar

- **"La mejor de todos" es una opinión, no un dato.** El autor la eligió el 20 de diciembre de 2026 para polemizar ("me gustaría que diga que es la mejor para polemizar"). Los datos la sostienen con una medida, cuántas veces fue elegida la mejor del mundo, y no demuestran nada sobre otras: ningún estudio compara deportistas de distintos deportes ni de distintas épocas. Por eso la frase va después de las cifras y no en el título, que sigue siendo una pregunta, y el cierre invita a discutirla. En la descripción conviene decirlo con todas las letras: "Es nuestra respuesta, con esta vara".
- **Los dos premios no son iguales.** El Balón de Oro lo vota la prensa y el de la FIH (desde 1998) mezcla otros votantes, distintos según el año: antes de nombrarlos en la descripción, mirarlo en la FIH. Ninguno de los dos premios sirve para comparar épocas: Fangio no tenía uno, y Maradona no podía ganar el Balón de Oro hasta 1995, cuando era solo para europeos.
- **El premio de 2009 fue compartido** con la holandesa Naomi van As. La FIH lo cuenta entre los ${FIH}. Si alguien lo marca, es cierto.
- **El desglose de los ${TIT} títulos es una suma nuestra**, torneo por torneo, y da lo mismo que las ${TIT} medallas de oro que publica La Nación. No cuenta los juveniles ni la Copa Panamericana de 2009, que ganó la Argentina: no encontramos que ella la haya jugado.
- **Partidos y goles:** Perfil dice que los ${PJ} suman juveniles y mayores, y la FIH los da como internacionales. Wikipedia pone 162 goles, sin fuente. No decir que son récord: ninguna fuente lo confirma.
- **${EDAD} años:** era la mayor en ganar el premio en 2013. No verificamos si alguien la superó después: la voz no lo dice y la pantalla aclara "hasta ese momento".
- **"Un gol suyo en los penales":** fue el primero de la definición, no el último.
- **Medallas olímpicas:** ${MED} es el récord de la Argentina, compartido con Carlos Espínola. Va en la pantalla.
- **El Mundial de 2026 de Las Leonas no es de Aymar:** se retiró en 2014. No mostrarla con esa copa.
- **Fotos:** solo las anotadas en \`src/estilo/licencias.ts\`, o cualquier otra de Commons con CC BY o más libre. Ninguna de Aymar antes del giro. Las de la FIH, las de Getty y las de la tele no.

## Otras dos premisas, si esta no convence

1. **Las medallas de las argentinas:** de 80 medallas olímpicas de verano de la Argentina, 16 son de mujeres o mixtas, y antes de 2000 fueron 3, todas de plata. Título: "¿Cuántas medallas olímpicas ganaron las argentinas?".
2. **Quién entra en las listas:** en la encuesta de Poliarquía de 2014, Aymar fue la única mujer entre los cinco primeros, y en la elección del deportista del siglo de 1999 los cinco candidatos eran varones. Título: "¿Cuántas mujeres entran entre los mejores deportistas argentinos?".
`);
console.log(`${d.palabras} palabras, ${d.voz.toFixed(1)} s de voz, ${d.reel.toFixed(1)} s de reel`);
