// Escribe el texto de la voz de natalidad con otra técnica de guion (pedido del autor del 15 de diciembre de 2026: "el
// guion es una cagada", que use una técnica de guion para este tipo de video, más ganchos con una metodología y un
// lenguaje variado, sin repetir "bajó, bajaron"). Se monta sobre NatalidadPreguntas v2, el video que más le gustó, que
// no se toca: su guion sigue en guion-voz-natalidad-preguntas.mjs.
//
// La técnica, en cuatro recursos:
// 1. "Y, Pero, Entonces" (ABT, de Randy Olson, "Houston, We Have a Narrative", 2015, pensado para contar ciencia): cada
//    parte se engancha con la anterior con "pero" (un giro) y no con "y" (una lista), y el cierre empieza con "Entonces".
//    Sin "por eso" ni "por lo tanto": dirían una causa que los datos no muestran.
// 2. El gancho con su tamaño en los primeros 3 s (las "4 S" de Kallaway, informe v8): la pregunta y enseguida "casi la
//    mitad", sin superlativos. La prueba, en la zona de enganche (5 a 10 s): las dos cifras con su fuente en pantalla.
// 3. Lazos abiertos: la última frase de cada parte abre la siguiente sin hacer otra pregunta (la regla de una sola
//    pregunta sigue). Uno cada 15 a 20 s, como un gancho nuevo.
// 4. Cifras con escala humana ("por cada 10 que nacían entonces, ahora nacen poco más de 5") y un cierre en espejo, que
//    vuelve a "casi la mitad" del comienzo.
//
// Lenguaje variado: el verbo de la caída cambia en cada frase y el programa frena si "bajar" vuelve (TOPE_BAJ). Los
// sinónimos son neutros: nunca "desplomarse" ni "derrumbe". Nacimientos (cuántos) y natalidad (cada mil habitantes) no se
// mezclan para variar: cada palabra nombra su medida.
//
// Ninguna cifra a mano: todo sale de src/datos/natalidad.json (preparar-natalidad.mjs). Si los datos dejan de decir lo
// que dice el texto, no se escribe.
//
// Uso, desde video/:  node scripts/guion-voz-natalidad-ganchos.mjs
// Escribe: src/datos/natalidad-ganchos-voz.json y guiones/natalidad-ganchos-voz.md
// Después, solo con el sí del autor (gasta créditos de ElevenLabs):
//          node scripts/voz-elevenlabs.mjs natalidad-ganchos claudio --velocidad 1.12
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const d = JSON.parse(readFileSync(join(video, "src", "datos", "natalidad.json"), "utf8"));

// Las mismas reglas que el sitio (src/estilo/textos.ts): un decimal, mitad hacia arriba, sin ",0"
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n1 = (v) => f1.format(Math.round(v * 10) / 10).replace(/,0$/, "");
const pct = (v) => `${n1(Math.abs(v))}%`;
// Para la voz, los nacimientos en miles redondos ("777 mil"): en pantalla va la cifra exacta
const miles = (v) => `${Math.round(v / 1000)} mil`;
// "y" pasa a "e" delante del sonido de la i (no delante de "hie" ni "hia")
const yE = (a, b) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;

if (!/^¿.+\?$/.test(d.pregunta)) throw new Error(`La pregunta de la ficha no es una pregunta: ${d.pregunta}`);
const PREGUNTA = d.pregunta;
const ANIOS = d.anioUlt - d.anioPico;

// ─── El país ─────────────────────────────────────────────────────────────────────────────────────────────────
if (d.caida >= 0) throw new Error("Los nacimientos no cayeron: reescribir");
if (ANIOS < 2) throw new Error("El período es muy corto para decir \"hace N años\": reescribir");
// "Casi la mitad": en el último año nacieron entre el 50 y el 57% que en el pico
const queda = d.nUlt / d.pico;
if (queda <= 0.5 || queda > 0.57) throw new Error(`En ${d.anioUlt} nacieron el ${(queda * 100).toFixed(1)}% de ${d.anioPico}: reescribir "casi la mitad"`);
// "Por cada 10 que nacían entonces, ahora nacen poco más de 5": entre 5 y 5,5 de cada 10
const deDiez = queda * 10;
if (deDiez <= 5 || deDiez > 5.5) throw new Error(`De cada 10, ahora nacen ${deDiez.toFixed(2)}: reescribir "poco más de 5"`);

