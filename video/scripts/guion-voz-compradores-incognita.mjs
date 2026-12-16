// Escribe el texto de la voz de un reel sobre quién le compra a la Argentina (19 de diciembre de 2026). El autor pidió dos
// guiones, "qué vendemos al mundo" y "quién nos compra nuestros productos", sin el enfoque de los dólares.
//
// Plantilla de la incógnita del informe v9: lo que falta hasta el final es qué compra Brasil (que fuera Brasil se adivinaba en la prueba con un lector a ciegas). La voz casi no dice cifras:
// cada país va con el producto que más compra. "Oro y plata", no "oro": es el complejo que publica el INDEC para Suiza.
//
// Uso, desde video/:  node scripts/guion-voz-compradores-incognita.mjs
// Lee:     ../sitio/datos/rutas_exportaciones.csv y comercio_socios_historia.csv
// Escribe: guiones/compradores-incognita-voz.md y, para el video, src/datos/compradores-incognita*.json
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE_ANTERIOR as CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const sitio = join(video, "..", "sitio", "datos");

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const historia = tabla(join(sitio, "comercio_socios_historia.csv"));
const ANIO = Math.max(...historia.map((f) => Number(f.anio)));
// Sin las ventas que no tienen país informado, que en algunos años suman más que cualquier país
const primeros = [...Map.groupBy(historia.filter((f) => f.codigo !== "sin_pais"), (f) => Number(f.anio))].map(([anio, filas]) => ({
  anio, pais: filas.reduce((a, b) => (Number(b.pct_exportaciones) > Number(a.pct_exportaciones) ? b : a)).pais,
}));
const DESDE = Math.min(...primeros.map((p) => p.anio));
if (primeros.some((p) => p.pais !== "Brasil") || primeros.length !== ANIO - DESDE + 1) falla("Brasil es el que más compra todos los años");
const rubros = tabla(join(sitio, "comercio_rubro_pais.csv")).find((f) => f.codigo === "BR");
const INDUSTRIA_BR = Number(rubros.e_moi);
if (INDUSTRIA_BR < 55) falla("Brasil compra, sobre todo, productos de la industria");

// Qué le compra cada país
const ventas = tabla(join(sitio, "rutas_exportaciones.csv")).filter((f) => Number(f.anio) === ANIO);
if (!ventas.length) falla(`Las ventas por producto de ${ANIO}`);
const TOTAL = ventas.reduce((s, f) => s + Number(f.millones_usd || 0), 0);
const pais = (nombre) => {
  const suyas = ventas.filter((f) => f.pais === nombre);
  const total = suyas.reduce((s, f) => s + Number(f.millones_usd || 0), 0);
  const productos = new Map();
  for (const f of suyas) productos.set(f.subrubro, (productos.get(f.subrubro) ?? 0) + Number(f.millones_usd || 0));
  const orden = [...productos].sort((a, b) => b[1] - a[1]).map(([producto, usd]) => ({ producto, pct: (usd / total) * 100 }));
  const declarado = historia.find((f) => Number(f.anio) === ANIO && f.pais === nombre) ?? falla(nombre);
  if (Math.abs(Number(declarado.exportaciones) - total) > 2) falla(`Las dos tablas dan el mismo total de ${nombre}`);
  return { nombre, total, parte: (total / TOTAL) * 100, primero: orden[0], segundo: orden[1] };
};
const CHINA = pais("China");
const EEUU = pais("Estados Unidos");
const SUIZA = pais("Suiza");
const BRASIL = pais("Brasil");
const debe = (p, producto) => p.primero.producto.startsWith(producto) || falla(`Lo que más compra ${p.nombre} es ${producto}`);
debe(CHINA, "Semillas y frutos oleaginosos");
debe(EEUU, "Petróleo crudo");
debe(SUIZA, "Piedras, metales preciosos");
debe(BRASIL, "Material de transporte terrestre");
if (primeros.find((p) => p.anio === ANIO).pais !== "Brasil") falla("Brasil es el que más compra");
if (BRASIL.primero.pct < 40 || BRASIL.primero.pct >= 50) falla("Los vehículos son casi la mitad de lo que compra Brasil");
// Los cinco mayores compradores, para el cierre: Suiza no está entre ellos
const PRODUCTO = { "Material de transporte terrestre": "Vehículos y autopartes", "Semillas y frutos oleaginosos": "Soja y otras semillas", "Petróleo crudo": "Petróleo crudo", "Grasas y aceites": "Aceites" };
const MAYORES = historia
  .filter((f) => Number(f.anio) === ANIO && f.codigo !== "sin_pais")
  .sort((a, b) => Number(b.pct_exportaciones) - Number(a.pct_exportaciones))
  .slice(0, 5)
  .map((f) => pais(f.pais));
