// Guion del video de rutas, segunda versión (23 de diciembre de 2026). Propuesta, sin aprobar.
// Uso:     node scripts/guion-voz-ruta-40.mjs
// Lee:     datos/transporte/ (medición sobre el trazado de Vialidad) y datos/transporte/sitio/ (tablas de la página Movilidad)
// Escribe: guiones/ruta-40-voz.md y src/datos/ruta-40*.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const leer = (n) => tabla(ruta(`datos/transporte/${n}.csv`));
const largos = leer("rutas_nacionales_largo").map((f) => ({ ruta: f.ruta, km: +f.km_medidos_en_la_capa })).sort((a, b) => b.km - a.km);
const KM = Math.floor(largos[0].km); // el de la página Movilidad
const KM_OFICIAL = 5194; // Vialidad Nacional: argentina.gob.ar/noticias/ruta-40-un-puente-al-conocimiento
const VELOCIDAD = 80;
const HORAS = 8;
const dias = (km) => km / VELOCIDAD / HORAS;
const porProvincia = Object.fromEntries(leer("rutas_nacionales_por_provincia").filter((f) => f.ruta === "40").map((f) => [f.provincia, +f.km_medidos_en_la_capa]));
const PROVINCIAS = Object.keys(porProvincia).length;
const orden = Object.entries(porProvincia).sort((a, b) => b[1] - a[1]);
const diasSantaCruz = dias(porProvincia["Santa Cruz"]);
const minutosTucuman = (60 * porProvincia["Tucumán"]) / VELOCIDAD;
const SIN_PAVIMENTO_IGN = 750; // al menos: mapa del IGN, guiones/transporte-datos.md
const nacional = leer("sitio/vial_red").find((f) => f.red === "nacional");

// ─── Lo que tiene que ser cierto ───
if (largos[0].ruta !== "40") falla("La más larga es la 40");
if (Math.min(KM, KM_OFICIAL) <= 5000) falla("Más de 5 mil kilómetros");
if (Math.round(dias(KM)) !== 8 || Math.round(dias(KM_OFICIAL)) !== 8) falla("8 días");
if (PROVINCIAS !== 11) falla("11 provincias");
if (orden[0][0] !== "Santa Cruz" || Math.abs(diasSantaCruz - 2) > 0.15) falla("Santa Cruz lleva 2 días");
if (orden.at(-1)[0] !== "Tucumán" || Math.abs(minutosTucuman - 30) > 3) falla("Tucumán se cruza en unos 30 minutos");
if (Math.round(+nacional.pct_pavimento / 10) !== 9) falla("9 de cada 10 kilómetros nacionales");
if (100 - (100 * SIN_PAVIMENTO_IGN) / KM >= +nacional.pct_pavimento) falla("A la 40 le falta más que al promedio de las nacionales");

