// Guion del video de trenes, segunda versión (23 de diciembre de 2026). Propuesta, sin aprobar.
// Uso:     node scripts/guion-voz-viajar-en-tren.mjs
// Lee:     datos/transporte/ (servicios y pasajeros de la CNRT)
// Escribe: guiones/viajar-en-tren-voz.md y src/datos/viajar-en-tren*.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const leer = (n) => tabla(ruta(`datos/transporte/${n}.csv`));
const larga = leer("trenes_servicios_2025_2026").filter((f) => f.tipo === "Larga Distancia");
const andan = larga.filter((f) => f.con_pasajeros_en_noviembre_2026 === "sí").map((f) => f.servicio);
const deBuenosAires = andan.filter((s) => /^(Retiro|Once|P\. Constitución)/.test(s));
const pas = leer("trenes_pasajeros_y_cargas").find((f) => f.anio === "2025");
const amba = +pas.pasajeros_pagos_amba;
const otros = +pas.pasajeros_larga_distancia + +pas.pasajeros_regionales + +pas.pasajeros_turisticos;
const total = amba + otros;
const de100 = (100 * amba) / total;
const fuera = leer("trenes_servicios_2025_2026").map((f) => ({ servicio: f.servicio, y2025: +f.pasajeros_2025, y2026: +f.pasajeros_2026_ene_nov })).sort((a, b) => b.y2025 - a.y2025);
const veces = fuera[0].y2025 / fuera[1].y2025;

// ─── Lo que tiene que ser cierto ───
if (andan.length !== 8) falla("Quedan 8 recorridos de larga distancia");
if (deBuenosAires.length !== 4 || !["Mar del Plata", "Rosario", "Junín", "Bragado"].every((c) => deBuenosAires.some((s) => s.includes(c)))) falla("Cuatro salen de Buenos Aires");
if (!andan.includes("Viedma-Bariloche (Río Negro)")) falla("Viedma-Bariloche sigue andando");
if (andan.filter((s) => s.includes("Chaco") || s.startsWith("Los Amores")).length !== 2) falla("En el Chaco, otros dos");
if (!fuera[0].servicio.startsWith("Posadas-Encarnación") || !fuera[1].servicio.includes("Mar del Plata") || Math.abs(veces - 2) > 0.1) falla("Posadas-Encarnación llevó el doble que Mar del Plata en 2025");
if (fuera.some((f) => f.y2026 > fuera[0].y2026)) falla("También es el más usado en 2026");
for (const c of ["Retiro-Córdoba", "Retiro-Tucumán"]) if (larga.find((f) => f.servicio.startsWith(c))?.ultimo_mes_con_pasajeros !== "Sep 2025") falla("Córdoba y Tucumán, hasta 2025");
if (pas.meses !== "año completo" || Math.round(de100) !== 99) falla("99 de cada 100");

