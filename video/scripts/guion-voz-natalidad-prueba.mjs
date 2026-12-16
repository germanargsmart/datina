// Escribe los textos de la prueba de atención con Natalidad (pedido del autor del 15 de diciembre de 2026, después de
// ATENCION.md): "Cifra a los 3 s", "Un cambio por frase", "Tres tomas cortas", "Final de 6 a 7 s" y "Versión de 60
// segundos". No se publica.
//
// 1. El comienzo nuevo, en tres tomas de la misma voz con las mismas palabras, para escucharlas sin saber cuál es cuál:
//    A, como hoy (stability 0,5, pausas de hasta medio segundo). B, con una pausa antes de la respuesta y de la cifra
//    ("...") y una palabra marcada por frase (en mayúsculas). C, más expresiva (stability más baja). La pregunta, y
//    enseguida la respuesta: "casi la mitad que hace 10 años". La A es la voz del video de prueba (NatalidadPrueba), así
//    la imagen y la voz se juzgan por separado.
// 2. El guion de unos 60 segundos y tres formas del final corto, solo en texto: se graban cuando el autor elija.
//
// Lo que eligió el autor el mismo día: la toma A, escuchada a ciegas (las tres medían casi igual: la voz se queda como
// hoy), sacar la frase de las cifras del comienzo (el mapa llega antes y las cifras quedan en la hoja) y el final 2.
// El comienzo corto es la toma A sin esa frase, recortada sin grabar de nuevo: src/datos/natalidad-prueba-corta-voz.json.
//
// Las frases y sus controles salen de guion-voz-natalidad-preguntas.mjs (NatalidadPreguntas), que no se toca. Ninguna
// cifra a mano: todo sale de src/datos/natalidad.json. Si los datos dejan de decir lo que dice el texto, no se escribe.
//
// Uso, desde video/:  node scripts/guion-voz-natalidad-prueba.mjs
// Escribe: src/datos/natalidad-prueba-{a,b,c,corta}-voz.json, src/datos/natalidad-corto-voz.json y guiones/natalidad-prueba-voz.md
// Después, cada toma (gasta créditos de ElevenLabs, unos 300 caracteres cada una):
//   node scripts/voz-elevenlabs.mjs natalidad-prueba-a claudio --velocidad 1.12
//   node scripts/editar-voz.mjs natalidad-prueba-a-40s-claudio
//   node scripts/voz-elevenlabs.mjs natalidad-prueba-b claudio --velocidad 1.12
//   node scripts/editar-voz.mjs natalidad-prueba-b-40s-claudio --pausa 800
//   node scripts/voz-elevenlabs.mjs natalidad-prueba-c claudio --velocidad 1.12 --estabilidad 0.3
//   node scripts/editar-voz.mjs natalidad-prueba-c-40s-claudio
// Y el comienzo corto, de la toma A (sin créditos):
//   node scripts/recortar-voz.mjs natalidad-prueba-a natalidad-prueba-corta
// El guion corto entero con el final 2, aprobado por el autor el 15/12/2026 (unos 1.070 caracteres), con los ajustes
// de la toma A: src/datos/natalidad-corto-voz.json, para el video NatalidadCorto
//   node scripts/voz-elevenlabs.mjs natalidad-corto claudio --velocidad 1.12
//   node scripts/editar-voz.mjs natalidad-corto-40s-claudio
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad.json"), "utf8"));

// Las mismas reglas que el sitio (src/estilo/textos.ts): un decimal, mitad hacia arriba, sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${n1(Math.abs(v))}%`;
const miles = (v) => `${Math.round(v / 1000)} mil`;

if (!/^¿.+\?$/.test(d.pregunta)) throw new Error(`La pregunta de la ficha no es una pregunta: ${d.pregunta}`);
const PREGUNTA = d.pregunta;
const ANIOS = d.anioUlt - d.anioPico;

