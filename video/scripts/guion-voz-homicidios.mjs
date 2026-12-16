// Escribe el texto de la voz de "¿Somos un país más seguro que hace 25 años?" (21 de diciembre de 2026, segunda versión). El
// autor pidió empezar por la Argentina de los últimos 25 años, seguir con las provincias y su promedio entre 2000 y 2025, y
// terminar con casos como Santa Fe. La cifra principal, que eligió él, es "nueve de cada diez".
//
// Uso, desde video/:  node scripts/guion-voz-homicidios.mjs
// Lee:     ../datos/crudo/snic_provincias.csv (víctimas y tasas de homicidios dolosos por provincia y año, el archivo del que
//          02_procesar.py saca las tablas del sitio) y, como control, ../sitio/datos/homicidios_provincias.csv y
//          ../sitio/datos/delitos_serie.csv (la tasa del país y la de robos)
// Escribe: guiones/homicidios-voz.md y src/datos/homicidios*.json
// La voz se graba solo con el sí del autor: gasta créditos de ElevenLabs.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = join(video, "..");
const sitio = tabla(join(raiz, "sitio", "datos", "homicidios_provincias.csv"));
const serie = tabla(join(raiz, "sitio", "datos", "delitos_serie.csv")).map((f) => ({ anio: Number(f.anio), tasa: Number(f.homicidios), robos: Number(f.robos) }));
const nombre = Object.fromEntries(sitio.map((f) => [f.codigo_indec, f.territorio]));

// El archivo del SNIC viene en latin1, con punto y coma y coma decimal
const [cab, ...filas] = new TextDecoder("latin1").decode(readFileSync(join(raiz, "datos", "crudo", "snic_provincias.csv"))).trim().split(/\r?\n/).map((l) => l.split(";"));
const col = Object.fromEntries(cab.map((c, i) => [c.trim(), i]));
const prov = {}; // código -> año -> { victimas, tasa }
for (const f of filas) {
  if (f[col.codigo_delito_snic_id] !== "1") continue;
  const cod = f[col.provincia_id].padStart(2, "0");
  (prov[cod] ??= {})[Number(f[col.anio])] = { victimas: Number(f[col.cantidad_victimas]), tasa: Number(f[col.tasa_victimas].replace(",", ".")) };
}
const codigos = Object.keys(prov);
if (codigos.length !== 24) falla(`Hay ${codigos.length} jurisdicciones y no 24`);
const ANIO = serie.at(-1).anio;
const INICIO = serie[0].anio;
const cod = (n) => codigos.find((c) => nombre[c] === n) ?? falla(`No está ${n}`);
const en = (n, anio) => prov[cod(n)][anio];
const total = (anio) => codigos.reduce((s, c) => s + prov[c][anio].victimas, 0);
for (const f of sitio) if (f.codigo_indec !== "00" && prov[f.codigo_indec][ANIO].victimas !== Number(f.victimas)) falla(`El SNIC y la tabla del sitio, en ${f.territorio}`);
if (total(ANIO) !== Number(sitio.find((f) => f.codigo_indec === "00").victimas)) falla("La suma de las provincias y el total del sitio");

// ─── Lo que tiene que ser cierto ────────────────────────────────────────────────────────────────────────────────
if (ANIO - INICIO !== 25) falla("Hace 25 años");
const [ini, fin] = [serie[0], serie.at(-1)];
// El país: menos de la mitad que en el primer año
if (fin.tasa / ini.tasa >= 0.5) falla("Menos de la mitad que en 2000");
// Los robos: bajaron, pero mucho menos (la variación es menos de un tercio de la de los homicidios)
const cambioDe = (k) => (fin[k] / ini[k] - 1) * 100;
if (cambioDe("robos") >= 0 || cambioDe("robos") / cambioDe("tasa") > 1 / 3) falla("En robos, el cambio es mucho menor");
const robosPrevio = serie.at(-2);

// Las provincias: el promedio simple de las 24 tasas (cada una pesa igual), y cuántas bajaron
const promedio = (anio) => codigos.reduce((s, c) => s + prov[c][anio].tasa, 0) / 24;
const [promIni, promFin] = [promedio(INICIO), promedio(ANIO)];
if (promFin / promIni < 0.45 || promFin / promIni > 0.53) falla("El promedio de las provincias se redujo a la mitad");
const cambio = codigos
  .map((c) => ({ codigo: c, nombre: nombre[c], ini: prov[c][INICIO], fin: prov[c][ANIO], variacion: (prov[c][ANIO].tasa / prov[c][INICIO].tasa - 1) * 100 }))
  .sort((a, b) => a.variacion - b.variacion);
