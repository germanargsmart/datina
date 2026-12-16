// Escribe el texto de la voz de "¿Por qué Neuquén es la provincia más rica del país?" (21 de diciembre de 2026). El autor
// aprobó la premisa A de guiones/neuquen-propuesta.md y pidió dejar "más rica" en el título.
//
// Uso, desde video/:  node scripts/guion-voz-neuquen.mjs
// Lee:     datos/neuquen/*.csv (producción por habitante de CEPAL e INDEC, sueldos y puestos del OEDE: los escribe
//          scripts/preparar-neuquen.py) y ../datos/crudo/se_produccion_resumen.csv (petróleo por provincia)
// Escribe: guiones/neuquen-voz.md y src/datos/neuquen*.json
// La voz se graba solo con el sí del autor: gasta créditos de ElevenLabs.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE_ANTERIOR as CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const propia = (n) => tabla(join(video, "datos", "neuquen", `${n}.csv`));
const produccion = propia("produccion_por_habitante").map((f) => ({
  nombre: f.jurisdiccion, anio: Number(f.anio), vab: Number(f.vab_millones_pesos_2004), petroleo: Number(f.petroleo_gas_pct_vab),
  indice: f.indice_por_habitante_pais_100 === "" ? null : Number(f.indice_por_habitante_pais_100),
}));
const fundar = propia("fundar_control").map((f) => ({ nombre: f.jurisdiccion, anio: Number(f.anio), indice: Number(f.indice_por_habitante_pais_100) }));
const zonas = propia("sueldos_zonas").map((f) => ({ zona: f.zona, mes: f.mes, sueldo: Number(f.sueldo_bruto) }));
const ramas = propia("sueldos_ramas_neuquen").map((f) => ({ rama: f.rama, mes: f.mes, sueldo: Number(f.sueldo_bruto) }));
const puestos = propia("puestos_neuquen").at(-1);
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const mesTexto = (m) => `${MESES[Number(m.slice(5)) - 1]} de ${m.slice(0, 4)}`;
const millones = (v) => n1(v / 1e6);

// ─── La producción por habitante ────────────────────────────────────────────────────────────────────────────────
const ANIO = Math.max(...produccion.map((f) => f.anio));
const lista = (filas, anio) => filas.filter((f) => f.anio === anio && f.indice !== null).sort((a, b) => b.indice - a.indice);
const orden = lista(produccion, ANIO);
const previo = lista(produccion, ANIO - 1);
if (orden.length !== 24 || orden[0].nombre !== "Neuquén" || orden[1].nombre !== "CABA") falla("Ninguna produce tanto por habitante como Neuquén, y CABA la sigue");
const nqn = orden[0];
if (nqn.indice < 285 || nqn.indice > 330) falla("El triple del promedio");
if (previo[0].nombre !== "CABA" || previo[1].nombre !== "Neuquén") falla("CABA venía primera");
// CABA, primera también en los años de antes: la serie de Fundar desde 2014 y el cálculo propio en los años que tiene
const ULTIMO_FUNDAR = Math.max(...fundar.map((f) => f.anio));
for (let a = 2014; a < ANIO; a++) {
  if (a <= ULTIMO_FUNDAR && lista(fundar, a)[0].nombre !== "CABA") falla(`CABA venía primera (${a}, Fundar)`);
  if (a >= 2022 && lista(produccion, a)[0].nombre !== "CABA") falla(`CABA venía primera (${a}, CEPAL)`);
}
if (ULTIMO_FUNDAR < 2021) falla("La serie de Fundar cubre hasta que empieza el cálculo propio");
const seis = nqn.petroleo / 10;
if (seis < 5.6 || seis >= 6) falla("Casi 6 de cada 10 pesos salen del petróleo y el gas");
const total = [...produccion].filter((f) => f.anio === ANIO).sort((a, b) => b.vab - a.vab);
const puestoTotal = total.findIndex((f) => f.nombre === "Neuquén") + 1;
const parteDelPais = (nqn.vab / total.reduce((s, f) => s + f.vab, 0)) * 100;