const TITULO = "¿Cuánto se tarda en recorrer la ruta más larga de la Argentina?";
const CONCLUSION = "Para hacer la 40 entera, calculá más de 8 días";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "Desde adentro de un auto: una ruta recta, la cordillera al fondo y un cartel que se acerca" },
  { id: "respuesta", paso: "La respuesta", pausa: 900, texto: `A ${VELOCIDAD} por hora, ${Math.round(dias(KM))} días de ${HORAS} horas al volante.`, golpe: "días", ve: `El cielo pasa del día a la noche ocho veces y un contador va de "Día 1" a "Día 8". "${VELOCIDAD} km por hora, ${HORAS} horas por día"` },
  { id: "la40", paso: "La ruta", pausa: 700, texto: `Es la 40: pasa los 5 mil kilómetros y une ${PROVINCIAS} provincias.`, golpe: "40:", ve: "El cartel de la 40 llena la pantalla y se abre en el mapa del país, con la línea entera" },
  { id: "santa-cruz", paso: "El viaje", pausa: 700, texto: `Empieza en Santa Cruz, junto al mar, y solo ahí se van ${Math.round(diasSantaCruz)} días.`, golpe: `${Math.round(diasSantaCruz)}`, ve: `El auto avanza por la estepa. Santa Cruz se enciende en el mapa: "${n0(porProvincia["Santa Cruz"])} km". El contador llega a "Día 2"` },
  { id: "tucuman", paso: "El viaje", pausa: 800, texto: "Tucumán, en cambio, se cruza en unos 30 minutos.", golpe: "30", ve: `La línea sube rápido por siete provincias y pasa por Tucumán en un parpadeo: "${n0(porProvincia["Tucumán"])} km"` },
  { id: "giro", paso: "El giro", pausa: 500, texto: "Pero la cuenta tiene una trampa: supone que todo es asfalto.", golpe: "trampa.", ve: "El auto pasa del asfalto al ripio: la imagen tiembla y el contador se frena" },
  { id: "excepcion", paso: "El giro", pausa: 800, texto: "Entre las rutas nacionales, 9 de cada 10 kilómetros están pavimentados.", golpe: "9", ve: `Diez tramos en fila, nueve grises y uno de tierra. "${n1(+nacional.pct_pavimento)}% pavimentado, 2023"` },
  { id: "tramos", paso: "El giro", pausa: 800, texto: "En la 40 todavía quedan partes sin asfaltar, sobre todo en el norte.", golpe: "norte.", ve: `Un camino de montaña con la huella marcada. En el mapa, la línea se vuelve punteada en Salta y Jujuy. "Al menos ${SIN_PAVIMENTO_IGN} km, según el mapa del IGN"` },
  { id: "entonces", paso: "Qué significa", pausa: 1000, texto: "Entonces: para hacer la 40 entera, calculá más de 8 días.", golpe: "más", ve: "El auto llega a La Quiaca, en el límite con Bolivia. El contador queda en \"Día 8\" y la línea del mapa, completa" },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Vos por qué provincia arrancarías?", golpe: "provincia", ve: "Las once provincias con su nombre y la pregunta en grande" },
  ...CIERRE,
];
const enLetras = { 80: "ochenta", 8: "ocho", 40: "cuarenta", 5: "cinco", 11: "once", 2: "dos", 30: "treinta", 9: "nueve", 10: "diez" };
const TEMA = ["ruta"];
controlarFrases(frases, [TITULO, CONCLUSION], { tema: TEMA });
const d = duracion(frases, enLetras);
escribirParaVideo("ruta-40", { titulo: TITULO, conclusion: CONCLUSION, frases, enLetras, temaVariedad: TEMA, datos: { km: KM, kmOficial: KM_OFICIAL, velocidad: VELOCIDAD, horas: HORAS, porProvincia, sinPavimentoIgn: SIN_PAVIMENTO_IGN, nacional } });
writeFileSync(ruta("guiones/ruta-40-voz.md"), `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-ruta-40.mjs\`: no se edita a mano. 23 de diciembre de 2026. **Propuesta, sin aprobar. Sin voz grabada.**

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

**La idea en una línea:** la 40 se podría hacer en 8 días de 8 horas, pero todavía tiene partes sin pavimentar, entonces conviene calcular más.

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

Lo que se ve es una propuesta.

${tablaFrases(frases)}

## En qué se apoya

- **Los 8 días son una cuenta nuestra:** ${n0(KM)} km a ${VELOCIDAD} km por hora son ${n1(KM / VELOCIDAD)} horas, ${n1(dias(KM))} días de ${HORAS} horas. Con el largo oficial, ${n0(KM_OFICIAL)} km, da ${n1(dias(KM_OFICIAL))}. No cuenta paradas, y en los tramos de ripio se va más despacio: la pantalla dice la velocidad.
- **"Pasa los 5 mil kilómetros":** la página Movilidad mide ${n0(KM)} km sobre el trazado de Vialidad y el largo oficial es ${n0(KM_OFICIAL)}. La frase vale con los dos.
- **Los tramos sin pavimentar:** están sobre todo en Jujuy y Salta, y no encontramos un total oficial. El mapa del IGN da al menos 750 km. Por eso la voz no dice cuántos.
- **"Sobre todo en el norte":** Salta y Jujuy. No es un dato oficial: los sitios que lo detallan (ruta0 y Wikipedia) no coinciden en los kilómetros, y también quedan partes en Santa Cruz.
- **Santa Cruz y Tucumán:** ${n0(porProvincia["Santa Cruz"])} km, ${n1(diasSantaCruz)} días, y ${n0(porProvincia["Tucumán"])} km, ${n0(minutosTucuman)} minutos, a la misma velocidad.
- **Rutas nacionales:** ${n1(+nacional.pct_pavimento)}% pavimentado en 2023 (Consejo Vial Federal). Las provinciales y los caminos rurales no entran.
- **No dice en qué estado está el pavimento.**
`);
console.log(`ruta-40: ${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
