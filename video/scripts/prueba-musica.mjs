// Prueba de la curva de volumen de la música de fondo (src/estilo/musica-curva.ts), sin Remotion.
// Uso, desde video/:  node --no-warnings scripts/prueba-musica.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tramosDeVoz, volumenMusica } from "../src/estilo/musica-curva.ts";

let n = 0;
const caso = (fn) => {
  fn();
  n++;
};
const cerca = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} y ${b}`);
const tramos = tramosDeVoz([
  { inicioMs: 1000, finMs: 1400 },
  { inicioMs: 1500, finMs: 2000 }, // a menos de 400 ms: mismo tramo
  { inicioMs: 5000, finMs: 5600 },
]);
caso(() => assert.deepEqual(tramos, [{ inicioMs: 850, finMs: 2250 }, { inicioMs: 4850, finMs: 5850 }]));
const v = (ms, o = {}) => volumenMusica(ms, { tramos, apagarEnMs: 9000, ...o });
caso(() => cerca(v(0), 0, "empieza en silencio"));
caso(() => cerca(v(3500), 0.1, "sin voz, el nivel"));
caso(() => cerca(v(1500), 0.1 * 0.55, "con voz, más baja"));
caso(() => assert.ok(v(700) < 0.1 && v(700) > 0.055, "baja de a poco antes de la voz"));
caso(() => cerca(v(9000), 0, "apagada cuando empieza el Himno"));
caso(() => cerca(v(9500), 0, "y después"));
caso(() => assert.ok(v(8000) < v(7000), "se va apagando antes del Himno"));
caso(() => cerca(v(3500, { nivel: 0.08 }), 0.08, "el nivel se puede cambiar"));
// nunca salta de golpe: entre dos milisegundos seguidos cambia menos de 0,001
caso(() => {
  let antes = v(0);
  for (let ms = 1; ms < 9500; ms++) {
    const ahora = v(ms);
    assert.ok(Math.abs(ahora - antes) < 0.001, `salto en ${ms} ms`);
    antes = ahora;
  }
});
// con una voz de verdad: nunca pasa del nivel ni baja de cero
caso(() => {
  const { palabras } = JSON.parse(readFileSync(new URL("../src/datos/natalidad-40s-palabras-editadas.json", import.meta.url), "utf8"));
  const t = tramosDeVoz(palabras);
  for (let ms = 0; ms < 40000; ms += 10) {
    const x = volumenMusica(ms, { tramos: t, apagarEnMs: 36000 });
    assert.ok(x >= 0 && x <= 0.1 + 1e-12, `${x} en ${ms}`);
  }
});
console.log(`${n} casos bien`);