// ─── Los controles (los de guion-voz-natalidad-preguntas.mjs que usan estas frases) ─────────────────────────────
if (d.caida >= 0) throw new Error("Los nacimientos no bajaron: reescribir");
if (ANIOS < 2) throw new Error('El período es muy corto para decir "en N años": reescribir');
const queda = d.nUlt / d.pico;
if (queda <= 0.5 || queda > 0.57) throw new Error(`En ${d.anioUlt} nacieron el ${(queda * 100).toFixed(1)}% de ${d.anioPico}: reescribir "casi la mitad"`);
const p = d.provincias; // de la que más bajó a la que menos
if (p.length !== 24) throw new Error(`Hay ${p.length} jurisdicciones y no 24: reescribir`);
if (p.some((x) => x.variacion >= 0)) throw new Error("La natalidad no bajó en las 24 jurisdicciones: reescribir");
const menorBaja = Math.min(...p.map((x) => Math.abs(x.variacion)));
const piso = Math.floor(menorBaja / 10) * 10;
if (piso < 10 || menorBaja === piso) throw new Error(`La menor baja es ${menorBaja}%: reescribir "más de ${piso}%"`);
const [mayor, segunda] = p;
if (mayor.variacion === segunda.variacion) throw new Error("Las dos mayores bajas empatan: reescribir");
if (d.ocdeUlt !== d.anioUlt) throw new Error(`La OCDE llega a ${d.ocdeUlt} y el país a ${d.anioUlt}: reescribir`);
if (d.ocdeCaida >= 0) throw new Error("Los nacimientos de la OCDE no bajaron: reescribir");
const veces = d.caida / d.ocdeCaida;
if (veces < 2.7 || veces >= 3) throw new Error(`La baja de la Argentina es ${veces.toFixed(2)} veces la de la OCDE: reescribir "casi el triple"`);
if (d.edades.some((e) => e.variacion >= 0)) throw new Error("Los nacimientos no bajaron en todas las edades: reescribir");
if (d.edades.some((e, i) => i > 0 && e.variacion < d.edades[i - 1].variacion)) throw new Error("La baja no es más fuerte cuanto más baja la edad: reescribir");
const masNacimientos = (clave) => d.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [grupoIni, grupoFin] = [masNacimientos("ini"), masNacimientos("fin")];
if (grupoIni === grupoFin) throw new Error("El grupo con más nacimientos es el mismo los dos años: reescribir");

// ─── 1. El comienzo, en tres tomas ──────────────────────────────────────────────────────────────────────────────
// Las mismas palabras en las tres. La B cambia solo signos y mayúsculas, que voz-elevenlabs.mjs manda tal cual (las
// cifras se mandan en palabras, con los signos alrededor).
const COMIENZO = [
  { parte: "pais", id: "pregunta", a: `${PREGUNTA.slice(0, -1)} en la Argentina? Casi la mitad que hace ${ANIOS} años.`, b: `${PREGUNTA.slice(0, -1)} en la Argentina?... Casi la MITAD que hace ${ANIOS} años.` },
  {
    parte: "pais",
    id: "cifras",
    a: `En ${d.anioPico} se registraron ${miles(d.pico)} nacimientos. En ${d.anioUlt}, ${miles(d.nUlt)}: ${pct(d.caida)} menos.`,
    b: `En ${d.anioPico} se registraron ${miles(d.pico)} nacimientos. En ${d.anioUlt}... ${miles(d.nUlt)}: ${pct(d.caida)} MENOS.`,
  },
  {
    parte: "provincias",
    id: "todas",
    a: `Y pasó en todo el país: contando los nacidos cada mil habitantes, la natalidad bajó en las 24 jurisdicciones, en todas más de ${piso}%.`,
    b: `Y pasó en TODO el país: contando los nacidos cada mil habitantes, la natalidad bajó en las 24 jurisdicciones... en todas, más de ${piso}%.`,
  },
];
const sinSignos = (t) => t.toLowerCase().replace(/[.,:?¿]/g, "").split(/\s+/).join(" ");
for (const fr of COMIENZO) if (sinSignos(fr.a) !== sinSignos(fr.b)) throw new Error(`La toma B dice otras palabras en ${fr.id}`);

