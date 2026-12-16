// Escribe el texto de la voz de un reel sobre cuánto pesa el voto de cada provincia en Diputados (18 de diciembre de 2026),
// con la plantilla de la incógnita del informe v9 (estilo/fuentes/informe-v9-guiones-de-datos.md, punto 6). El autor pidió
// "otro tema" después del guion de la inmigración y eligió este ("Seguimos con este"). La voz grave se
// grabó con su sí el 18 de diciembre de 2026, y los tiempos de borrador quedaron sin uso.
//
// Una sola medida (habitantes por diputado nacional) y un solo año. El valor de Tierra del Fuego falta hasta el final. La
// causa va dicha porque está escrita en la ley, y después de la conclusión: en la primera versión iba antes, y un lector a
// ciegas creyó que la conclusión salía de la ley y no de los dos números. También tenía a CABA, que no se usaba después.
//
// El autor no entendió el paso de la conclusión a "cada provincia tiene al menos 5" (18/12/2026): faltaba decir cuántos le
// tocarían sin ese mínimo. Ahora la causa va en dos pasos, lo que le tocaría por población y lo que le da la ley.
//
// Uso, desde video/:  node scripts/guion-voz-voto-incognita.mjs
// Lee:     ../sitio/datos/representacion_provincias.csv (y su .metadata.json) y elecciones_oficiales_totales.csv
// Escribe: guiones/voto-incognita-voz.md, y para el video src/datos/voto-incognita.json, voto-incognita-voz.json y
//          voto-incognita-palabras-borrador.json
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const sitio = join(video, "..", "sitio", "datos");
const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};
const tabla = (nombre) => {
  const [cab, ...filas] = readFileSync(join(sitio, nombre), "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split(","));
  return filas.map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i]])));
};
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n1 = (v) => f1.format(v).replace(/,0$/, "");
const n0 = (v) => f0.format(v);

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const provincias = tabla("representacion_provincias.csv").map((f) => ({
  codigo: f.codigo_indec,
  nombre: f.territorio,
  bancas: Number(f.diputados),
  poblacion: Number(f.poblacion),
  hab: Number(f.hab_por_diputado),
}));
if (provincias.length !== 24 || provincias.reduce((s, p) => s + p.bancas, 0) !== 257) falla("Son 24 jurisdicciones y 257 bancas");
const meta = JSON.parse(readFileSync(join(sitio, "representacion_provincias.metadata.json"), "utf8"));
const ANIO = (meta.descripcion.match(/(\d{4})\s*$/) ?? falla("El año de la población"))[1];
const orden = [...provincias].sort((a, b) => b.hab - a.hab);
const MAYOR = orden[0];
const MENOR = orden.at(-1);
if (MAYOR.codigo !== "06") falla("Buenos Aires es la que más habitantes tiene por diputado");
if (MENOR.codigo !== "94") falla("Tierra del Fuego es la que menos habitantes tiene por diputado");
const veces = MAYOR.hab / MENOR.hab;
const PISO = Math.min(...provincias.map((p) => p.bancas));
if (PISO !== 5 || MENOR.bancas !== PISO) falla("Tierra del Fuego tiene el mínimo de la ley, 5 bancas");
// Cuántas le tocarían si las bancas se repartieran solo por población: la parte entera de cada una y las que sobran, a
// los restos más grandes
const BANCAS = provincias.reduce((t, p) => t + p.bancas, 0);
const HABITANTES = provincias.reduce((t, p) => t + p.poblacion, 0);
const cuota = (p) => (p.poblacion / HABITANTES) * BANCAS;
const porPoblacion = new Map(provincias.map((p) => [p.codigo, Math.floor(cuota(p))]));
const sobran = BANCAS - [...porPoblacion.values()].reduce((a, b) => a + b, 0);
for (const p of [...provincias].sort((a, b) => (cuota(b) % 1) - (cuota(a) % 1)).slice(0, sobran)) porPoblacion.set(p.codigo, porPoblacion.get(p.codigo) + 1);
console.log(`por población: Tierra del Fuego ${cuota(MENOR).toFixed(2)} (${porPoblacion.get(MENOR.codigo)}), Buenos Aires ${cuota(MAYOR).toFixed(1)} (${porPoblacion.get(MAYOR.codigo)})`);
if (porPoblacion.get(MENOR.codigo) !== 1 || Math.round(cuota(MENOR)) !== 1) falla("A Tierra del Fuego le tocaría un solo diputado por su población");
const conPiso = provincias.filter((p) => p.bancas === PISO);
const mil = (v) => Math.round(v / 1000);

