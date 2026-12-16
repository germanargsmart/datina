// Guion del video de rutas (23 de diciembre de 2026). Propuesta, sin aprobar.
// Uso:     node scripts/guion-voz-rutas.mjs
// Lee:     datos/transporte/sitio/ (copias de las tablas de la página Movilidad)
// Escribe: guiones/rutas-voz.md y src/datos/rutas*.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const ruta = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const red = Object.fromEntries(tabla(ruta("datos/transporte/sitio/vial_red.csv")).map((f) => [f.red, f]));
const hist = Object.fromEntries(tabla(ruta("datos/transporte/sitio/vial_historia.csv")).map((f) => [f.anio, f]));
const [NAC, PROV, DOS] = [red.nacional, red.provincial, red["las dos"]];
const pct = (f) => Math.round(Number(f.pct_pavimento));
const veces = PROV.total / NAC.total;
const tierra40 = (100 * hist[1940].tierra) / hist[1940].total;
const salto = hist[1970].pavimento / hist[1960].pavimento;

// ─── Lo que tiene que ser cierto ───
if (!(DOS.pct_pavimento > 33.4 && DOS.pct_pavimento < 40)) falla("Poco más de un tercio");
if (!(NAC.pct_pavimento > 85)) falla("La gran mayoría de las nacionales");
if (!(veces > 4.75 && veces < 5)) falla("Casi 5 veces esos kilómetros");
if (!(PROV.pct_tierra > 50 && tierra40 > 50)) falla("Más de la mitad es de tierra, y así estaban las nacionales en 1940");
if (!(salto >= 2 && salto < 2.5)) falla("El pavimento se duplicó en los 60");
const DEC = [1940, 1950, 1960, 1970, 1980, 1990];
const subas = DEC.slice(1).map((a) => [a, hist[a].pavimento - hist[a - 10].pavimento]).sort((x, y) => y[1] - x[1]);
if (subas[0][0] !== 1970) falla("El gran cambio llegó en los 60");