const TOMAS = {
  a: { texto: "a", estabilidad: 0.5, pausa: 500, como: "como hoy: stability 0,5 y pausas de hasta medio segundo" },
  b: { texto: "b", estabilidad: 0.5, pausa: 800, como: 'con una pausa ("...") antes de la respuesta y de la cifra, una palabra en mayúsculas por frase y pausas de hasta 0,8 s' },
  c: { texto: "a", estabilidad: 0.3, pausa: 500, como: "más expresiva: stability 0,3 y pausas de hasta medio segundo" },
};
for (const [toma, t] of Object.entries(TOMAS)) {
  const frases = COMIENZO.map((fr) => ({ parte: fr.parte, id: fr.id, texto: fr[t.texto] }));
  if (frases.some((fr) => fr.texto.includes(";"))) throw new Error("Una frase tiene punto y coma");
  writeFileSync(
    join(video, "src", "datos", `natalidad-prueba-${toma}-voz.json`),
    JSON.stringify({ anioIni: d.anioPico, anioFin: d.anioUlt, pregunta: PREGUNTA, piso, toma, estabilidad: t.estabilidad, pausa: t.pausa, frases }, null, 2) + "\n",
  );
}

// El comienzo que eligió el autor: la toma A sin la frase de las cifras (las cifras quedan escritas en la hoja)
const SIN = ["cifras"];
const CORTO = COMIENZO.filter((fr) => !SIN.includes(fr.id));
writeFileSync(
  join(video, "src", "datos", "natalidad-prueba-corta-voz.json"),
  JSON.stringify({ anioIni: d.anioPico, anioFin: d.anioUlt, pregunta: PREGUNTA, piso, toma: "a", de: "natalidad-prueba-a", sin: SIN.map((id) => `pais.${id}`), frases: CORTO.map((fr) => ({ parte: fr.parte, id: fr.id, texto: fr.a })) }, null, 2) + "\n",
);

// ─── 2. El guion de unos 60 s y el final corto, solo en texto ──────────────────────────────────────────────────
// Sin la frase de dónde menos y dónde más bajó (norte y sur), con la OCDE y las edades más cortas. "No sus causas"
// queda, porque el final pregunta por qué. Desde el 15/12/2026, con el comienzo que eligió el autor, palabra por
// palabra (sin la frase de las cifras). Revisado ese día con la habilidad revisar-guion-video:
// - El "Entonces" dice cuántos nacieron (el video contesta su pregunta en voz alta, REGLAS.md) y deja "casi la mitad"
//   solo para el país: "casi la mitad... en todas las edades" se podía entender como que cada edad bajó a la mitad, y
//   las de 40 años o más bajaron mucho menos.
// - "Los países de la OCDE", sin el 38, que ningún dato controla.
// - Sin "madre" en las edades: el autor pidió no decirlo el 13/12/2026.
// Una frase por oración, con su parte: el video busca cada palabra dentro de su frase
const SESENTA = [
  { parte: "pais", id: "pregunta", texto: CORTO[0].a },
  { parte: "provincias", id: "todas", texto: CORTO[1].a },
  { parte: "provincias", id: "mayor", texto: `La baja más grande fue en ${mayor.nombre}: de ${n1(mayor.ini)} a ${n1(mayor.fin)} nacidos cada mil habitantes, ${pct(mayor.variacion)} menos.` },
  { parte: "ocde", id: "ocde", texto: `En los países de la OCDE, juntos, los nacimientos bajaron ${pct(d.ocdeCaida)} en esos mismos años: en la Argentina, casi el triple.` },
  { parte: "edades", id: "todas", texto: "Y bajaron más cuanto más baja la edad." },
  { parte: "edades", id: "grupo", texto: `En ${d.anioPico}, el grupo con más nacimientos era el de ${grupoIni.voz} años. En ${d.anioUlt}, el de ${grupoFin.voz}.` },
  { parte: "cierre", id: "repaso", texto: `Entonces: en ${d.anioUlt} se registraron ${miles(d.nUlt)} nacimientos, casi la mitad que hace ${ANIOS} años.` },
  { parte: "cierre", id: "todas", texto: "La baja llegó a las 24 jurisdicciones y a todas las edades." },
  { parte: "cierre", id: "limite", texto: "Estos datos muestran cuánto bajaron los nacimientos, no sus causas." },
];
// El final: la pregunta para los comentarios y Datina, con el Himno debajo
const FINALES = [
  { id: "1", texto: "¿Vos por qué creés que nacen menos chicos? Contanos en los comentarios y seguí en Datina." },
  { id: "2", texto: "Contanos en los comentarios por qué creés que nacen menos chicos. Más datos, en Datina.", elegido: true },
  { id: "3", texto: "¿Vos por qué creés que nacen menos chicos? Te leemos en los comentarios.", nota: "Datina queda solo en pantalla, con el sol del cierre" },
];
if ([...SESENTA.map((fr) => fr.texto), ...FINALES.map((x) => x.texto)].some((t) => t.includes(";"))) throw new Error("Una frase tiene punto y coma");