// ─── Las jurisdicciones (los controles de guion-voz-natalidad-preguntas.mjs) ───────────────────────────────────
const NORTE = new Set(["38", "66", "90", "10", "86", "46", "34", "22", "54", "18"]);
const SUR = new Set(["58", "62", "26", "78", "94"]);
const p = d.provincias; // ordenadas de la que más cayó a la que menos (preparar-natalidad.mjs)
if (p.length !== 24) throw new Error(`Hay ${p.length} jurisdicciones y no 24: reescribir`);
if (p.some((x) => x.variacion >= 0)) throw new Error("La natalidad no cayó en las 24 jurisdicciones: reescribir");
const menorBaja = Math.min(...p.map((x) => Math.abs(x.variacion)));
const piso = Math.floor(menorBaja / 10) * 10;
if (piso < 10 || menorBaja === piso) throw new Error(`La menor caída es ${menorBaja}%: reescribir "más de ${piso}%"`);
const CUATRO = 4;
if (p[CUATRO - 1].variacion === p[CUATRO].variacion) throw new Error("La cuarta y la quinta empatan: reescribir");
const cuatro = p.slice(0, CUATRO).reverse(); // en el orden en que entran sus rótulos: de la que menos cayó a la que más
const norte = cuatro.filter((x) => NORTE.has(x.codigo));
const sur = cuatro.filter((x) => SUR.has(x.codigo));
if (norte.length + sur.length !== CUATRO || !norte.length || !sur.length) {
  throw new Error(`Las ${CUATRO} donde más cayó no están todas en el norte y en el sur: reescribir`);
}
const lista = (xs) => (xs.length === 1 ? xs[0].nombre : yE(xs.slice(0, -1).map((x) => x.nombre).join(", "), xs.at(-1).nombre));
const regiones = [
  { nombre: "el norte", xs: norte },
  { nombre: "el sur", xs: sur },
].sort((a, b) => cuatro.indexOf(a.xs[0]) - cuatro.indexOf(b.xs[0]));
const [mayor, segunda] = p;
if (mayor.variacion === segunda.variacion) throw new Error("Las dos mayores caídas empatan: reescribir \"encabeza la lista\"");
const [anteultima, menor] = p.slice(-2);
if (menor.variacion === anteultima.variacion) throw new Error("Las dos menores caídas empatan: reescribir");
// La que menos cayó ya no se dice en voz alta (se recortó por el largo): queda en la escala del mapa

// ─── La OCDE ───────────────────────────────────────────────────────────────────────────────────────────────────
if (d.ocdeUlt !== d.anioUlt) throw new Error(`La OCDE llega a ${d.ocdeUlt} y el país a ${d.anioUlt}: reescribir "en esos mismos años"`);
if (d.ocdeCaida >= 0) throw new Error("Los nacimientos de la OCDE no cayeron: reescribir \"afuera también nacen menos chicos\"");
const veces = d.caida / d.ocdeCaida;
if (veces < 2.7 || veces >= 3) throw new Error(`La caída de la Argentina es ${veces.toFixed(2)} veces la de la OCDE: reescribir "casi el triple"`);

// ─── Las edades ────────────────────────────────────────────────────────────────────────────────────────────────
if (d.edades.some((e) => e.variacion >= 0)) throw new Error("Los nacimientos no cayeron en todas las edades: reescribir");
if (d.edades.some((e, i) => i > 0 && e.variacion < d.edades[i - 1].variacion)) {
  throw new Error("La caída no es más fuerte cuanto más joven es el grupo: reescribir");
}
const joven = d.edades[0];
if (joven.voz !== "menos de 20") throw new Error(`El grupo más joven es ${joven.voz}: reescribir "los menores de 20"`);
// "El cambio más fuerte aparece al mirar las edades": el del grupo más joven es más grande que todo lo anterior
if (Math.abs(joven.variacion) <= Math.max(Math.abs(d.caida), Math.abs(mayor.variacion), Math.abs(d.ocdeCaida))) {
  throw new Error("El grupo más joven no tiene el cambio más fuerte del video: reescribir el lazo de la OCDE");
}
const masNacimientos = (clave) => d.edades.reduce((a, e) => (e[clave] > a[clave] ? e : a));
const [grupoIni, grupoFin] = [masNacimientos("ini"), masNacimientos("fin")];
if (grupoIni === grupoFin) throw new Error("El grupo con más nacimientos es el mismo los dos años: reescribir");

