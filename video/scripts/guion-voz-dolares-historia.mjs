// Escribe el texto de la voz de un reel sobre de dónde salieron los dólares de las exportaciones en los últimos 40 años
// (19 de diciembre de 2026, pedido del autor), con la plantilla de la incógnita del informe v9.
//
// Una sola medida, la parte del campo en lo exportado, en tres años: 1986, 2000 y el último completo. No se suman los 40
// años, porque serían dólares de épocas distintas. "Siempre más de la mitad" no es cierto (ronda el 49% en 2000, 2001 y
// 2006 si se saca el mineral de cobre): lo que sí se sostiene, con las dos fuentes, es que fue siempre el que más trajo.
//
// Uso, desde video/:  node scripts/guion-voz-dolares-historia.mjs
// Lee:     datos/exportaciones/indec_rubros_1992_2025.csv y onu_cuci2_1985_2000.csv (ver ORIGEN.md)
// Escribe: guiones/dolares-historia-voz.md
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE, controlarFrases, duracion, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const datos = join(video, "datos", "exportaciones");

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
// INDEC, desde 1992: el campo es productos primarios más manufacturas de origen agropecuario (crudo y elaborado)
const indec = new Map(
  tabla(join(datos, "indec_rubros_1992_2025.csv")).map((f) => {
    const [t, pp, moa, moi, ce, cobre] = [f.total, f.primarios, f.moa, f.moi, f.combustibles, f.mineral_cobre].map(Number);
    // Tolera los redondeos: en 2018 cada mes viene en millones enteros
    if (Math.abs(pp + moa + moi + ce - t) > t / 1000) falla(`Los cuatro rubros de ${f.anio} suman el total`);
    const p = (v) => (v / t) * 100;
    return [Number(f.anio), { total: t, campo: p(pp + moa), sinCobre: p(pp + moa - cobre), industria: p(moi), energia: p(ce) }];
  }),
);
// Naciones Unidas, 1985 a 2000: alimentos (0), bebidas y tabaco (1), materias primas del campo (2, sin abonos ni minerales,
// 27 y 28), aceites (4) y cueros (61), que son los productos que el INDEC cuenta en esos dos rubros
const onu = new Map();
const porAnio = Map.groupBy(tabla(join(datos, "onu_cuci2_1985_2000.csv")), (f) => Number(f.anio));
for (const [anio, filas] of porAnio) {
  const v = Object.fromEntries(filas.map((f) => [f.cuci, Number(f.millones_usd)]));
  const s = (...c) => c.reduce((a, k) => a + (v[k] ?? 0), 0);
  const p = (x) => (x / v.TOTAL) * 100;
  const campo = p(s("0", "1", "2", "4", "61") - s("27", "28"));
  onu.set(anio, { total: v.TOTAL, campo, energia: p(s("3")), industria: 100 - campo - p(s("3")) });
}
const FIN = Math.max(...indec.keys());
const INICIO = FIN - 39;
const serie = [];
for (let a = INICIO; a <= FIN; a++) serie.push({ anio: a, fuente: indec.has(a) ? "INDEC" : "ONU", ...(indec.get(a) ?? onu.get(a) ?? falla(`Falta ${a}`)) });
if (serie.length !== 40 || INICIO !== 1986) falla("Son 40 años, de 1986 a 2025");

// Las dos fuentes tienen que contar lo mismo donde se superponen
const cruces = [...indec.keys()].filter((a) => onu.has(a)).map((a) => Math.abs(indec.get(a).campo - onu.get(a).campo));
const DIFERENCIA = Math.max(...cruces);
if (cruces.length !== 9 || DIFERENCIA > 3) falla("Las dos fuentes dan casi lo mismo de 1992 a 2000");

const MEDIO = 2000;
const [V1, V2, V3] = [INICIO, MEDIO, FIN].map((a) => Math.round(serie.find((f) => f.anio === a).campo));
const medio = indec.get(MEDIO);
if (Math.round(medio.industria + medio.energia) !== V2) falla("En 2000 la industria y la energía juntas alcanzaron al campo");
if (Math.round(indec.get(FIN).sinCobre) !== V3) falla("El último dato no cambia sin el mineral de cobre");
if (Math.min(...[...indec.values()].map((f) => f.campo)) !== medio.campo) falla("2000 es el año más bajo desde 1992");
// "Lo que más trajo, siempre": cada año, con las dos cuentas y también sin el mineral de cobre
for (const f of [...serie, ...onu.values()]) if ((f.sinCobre ?? f.campo) <= Math.max(f.industria, f.energia)) falla(`El campo fue lo que más trajo (${f.anio})`);