const TITULO = "¿Cuánto de las rutas argentinas está pavimentado?";
const CONCLUSION = "Fuera de la red nacional, lo habitual todavía es la tierra";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 500, texto: TITULO, golpe: "", ve: "Una ruta recta vista desde arriba. El asfalto se corta y sigue la tierra" },
  { id: "respuesta", paso: "La respuesta", pausa: 700, texto: `Poco más de un tercio: el ${pct(DOS)}%.`, golpe: `${pct(DOS)}%.`, ve: `La misma ruta como barra: el asfalto cubre un tramo y entra "${pct(DOS)}%"` },
  { id: "suma", paso: "Qué se cuenta", pausa: 600, texto: "Es la suma de las nacionales y las provinciales.", golpe: "suma", ve: `Dos carteles de chapa, uno por red. Abajo: "${n0(DOS.total)} km en 2023, sin los caminos rurales"` },
  { id: "nacionales", paso: "Las nacionales", pausa: 700, texto: `En las primeras, la gran mayoría: ${pct(NAC)}%.`, golpe: `${pct(NAC)}%.`, ve: `El cartel de la ruta 40 y una cinta de asfalto que se desenrolla casi hasta el borde: "${pct(NAC)}%"` },
  { id: "otras", paso: "El giro", pausa: 700, texto: "Pero las otras suman casi 5 veces esos kilómetros.", golpe: "5", ve: `La cinta nacional, corta, y al lado la provincial, que se sale del cuadro: "${n0(NAC.total)} km" y "${n0(PROV.total)} km"` },
  { id: "provinciales", paso: "El giro", pausa: 600, texto: `Y ahí, la proporción es mucho menor: ${pct(PROV)}%.`, golpe: `${pct(PROV)}%.`, ve: `En la cinta larga, el asfalto se corta temprano: "${pct(PROV)}%"` },
  { id: "tierra", paso: "El giro", pausa: 900, texto: "Más de la mitad es de tierra.", golpe: "tierra.", ve: `Un camino de tierra después de la lluvia, con la huella marcada: "${pct({ pct_pavimento: PROV.pct_tierra })}% de tierra"` },
  { id: "antes", paso: "La historia", pausa: 700, texto: "Así estaban las nacionales en 1940.", golpe: "1940.", ve: `Una foto de archivo de un auto en el barro. "${n0(tierra40)}% de tierra, ${pct(hist[1940])}% de pavimento"` },
  { id: "salto", paso: "La historia", pausa: 900, texto: "El gran cambio llegó en los 60: el pavimento se duplicó.", golpe: "duplicó.", ve: `Una aplanadora de época y el contador: de ${n0(hist[1960].pavimento)} km en 1960 a ${n0(hist[1970].pavimento)} en 1970` },
  { id: "entonces", paso: "Qué significa", pausa: 900, texto: "Entonces: fuera de la red nacional, lo habitual todavía es la tierra.", golpe: "tierra.", ve: "La ruta del comienzo: un auto pasa del asfalto a la tierra y levanta polvo" },
  { id: "comentarios", paso: "Cierre", pausa: 400, texto: "¿Cómo es la ruta que llega a tu ciudad?", golpe: "ciudad?", ve: "El auto se aleja y la pregunta queda sobre el polvo" },
  ...CIERRE,
];
const enLetras = { 36: "treintayseis", 91: "noventayuno", 24: "veinticuatro", 5: "cinco", 60: "sesenta", 1940: "milnovecientoscuarenta" };
const TEMA = ["nacio"];
controlarFrases(frases, [TITULO, CONCLUSION], { tema: TEMA });
const d = duracion(frases, enLetras);
escribirParaVideo("rutas", { titulo: TITULO, conclusion: CONCLUSION, frases, enLetras, temaVariedad: TEMA, datos: { red, historia: hist } });
writeFileSync(ruta("guiones/rutas-voz.md"), `# Voz: ${TITULO}

Lo escribe \`node scripts/guion-voz-rutas.mjs\`: no se edita a mano. 23 de diciembre de 2026. **Descartado el 23 de diciembre de 2026: el autor pidió guiones nuevos (ruta-40 y viajar-en-tren). Sin voz grabada.**

Unos ${n0(d.reel)} segundos (${d.palabras} palabras).

**La idea en una línea:** las rutas nacionales están casi todas pavimentadas, pero son las menos, entonces fuera de ellas lo habitual es la tierra.

## De corrido

${frases.map((f) => f.texto).join("\n\n")}

## Frase por frase

${tablaFrases(frases)}

## La cuenta

| Red, 2023 | Kilómetros | Pavimento | Ripio | Tierra |
|---|---|---|---|---|
${[["Nacional", NAC], ["Provincial", PROV], ["Las dos", DOS]].map(([n, f]) => `| ${n} | ${n0(f.total)} | ${n1(+f.pct_pavimento)}% | ${n1(+f.pct_ripio)}% | ${n1(+f.pct_tierra)}% |`).join("\n")}

- **Fuentes:** Consejo Vial Federal, 2023. De 1940 a 1996, la CEPAL. Son las tablas de la página Movilidad.
- **Los caminos rurales quedan afuera.** Son unos 381.000 km, pero es una estimación. Con ellos, el pavimento bajaría a cerca del 14%. Por eso la pantalla dice qué se cuenta.
- **"Casi 5 veces":** ${n1(veces)}.
- **"Se duplicó":** el pavimento nacional se multiplicó por ${n1(salto)} entre 1960 y 1970, la década en que más creció de las que tienen dato.
- **"Así estaban":** quiere decir con más de la mitad de tierra, no con las mismas proporciones.
- **Son kilómetros, no viajes.** No dice por dónde circula más gente ni en qué estado está cada ruta.
`);
console.log(`rutas: ${n1(d.voz)} s de voz, ${n1(d.reel)} s de video, ${d.palabras} palabras`);