// ─── El petróleo: el último mes completo contra el mismo mes de diez años antes ─────────────────────────────────
const crudo = {};
for (const f of tabla(join(video, "..", "datos", "crudo", "se_produccion_resumen.csv"))) {
  const mes = `${f.anio}-${f.mes.padStart(2, "0")}`;
  const m = (crudo[mes] ??= { pais: 0, nqn: 0 });
  m.pais += Number(f.prod_pet);
  if (f.provincia === "Neuquén") m.nqn += Number(f.prod_pet);
}
// Los meses recién publicados vienen a medio cargar: cuenta el último que llega al 90% del anterior
const mesesCrudo = Object.keys(crudo).sort();
const MES_PET = mesesCrudo.findLast((m, i) => i > 0 && crudo[m].pais > 0.9 * crudo[mesesCrudo[i - 1]].pais);
const MES_PET_ANTES = `${Number(MES_PET.slice(0, 4)) - 10}${MES_PET.slice(4)}`;
const parte = (m) => (crudo[m].nqn / crudo[m].pais) * 100;
const [petAntes, petHoy] = [parte(MES_PET_ANTES), parte(MES_PET)];
if (petAntes > 30 || petHoy < 60) falla("Neuquén pasó de una parte chica a la mayoría del petróleo del país");

// ─── Los sueldos: el último mes sin aguinaldo ───────────────────────────────────────────────────────────────────
const MES = zonas.map((f) => f.mes).filter((m) => !/-(06|12)$/.test(m)).sort().at(-1);
const provincias = zonas.filter((f) => f.zona !== "Total");
const sueldo = (zona, mes = MES) => zonas.find((f) => f.zona === zona && f.mes === mes)?.sueldo ?? falla(`No está ${zona} en ${mes}`);
const ordenSueldos = (mes) => provincias.filter((f) => f.mes === mes).sort((a, b) => b.sueldo - a.sueldo).map((f) => f.zona);
if (ordenSueldos(MES)[0] !== "NEUQUEN" || ordenSueldos(MES)[1] !== "SANTA CRUZ") falla("Neuquén paga el sueldo más alto, y Santa Cruz la sigue");
const veces = sueldo("NEUQUEN") / sueldo("Total");
if (veces < 1.8 || veces >= 2) falla("Casi el doble que en todo el país");
// "Lideraba hasta 2024": con el promedio de cada año, y en el año en curso Neuquén sigue arriba
const anual = (zona, anio) => {
  const s = zonas.filter((f) => f.zona === zona && f.mes.startsWith(String(anio))).map((f) => f.sueldo);
  return s.reduce((a, b) => a + b, 0) / s.length;
};
const primeraDelAnio = (anio) => [...new Set(provincias.map((f) => f.zona))].sort((a, b) => anual(b, anio) - anual(a, anio))[0];
const ANIO_SUELDOS = Number(MES.slice(0, 4));
const HASTA = 2024;
for (let a = 2002; a <= ANIO_SUELDOS; a++) if (primeraDelAnio(a) !== (a <= HASTA ? "SANTA CRUZ" : "NEUQUEN")) falla(`Santa Cruz lideraba hasta ${HASTA} (${a})`);
const ultimos12 = [...new Set(zonas.map((f) => f.mes))].sort().slice(-12);
const ganoSantaCruz = ultimos12.filter((m) => ordenSueldos(m)[0] === "SANTA CRUZ");
if (!ganoSantaCruz.length) falla("Santa Cruz le disputa el puesto");
const ventaja = (anual("NEUQUEN", ANIO_SUELDOS) / anual("SANTA CRUZ", ANIO_SUELDOS) - 1) * 100;