const bajaron = cambio.filter((x) => x.variacion < 0).length;
const excepcion = cambio.at(-1);
if (bajaron !== 23 || excepcion.nombre !== "Jujuy") falla("Bajaron en 23, todas menos Jujuy");
// Lo mismo con tres años en cada punta, para saber qué depende de un año solo
const trienio = (c, anios) => (anios.reduce((s, a) => s + prov[c][a].victimas, 0) / anios.reduce((s, a) => s + (prov[c][a].victimas / prov[c][a].tasa) * 1e5, 0)) * 1e5;
const con3 = codigos
  .map((c) => ({ nombre: nombre[c], variacion: (trienio(c, [ANIO - 2, ANIO - 1, ANIO]) / trienio(c, [INICIO, INICIO + 1, INICIO + 2]) - 1) * 100 }))
  .sort((a, b) => a.variacion - b.variacion);
const [mayor] = cambio;
if (mayor.nombre !== "Corrientes" || !con3.slice(0, 3).some((x) => x.nombre === "Corrientes")) falla("La mayor caída, en Corrientes");

const orden = (anio) => [...codigos].sort((a, b) => prov[b][anio].tasa - prov[a][anio].tasa).map((c) => nombre[c]);
if (orden(INICIO)[0] !== "Buenos Aires" || orden(ANIO)[3] !== "Buenos Aires") falla("Buenos Aires encabezaba la lista y ahora está cuarta");

