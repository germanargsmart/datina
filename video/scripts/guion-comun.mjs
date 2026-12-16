// Lo que comparten los programas de los guiones de exportaciones (19 de diciembre de 2026): leer una tabla, los controles
// de cada frase, la duración estimada y la tabla de voz y pantalla.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { avisoDeLargo, avisosDeTexto, mostrar } from "./avisos-guion.mjs";
import { controlarVariedad } from "./variedad.mjs";

export const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
export const n1 = (v) => f1.format(v).replace(/,0$/, "");
export const n0 = (v) => f0.format(v);
// Un nombre con comas va entre comillas ("Tanzania, República Unida de")
const partir = (l) => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]);
export const tabla = (ruta) => {
  const [cab, ...filas] = readFileSync(ruta, "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).map(partir);
  return filas.map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i]])));
};

export const controlarFrases = (frases, extras, opciones) => {
  for (const f of frases) {
    const n = f.texto.split(/\s+/).length;
    if (n > 14) throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
  }
  const todo = [...extras, ...frases.flatMap((f) => [f.texto, f.ve])].join(" ");
  if (todo.includes(";")) throw new Error("Un texto tiene punto y coma");
  if (/\by (i|hi[^aeou])/i.test(todo)) throw new Error('Un "y" va delante del sonido de la i');
  controlarVariedad(frases, opciones);
  mostrar(avisosDeTexto(frases)); // avisa, no frena
};

// 61,2 ms por letra, lo que midió la voz grave en el reel del petróleo, más las pausas y 4,2 s del final del Himno
const MS_LETRA = 61.2;
const contar = (enLetras) => (t) =>
  t.replace(/datina\.com\.ar/g, "datina punto com punto ar").replace(/%/g, " por ciento").replace(/\d+/g, (x) => enLetras[x] ?? falla(`Falta escribir ${x} en letras`)).replace(/[^\p{L}]/gu, "").length;
export const duracion = (frases, enLetras) => {
  const letras = contar(enLetras);
  const voz = frases.reduce((s, f) => s + letras(f.texto) * MS_LETRA + f.pausa, 0) / 1000;
  const palabras = frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
  mostrar([avisoDeLargo(voz + 4.2)]);
  return { voz, reel: voz + 4.2, palabras };
};

export const tablaFrases = (frases) => `| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${f.paso} | ${f.texto} | ${f.ve} | ${f.pausa ? `${n1(f.pausa / 1000)} s` : ""} | ${f.golpe} |`).join("\n")}`;

// El cierre de todos los videos nuevos (el autor, 22 de diciembre de 2026: "Sí, en todos"). En el video, con CierreSitio
// (src/videos/pbi-reels/cierre-sitio.tsx), que muestra las mismas palabras.
const LEEMOS = { id: "leemos", paso: "Cierre", pausa: 250, texto: "Te leemos.", golpe: "", ve: `"Te leemos en los comentarios", debajo` };
export const CIERRE = [
  LEEMOS,
  { id: "datina", paso: "Cierre", pausa: 0, texto: "Estos y otros datos, encontralos en la página de datina.com.ar.", golpe: "", ve: "El sol, DATINA y datina.com.ar en blanco, sin la frase escrita, y el Himno" },
];
// El de antes, solo para los guiones que ya tienen su voz grabada: volver a correrlos no les cambia el texto
export const CIERRE_ANTERIOR = [
  LEEMOS,
  { id: "datina", paso: "Cierre", pausa: 0, texto: "Más datos, en Datina.", golpe: "", ve: "El cierre del sol y Datina, con el Himno" },
];

// Lo que lee el video: las frases, los datos y los tiempos de borrador (cada palabra ocupa lo que miden sus letras)
export const escribirParaVideo = (tema, { titulo, conclusion, frases, temaVariedad, datos, enLetras }) => {
  const letras = contar(enLetras);
  let reloj = 300;
  const palabras = frases.flatMap((f) => {
    const leidas = f.texto.split(/\s+/).map((texto) => {
      const inicioMs = Math.round(reloj);
      reloj += Math.max(1, letras(texto)) * MS_LETRA;
      return { texto, inicioMs, finMs: Math.round(reloj - 30) };
    });
    reloj += f.pausa;
    return leidas;
  });
  const escribe = (nombre, dato) =>
    writeFileSync(fileURLToPath(new URL(`../src/datos/${tema}${nombre}.json`, import.meta.url)), JSON.stringify(dato, null, 1) + "\n");
  escribe("-palabras-borrador", { borrador: true, duracionMs: Math.round(reloj + 250), palabras });
  escribe("-voz", { titulo, conclusion, temaVariedad, frases: frases.map(({ id, texto, pausa, ve, golpe }) => ({ id, texto, pausa, ve, enfasis: golpe })) });
  if (datos) escribe("", datos);
};