// Por rama, y el promedio sin el petróleo: puestos del último trimestre publicado por sueldos del último mes (aproximado)
const rama = (r) => ramas.find((f) => f.rama === r && f.mes === MES)?.sueldo ?? falla(`No está la rama ${r} en ${MES}`);
const [pet, comercio, todos] = [rama("petróleo y gas"), rama("comercio minorista"), rama("total")];
if (Math.abs(todos / sueldo("NEUQUEN") - 1) > 0.001) falla("El total de la hoja de Neuquén y el del cuadro general");
const cuota = Number(puestos.puestos_petroleo_gas) / Number(puestos.puestos_total);
const masa = (cuota * pet) / todos;
const sinPetroleo = (todos - cuota * pet) / (1 - cuota);
if (Math.round(1 / cuota) !== 6) falla("Uno de cada seis puestos");
if (masa < 0.31 || masa > 0.36) falla("Un tercio de los sueldos");
if (sinPetroleo <= sueldo("CAPITAL FEDERAL")) falla("Sin el petróleo, todavía supera a CABA");

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Por qué Neuquén es la provincia más rica del país?";
const CONCLUSION = "La riqueza sale del subsuelo, pero no llega igual a todos los bolsillos";
const frases = [
  { id: "pregunta", paso: "La pregunta", pausa: 600, texto: TITULO, golpe: "", ve: "La pregunta, con NEUQUÉN parado detrás de la barda de Añelo" },
  { id: "triple", paso: "La respuesta", pausa: 700, texto: "Porque ninguna produce tanto por habitante: el triple del promedio.", golpe: "triple", ve: `Un pedazo de la barda, a escala: país 100, Neuquén ${n0(nqn.indice)}. Tres cajas, cada una un promedio del país, la igualan` },
  { id: "caba", paso: "La noticia", pausa: 700, texto: `En ${ANIO} pasó a CABA, que venía primera.`, golpe: "CABA,", ve: `La barda y el Obelisco como barras. ${ANIO - 1}: Neuquén ${n0(previo[1].indice)} y CABA ${n0(previo[0].indice)}. Con "pasó" llegan a las de ${ANIO}: ${n0(nqn.indice)} y ${n0(orden[1].indice)}, y la medalla de 1.ª salta a Neuquén` },
  { id: "tierra", paso: "Por qué produce tanto", pausa: 500, texto: "La explicación está bajo tierra.", golpe: "tierra.", ve: "La foto de la estepa se rompe y la cámara cae hasta el petróleo: BAJO TIERRA" },
  { id: "pesos", paso: "Por qué produce tanto", pausa: 700, texto: "De cada 10 pesos que genera, casi 6 salen del petróleo y el gas.", golpe: "6", ve: `Diez billetes de un peso. Con "6", el petróleo tapa casi seis. Chico: ${n1(nqn.petroleo)}% del valor agregado de ${ANIO}, a precios de 2004` },
  { id: "sueldo", paso: "Los sueldos", pausa: 500, texto: "Si trabajás ahí, también se nota en el sueldo.", golpe: "sueldo.", ve: "Un fajo de billetes de $10.000 cae sobre la barda: 1 fajo = 1 millón. Es la medida de todas las escenas que siguen" },
  { id: "bruto", paso: "Los sueldos", pausa: 400, texto: `En un empleo privado registrado se cobran, en promedio, ${millones(todos)} millones brutos por mes.`, golpe: millones(todos), ve: `Los fajos se apilan hasta ${millones(todos)}. Chico: sueldo bruto promedio, ${mesTexto(MES)}` },
  { id: "doble", paso: "Los sueldos", pausa: 700, texto: "Ninguna paga mejor: es casi el doble que en todo el país.", golpe: "doble", ve: `Dos pilas a la misma escala: Neuquén ${millones(todos)} y todo el país ${millones(sueldo("Total"))}` },
  { id: "santacruz", paso: "Los sueldos", pausa: 700, texto: `Santa Cruz le disputa el puesto, y lideraba hasta ${HASTA}.`, golpe: "disputa", ve: `El glaciar Perito Moreno detrás de las dos pilas: Santa Cruz ${millones(sueldo("SANTA CRUZ"))} y Neuquén ${millones(todos)}, que tiene la medalla. Cartel: lideraba hasta ${HASTA}` },
  { id: "pero", paso: "El giro", pausa: 500, texto: "Pero no todos ganan eso.", golpe: "Pero", ve: "La pila de Neuquén se abre en dos" },
  { id: "dos", paso: "El giro", pausa: 700, texto: `Un comercio minorista paga ${millones(comercio)} millones. El petróleo, ${millones(pet)}.`, golpe: `${millones(pet)}.`, ve: `Comercio ${millones(comercio)} contra petróleo ${millones(pet)}, que casi no entra en la pantalla. El piso es petróleo` },
  { id: "tercio", paso: "La cifra principal", pausa: 1100, texto: "Esa actividad da uno de cada seis empleos y un tercio de los sueldos.", golpe: "tercio", ve: `Seis personas, una con el cartel "petróleo y gas" (${n1(cuota * 100)}% de los empleos), y tres fajos iguales, uno manchado de petróleo (${n0(masa * 100)}% de los sueldos)` },
  { id: "entonces", paso: "Entonces", pausa: 1300, texto: "Entonces: la riqueza sale del subsuelo, pero no llega igual a todos los bolsillos.", golpe: "igual", ve: "La estepa arriba y el petróleo abajo: LA RIQUEZA sale del SUBSUELO. Después, una persona sobre cada pila, la del comercio y la del petróleo: NO LLEGA IGUAL a todos los bolsillos" },
  { id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Y en tu provincia, de qué se vive?", golpe: "", ve: "La pregunta en grande sobre la barda de la portada y el pedido de comentarios" },
  ...CIERRE,
];
// "todo" va tres veces por la frase que pidió el autor con estas palabras (22/12/2026): excepción al tope de dos
const TEMA = ["neuqu", "sueld", "todo"];
controlarFrases(frases, [CONCLUSION], { tema: TEMA });

// guion-comun.mjs lee por separado lo que está a cada lado de la coma. Hasta 99 y los años, en letras: si cambia una cifra, no se rompe
const U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split(" ");
const D = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" ");
const letras = (n) => (n < 30 ? U[n] : D[Math.floor(n / 10) - 3] + (n % 10 ? `y${U[n % 10]}` : ""));
const EN_LETRAS = Object.fromEntries([...Array(100).keys()].flatMap((n) => [[n, letras(n)], [2000 + n, `dosmil${n ? letras(n) : ""}`]]));
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