// La voz dice "voto" y la tabla cuenta habitantes: la misma cuenta con los electores habilitados, en la última elección
const totales = tabla("elecciones_oficiales_totales.csv").filter((f) => f.cargo === "diputados");
const VOTO_ANIO = Math.max(...totales.map((f) => Number(f.anio)));
const electores = (p) => {
  const f = totales.filter((x) => Number(x.anio) === VOTO_ANIO && x.codigo_indec === p.codigo);
  if (f.length !== 1 || !Number(f[0].electores)) falla(`Los electores de ${p.nombre} en ${VOTO_ANIO}`);
  return Number(f[0].electores) / p.bancas;
};
const vecesElectores = electores(MAYOR) / electores(MENOR);
console.log(`con habitantes ${n1(veces)} veces, con electores de ${VOTO_ANIO} ${n1(vecesElectores)} veces`);
// La frase tiene que ser cierta con las dos cuentas
if ([veces, vecesElectores].some((v) => v <= 6 || v >= 7)) falla("Un voto fueguino pesa más que seis bonaerenses");

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Un voto vale lo mismo en toda la Argentina?";
const CONCLUSION = "Para elegir diputados, un voto fueguino pesa más que seis bonaerenses";
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: `Sobre azul, una urna con el mapa de la Argentina que recibe sobres, cada uno con la silueta de una provincia`,
  },
  {
    id: "medida", paso: "Qué se cuenta", pausa: 900, texto: "Fijate a cuántos habitantes representa un diputado nacional.", golpe: "diputado",
    ve: `Fondo celeste y una banca del Congreso, sola. En grande, se escribe con la voz: "Habitantes por diputado nacional"`,
  },
  {
    id: "mayor", paso: "El primer dato", pausa: 1000, texto: `El de la provincia de Buenos Aires, a ${mil(MAYOR.hab)} mil.`, golpe: "mil.",
    ve: `La silueta de la provincia se llena con ${mil(MAYOR.hab)} figuras, una cada mil personas: "Provincia de Buenos Aires, ${mil(MAYOR.hab)} mil habitantes por diputado nacional"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: "Y el de Tierra del Fuego:", golpe: "Fuego:",
    ve: `Buenos Aires se corre hacia arriba y entra el amarillo, con la silueta vacía de Tierra del Fuego y un "?"`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1500, texto: `A ${mil(MENOR.hab)} mil.`, golpe: "mil.",
    ve: `La silueta se llena con ${mil(MENOR.hab)} figuras del mismo tamaño que las otras: "Tierra del Fuego, ${mil(MENOR.hab)} mil habitantes por diputado"`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1500, texto: "Entonces, para elegir diputados, un voto fueguino pesa más que seis bonaerenses.", golpe: "seis",
    ve: `Con "Entonces" cae un sobre fueguino y, al lado, seis bonaerenses que se apilan de a uno. El alto de cada sobre es lo que pesa, y el fueguino queda más alto que los seis. Arriba, "Para elegir diputados" y, escrito con la voz, "Un voto fueguino pesa más que seis bonaerenses"`,
  },
  {
    id: "porque", paso: "La pregunta que queda", pausa: 450, texto: "¿Por qué?", golpe: "",
    ve: `Sobre azul, "¿Por qué?". Abajo, en amarillo, los ${mil(MENOR.poblacion)} mil habitantes de Tierra del Fuego juntos, una figura cada mil`,
  },
  {
    id: "tocaria", paso: "Lo que le tocaría", pausa: 1300, texto: "Por su población, a Tierra del Fuego le tocaría un solo diputado.", golpe: "solo",
    ve: `Cae una sola banca sobre toda esa gente. Arriba, escrito con la voz, "Por su población, le tocaría un solo diputado"`,
  },
  {
    id: "causa", paso: "Lo que le da la ley", pausa: 1700, texto: `Pero tiene ${PISO}, el mínimo que la ley les da a todas las provincias.`, golpe: `${PISO}`,
    ve: `Caen las otras ${PISO - 1} bancas y la misma gente se reparte en ${PISO} grupos. Arriba, "Pero tiene ${PISO}, el mínimo de todas las provincias". Abajo, "Tierra del Fuego, ${mil(MENOR.poblacion)} mil habitantes" y "Para presidente, cada voto cuenta igual"`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Vos dejarías esa regla o la cambiarías?", golpe: "",
    ve: `La pregunta para los comentarios, grande y sola, con "Cada provincia elige al menos ${PISO} diputados nacionales" arriba`,
  },
  { id: "leemos", paso: "Cierre", pausa: 250, texto: "Te leemos.", golpe: "", ve: `"Te leemos en los comentarios", debajo` },
  { id: "datina", paso: "Cierre", pausa: 0, texto: "Más datos, en Datina.", golpe: "", ve: "El cierre del sol y Datina, con el Himno" },
];

// ─── Controles ──────────────────────────────────────────────────────────────────────────────────────────────────
for (const f of frases) {
  const n = f.texto.split(/\s+/).length;
  if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = [CONCLUSION, ...frases.flatMap((f) => [f.texto, f.ve])].join(" ");
if (todo.includes(";")) throw new Error("Un texto tiene punto y coma");
if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i');
controlarVariedad(frases, { tema: [familia("diputado")] });

// Duración estimada: 61,2 ms por letra, lo que midió la voz grave en el reel del petróleo, más las pausas
const MS_LETRA = 61.2;
const EN_LETRAS = { 249: "doscientoscuarentaynueve", 37: "treintaysiete", 5: "cinco" };
const letras = (texto) =>
  texto.replace(/\d+/g, (x) => EN_LETRAS[x] ?? falla(`Falta escribir ${x} en letras`)).replace(/[^\p{L}]/gu, "").length;
const voz = frases.reduce((s, f) => s + letras(f.texto) * MS_LETRA + f.pausa, 0) / 1000;
const palabras = frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
const reel = voz + 4.2; // el final del Himno, como en el reel del petróleo

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-voto-incognita.mjs\` con las tablas del sitio: no se edita a mano.

**Voz grabada el 18/12/2026** con "Datina - voz grave", velocidad 1,12, y las pausas de la tabla (VotoReel). Si cambia una palabra hay que grabar de nuevo, que gasta crédito. Usa la plantilla de la incógnita del informe v9: el último dato falta hasta el final.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo. La voz grabada dura 35,8 s y el reel, 40 s).

## La voz y la pantalla

Una urna abre con la pregunta. Después, las siluetas de las dos provincias se llenan con la gente que representa cada diputado, y los sobres muestran cuánto pesa cada voto. Cada provincia tiene su color de fondo: celeste, Buenos Aires, y amarillo, Tierra del Fuego.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${f.paso} | ${f.texto} | ${f.ve} | ${f.pausa ? `${n1(f.pausa / 1000)} s` : ""} | ${f.golpe} |`).join("\n")}

