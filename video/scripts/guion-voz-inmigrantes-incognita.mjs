// Escribe el texto de la voz de un reel sobre la inmigración (18 de diciembre de 2026), con la plantilla de la incógnita del
// informe v9 (estilo/fuentes/informe-v9-guiones-de-datos.md, punto 6). Pedido del autor: "vamos con otro tema, más
// polémico". Solo texto, para leerlo: este programa no escribe nada en src/datos/, no prepara ningún video y la voz no se
// graba sin su sí.
//
// Una sola medida (de cada 100 habitantes, cuántos nacieron en otro país), una sola fuente (los censos) y una pregunta. La
// respuesta tiene dos mitades y la voz las dice juntas: desde 2001 son más personas, pero crecieron al mismo ritmo que el
// país. "Subió la cantidad, pero no la proporción" no se entendió de una (otro lector a ciegas). La
// primera versión contestaba solo "en proporción, no" y saltaba de 1914 a 1947 ("la mitad"): un lector a ciegas entendió
// 50 de cada 100 y preguntó por la cantidad.
//
// Uso, desde video/:  node scripts/guion-voz-inmigrantes-incognita.mjs
// Lee:     ../sitio/datos/migracion_censos.csv, nacidos_otro_pais_provincias.csv y extranjeros_provincias.csv
// Escribe: guiones/inmigrantes-incognita-voz.md
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};
const tabla = (nombre) => {
  const [cab, ...filas] = readFileSync(join(video, "..", "sitio", "datos", nombre), "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split(","));
  return filas.map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i]])));
};
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n1 = (v) => f1.format(v).replace(/,0$/, "");

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const censos = tabla("migracion_censos.csv").map((f) => ({ anio: Number(f.anio), pct: Number(f.nacidos_otro_pais_pct) }));
const en = (anio) => censos.find((c) => c.anio === anio) ?? falla(`El censo de ${anio}`);
const PICO = censos.reduce((m, c) => (c.pct > m.pct ? c : m));
const ULT = censos.at(-1);
const IGUAL = en(2001);
if (PICO.anio !== 1914) falla("El valor más alto es el de 1914");
if (Math.abs(ULT.pct - IGUAL.pct) > 0.1) falla(`En ${ULT.anio}, lo mismo que en 2001`);
const ENTRE = censos.filter((c) => c.anio > IGUAL.anio && c.anio < ULT.anio);
if (ENTRE.some((c) => Math.abs(c.pct - ULT.pct) > 0.5)) falla("Entre 2001 y el último censo casi no cambió");
const [A, M, B] = [PICO, IGUAL, ULT].map((c) => Math.round(c.pct));
if (M !== B) falla(`En ${ULT.anio} también son ${M} de cada 100`);