writeFileSync(join(video, "guiones", "neuquen-voz.md"), `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-neuquen.mjs\` con la producción hasta ${ANIO}, los sueldos de ${mesTexto(MES)} y el petróleo de ${mesTexto(MES_PET)}: no se edita a mano. Para traer los datos nuevos, antes se corre \`python scripts/preparar-neuquen.py\`. Del 21 de diciembre de 2026, con la premisa A de \`neuquen-propuesta.md\`. Final aprobado por el autor, que sacó de la voz los barriles y el promedio sin el petróleo. Aprobada por el autor y grabada ese día con la voz grave. Si cambia una cifra o una palabra, la toma ya no sirve.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado).

## La voz y la pantalla

Lo que se ve es una propuesta, sin aprobar.

${tablaFrases(frases)}

## En qué se apoya

- **"Más rica":** por lo que se produce ahí por habitante, con el promedio del país en 100. En ${ANIO}: Neuquén ${n1(nqn.indice)}, CABA ${n1(orden[1].indice)}, ${orden[2].nombre} ${n1(orden[2].indice)}. En ${ANIO - 1}: CABA ${n1(previo[0].indice)}, Neuquén ${n1(previo[1].indice)}. No mide lo que ganan las familias ni dice quién se queda con lo producido. En producción total, Neuquén está en el puesto ${puestoTotal}, con el ${n1(parteDelPais)}% del país.
- **El dato de ${ANIO} es el último de la serie:** en la edición del 18 de diciembre de 2026, CEPAL marca 2025 como preliminar y 2024 como provisorio, y aclara que no reemplaza el cálculo de cada provincia. Fuente en pantalla: CEPAL e INDEC (${ANIO}).
- **"Que venía primera":** CABA fue la más alta todos los años de 2014 a ${ANIO - 1}. Hasta ${ULTIMO_FUNDAR}, con la serie de Fundar (Argendata).
- **Casi 6 de cada 10 pesos:** petróleo y gas, con sus servicios, son el ${n1(nqn.petroleo)}% del valor agregado de Neuquén en ${ANIO}, a precios de 2004. No son pesos de hoy.
- **Los barriles (solo en pantalla):** ${n1(petAntes)}% en ${mesTexto(MES_PET_ANTES)} y ${n1(petHoy)}% en ${mesTexto(MES_PET)}. Secretaría de Energía.
- **El sueldo:** bruto, promedio del empleo privado registrado, ${mesTexto(MES)}, sin aguinaldo. Neuquén ${n0(todos)}, Santa Cruz ${n0(sueldo("SANTA CRUZ"))}, CABA ${n0(sueldo("CAPITAL FEDERAL"))}, país ${n0(sueldo("Total"))}. No entran el empleo público ni el informal, y no descuenta las diferencias de precios. OEDE, Secretaría de Trabajo.
- **Santa Cruz:** la primera en el promedio de cada año de 2002 a ${HASTA}. En lo que va de ${ANIO_SUELDOS}, Neuquén está ${n1(ventaja)}% arriba. En los últimos doce meses, Santa Cruz ganó en ${ganoSantaCruz.map(mesTexto).join(" y en ")}.
- **Por rama, en Neuquén:** petróleo y gas ${n0(pet)}, comercio minorista ${n0(comercio)}.
- **Uno de cada seis y un tercio:** ${n0(Number(puestos.puestos_petroleo_gas))} de ${n0(Number(puestos.puestos_total))} puestos (${puestos.trimestre}), ${n1(cuota * 100)}%, que cobran el ${n1(masa * 100)}% de los sueldos. Cruza los puestos de un trimestre con los sueldos de un mes: es aproximado.
- **El promedio sin el petróleo (solo en pantalla) es una cuenta, no un pronóstico:** saca a los petroleros del promedio (${n0(sinPetroleo)}). El transporte, la construcción y otros servicios también trabajan para esa industria.
- El video muestra de qué está hecha la riqueza y de qué están hechos los sueldos. No atribuye nada a gobiernos ni a leyes.
`);
console.log(`${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);
escribirParaVideo("neuquen", {
  titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: TEMA, enLetras: EN_LETRAS,
  datos: {
    anio: ANIO, mesSueldos: MES, mesPetroleo: MES_PET, mesPetroleoAntes: MES_PET_ANTES,
    produccion: produccion.filter((f) => f.indice !== null), serieFundar: fundar, petroleo: { antes: petAntes, hoy: petHoy },
    sueldos: { neuquen: todos, santaCruz: sueldo("SANTA CRUZ"), caba: sueldo("CAPITAL FEDERAL"), pais: sueldo("Total"), petroleo: pet, comercio, sinPetroleo },
    puestos: { petroleo: Number(puestos.puestos_petroleo_gas), total: Number(puestos.puestos_total), trimestre: puestos.trimestre, cuota, masa },
    lineaSueldos: zonas.filter((f) => ["NEUQUEN", "SANTA CRUZ", "Total"].includes(f.zona) && f.mes >= "2023-01"),
  },
});