// Santa Fe: 2024 está fijo porque la frase cuenta ese año
const SALTO = 2024;
const sf = { ini: en("Santa Fe", INICIO), antes: en("Santa Fe", SALTO - 1), despues: en("Santa Fe", SALTO) };
if (sf.antes.tasa <= sf.ini.tasa || sf.antes.victimas <= sf.ini.victimas || serie.find((s) => s.anio === SALTO - 1).tasa >= ini.tasa) falla("Santa Fe fue al revés del país hasta 2023");
const menosPais = total(SALTO - 1) - total(SALTO);
const menosSf = sf.antes.victimas - sf.despues.victimas;
const parte = menosSf / menosPais;
if (menosPais <= 0 || Math.round(parte * 10) !== 9) falla("Nueve de cada diez víctimas menos fueron de Santa Fe");
const resto = [SALTO - 1, SALTO].map((a) => total(a) - en("Santa Fe", a).victimas);
const hoy = orden(ANIO);
const tasaDe = (n) => en(n, ANIO).tasa;
if (hoy[0] !== "Neuquén" || hoy[1] !== "Santa Fe" || n1(tasaDe("Neuquén")) === n1(tasaDe("Santa Fe"))) falla("Santa Fe está segunda, detrás de Neuquén");

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Somos un país más seguro que hace 25 años?";
const CONCLUSION = "En homicidios mejoramos. Pero la seguridad no termina ahí";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "La pregunta, grande, sobre papel claro" },
  { id: "pais", paso: "El país", pausa: 700, texto: `En homicidios, sí: en ${INICIO} hubo ${n1(ini.tasa)} víctimas cada 100.000 habitantes.`, golpe: `${n1(ini.tasa)}`, ve: `La línea del país arranca en ${INICIO}: ${n1(ini.tasa)} víctimas cada 100.000 habitantes` },
  { id: "ahora", paso: "El país", pausa: 800, texto: `En ${ANIO}, ${n1(fin.tasa)}: menos de la mitad.`, golpe: `${n1(fin.tasa)}:`, ve: `La línea llega a ${ANIO} y queda la cifra grande: ${n1(fin.tasa)}` },
  { id: "robos", paso: "El límite", pausa: 800, texto: `En robos, el cambio es menor: de ${n0(ini.robos)} a ${n0(fin.robos)}.`, golpe: `${n0(fin.robos)}.`, ve: `Al lado, la línea de los robos registrados: ${n0(ini.robos)} y ${n0(fin.robos)} cada 100.000 habitantes, ${n0(Math.abs(cambioDe("robos")))}% menos` },
  { id: "vuelta", paso: "Las provincias", pausa: 400, texto: "Volvamos a los homicidios.", golpe: "homicidios.", ve: "HOMICIDIOS, grande y en amarillo, sobre el mapa" },
  { id: "promedio", paso: "Las provincias", pausa: 600, texto: `En las provincias, el promedio pasó de ${n1(promIni)} a ${n1(promFin)}.`, golpe: `${n1(promFin)}.`, ve: `La línea se abre en 24 líneas finas, con el promedio en celeste: de ${n1(promIni)} a ${n1(promFin)}` },
  { id: "todas", paso: "Las provincias", pausa: 700, texto: `Bajaron en ${bajaron} de las 24 jurisdicciones.`, golpe: `${bajaron}`, ve: `El mapa pasa de ${INICIO} a ${ANIO}. La excepción, rotulada: Jujuy, ${excepcion.ini.victimas} y ${excepcion.fin.victimas} víctimas` },
  { id: "corrientes", paso: "La que más bajó", pausa: 700, texto: `La mayor caída de homicidios, en Corrientes: de ${n1(mayor.ini.tasa)} a ${n1(mayor.fin.tasa)}.`, golpe: `${n1(mayor.fin.tasa)}.`, ve: `El mapa se acerca a Corrientes: ${n1(mayor.ini.tasa)} y ${n1(mayor.fin.tasa)}. Chico: ${mayor.ini.victimas} víctimas en ${INICIO}, ${mayor.fin.victimas} en ${ANIO}` },
  { id: "baires", paso: "Caso: Buenos Aires", pausa: 700, texto: "Buenos Aires tenía la tasa de homicidios más alta, y ahora está cuarta.", golpe: "cuarta.", ve: `Las 24 en orden por su tasa: Buenos Aires baja del puesto 1 al 4 (${n1(en("Buenos Aires", INICIO).tasa)} y ${n1(tasaDe("Buenos Aires"))})` },
  { id: "santafe", paso: "Caso: Santa Fe", pausa: 600, texto: `Santa Fe fue al revés: en ${SALTO - 1} superaba su nivel de ${INICIO}.`, golpe: "revés:", ve: `La línea de Santa Fe sube mientras la del país baja: ${n1(sf.ini.tasa)} y ${n1(sf.antes.tasa)}` },
  { id: "salto", paso: "Caso: Santa Fe", pausa: 500, texto: `En ${SALTO}, de golpe, bajó de ${n1(sf.antes.tasa)} a ${n1(sf.despues.tasa)}.`, golpe: `${n1(sf.despues.tasa)}.`, ve: `La línea cae: ${n1(sf.antes.tasa)} y ${n1(sf.despues.tasa)}. Chico: ${sf.antes.victimas} víctimas, ${sf.despues.victimas} víctimas` },
  { id: "nueve", paso: "La cifra principal", pausa: 1200, texto: "Nueve de cada diez víctimas menos en el país fueron de ahí.", golpe: "Nueve", ve: `Diez marcas grandes: nueve se pintan de celeste. Debajo: "${n0(menosSf)} de ${n0(menosPais)}"` },
  { id: "hoy", paso: "Caso: Santa Fe", pausa: 900, texto: "Hoy, por habitante, está segunda, detrás de Neuquén.", golpe: "Neuquén.", ve: `Las 24 por su tasa de ${ANIO}: Neuquén ${n1(tasaDe("Neuquén"))} y Santa Fe ${n1(tasaDe("Santa Fe"))}, en la punta` },
  { id: "conclusion", paso: "La conclusión", pausa: 1300, texto: "En homicidios mejoramos. Pero la seguridad no termina ahí.", golpe: "mejoramos.", ve: "Vuelven las dos líneas del comienzo, homicidios y robos" },
  { id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Cómo lo ves en tu provincia?", golpe: "", ve: "La pregunta para los comentarios, grande" },
  ...CIERRE,
];
const TEMA = ["homic", "victi"];
// Excepción de este video, aprobada por el autor el 25/12/2026: "no se si es robo ni es homicidio, por provincia". En estas dos frases
// se repite "homicidios" a propósito, para que se sepa qué se mide: ahí esa palabra no cuenta para la variedad. El resto se controla igual
const NOMBRAN = ["corrientes", "baires"];
controlarFrases(frases.map((f) => (NOMBRAN.includes(f.id) ? { ...f, texto: f.texto.replace(" de homicidios", "") } : f)), [CONCLUSION], { tema: TEMA });
// guion-comun.mjs lee por separado lo que está a cada lado de la coma o del punto
const EN_LETRAS = { 2000: "dosmil", 2023: "dosmilveintitres", 2024: "dosmilveinticuatro", 2025: "dosmilveinticinco", 873: "ochocientossetentaytres", 778: "setecientossetentayocho", 100: "cien", "000": "mil", 25: "veinticinco", 24: "veinticuatro", 23: "veintitres", 10: "diez", 9: "nueve", 7: "siete", 6: "seis", 5: "cinco", 4: "cuatro", 3: "tres", 0: "cero" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

writeFileSync(join(video, "guiones", "homicidios-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-homicidios.mjs\` con los datos del SNIC hasta ${ANIO}: no se edita a mano. Tercera versión, del 21 de diciembre de 2026, con las cifras del comienzo dichas en la voz. Aprobada por el autor y grabada ese día con la voz grave. El 22 de diciembre se regrabaron dos frases, a su pedido: la de Santa Fe y Neuquén, y el cierre (scripts/empalmar-voz-homicidios.py). El 25 de diciembre, cuatro partes más, con su sí: "homicidios" vuelve a decirse al pasar a las provincias, en Corrientes y en Buenos Aires, y sale "Entonces" (scripts/empalmar-voz-homicidios-v3.py).

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

Lo que se ve es una propuesta, sin aprobar.

${tablaFrases(frases)}

## En qué se apoya

- **La medida:** víctimas de homicidios dolosos cada 100.000 habitantes por año, ${INICIO} contra ${ANIO}. Fuente en pantalla: SNIC, Ministerio de Seguridad Nacional (${ANIO}).
- **El país:** de ${n1(ini.tasa)} a ${n1(fin.tasa)}, ${n0(Math.abs(cambioDe("tasa")))}% menos.
- **Por qué están los robos:** la pregunta dice "más seguro" y los homicidios no miden toda la seguridad. Los robos registrados bajaron ${n0(Math.abs(cambioDe("robos")))}% entre las dos puntas, pero suben y bajan: en ${robosPrevio.anio} fueron ${n0(robosPrevio.robos)} cada 100.000 habitantes, contra ${n0(ini.robos)} en ${INICIO}. Los que nadie denuncia no están.
- **El promedio de las provincias:** simple, cada una pesa igual: de ${n1(promIni)} a ${n1(promFin)}, ${n0(Math.abs((promFin / promIni - 1) * 100))}% menos. No es la tasa del país, donde pesa más la que tiene más habitantes.
- **${bajaron} de 24:** la excepción es Jujuy, de ${excepcion.ini.victimas} a ${excepcion.fin.victimas} víctimas. Con tres años en cada punta también bajó (${n0(Math.abs(con3.find((x) => x.nombre === "Jujuy").variacion))}% menos): por eso va solo en pantalla.
- **Corrientes:** ${n0(Math.abs(mayor.variacion))}% menos por habitante. Con tres años en cada punta, las tres que más bajaron son ${con3.slice(0, 3).map((x) => `${x.nombre} (${n0(Math.abs(x.variacion))}%)`).join(", ")}.
- **Santa Fe, nueve de cada diez:** el país tuvo ${n0(menosPais)} víctimas menos en ${SALTO} que en ${SALTO - 1}, y Santa Fe, ${n0(menosSf)} menos (${n1(parte * 100)}%). Es el saldo: en el resto, unas subieron y otras bajaron, y juntas pasaron de ${n0(resto[0])} a ${n0(resto[1])}.
- **Neuquén y Santa Fe:** ${n1(tasaDe("Neuquén"))} y ${n1(tasaDe("Santa Fe"))}. La tercera, ${hoy[2]}, ${n1(tasaDe(hoy[2]))}.
- Es un registro policial. El video no dice por qué bajaron ni por qué subieron.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
escribirParaVideo("homicidios", {
  titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: TEMA, enLetras: EN_LETRAS,
  datos: { anio: ANIO, inicio: INICIO, salto: SALTO, serie, promedio: serie.map(({ anio }) => ({ anio, tasa: promedio(anio) })), cambio, santaFe: { ...sf, menos: menosSf, menosPais, parte, resto }, provincias: codigos.map((c) => ({ codigo: c, nombre: nombre[c], anios: prov[c] })) },
});