Abajo, todo el video: "Fuente: Ley 22.847 e INDEC (${ANIO})".

## Las cifras

Habitantes por banca de diputado nacional, con la población proyectada por el INDEC para ${ANIO}. Tabla del sitio: \`representacion_provincias.csv\`.

| Jurisdicción | Bancas | Población | Habitantes por diputado |
|---|---|---|---|
${orden.map((p) => `| ${p.nombre} | ${p.bancas} | ${n0(p.poblacion)} | ${n0(p.hab)} |`).join("\n")}

## Lo que hay que saber antes de publicar

- **Vale para elegir diputados, no presidente.** Para presidente el país es un solo distrito y cada voto cuenta igual. Por eso la voz dice "para elegir diputados", y la pantalla lo repite. En la escena de la ley, "Para presidente, cada voto cuenta igual".
- **Son habitantes, no votantes.** Con los electores habilitados de ${VOTO_ANIO} la diferencia entre Buenos Aires y Tierra del Fuego es de ${n1(vecesElectores)} veces, contra ${n1(veces)} con habitantes. Por eso la voz dice "más que seis", que es cierto con las dos cuentas.
- **El mínimo de ${PISO} alcanza a ${conPiso.length} jurisdicciones:** ${conPiso.map((p) => p.nombre).join(", ")}.
- **"Le tocaría un solo diputado" es una cuenta nuestra:** repartir las ${BANCAS} bancas solo por población, con la de ${ANIO}. A Tierra del Fuego le corresponden ${n1(cuota(MENOR))} y a Buenos Aires, ${n1(cuota(MAYOR))}. No es lo que daría la ley sin el mínimo, porque además suma tres por jurisdicción.
- **El mínimo no es la única razón.** El artículo 3 de la ley da un diputado cada 161.000 habitantes y le suma tres a cada jurisdicción, sin importar su población. Recién después viene el mínimo de ${PISO}. Texto oficial: https://www.argentina.gob.ar/normativa/nacional/norma-195989/texto
- **Tierra del Fuego no tuvo siempre ${PISO}.** La ley de 1983 le daba 2 diputados, porque era territorio nacional. El mínimo le corresponde como provincia, y lo es desde la ley 23.775, de 1990.
- **La otra mitad de la historia:** la ley es de 1983 y sigue usando el censo de 1980. Eso explica parte de la diferencia entre provincias grandes, pero no la de Tierra del Fuego. Queda afuera para no sumar otra idea, y va bien en la descripción.
- **Hay argumentos de los dos lados,** y el reel no toma partido: quienes defienden el mínimo dicen que sin él las provincias chicas casi no tendrían voz, y quienes lo critican, que el voto deja de ser igual.
- En el Senado la diferencia es mayor, porque cada provincia elige tres sin importar su población. Es otra regla y puede ser otro video.
- Sobre el tema ya hay un artículo en el sitio: "¿Cuánto pesa en el Congreso el voto de un habitante de cada provincia?".
`;
writeFileSync(join(video, "guiones", "voto-incognita-voz.md"), md);