// Cuánto dura: por los caracteres que se le mandan a la voz (las cifras van en palabras, "777" son 30 letras), con lo
// que tardó la toma A por carácter. Contar palabras daba de menos: una cifra larga cuenta como una (15/12/2026).
const dichos = (tema) => execFileSync("node", [join(video, "scripts", "voz-elevenlabs.mjs"), tema, "claudio", "--ver"], { encoding: "utf8" }).trim();
const borrador = join(video, "src", "datos", "natalidad-prueba-borrador-voz.json");
const caracteres = (t) => {
  writeFileSync(borrador, JSON.stringify({ frases: [{ texto: t }] }));
  try {
    return dichos("natalidad-prueba-borrador").length;
  } finally {
    rmSync(borrador);
  }
};
const vozA = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad-prueba-a-40s-claudio-palabras-editadas.json"), "utf8"));
const porCaracter = vozA.duracionMs / 1000 / dichos("natalidad-prueba-a").length;
const seg = (t) => caracteres(t) * porCaracter;
const HIMNO = 7.14; // la frase final del Himno (NatalidadPreguntas)
const largoFinal = (t) => Math.max(seg(t) + 0.3, HIMNO); // el Himno entra con la frase y termina solo
const voz60 = SESENTA.reduce((s, fr) => s + seg(fr.texto), 0);
const ELEGIDO = FINALES.find((x) => x.elegido);

// El guion corto para grabar: las frases y el final elegido, partido en el pedido y Datina (el Himno entra con el
// pedido). Lo lee el video NatalidadCorto, que controla que los datos sigan dando este texto
const [PEDIDO, FIRMA] = ELEGIDO.texto.split(/(?<=\.) /);
if (!FIRMA || !/Datina\.$/.test(FIRMA)) throw new Error("El final elegido no termina con Datina en su propia oración");
writeFileSync(
  join(video, "src", "datos", "natalidad-corto-voz.json"),
  JSON.stringify(
    {
      anioIni: d.anioPico,
      anioFin: d.anioUlt,
      pregunta: PREGUNTA,
      piso,
      mayor: mayor.codigo,
      grupoIni: grupoIni.nombre,
      grupoFin: grupoFin.nombre,
      toma: "a",
      estabilidad: TOMAS.a.estabilidad,
      velocidad: 1.12,
      pausa: TOMAS.a.pausa,
      final: ELEGIDO.id,
      frases: [...SESENTA, { parte: "cierre", id: "comentarios", texto: PEDIDO }, { parte: "cierre", id: "datina", texto: FIRMA }],
    },
    null,
    2,
  ) + "\n",
);
const uno = (x) => x.toFixed(1).replace(".", ",");
// La grabación del guion corto, si ya está (15/12/2026)
const grabadaCorto = join(video, "src", "datos", "natalidad-corto-40s-claudio-palabras-editadas.json");
const vozCorto = existsSync(grabadaCorto) ? JSON.parse(readFileSync(grabadaCorto, "utf8")) : null;

