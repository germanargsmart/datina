// Prueba de los subtítulos (src/estilo/subtitulos-bloques.ts), sin Remotion.
// Uso, desde video/:  node --no-warnings scripts/prueba-subtitulos.mjs   (Node 23.6 o más, que lee .ts sin compilar)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { armarBloques, controlarCifras, corregir } from "../src/estilo/subtitulos-bloques.ts";

let n = 0;
const caso = (nombre, fn) => {
  fn();
  n++;
};
// palabras de juguete: una cada 300 ms, sin pausas
const voz = (texto) => texto.split(" ").map((t, i) => ({ texto: t, inicioMs: i * 300, finMs: i * 300 + 250 }));
const textos = (bloques) => bloques.map((b) => b.palabras.map((p) => p.texto).join(" "));
const DE_ENLACE = /^(a|al|con|de|del|el|en|la|las|los|por|se|un|una|y)$/i;

caso("una frase corta queda entera", () => assert.deepEqual(textos(armarBloques(voz("Datina."))), ["Datina."]));
caso("nunca más de 5 palabras", () => {
  const b = armarBloques(voz("Y los nacimientos de madres menores de 20 años bajaron todavía más y mucho más que antes."));
  assert.ok(b.every((x) => x.palabras.length <= 5), textos(b).join(" | "));
});
caso("no corta después de una palabra de enlace", () => {
  const b = armarBloques(voz("Donde más cayó fue en Tierra del Fuego y en la provincia de Santa Cruz."));
  for (const t of textos(b)) assert.ok(!DE_ENLACE.test(t.split(" ").at(-1)), t);
});
caso("la cifra va con la palabra que la sigue", () => {
  const b = textos(armarBloques(voz("En 2014 se registraron 777 mil nacimientos en todo el país.")));
  assert.ok(b.some((t) => /777 mil/.test(t)), b.join(" | "));
});
caso("corta en el punto", () =>
  assert.deepEqual(textos(armarBloques(voz("Es una baja. De diez años."))), ["Es una baja.", "De diez años."]));
caso("una pausa larga corta el bloque", () => {
  const p = voz("Contando cada mil habitantes bajó");
  p[3].inicioMs += 2000;
  p[3].finMs += 2000;
  p[4].inicioMs += 2000;
  p[4].finMs += 2000;
  assert.deepEqual(textos(armarBloques(p)), ["Contando cada mil", "habitantes bajó"]);
});
caso("cada bloque dura hasta el siguiente, sin pisarse", () => {
  const b = armarBloques(voz("¿Cuántos chicos nacen por año? En la Argentina, cada vez menos."));
  for (let i = 1; i < b.length; i++) assert.ok(b[i - 1].hastaMs <= b[i].desdeMs);
});
caso("todas las palabras, en orden y una sola vez", () => {
  const p = voz("En los 38 países de la OCDE, juntos, la baja en esos años fue de 15,7%.");
  assert.deepEqual(armarBloques(p).flatMap((b) => b.palabras), p);
});
caso("corregir cambia la palabra esperada", () =>
  assert.equal(corregir(voz("de la OCEE juntos"), [{ i: 2, era: "OCEE", es: "OCDE," }], "x")[2].texto, "OCDE,"));
caso("corregir frena si la palabra no es la esperada", () =>
  assert.throws(() => corregir(voz("de la OCDE juntos"), [{ i: 2, era: "OCEE", es: "OCDE," }], "x"), /tendría que ser "OCEE"/));
caso("corregir con texto vacío borra la palabra", () =>
  assert.deepEqual(textos([{ palabras: corregir(voz("una una baja"), [{ i: 1, era: "una", es: "" }], "x") }]), ["una baja"]));
caso("una cifra que no está en los datos frena", () =>
  assert.throws(() => controlarCifras(voz("una baja de 46,9%."), ["46,8%"], "x"), /46,9%/));
caso("una cifra de los datos pasa, con su puntuación", () => controlarCifras(voz("una baja de 46,8%."), ["46,8%"], "x"));

// Las voces de natalidad: todas las palabras quedan, ningún bloque pasa de 5 ni termina en una palabra de enlace
// (la de ElevenLabs, si ya está en src/datos/)
for (const v of ["natalidad-40s", "natalidad-40s-alpa-masculina", "natalidad-40s-claudio"]) {
  const archivo = new URL(`../src/datos/${v}-palabras-editadas.json`, import.meta.url);
  if (!existsSync(archivo)) continue;
  caso(v, () => {
    const { palabras } = JSON.parse(readFileSync(archivo, "utf8"));
    const b = armarBloques(palabras);
    assert.equal(b.flatMap((x) => x.palabras).length, palabras.length);
    for (const t of textos(b)) {
      assert.ok(t.split(" ").length <= 5, t);
      assert.ok(t.length <= 30, `más de 30 letras: ${t}`);
      assert.ok(!DE_ENLACE.test(t.split(" ").at(-1)), t);
    }
  });
}
console.log(`${n} casos bien`);