// Los tiempos de borrador: cada palabra ocupa lo que miden sus letras, con el mismo ritmo de la cuenta de arriba
let reloj = 300;
const leidas = frases.flatMap((f) => {
  const fr = f.texto.split(/\s+/).map((texto) => {
    const inicioMs = Math.round(reloj);
    reloj += Math.max(1, letras(texto)) * MS_LETRA;
    return { texto, inicioMs, finMs: Math.round(reloj - 30) };
  });
  reloj += f.pausa;
  return fr;
});
const escribe = (nombre, dato) => writeFileSync(join(video, "src", "datos", nombre), JSON.stringify(dato, null, 1) + "\n");
escribe("voto-incognita-palabras-borrador.json", { borrador: true, duracionMs: Math.round(reloj + 250), palabras: leidas });
escribe("voto-incognita-voz.json", {
  titulo: TITULO,
  conclusion: CONCLUSION,
  temaVariedad: ["diputado"],
  frases: frases.map(({ id, texto, pausa, ve, golpe }) => ({ id, texto, pausa, ve, enfasis: golpe })),
});
const ficha = (p) => ({ codigo: p.codigo, nombre: p.nombre, bancas: p.bancas, poblacion: p.poblacion, hab: p.hab });
escribe("voto-incognita.json", {
  anio: Number(ANIO),
  fuente: `Ley 22.847 e INDEC (${ANIO})`,
  diputados: provincias.reduce((a, p) => a + p.bancas, 0),
  jurisdicciones: provincias.length,
  piso: PISO,
  menorPorPoblacion: porPoblacion.get(MENOR.codigo),
  mayor: ficha(MAYOR),
  menor: ficha(MENOR),
  veces,
  vecesElectores,
});
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
