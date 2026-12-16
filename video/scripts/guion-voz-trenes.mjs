// Guion del video de trenes (23 de diciembre de 2026). Propuesta, sin aprobar.
// Uso:     node scripts/guion-voz-trenes.mjs
// Lee:     datos/transporte/sitio/ (copias de las tablas de la página Movilidad y el cuadro de localidades de Benedetti)
// Escribe: guiones/trenes-voz.md y src/datos/trenes*.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const leer = (n) => tabla(ruta(`datos/transporte/sitio/${n}.csv`));
const prov = leer("trenes_vias_provincias").map((f) => ({ nombre: f.territorio, activas: +f.activas_km, abandonadas: +f.abandonadas_km, desmanteladas: +f.desmanteladas_km, total: +f.total_km }));
const suma = (k) => prov.reduce((s, p) => s + p[k], 0);
const [ACT, ABA, DES, TOT] = ["activas", "abandonadas", "desmanteladas", "total"].map(suma);
const pct = (100 * ACT) / TOT;
const vias = leer("trenes_vias");
const inicio = vias.find((f) => f.vias_km !== "");
const maximo = vias.flatMap((f) => [f.vias_km, f.vias_km_muller, f.vias_km_regalsky].filter(Boolean).map((v) => ({ anio: +f.anio, km: +v }))).sort((a, b) => b.km - a.km)[0];
const loc = Object.fromEntries(leer("localidades_con_tren_de_pasajeros").map((f) => [f.anio, +f.localidades]));
const orden = [...prov].sort((a, b) => b.activas - a.activas);
const tres = orden.slice(0, 3);
const pctTres = (100 * tres.reduce((s, p) => s + p.activas, 0)) / ACT;
const sin = prov.filter((p) => p.activas === 0).map((p) => p.nombre);

// ─── Lo que tiene que ser cierto ───
if (!(pct > 51 && pct < 57)) falla("Poco más de la mitad");
if (tres.map((p) => p.nombre).join() !== "Buenos Aires,Santa Fe,Córdoba") falla("Buenos Aires, Santa Fe y Córdoba son las tres con más vías activas");
if (sin.join() !== "Formosa") falla("Formosa es la única sin vías activas");
if (maximo.anio !== 1952 || !(maximo.km > 43500 && maximo.km < 44000)) falla("El máximo fue en 1952, casi 44 mil");
if (+inicio.anio !== 1860) falla("El primer dato es de 1860");