const TITULO = "¿A dónde se puede viajar en tren en la Argentina?";
const CONCLUSION = "Todavía se puede ir lejos, pero a pocos lugares";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "El tablero de una estación: las letras giran y no terminan de formar un destino" },
  { id: "salen", paso: "La respuesta", pausa: 700, texto: "Desde Buenos Aires, a Mar del Plata, Rosario, Junín y Bragado.", golpe: "Mar", ve: 'El tablero escribe cada nombre con la voz y, en el mapa, sale su línea. "Con pasajeros en noviembre de 2026"' },
  { id: "sur", paso: "La respuesta", pausa: 700, texto: "En la Patagonia, de Viedma a Bariloche: unos 820 kilómetros, el más largo.", golpe: "820", ve: "Una ventanilla: pasa el mar, pasa la estepa y aparece la montaña" },
  { id: "chaco", paso: "La respuesta", pausa: 700, texto: "Y en el Chaco funcionan dos recorridos.", golpe: "dos.", ve: "En el mapa se dibujan las dos líneas chaqueñas, con sus puntas: Sáenz Peña y Chorotis, Cacuí y Los Amores" },
  { id: "norte", paso: "Lo que ya no está", pausa: 800, texto: "Hasta 2025 también se llegaba a Córdoba y Tucumán.", golpe: "Tucumán.", ve: 'Dos líneas largas salen de Retiro y se vuelven punteadas. "Último mes con pasajeros: septiembre de 2025"' },
  { id: "giro", paso: "La sorpresa", pausa: 700, texto: "Pero el tren más usado del interior cruza a otro país.", golpe: "otro", ve: "Un puente visto desde arriba, con un tren que entra de un lado y no se ve a dónde sale" },
  { id: "paraguay", paso: "La sorpresa", pausa: 900, texto: "Une Posadas con Encarnación, en Paraguay.", golpe: "Encarnación,", ve: "El tren termina de cruzar el Paraná y aparecen los dos nombres, uno en cada orilla" },
  { id: "doble", paso: "La sorpresa", pausa: 900, texto: "En 2025 llevó el doble de pasajeros que el de Mar del Plata.", golpe: "doble", ve: `Dos pilas de boletos: "Posadas-Encarnación, ${n1(fuera[0].y2025 / 1e6)} millones" y "Mar del Plata, ${n1(fuera[1].y2025 / 1e6)} millones"` },
  { id: "casi-todos", paso: "La escala", pausa: 1000, texto: `Igual, ${Math.round(de100)} de cada 100 viajes son en el Área Metropolitana de Buenos Aires.`, golpe: `${Math.round(de100)}`, ve: `Cien boletos sobre una mesa: 99 se juntan de un lado y queda uno para todo el resto. "Viajes en tren, 2025"` },
  { id: "entonces", paso: "Qué significa", pausa: 1000, texto: "Entonces: todavía se puede ir lejos, pero a pocos lugares.", golpe: "pocos", ve: "El mapa del país con todas las líneas que quedaron encendidas" },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿A qué ciudad te gustaría llegar en tren?", golpe: "ciudad", ve: "El tablero del comienzo, con un renglón en blanco que titila" },
  ...CIERRE,
];
const enLetras = { 820: "ochocientosveinte", 2025: "dosmilveinticinco", 99: "noventaynueve", 100: "cien" };
const TEMA = ["tren"];
controlarFrases(frases, [TITULO, CONCLUSION], { tema: TEMA });
const d = duracion(frases, enLetras);
escribirParaVideo("viajar-en-tren", { titulo: TITULO, conclusion: CONCLUSION, frases, enLetras, temaVariedad: TEMA, datos: { andan, deBuenosAires, larga, amba, otros, total, fuera } });
writeFileSync(ruta("guiones/viajar-en-tren-voz.md"), `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-viajar-en-tren.mjs\`: no se edita a mano. 23 de diciembre de 2026. **Propuesta, sin aprobar. Sin voz grabada.**

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

**La idea en una línea:** en tren todavía se puede ir lejos, pero a pocos destinos, y el más usado fuera de Buenos Aires cruza a Paraguay.

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

Lo que se ve es una propuesta.

${tablaFrases(frases)}

## En qué se apoya

- **Los ${andan.length} recorridos de larga distancia:** los que la CNRT clasifica así y tuvieron pasajeros en noviembre de 2026: ${andan.join(", ")}. Aparte hay trenes regionales y turísticos. **Antes de grabar, revisar si hay un mes más nuevo.**
- **Córdoba y Tucumán:** el último mes con pasajeros fue septiembre de 2025. No decimos por qué ni si vuelven.
- **Los 820 kilómetros:** medidos en el mapa. La Bolsa de Comercio de Rosario da 817.
- **Posadas-Encarnación:** ${n0(fuera[0].y2025)} pasajeros en 2025, contra ${n0(fuera[1].y2025)} de Constitución-Mar del Plata (${n1(veces)} veces). De enero a noviembre de 2026 la diferencia es menor: ${n0(fuera[0].y2026)} y ${n0(fuera[1].y2026)} (${n1(fuera[0].y2026 / fuera[1].y2026)} veces). Por eso la voz dice el año. Es un viaje corto, y la CNRT lo clasifica como regional.
- **Los viajes de 2025:** ${n0(amba)} boletos pagos en el Área Metropolitana de Buenos Aires y ${n0(otros)} pasajeros de larga distancia, regionales y turísticos. Son ${n1(de100)}% y ${n1(100 - de100)}%. Quien viaja sin pagar no figura.
- **La voz nombra los de larga distancia y el de Posadas.** Los demás regionales y los turísticos (Salta, Córdoba, Neuquén, Jujuy, Chubut) van en el mapa, no en la voz.
- **No atribuye los cambios a un gobierno ni a una medida.**
`);
console.log(`viajar-en-tren: ${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras, total ${total}, ${n1(de100)}`);