const md = `# Voz: la prueba de atención con Natalidad

Lo escribe \`node scripts/guion-voz-natalidad-prueba.mjs\` con los datos de ${d.anioUlt}: no se edita a mano. Pedido del autor del 15 de diciembre de 2026 (\`ATENCION.md\` y \`BITACORA.md\`). No se publica.

## Lo que eligió el autor (15 de diciembre de 2026)

- **La toma A,** escuchada a ciegas (era la toma 3 de las copias). Las tres medían casi igual: la voz se queda como hoy.
- **El comienzo sin la frase de las cifras,** para que el mapa llegue antes. Las cifras quedan escritas en la hoja. Es la toma A recortada con \`scripts/recortar-voz.mjs\`, sin grabar de nuevo:

${CORTO.map((fr, i) => `  ${i + 1}. ${fr.a}`).join("\n")}

- **El final ${ELEGIDO.id}.**
- **El guion corto entero, con el "Entonces" revisado y el final ${ELEGIDO.id}:** aprobado para grabar el mismo día. Es el video NatalidadCorto.

## 1. El comienzo, en tres tomas

Las mismas palabras en las tres:

${COMIENZO.map((fr, i) => `${i + 1}. ${fr.a}`).join("\n")}

${Object.entries(TOMAS)
  .map(([toma, t]) => `- **Toma ${toma.toUpperCase()}**, ${t.como}.`)
  .join("\n")}

La toma B, como se le manda a la voz:

${COMIENZO.map((fr, i) => `${i + 1}. ${fr.b}`).join("\n")}

## 2. El guion corto, de unos ${Math.round(voz60 + largoFinal(ELEGIDO.texto))} segundos${vozCorto ? "" : " (solo texto)"}

El autor pidió una versión de 60 s para comparar con la de 83 s. Empieza como la prueba que eligió, palabra por palabra, y el \"Entonces\" dice cuántos nacieron en ${d.anioUlt}.

${SESENTA.map((fr, i) => `${i + 1}. ${fr.texto}`).join("\n")}
${SESENTA.length + 1}. ${ELEGIDO.texto}

Unos ${Math.round(voz60 + seg(ELEGIDO.texto))} s de voz con el final, con lo que tardó la toma A por cada letra que se le mandó (las cifras van en palabras), y unos ${Math.round(voz60 + largoFinal(ELEGIDO.texto))} s de video. Quedan afuera la frase de las cifras del país, como en el comienzo elegido, y la de dónde menos y dónde más bajó (norte y sur). ${vozCorto ? `Grabado el 15 de diciembre de 2026 con los ajustes de la toma A: ${caracteres([...SESENTA.map((fr) => fr.texto), ELEGIDO.texto].join(" "))} caracteres, ${uno(vozCorto.duracionMs / 1000)} s de voz (\`natalidad-corto\`).` : `Sin grabar: ${caracteres([...SESENTA.map((fr) => fr.texto), ELEGIDO.texto].join(" "))} caracteres para ElevenLabs.`}

## 3. El final corto (solo texto)

Hoy, del último dato al final pasan 13 s: los comentarios, Datina y la frase del Himno, que termina ${uno(HIMNO - 3)} s después de la voz. Para que el final dure de 6 a 7 s, el Himno entra con la primera palabra del final, más bajo debajo de la voz, y sigue solo cuando termina.

${FINALES.map((x) => `${x.id}. "${x.texto}"${x.nota ? ` (${x.nota})` : ""}${x.elegido ? " **Elegido.**" : ""} Unos ${uno(seg(x.texto))} s de voz y ${uno(largoFinal(x.texto))} s de final.`).join("\n")}
`;
writeFileSync(join(video, "guiones", "natalidad-prueba-voz.md"), md);
console.log(md);