const pais = tabla("nacidos_otro_pais_provincias.csv").find((f) => f.codigo_indec === "00") ?? falla("La fila del país");
const PERSONAS = Number(pais.en_otro_pais);
if (Math.abs(Number(pais.pct_otro_pais) - ULT.pct) > 0.1) falla("Las dos tablas del censo dan lo mismo");
// La cantidad de 2001 no está en las tablas del sitio: INDEC, "Aquí se cuenta" 12 (2004), cuadro 2, la misma publicación de
// la que sale el porcentaje de la tabla (cuadro 1). Un censo ya hecho no cambia. Se controla contra ese porcentaje.
const PERSONAS_2001 = 1531940;
const POBLACION_2001 = 36260130; // INDEC, Censo 2001
if (Math.abs((PERSONAS_2001 / POBLACION_2001) * 100 - IGUAL.pct) > 0.06) falla("La cantidad de 2001 da el porcentaje de la tabla");
const SUBA = (PERSONAS / PERSONAS_2001 - 1) * 100;
const SUBA_PAIS = (Number(pais.poblacion) / POBLACION_2001 - 1) * 100;
if (SUBA < 10 || Math.abs(SUBA - SUBA_PAIS) > 2) falla("Desde 2001 aumentaron al mismo ritmo que todo el país");
// El RENAPER cuenta otra cosa (DNI con domicilio declarado): si se acercara al valor de 1947, la respuesta dependería de la fuente
const renaper = tabla("extranjeros_provincias.csv").map((f) => ({ personas: Number(f.personas), cada: Number(f.cada_100) }));
const REN = renaper.reduce((s, f) => s + f.personas, 0);
const REN_PCT = (REN / renaper.reduce((s, f) => s + (f.personas / f.cada) * 100, 0)) * 100;
if (REN_PCT > 7) falla("El RENAPER y el censo cuentan una proporción parecida");

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Hay cada vez más inmigrantes en la Argentina?";
const CONCLUSION = `Desde ${IGUAL.anio} aumentaron al mismo ritmo que todo el país`;
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: `100 figuras de personas en fila de a diez. Arriba, "?" de cada 100`,
  },
  {
    id: "medida", paso: "Qué se cuenta", pausa: 900, texto: "Imaginá a 100 habitantes y fijate cuántos nacieron en otro país.", golpe: "100",
    ve: `Las 100 figuras quedan en gris. En grande: "Nacidos en otro país, de cada 100 habitantes"`,
  },
  {
    id: "pico", paso: "El primer dato", pausa: 1000, texto: `En ${PICO.anio} eran ${A}.`, golpe: `${A}.`,
    ve: `${A} figuras se pintan de naranja. "${PICO.anio}: ${A} de cada 100"`,
  },
  {
    id: "dosmiluno", paso: "El que sigue", pausa: 1000, texto: `En ${IGUAL.anio} eran ${M}.`, golpe: `${M}.`,
    ve: `Quedan ${M} pintadas. "${IGUAL.anio}: ${M} de cada 100"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: `Y en ${ULT.anio}, el último censo:`, golpe: "censo:",
    ve: `Se despintan todas y vuelve el "?". "${ULT.anio}: ? de cada 100". Nada más se mueve`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1500, texto: `También ${B}.`, golpe: `${B}.`,
    ve: `${B} figuras pintadas. "${ULT.anio}: ${B} de cada 100"`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1800, texto: `Entonces: desde ${IGUAL.anio} aumentaron al mismo ritmo que todo el país.`, golpe: "ritmo",
    ve: `La pregunta del título cambia por "${CONCLUSION}" y queda quieta. Debajo, dos renglones: "Nacidos en otro país: ${n1(PERSONAS_2001 / 1e6)} a ${n1(PERSONAS / 1e6)} millones, +${Math.round(SUBA)}%" y "Todo el país: ${n1(POBLACION_2001 / 1e6)} a ${n1(Number(pais.poblacion) / 1e6)} millones, +${Math.round(SUBA_PAIS)}%". Chica, la línea con los ${censos.length} censos`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Cuántos pensabas que eran?", golpe: "",
    ve: "La pregunta para los comentarios, grande y sola",
  },
  { id: "leemos", paso: "Cierre", pausa: 250, texto: "Te leemos.", golpe: "", ve: `"Te leemos en los comentarios", debajo` },
  { id: "datina", paso: "Cierre", pausa: 0, texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", golpe: "", ve: "El sol, DATINA y datina.com.ar en blanco, sin la frase escrita, y el Himno" },
];

// ─── Controles ──────────────────────────────────────────────────────────────────────────────────────────────────
for (const f of frases) {
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = [CONCLUSION, ...frases.flatMap((f) => [f.texto, f.ve])].join(" ");
if (todo.includes(";")) throw new Error("Un texto tiene punto y coma");
if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i');
controlarVariedad(frases, { tema: [familia("inmigrantes")] });

// Duración estimada: 61,2 ms por letra, lo que midió la voz grave en el reel del petróleo, más las pausas
const MS_LETRA = 61.2;
const EN_LETRAS = { 100: "cien", 30: "treinta", 4: "cuatro", 1914: "milnovecientoscatorce", 2001: "dosmiluno", 2022: "dosmilveintidós" };
const letras = (texto) =>
  texto.replace(/datina\.com\.ar/g, "datina punto com punto ar").replace(/\d+/g, (x) => EN_LETRAS[x] ?? falla(`Falta escribir ${x} en letras`)).replace(/[^\p{L}]/gu, "").length;
const voz = frases.reduce((s, f) => s + letras(f.texto) * MS_LETRA + f.pausa, 0) / 1000;
const palabras = frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
const reel = voz + 4.2; // el final del Himno, como en el reel del petróleo

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-inmigrantes-incognita.mjs\` con las tablas del sitio: no se edita a mano.

**Solo texto.** No hay voz grabada ni video. Usa la plantilla de la incógnita del informe v9: la respuesta falta hasta el final.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: las mismas 100 figuras, que se pintan y se despintan. Es el gráfico.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${f.paso} | ${f.texto} | ${f.ve} | ${f.pausa ? `${n1(f.pausa / 1000)} s` : ""} | ${f.golpe} |`).join("\n")}

Abajo, todo el video: "Fuente: INDEC, censos (${censos[0].anio} a ${ULT.anio})".

## Las cifras

Población nacida en otro país, en % del total de cada censo nacional (INDEC). Tabla del sitio: \`migracion_censos.csv\`.

| Censo | % |
|---|---|
${censos.map((c) => `| ${c.anio} | ${n1(c.pct)}% |`).join("\n")}

## Lo que hay que saber antes de publicar

- **La respuesta tiene dos mitades y van siempre juntas: son más personas, pero el país creció igual.** De ${IGUAL.anio} a ${ULT.anio} la cantidad pasó de ${f0.format(PERSONAS_2001)} a ${f0.format(PERSONAS)} personas (${n1(SUBA)}% más), y la población, un ${n1(SUBA_PAIS)}%. Por eso la proporción quedó en ${n1(ULT.pct)}%. En el medio, el censo de ${ENTRE[0].anio} dio ${n1(ENTRE[0].pct)}%.
- **La cantidad de 2001 no está en el sitio.** Sale del INDEC, "Aquí se cuenta" 12 (2004), cuadro 2, la misma publicación del porcentaje. Si se hace el video, conviene sumarla a la tabla, con la población de ese censo.
- La de ${ULT.anio} cuenta solo a quienes viven en viviendas particulares. Con el resto, la suba sería apenas mayor.
- **${PICO.anio} es el valor más alto de los ${censos.length} censos.** Para que no parezca elegido a propósito, la pantalla final muestra la serie entera.
- **Hay otra fuente oficial, que da algo más.** El RENAPER cuenta ${f0.format(REN)} personas nacidas en otro país con DNI argentino en 2026, unas ${Math.round(REN_PCT)} de cada 100. Usa el domicilio del DNI, que puede estar desactualizado. No cambia la conclusión frente a ${PICO.anio}.
- **El último censo es de ${ULT.anio}.** La voz lo dice. Lo que pasó después no está en estos datos.
- La voz dice "inmigrantes" en el título y enseguida aclara qué se cuenta: personas nacidas en otro país, como las nombra el sitio. Incluye a quienes llegaron hace décadas.
- Es el promedio del país. En algunas provincias la proporción es mucho más alta.
- El reel no dice por qué cambió ni si es bueno o malo.
`;
writeFileSync(join(video, "guiones", "inmigrantes-incognita-voz.md"), md);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel, RENAPER ${n1(REN_PCT)}%`);
