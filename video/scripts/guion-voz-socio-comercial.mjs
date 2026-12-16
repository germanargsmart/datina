// El reel "¿Quién es el mayor socio comercial de la Argentina?" (20 de diciembre de 2026). El autor: "no me gusta quién es el
// mayor cliente, quizás quién es el mayor socio comercial". Un socio comercial se mide con las dos puntas, lo que se vende y lo
// que se compra, así que cambia el guion entero y no solo la pregunta. Reemplaza a compradores-incognita en QuienReel.
//
// Uso, desde video/:  node scripts/guion-voz-socio-comercial.mjs
// Lee:     ../sitio/datos/comercio_socios_historia.csv, comercio_socios.csv, rutas_exportaciones.csv y rutas_importaciones.csv
// Escribe: guiones/socio-comercial-voz.md y src/datos/socio-comercial*.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE_ANTERIOR as CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const sitio = (n) => tabla(fileURLToPath(new URL(`../../sitio/datos/${n}.csv`, import.meta.url)));
const num = (v) => Number(v || 0);

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const historia = sitio("comercio_socios_historia");
const ANIO = Math.max(...historia.map((f) => num(f.anio)));
const delAnio = (a) => {
  const filas = historia.filter((f) => num(f.anio) === a).map((f) => ({ nombre: f.pais, codigo: f.codigo, vende: num(f.exportaciones), compra: num(f.importaciones) }));
  const total = filas.reduce((s, f) => s + f.vende + f.compra, 0);
  return filas.map((f) => ({ ...f, suma: f.vende + f.compra, parte: ((f.vende + f.compra) / total) * 100 })).sort((x, y) => y.suma - x.suma);
};
const anios = [...new Set(historia.map((f) => num(f.anio)))].sort();
const DESDE = anios[0];
const conPais = (a) => delAnio(a).filter((f) => f.codigo !== "sin_pais");
if (anios.length !== ANIO - DESDE + 1 || anios.some((a) => conPais(a)[0].nombre !== "Brasil")) falla("Brasil es el mayor socio todos los años");
const socios = conPais(ANIO).slice(0, 5);
const sinPais = delAnio(ANIO).find((f) => f.codigo === "sin_pais");
if (socios.slice(0, 4).map((p) => p.nombre).join() !== "Brasil,China,Estados Unidos,Chile") falla("Los cuatro mayores socios son Brasil, China, Estados Unidos y Chile: la portada los muestra");
// También con los últimos doce meses, para que el video no nazca viejo
const ultimos = sitio("comercio_socios").filter((f) => f.tipo === "pais").sort((a, b) => num(b.intercambio) - num(a.intercambio));
if (ultimos[0].pais !== "Brasil") falla("Brasil es el mayor socio de los últimos doce meses");

const ventas = sitio("rutas_exportaciones").filter((f) => num(f.anio) === ANIO);
const compras = sitio("rutas_importaciones").filter((f) => num(f.anio) === ANIO);
const reparto = (filas, pais, clave, valor) => {
  const suyas = filas.filter((f) => f.pais === pais);
  const total = suyas.reduce((s, f) => s + num(f[valor]), 0);
  const m = new Map();
  for (const f of suyas) m.set(f[clave], (m.get(f[clave]) ?? 0) + num(f[valor]));
  return [...m].map(([k, v]) => ({ k, usd: v, pct: (v / total) * 100 })).sort((a, b) => b.usd - a.usd);
};
const vende = (pais) => reparto(ventas, pais, "subrubro", "millones_usd");
const compra = (pais) => reparto(compras, pais, "grupo", "millones_usd_cif");
const primero = (lista, k, que) => (lista[0].k === k ? lista[0].pct : falla(que));
// "maq": bienes de capital (máquinas y equipos) y sus piezas. "tra": autos
const CHINA = { va: primero(vende("China"), "Semillas y frutos oleaginosos", "Lo que más compra China es soja"), viene: primero(compra("China"), "maq", "Lo que más vende China son máquinas") };
const EEUU = { va: primero(vende("Estados Unidos"), "Petróleo crudo", "Lo que más compra Estados Unidos es petróleo"), viene: primero(compra("Estados Unidos"), "maq", "Lo que más vende Estados Unidos son máquinas") };
const autosBr = compra("Brasil").find((x) => x.k === "tra");
const BRASIL = { va: primero(vende("Brasil"), "Material de transporte terrestre", "Lo que más compra Brasil son vehículos"), viene: autosBr.pct };
const autosTodos = compras.filter((f) => f.grupo === "tra");
const autosDe = (p) => autosTodos.filter((f) => f.pais === p).reduce((s, f) => s + num(f.millones_usd_cif), 0);
const AUTOS_BR = (autosDe("Brasil") / autosTodos.reduce((s, f) => s + num(f.millones_usd_cif), 0)) * 100;
if (AUTOS_BR < 50) falla("Más de la mitad de los autos importados viene de Brasil");