// ─── El texto (15/12/2026: el autor pidió grabarlo más corto y que diga qué es la OCDE) ─────────────────────────────────────────────────────────────
// `recurso`: qué recurso de la técnica usa cada frase (va al .md, para revisarlo con el autor)
const frases = [
  { parte: "pais", id: "pregunta", recurso: "Gancho: la pregunta y su tamaño en 3 s", texto: `${PREGUNTA.slice(0, -1)} en la Argentina? Casi la mitad que hace ${ANIOS} años.` },
  { parte: "pais", id: "cifras", recurso: "Prueba: las dos cifras con su fuente", texto: `En ${d.anioPico} se registraron ${miles(d.pico)} nacimientos. En ${d.anioUlt}, ${miles(d.nUlt)}.` },
  { parte: "pais", id: "diez", recurso: "Escala humana", texto: `Por cada 10 bebés que nacían entonces, ahora nacen poco más de 5.` },
  { parte: "pais", id: "lazo", recurso: "Pero: lazo abierto hacia el mapa", texto: "Pero el cambio no fue igual en todo el mapa." },
  {
    parte: "provincias",
    id: "todas",
    recurso: "La medida, nombrada una vez antes de usarla",
    texto: `Contando los nacidos cada mil habitantes, la natalidad cayó en las 24 jurisdicciones.`,
  },
  {
    parte: "provincias",
    id: "mayores",
    recurso: "Contraste: los extremos del mapa",
    texto: `Los mayores descensos están en ${regiones[0].nombre}, en ${lista(regiones[0].xs)}, y en ${regiones[1].nombre}, en ${lista(regiones[1].xs)}.`,
  },
  {
    parte: "provincias",
    id: "mayor",
    recurso: "De lo general a lo particular: una provincia",
    texto: `${mayor.nombre} encabeza la lista: de ${n1(mayor.ini)} a ${n1(mayor.fin)} nacidos cada mil habitantes, ${pct(mayor.variacion)} menos.`,
  },
  { parte: "provincias", id: "lazo", recurso: "Pero: lazo abierto hacia afuera", texto: "Afuera también nacen menos chicos, pero a otro ritmo." },
  { parte: "ocde", id: "ocde", recurso: "La comparación", texto: `En los 38 países de la OCDE, la mayoría desarrollados, los nacimientos se redujeron ${pct(d.ocdeCaida)}.` },
  { parte: "ocde", id: "triple", recurso: "El tamaño de la diferencia", texto: "En la Argentina, fue casi el triple." },
  { parte: "ocde", id: "lazo", recurso: "Lazo abierto hacia las edades", texto: "Y donde más se nota es en las edades." },
  { parte: "edades", id: "jovenes", recurso: "Pago del lazo: la cifra más grande del video", texto: `Entre los menores de 20, la caída llega a ${pct(joven.variacion)}.` },
  {
    parte: "cierre",
    id: "repaso",
    recurso: "Entonces: cierre en espejo con el gancho",
    // 16/12/2026: "repetís mucho [...] más que nada en la parte final". El espejo con el gancho queda solo en "mitad"
    texto: "Entonces: en una década, los nacimientos anotados quedaron en poco más de la mitad, con retrocesos en todo el territorio y en cada grupo de edad.",
  },
  { parte: "cierre", id: "limite", recurso: "El límite de los datos, en espejo con la pregunta de los comentarios", texto: "Estas cifras dicen cuánto, no por qué." },
  { parte: "cierre", id: "comentarios", recurso: "La pregunta para los comentarios", texto: "¿Y vos, a qué lo atribuís? Contanos en los comentarios." },
  { parte: "cierre", id: "datina", recurso: "El llamado a Datina", texto: "Conocé más datos de tu provincia en Datina." },
];