for (const p of MAYORES) if (!PRODUCTO[p.primero.producto]) falla(`El nombre de lo que más compra ${p.nombre}`);
const sinPais = (ventas.filter((f) => f.pais_cod === "XR").reduce((s, f) => s + Number(f.millones_usd || 0), 0) / TOTAL) * 100;

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Quién nos compra y qué se lleva?";
const CONCLUSION = "El mayor cliente es un vecino, y busca, sobre todo, productos de fábrica";
const barra = (p, rotulo) => `"${rotulo}, ${n1(p.primero.pct)}% de lo que compró"`;
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: `Sobre azul, un globo terráqueo que gira, con la Argentina en amarillo y un "?" en otros países`,
  },
  {
    id: "china", paso: "El que todos esperan", pausa: 1550, texto: `En ${ANIO}, China vino, sobre todo, por soja.`, golpe: "soja.",
    ve: `El globo gira hasta China, sobre amarillo. Arriba, en todas las escenas de países: "Lo que más compró cada uno, ${ANIO}". La silueta se llena de vainas hasta la mitad, que es lo que pesó la soja: ${barra(CHINA, "Soja y otras semillas")}`,
  },
  {
    id: "eeuu", paso: "El que sigue", pausa: 1450, texto: "Estados Unidos, por petróleo.", golpe: "petróleo.",
    ve: `El globo cruza el Pacífico, sobre celeste. La silueta se llena de barriles en la misma proporción: ${barra(EEUU, "Petróleo crudo")}`,
  },
  {
    id: "suiza", paso: "El raro", pausa: 1300, texto: "Suiza, por oro y plata.", golpe: "oro",
    ve: `El globo se acerca mucho, sobre azul. La silueta se llena casi entera de lingotes: ${barra(SUIZA, "Oro, plata y otros metales preciosos")}`,
  },
  {
    id: "brasil", paso: "Quién es el primero", pausa: 1500, texto: "Pero nadie nos compra tanto como Brasil.", golpe: "Brasil.",
    ve: `El globo se aleja y vuelve al vecino, sobre celeste: Brasil, pegado a la Argentina y todavía vacío. "${n1(BRASIL.parte)}% de todo lo exportado" y "El que más compró todos los años desde ${DESDE}, entre los países informados"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: "Y lo que más se lleva son:", golpe: "",
    ve: `La silueta de Brasil vacía, con un "?" adentro. Nada más se mueve`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1400, texto: "Autos, camionetas y autopartes.", golpe: "Autos,",
    ve: `Brasil se llena de golpe de camionetas: ${barra(BRASIL, "Vehículos y autopartes")}`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1700, texto: "Entonces: el mayor cliente es un vecino, y busca, sobre todo, productos de fábrica.", golpe: "vecino,",
    ve: `Se escribe "${CONCLUSION}". Debajo, sobre hueso, los cinco mayores compradores con su barra y su producto principal: ${MAYORES.map((p) => `${p.nombre} ${n1(p.parte)}%`).join(", ")}`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Vos qué pensabas que era?", golpe: "",
    ve: "Sobre amarillo, la pregunta para los comentarios, grande",
  },
  ...CIERRE,
];
controlarFrases(frases, [CONCLUSION], { tema: ["compr"] });
const EN_LETRAS = { 2025: "dosmilveinticinco" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-compradores-incognita.mjs\` con las tablas del sitio: no se edita a mano.

**Voz grabada el 19/12/2026** con "Datina - voz grave", velocidad 1,12, y las pausas de la tabla (31,4 s de voz). Si cambia una palabra hay que grabar de nuevo, que gasta crédito. El video es CompradoresReel (\`src/videos/compradores-reel/\`). Usa la plantilla de la incógnita del informe v9: qué se lleva el mayor comprador falta hasta el final. Va en pareja con "¿Qué vendemos los argentinos al mundo?".

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: un globo que gira de un país a otro. Cada silueta se llena con lo que más compró, hasta la parte que eso pesó en su compra.

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: INDEC (${ANIO})".

## Las cifras

Exportaciones argentinas de bienes de ${ANIO}, por valor. Tablas del sitio: \`rutas_exportaciones.csv\` y \`comercio_socios_historia.csv\`.

| País | De todo lo exportado | Millones de dólares | Lo que más compró | De lo que compró | Lo segundo |
|---|---|---|---|---|---|
${[BRASIL, CHINA, EEUU, SUIZA].map((p) => `| ${p.nombre} | ${n1(p.parte)}% | ${n0(p.total)} | ${p.primero.producto} | ${n1(p.primero.pct)}% | ${p.segundo.producto} (${n1(p.segundo.pct)}%) |`).join("\n")}

## Lo que hay que saber antes de publicar

- **"El que más" es por valor, no por peso ni por cantidad de productos.**
- **${DESDE} es donde empieza la tabla,** no el año en que Brasil pasó al primer lugar. Fue el mayor comprador en los ${primeros.length} años.
- **"Sobre todo, productos de fábrica":** las manufacturas industriales son ${n1(INDUSTRIA_BR)}% de lo que compró Brasil. Vehículos y autopartes, ${n1(BRASIL.primero.pct)}%.
- **${n1(sinPais)}% de lo exportado no tiene país en la tabla,** casi todo por secreto estadístico. La ventaja de Brasil sobre China es de ${n1(BRASIL.parte - CHINA.parte)} puntos, así que el orden es el que publica el INDEC, pero con el dato completo podría cambiar. Pasa lo mismo desde 2018.
- **Suiza no está entre los primeros compradores** (${n1(SUIZA.parte)}%). Entra porque casi todo lo que se lleva es una sola cosa. Que compre no quiere decir que se lo quede: es un centro mundial de refinación de oro.
- "Soja" para China es el grupo "Semillas y frutos oleaginosos" (${n1(CHINA.primero.pct)}% de lo que compró). El INDEC informa 4.586 millones de dólares solo de poroto de soja, casi todo el grupo.
- "Vehículos y autopartes" es el grupo "Material de transporte terrestre". La otra mitad de lo que compra Brasil son cereales, máquinas, lácteos y muchas cosas más.
- Es el primer destino de la mercadería, que no siempre es donde se usa.
- El reel no dice por qué ni si conviene. El acuerdo automotor del Mercosur ayuda a explicar lo de Brasil, pero no está en estos datos.
`;
writeFileSync(join(video, "guiones", "compradores-incognita-voz.md"), md);
console.log(`compradores: ${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);

const ficha = (p) => ({ nombre: p.nombre, parte: p.parte, pct: p.primero.pct, producto: PRODUCTO[p.primero.producto] ?? "Oro, plata y otros metales preciosos" });
escribirParaVideo("compradores-incognita", {
  titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["compr"], enLetras: EN_LETRAS,
  datos: {
    anio: ANIO, desde: DESDE, fuente: `INDEC (${ANIO})`,
    china: ficha(CHINA), eeuu: ficha(EEUU), suiza: ficha(SUIZA), brasil: ficha(BRASIL),
    mayores: MAYORES.map(ficha),
  },
});
