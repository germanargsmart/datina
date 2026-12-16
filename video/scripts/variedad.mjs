// Variedad de palabras en el texto de la voz. Pedido del autor del 16 de diciembre de 2026: "repetís muchas palabras,
// poné un coto como regla, por ejemplo año se repite mucho: necesito variedad léxica, sin ser súper técnico". Antes ya
// había pedido no repetir "bajó" (15/12/2026), y un tope palabra por palabra no alcanzó: "año" y "años", o "nacen",
// "nacieron" y "nacimientos", al oído son la misma palabra. Por eso se cuenta por familia.
//
// La regla (video/REGLAS.md, "Contenido"):
//   - cada familia de palabras, como mucho TOPE veces en toda la voz (2)
//   - la familia del tema del video (la declara cada guion), como mucho TOPE_TEMA veces (3)
//   - ninguna familia en dos frases seguidas
// Cuentan también la pregunta del título y el cierre, aunque sean fijos. No cuentan las palabras que solo unen (el, de,
// que, se...) ni las cifras con su unidad: "777 mil", "4,4 millones" o "14 años" no se pueden variar sin cambiar lo
// que miden (cada cifra va con su unidad: regla del sitio).
//
// Uso en un programa de guion:  import { controlarVariedad } from "./variedad.mjs";
//                               controlarVariedad(frases, { tema: ["nacer"] });   // frena con la lista de problemas
// Para revisar una voz ya escrita, desde video/:  node scripts/variedad.mjs <tema>   (sin nombre: todas)
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const TOPE = 2;
export const TOPE_TEMA = 3;

// Palabras que solo unen: no se cuentan
const VACIAS = new Set(
  (
    "el la los las lo un una unos unas al del de a en y e o u ni que se su sus le les me te nos mi tu " +
    "por para con sin sobre entre hasta desde hacia como cuando donde porque pero si no ya muy " +
    "es son fue fueron era eran ser sea está están estaba hay hubo había haber ha han " +
    "ese esa eso esos esas este esta esto estos estas aquel aquella"
  ).split(" "),
);

// Familias que la raíz automática no junta, o que junta mal. La clave es el nombre de la familia.
const FAMILIAS = {
  año: /^anos?$|^anual/,
  nacer: /^(nac(e|en|er|es|io|ieron|ido|ida|idos|idas)|nacimientos?|natalidad)$/,
  chico: /^chic[oa]s?$/,
  bebe: /^bebes?$/,
  bajar: /^baj/,
  caer: /^(ca[iy]|cae)/,
  menos: /^menos$/,
  mas: /^mas$/,
  pais: /^pais(es)?$/,
  cada: /^cada$/,
  hoy: /^hoy$/,
  ahora: /^ahora$/,
  entonces: /^entonces$/,
  mil: /^mil$/,
  millon: /^millon(es)?$/,
  cifra: /^cifras?$/,
  dato: /^datos?$/,
};

const sinTildes = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

// La familia de una palabra: la de la tabla o, si no está, la palabra sin plural y cortada en cinco letras
export const familia = (palabra) => {
  const p = sinTildes(palabra.toLowerCase());
  for (const [nombre, re] of Object.entries(FAMILIAS)) if (re.test(p)) return nombre;
  const sinPlural = p.length > 4 ? p.replace(/(es|s)$/, "") : p;
  return sinPlural.length > 5 ? sinPlural.slice(0, 5) : sinPlural;
};

// Las palabras que se oyen y cuentan, de una frase: sin cifras ni la unidad pegada a una cifra (mil, millones, años)
export const palabrasQueCuentan = (texto) => {
  const fichas = texto.split(/\s+/).filter(Boolean);
  const salen = [];
  for (let i = 0; i < fichas.length; i++) {
    const limpia = fichas[i].replace(/[^\p{L}\p{N},%]/gu, "");
    if (!limpia || /\d/.test(limpia)) continue;
    const anterior = (fichas[i - 1] ?? "").replace(/[^\p{L}\p{N},%]/gu, "");
    // la coma no cuenta: "22 años," también es una cifra con su unidad (16/12/2026)
    if (/\d/.test(anterior) && /^(mil|millon(es)?|millón|años?|días?|meses|mes)$/i.test(limpia.replace(/,/g, ""))) continue;
    const palabra = limpia.replace(/[,%]/g, "");
    if (!palabra || VACIAS.has(sinTildes(palabra.toLowerCase()))) continue;
    salen.push(palabra);
  }
  return salen;
};

// Los problemas de variedad de una voz: lista de textos, vacía si cumple
export const problemasDeVariedad = (frases, { tema = [], tope = TOPE, topeTema = TOPE_TEMA } = {}) => {
  const usos = new Map(); // familia -> [{frase, palabra}]
  frases.forEach((f, k) => {
    for (const w of palabrasQueCuentan(f.texto)) {
      const fam = familia(w);
      if (!usos.has(fam)) usos.set(fam, []);
      usos.get(fam).push({ k, w });
    }
  });
  const problemas = [];
  for (const [fam, lista] of usos) {
    const max = tema.includes(fam) ? topeTema : tope;
    const palabras = [...new Set(lista.map((u) => u.w.toLowerCase()))].join(", ");
    if (lista.length > max) problemas.push(`"${fam}" va ${lista.length} veces (tope ${max}): ${palabras}`);
    for (let i = 1; i < lista.length; i++) {
      if (lista[i].k === lista[i - 1].k + 1) {
        const a = frases[lista[i - 1].k].id ?? lista[i - 1].k + 1;
        const b = frases[lista[i].k].id ?? lista[i].k + 1;
        problemas.push(`"${fam}" en dos frases seguidas: ${a} y ${b}`);
      }
    }
  }
  return problemas;
};

// Para los programas de guion: frena si hay problemas
export const controlarVariedad = (frases, opciones) => {
  const problemas = problemasDeVariedad(frases, opciones);
  if (problemas.length) throw new Error(`Falta variedad de palabras en la voz:\n  ${problemas.join("\n  ")}`);
};

// Desde la terminal: revisa las voces escritas en src/datos/<tema>-voz.json
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const datos = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "datos");
  const pedidos = process.argv.slice(2);
  const temas = pedidos.length
    ? pedidos
    : readdirSync(datos)
        .filter((n) => n.endsWith("-voz.json"))
        .map((n) => n.replace(/-voz\.json$/, ""));
  let conProblemas = 0;
  for (const t of temas) {
    const voz = JSON.parse(readFileSync(join(datos, `${t}-voz.json`), "utf8"));
    const problemas = problemasDeVariedad(voz.frases, { tema: voz.temaVariedad ?? [] });
    if (problemas.length) conProblemas++;
    console.log(`${t}: ${problemas.length ? `${problemas.length} problemas` : "cumple"}`);
    for (const p of problemas) console.log(`  ${p}`);
  }
  if (pedidos.length && conProblemas) process.exitCode = 1;
}