const TITULO = "¿Cuántas vías de tren siguen activas en la Argentina?";
const CONCLUSION = "Tener vías cerca depende de la provincia donde vivas";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 500, texto: TITULO, golpe: "", ve: "Unas vías que se pierden en el pasto, a la altura de los rieles" },
  { id: "respuesta", paso: "La respuesta", pausa: 750, texto: `${Math.round(ACT / 1000)} mil kilómetros: poco más de la mitad.`, golpe: "mitad.", ve: `Un tramo de vía visto desde arriba: los durmientes de la mitad se borran. "${n1(pct)}% de las vías del mapa"` },
  { id: "resto", paso: "La respuesta", pausa: 750, texto: "El resto figura abandonado o desmantelado en el mapa oficial.", golpe: "abandonado", ve: `El mapa del país con todas las vías. Se apagan ${n0(ABA)} km abandonados y ${n0(DES)} desmantelados. Abajo: "Instituto Geográfico Nacional, sin fecha"` },
  { id: "inicio", paso: "La historia", pausa: 600, texto: `En ${inicio.anio}, la red medía ${inicio.vias_km} kilómetros.`, golpe: `${inicio.vias_km}`, ve: "Una locomotora a vapor de archivo, recortada, sobre un riel corto" },
  { id: "maximo", paso: "La historia", pausa: 700, texto: `En ${maximo.anio} llegó a su máximo: casi 44 mil.`, golpe: "máximo:", ve: `El riel crece hasta cruzar el cuadro y el contador sube a ${n0(maximo.km)}` },
  { id: "achico", paso: "La historia", pausa: 600, texto: "Después se achicó.", golpe: "achicó.", ve: "El riel se acorta. La curva de los estudios históricos termina en 1998" },
  { id: "pasajeros", paso: "Las estaciones", pausa: 500, texto: "Y muchos pueblos dejaron de tener tren de pasajeros.", golpe: "pueblos", ve: "Un andén vacío con su cartel de estación" },
  { id: "localidades", paso: "Las estaciones", pausa: 1000, texto: `En 1980 paraba en ${loc[1980]} localidades. En 1998, en ${loc[1998]}.`, golpe: `${loc[1998]}.`, ve: `Una pared de ${loc[1980]} boletos de cartón: se caen hasta que quedan ${loc[1998]}` },
  { id: "giro", paso: "El mapa de hoy", pausa: 500, texto: "Pero no quedó igual en todo el mapa.", golpe: "igual", ve: "Vuelve el mapa, solo con las vías activas" },
  { id: "tres", paso: "El mapa de hoy", pausa: 700, texto: `Buenos Aires, Santa Fe y Córdoba concentran el ${n0(pctTres)}% de las activas.`, golpe: `${n0(pctTres)}%`, ve: `Las tres provincias se encienden, con sus kilómetros: ${tres.map((p) => n0(p.activas)).join(", ")}` },
  { id: "formosa", paso: "El mapa de hoy", pausa: 900, texto: "En Formosa no hay ninguna.", golpe: "ninguna.", ve: `La cámara va a Formosa: ${n0(prov.find((p) => p.nombre === "Formosa").desmanteladas)} km punteados, todos desmantelados` },
  { id: "entonces", paso: "Qué significa", pausa: 800, texto: "Entonces: tener vías cerca depende de la provincia donde vivas.", golpe: "provincia", ve: "El mapa entero, cada provincia con su kilometraje activo" },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Todavía pasa el tren por tu ciudad?", golpe: "tren", ve: "Una barrera baja y un tren cruza el cuadro" },
  ...CIERRE,
];
const enLetras = { [Math.round(ACT / 1000)]: "veintiun", 1860: "milochocientossesenta", 39: "treintaynueve", 1952: "milnovecientoscincuentaydos", 44: "cuarentaycuatro", 1980: "milnovecientosochenta", 719: "setecientosdiecinueve", 1998: "milnovecientosnoventayocho", 159: "cientocincuentaynueve", [Math.round(pctTres)]: "sesentaydos" };
const TEMA = ["tren"];
controlarFrases(frases, [TITULO, CONCLUSION], { tema: TEMA });
const d = duracion(frases, enLetras);
escribirParaVideo("trenes", { titulo: TITULO, conclusion: CONCLUSION, frases, enLetras, temaVariedad: TEMA, datos: { provincias: prov, historia: vias, localidades: loc } });
writeFileSync(ruta("guiones/trenes-voz.md"), `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-trenes.mjs\`: no se edita a mano. 23 de diciembre de 2026. **Descartado el 23 de diciembre de 2026: el autor pidió guiones nuevos (ruta-40 y viajar-en-tren). Sin voz grabada.**

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

**La idea en una línea:** la red llegó a casi 44 mil kilómetros y después se achicó, pero no quedó igual en todos lados, entonces tener vías cerca depende de la provincia.

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}

## La cuenta

| Vías en el mapa del IGN | Kilómetros | Parte |
|---|---|---|
${[["Activas", ACT], ["Abandonadas", ABA], ["Desmanteladas", DES], ["Total", TOT]].map(([n, v]) => `| ${n} | ${n0(v)} | ${n1((100 * v) / TOT)}% |`).join("\n")}

- **Por qué el mapa del Instituto Geográfico Nacional:** es la cuenta que está en la página Movilidad, cubre todo el país y separa por provincia. No declara de qué fecha es, y la pantalla lo dice.
- **Otra fuente da parecido:** en la red de cargas, la CNRT cuenta 15.799 km en explotación y 14.467 sin operación en 2025, 52% en uso.
- **"Activa" es como figura en el mapa.** No dice cuántos trenes pasan ni si llevan pasajeros.
- **El máximo de 1952 y los 21 mil de hoy salen de cuentas distintas.** El guion no los resta ni dice cuántos kilómetros se perdieron.
- **Las localidades:** Benedetti, página 76, las que tenían estación para el servicio de pasajeros. Mide dónde paraba el tren, no pueblos que desaparecieron. Esta cifra no está en el sitio.
- **No dice por qué se achicó la red,** ni la atribuye a un gobierno o una medida.
`);
console.log(`trenes: ${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