// Lo que va del año siguiente, con los meses que ya están en el repositorio (no entra en la voz)
const meses = tabla(join(video, "..", "datos", "crudo", "exportaciones_rubros.csv")).filter((f) => Number(f.indice_tiempo.slice(0, 4)) === FIN + 1);
const suma = (k) => meses.reduce((s, f) => s + Number(f[k]), 0);
const parcial = (...k) => n1((k.reduce((s, x) => s + suma(x), 0) / suma("74.3_IET_0_M_16")) * 100);
const HASTA = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" }).format(new Date(meses.at(-1).indice_tiempo));
const mayor = [...serie].sort((a, b) => b.campo - a.campo)[0];

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "Históricamente, ¿qué nos trae los dólares?";
const CONCLUSION = "En 40 años, lo que más dólares trajo fue siempre el campo";
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: `Sobre azul, el contorno de la Argentina vacío y billetes de papel que llegan desde el mar. Debajo, "${INICIO} a ${FIN}"`,
  },
  {
    id: "medida", paso: "Qué se cuenta", pausa: 400, texto: "De cada 100 que entran por exportar, fijate cuántos pone el campo.", golpe: "campo.",
    ve: `Fondo verde. Los billetes se acomodan en una grilla de 100. En grande, "Dólares de las exportaciones que vienen del campo, de cada 100"`,
  },
  {
    id: "alcance", paso: "Qué entra en la cuenta", pausa: 900, texto: "Contando granos, carnes y lo que se fabrica con ellos.", golpe: "fabrica",
    ve: `Debajo, un grano que se vuelve aceite y una vaca que se vuelve un corte de carne: "Granos, carnes, pesca y lo que se elabora con ellos"`,
  },
  {
    id: "inicio", paso: "El primer dato", pausa: 1000, texto: `En ${INICIO} eran ${V1}.`, golpe: `${V1}.`,
    ve: `${V1} billetes se pintan de verde: "${INICIO}: ${V1} de cada 100". Los otros ${100 - V1} quedan grises`,
  },
  {
    id: "medio", paso: "El que sigue", pausa: 1100, texto: `En ${MEDIO} bajó a ${V2}: industria y energía sumaban la otra mitad.`, golpe: `${V2}:`,
    ve: `La grilla se parte en dos mitades iguales: verde, "Campo, ${V2}", y celeste y amarillo, "Industria, ${Math.round(medio.industria)}" y "Energía, ${Math.round(medio.energia)}"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: `Y en ${FIN}, con Vaca Muerta en marcha, el campo puso:`, golpe: "puso:",
    ve: `Los 100 billetes se dan vuelta y quedan en blanco, con un "?". "${FIN}: ? de cada 100". Nada más se mueve`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1500, texto: `${V3}.`, golpe: `${V3}.`,
    ve: `${V3} vuelven a ser verdes: "${FIN}: ${V3} de cada 100"`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1800, texto: "Entonces: en cuatro décadas, lo que más trajo fue siempre el campo.", golpe: "siempre",
    ve: `La pregunta del título cambia por "${CONCLUSION}" y queda quieta. Debajo, las tres líneas de ${INICIO} a ${FIN}: campo, industria y energía, con su nombre al lado. La verde nunca se cruza con las otras`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Vos qué pensás que los va a traer en 2050?", golpe: "",
    ve: "La pregunta para los comentarios, grande y sola",
  },
  ...CIERRE,
];
controlarFrases(frases, [CONCLUSION], { tema: ["campo"] });
const EN_LETRAS = { 100: "cien", 1986: "milnovecientosochentayseis", 75: "setentaycinco", 2000: "dosmil", 50: "cincuenta", 2025: "dosmilveinticinco", 60: "sesenta", 2050: "dosmilcincuenta" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const bajos = serie.filter((f) => f.sinCobre && f.sinCobre < 50).map((f) => `${f.anio} (${n1(f.sinCobre)}%)`);
const pico = (k) => serie.reduce((a, b) => (b[k] > a[k] ? b : a));
const ultimo = indec.get(FIN);
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-dolares-historia.mjs\` con los datos del INDEC y de Naciones Unidas: no se edita a mano.

**En reserva:** al autor no le gustó el enfoque de los dólares (19/12/2026) y pidió en su lugar "¿Quién nos compra y qué se lleva?" (\`compradores-incognita-voz.md\`).

**Solo texto.** No hay voz grabada ni video. Usa la plantilla de la incógnita del informe v9: el dato de ${FIN} falta hasta el final.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en casi todo el video: 100 billetes que cambian de color. Al final se convierten en las líneas de los 40 años.

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: INDEC y Naciones Unidas (${INICIO} a ${FIN})". Con la medida, chico: "Exportaciones de bienes. No incluye servicios, inversiones ni préstamos".

## Las cifras

Parte de cada sector en las exportaciones de bienes de cada año, en %.

| Año | Campo | Industria | Energía | Total, millones de dólares | Fuente |
|---|---|---|---|---|---|
${serie.map((f) => `| ${f.anio} | ${n1(f.campo)} | ${n1(f.industria)} | ${n1(f.energia)} | ${n0(f.total)} | ${f.fuente} |`).join("\n")}

## Lo que hay que saber antes de publicar

- **Habla de exportaciones, no de todos los dólares que entran.** También llegan por servicios, turismo, inversiones y préstamos. La voz dice "por exportar" y la pantalla nombra lo que no está.
- **"Campo" es una suma nuestra:** los productos primarios más las manufacturas de origen agropecuario del INDEC. Incluye la pesca, el cuero y, porque el INDEC lo pone ahí, el mineral de cobre. El oro y el litio están en "industria", que también es como los clasifica el INDEC.
- **No se puede decir "siempre más de la mitad".** Sin el mineral de cobre, quedó apenas abajo en ${bajos.join(", ")}. Lo que vale los 40 años, con cualquiera de las dos cuentas, es que ningún otro sector, por separado, trajo más.
- **Son dos fuentes unidas por nosotros.** De ${INICIO} a 1991, Naciones Unidas (con los datos que le informó la Argentina), porque el INDEC no ofrece esos rubros en línea antes de 1992. En los nueve años en que están las dos, la diferencia máxima es de ${n1(DIFERENCIA)} puntos. En ${MEDIO}, el INDEC da ${n1(medio.campo)}% y Naciones Unidas, ${n1(onu.get(MEDIO).campo)}%.
- **Vaca Muerta no es todo, y la energía todavía no llegó a su parte más alta:** ${n1(ultimo.energia)}% en ${FIN}, contra ${n1(pico("energia").energia)}% en ${pico("energia").anio}. De enero a ${HASTA} de ${FIN + 1} va por ${parcial("74.3_IECE_0_M_35")}%, y el campo, por ${parcial("74.3_IEPP_0_M_35", "74.3_IEMOA_0_M_48")}% (no es un año entero). La frase "con Vaca Muerta en marcha" no tiene que leerse como que la energía no creció: en ${FIN - 10} era ${n1(indec.get(FIN - 10).energia)}%.\n- **${mayor.anio} es el año más alto de los 40.** El punto de partida no está elegido por eso: es donde empiezan las cuatro décadas. Por las dudas, la pantalla final muestra todos los años.\n- **${FIN} es el último año completo.** Con los datos de diciembre de ${FIN + 1} hay que rehacer las cuentas.
- Es la parte de cada uno, no la cantidad. En dólares de cada año, todos los sectores exportan más que en ${INICIO}: el total pasó de ${n0(serie[0].total)} a ${n0(serie.at(-1).total)} millones, sin descontar la inflación de Estados Unidos.
- **Son ventas, no saldo.** En energía, la Argentina importó más de lo que exportó de 2011 a 2023, salvo 2020 (tabla \`balanza_energetica.csv\` del sitio). Un sector puede traer dólares y gastar más.
- El reel no dice por qué cambió ni si conviene. Precios, sequías e impuestos también mueven estos números.
- Va bien después del otro guion, "¿Qué vendemos los argentinos al mundo?": ese es la foto de ${FIN} y este, la película. Usan clasificaciones distintas del INDEC (complejos y grandes rubros), así que sus números no se suman ni se comparan.
`;
writeFileSync(join(video, "guiones", "dolares-historia-voz.md"), md);
console.log(`dólares: ${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel. Diferencia máxima entre fuentes: ${n1(DIFERENCIA)} puntos`);