const todo = frases.map((f) => f.texto).join(" ");
if (todo.includes(";")) throw new Error("Una frase tiene punto y coma");
// Lenguaje variado: "bajar" no vuelve, y ningún verbo de la caída se repite más de dos veces
const TOPE_BAJ = 0;
const baj = (todo.match(/\bbaj/gi) ?? []).length;
if (baj > TOPE_BAJ) throw new Error(`"bajar" aparece ${baj} veces: usar otro verbo`);
for (const raiz of ["ca[iíy]", "retroce", "descen", "reduj", "disminu", "achic"]) {
  const n = (todo.match(new RegExp(`\\b${raiz}`, "gi")) ?? []).length;
  if (n > 2) throw new Error(`"${raiz}" aparece ${n} veces: variar`);
}
// El cierre no repite palabras de lo anterior (pedido del autor del 16/12/2026), salvo el tema y el espejo con el gancho.
// Cuenta las palabras de cinco letras o más
const sinTilde = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const palabrasDe = (s) => sinTilde(s).match(/[a-zñ]{5,}/g) ?? [];
const ECO_PERMITIDO = new Set(["entonces", "nacimientos", "mitad", "comentarios", "datina"]);
const antes = new Set(frases.filter((f) => f.parte !== "cierre").flatMap((f) => palabrasDe(f.texto)));
const cierre = frases.filter((f) => f.parte === "cierre").flatMap((f) => palabrasDe(f.texto));
const ecos = [...new Set(cierre.filter((w) => antes.has(w) && !ECO_PERMITIDO.has(w)))];
if (ecos.length) throw new Error(`El cierre repite palabras de antes: ${ecos.join(", ")}`);
const repetidasCierre = [...new Set(cierre.filter((w, i) => cierre.indexOf(w) !== i))];
if (repetidasCierre.length) throw new Error(`El cierre repite: ${repetidasCierre.join(", ")}`);
// "poco más de la mitad", en el cierre
if (!(queda > 0.5 && queda < 0.57)) throw new Error("Lo que queda de los nacimientos ya no es poco más de la mitad: reescribir el cierre");
// Una sola pregunta, además de la de los comentarios (regla del 14/12/2026)
const preguntas = (todo.match(/¿/g) ?? []).length;
if (preguntas !== 2) throw new Error(`Hay ${preguntas} preguntas y tiene que haber 2: la del título y la de los comentarios`);
if (!frases.find((f) => f.parte === "cierre").texto.startsWith("Entonces")) throw new Error("El cierre no empieza con \"Entonces\"");

const palabras = todo.split(/\s+/).length;
// Las voces leídas con Claudio Antoci a 1,12: 217 palabras en unos 79 s
const segundos = Math.round(palabras * 0.37);

writeFileSync(
  join(video, "src", "datos", "natalidad-ganchos-voz.json"),
  JSON.stringify(
    {
      anioIni: d.anioPico,
      anioFin: d.anioUlt,
      pregunta: PREGUNTA,
      cuatro: cuatro.map((x) => x.codigo),
      mayor: mayor.codigo,
      menor: menor.codigo,
      piso,
      grupoIni: grupoIni.nombre,
      grupoFin: grupoFin.nombre,
      frases: frases.map(({ parte, id, texto }) => ({ parte, id, texto })),
    },
    null,
    2,
  ) + "\n",
);

const PARTES = { pais: "El país", provincias: "Las jurisdicciones", ocde: "La OCDE", edades: "Las edades", cierre: "Entonces" };
const md = `# Voz: natalidad, con ganchos

Lo escribe \`node scripts/guion-voz-natalidad-ganchos.mjs\` con los datos de ${d.anioUlt}: no se edita a mano. La técnica está al comienzo del programa.

${palabras} palabras, unos ${segundos} segundos con la voz de Claudio Antoci a 1,12.

| # | Parte | Voz | Recurso |
|---|---|---|---|
${frases.map((f, i) => `| ${i + 1} | ${PARTES[f.parte]} | ${f.texto} | ${f.recurso} |`).join("\n")}
`;
writeFileSync(join(video, "guiones", "natalidad-ganchos-voz.md"), md);
console.log(`${frases.length} frases, ${palabras} palabras, unos ${segundos} s`);
frases.forEach((f) => console.log(`- (${PARTES[f.parte]}) ${f.texto}`));