// Los miles de millones de Brasil, en palabras para la voz ("treinta y un mil millones"): la voz dice lo que muestra el cartel
const DECENAS = { 2: "veinti", 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
const UNIDAD = ["", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
const enPalabras = (n) => {
  if (n < 21 || n > 99) falla(`Escribir ${n} en palabras para la voz`);
  const [d, u] = [Math.floor(n / 10), n % 10];
  return d === 2 ? `veinti${u === 1 ? "ún" : UNIDAD[u]}` : `${DECENAS[d]}${u ? ` y ${UNIDAD[u]}` : ""}`;
};
const MILES_BR = Math.floor(socios[0].suma / 1000);

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Quién es el mayor socio comercial de la Argentina?";
const CONCLUSION = "El mayor socio es un vecino, y la ruta es de doble mano";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 1300, texto: TITULO, golpe: "", ve: 'Las siluetas de China, Estados Unidos, Brasil y Chile toman su bandera de a una, con "Elegí uno"' },
  { id: "medida", paso: "Cómo se mide", pausa: 900, texto: `Sumemos lo que vendemos y lo que compramos, en ${ANIO}.`, golpe: "compramos,", ve: 'Una ruta al medio: "Lo que VENDEMOS" sale para un lado y "lo que COMPRAMOS" entra por el otro' },
  { id: "china", paso: "El que todos esperan", pausa: 1500, texto: "China se lleva soja y nos manda máquinas.", golpe: "soja", ve: `La bandera de China, su silueta llena de porotos y el cartel "Vendemos y compramos: US$ ${n0(socios[1].suma)} millones". Va: "Soja y otras semillas, ${n1(CHINA.va)}%". Viene: "Máquinas, equipos y piezas, ${n1(CHINA.viene)}%"` },
  { id: "eeuu", paso: "El que sigue", pausa: 1700, texto: "Estados Unidos busca, sobre todo, petróleo.", golpe: "petróleo.", ve: `La bandera, la silueta llena de petróleo y el cartel "Vendemos y compramos: US$ ${n0(socios[2].suma)} millones". Va: "Petróleo crudo, ${n1(EEUU.va)}%". Viene: "Máquinas, equipos y piezas, ${n1(EEUU.viene)}%"` },
  { id: "brasil", paso: "Quién es el primero", pausa: 500, texto: "Pero el primero está acá al lado: Brasil.", golpe: "Brasil.", ve: `La bandera de Brasil y "${n1(socios[0].parte)}% de todo lo que vendemos y compramos. Primero todos los años desde ${DESDE}"` },
  { id: "plata", paso: "Cuánta plata", pausa: 1900, texto: `Más de ${enPalabras(MILES_BR)} mil millones de dólares, en un año.`, golpe: "millones", ve: `El cartel "Vendemos y compramos: US$ ${n0(socios[0].suma)} millones" se pega al lado de "Desde ${DESDE}"` },
  { id: "curioso", paso: "El giro", pausa: 700, texto: "Y lo curioso es qué intercambiamos:", golpe: "", ve: "La cámara entra en el círculo azul y la cinta blanca de la bandera se vuelve una ruta vacía" },
  { id: "autos", paso: "La respuesta", pausa: 1600, texto: "Les vendemos autos y les compramos autos.", golpe: "autos", ve: `Dos camionetas van por una mano y un camión con autos viene por la otra. De lo que le vendemos: "Vehículos y autopartes, ${n1(BRASIL.va)}%". De los autos que importamos: "Vienen de Brasil, ${n1(AUTOS_BR)}%"` },
  { id: "significa", paso: "Qué significa", pausa: 1700, texto: "Entonces: el mayor socio es un vecino, y la ruta es de doble mano.", golpe: "vecino,", ve: `Se escribe "${CONCLUSION}". Debajo, los cinco mayores socios, cada barra con su bandera: ${socios.map((p) => `${p.nombre} ${n1(p.parte)}%`).join(", ")}` },
  { id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Y vos, quién pensabas que era?", golpe: "", ve: "Vuelven las cuatro siluetas con su bandera, para elegir" },
  ...CIERRE,
];
controlarFrases(frases, [CONCLUSION], { tema: ["compr"] });
const EN_LETRAS = { 2025: "dosmilveinticinco" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

writeFileSync(new URL("../guiones/socio-comercial-voz.md", import.meta.url), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-socio-comercial.mjs\` con las tablas del sitio: no se edita a mano.

**Grabado el 20 de diciembre de 2026**, voz grave: la primera toma con "Dale, graba" y la segunda con "Decí lo que veo", para que la voz diga lo mismo que la pantalla (lo que vendemos y compramos, y los dólares de Brasil). Otra toma gasta crédito y necesita otro sí. El video es QuienReel (\`src/videos/comercio-afiches/ReelQuien.tsx\`).

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: INDEC (${ANIO})".

## Las cifras

Comercio de bienes de ${ANIO}. Tablas del sitio: \`comercio_socios_historia.csv\`, \`rutas_exportaciones.csv\` y \`rutas_importaciones.csv\`.

| País | De todo el comercio | Le vendemos (millones de dólares) | Le compramos (millones de dólares) |
|---|---|---|---|
${socios.map((p) => `| ${p.nombre} | ${n1(p.parte)}% | ${n0(p.vende)} | ${n0(p.compra)} |`).join("\n")}

## Lo que hay que saber antes de publicar

- **Socio comercial es la suma de lo que se vende y lo que se compra** (el INDEC lo llama intercambio comercial). Las ventas van a valor FOB y las compras a valor CIF, que incluye flete y seguro.
- **${DESDE} es donde empieza la tabla.** Brasil fue el mayor socio en los ${anios.length} años, y también en los últimos doce meses con datos, pero ahí la ventaja sobre China es más chica (${n0(num(ultimos[0].intercambio))} contra ${n0(num(ultimos[1].intercambio))} millones).
- **${n1(sinPais.parte)}% del comercio no tiene país en la tabla,** casi todo ventas con secreto estadístico. La ventaja de Brasil es de ${n1(socios[0].parte - socios[1].parte)} puntos: el orden vale "entre los países informados", y la pantalla lo dice.
- **"Les compramos autos":** los autos son ${n1(BRASIL.viene)}% de lo que se le compra a Brasil, no lo que más se le compra. Por eso la pantalla muestra otra cifra: ${n1(AUTOS_BR)}% de los autos importados, por valor, viene de Brasil.
- **"Les vendemos autos"** es el grupo "Material de transporte terrestre": autos, camionetas, camiones y autopartes.
- **"Máquinas"** son los bienes de capital y sus piezas, que incluyen computadoras y equipos.
- "Soja" para China es el grupo "Semillas y frutos oleaginosos", casi todo poroto.
`);
const ficha = (nombre, d, rotulos) => ({ nombre, parte: socios.find((p) => p.nombre === nombre).parte, usd: socios.find((p) => p.nombre === nombre).suma, va: { producto: rotulos[0], pct: d.va }, viene: { producto: rotulos[1], pct: d.viene } });
escribirParaVideo("socio-comercial", {
  titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["compr"], enLetras: EN_LETRAS,
  datos: {
    anio: ANIO, desde: DESDE, sinPais: sinPais.parte, fuente: `INDEC (${ANIO})`,
    china: ficha("China", CHINA, ["Soja y otras semillas", "Máquinas, equipos y piezas"]),
    eeuu: ficha("Estados Unidos", EEUU, ["Petróleo crudo", "Máquinas, equipos y piezas"]),
    brasil: ficha("Brasil", { va: BRASIL.va, viene: AUTOS_BR }, ["Vehículos y autopartes", "Vienen de Brasil"]),
    mayores: socios.map(({ nombre, parte, suma }) => ({ nombre, parte, usd: suma })),
  },
});
console.log(`socio-comercial: ${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
