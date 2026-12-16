// Escribe el texto de la voz de un reel sobre qué exporta la Argentina (19 de diciembre de 2026, pedido del autor), con la
// plantilla de la incógnita del informe v9 (estilo/fuentes/informe-v9-guiones-de-datos.md, punto 6).
//
// La soja es la respuesta que todos esperan: por eso va primera y lo que falta hasta el final es la carne. Una sola medida
// (la parte de cada cadena en el valor exportado, en %, porque al autor no le gustó contarlo en dólares) y un solo año. Es 2025 y no el primer semestre de 2026 que tiene el
// sitio, porque medio año cambia con la cosecha.
//
// Uso, desde video/:  node scripts/guion-voz-exportaciones-incognita.mjs
// Lee:     datos/exportaciones/indec_complejos_2025.csv (ver ORIGEN.md) y ../sitio/datos/exportaciones_rubros_anual.csv
// Escribe: guiones/exportaciones-incognita-voz.md y, para el video, src/datos/exportaciones-incognita*.json
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CIERRE_ANTERIOR as CIERRE, controlarFrases, duracion, escribirParaVideo, falla, n0, n1, tabla, tablaFrases } from "./guion-comun.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const ANIO = 2025;

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const filas = tabla(join(video, "datos", "exportaciones", "indec_complejos_2025.csv")).map((f) => ({
  nombre: f.complejo, usd: Number(f.millones_usd), publicado: Number(f.pct_publicado),
}));
const TOTAL = filas.find((f) => f.nombre === "Total de exportaciones").usd;
const rubros = tabla(join(video, "..", "sitio", "datos", "exportaciones_rubros_anual.csv"));
const delSitio = Number((rubros.find((f) => Number(f.anio) === ANIO) ?? falla("El total del sitio")).total);
if (Math.abs(delSitio - TOTAL) > 1) falla("El total de los complejos es el total exportado del sitio");
if (Math.max(...rubros.map((f) => Number(f.anio))) !== ANIO) falla(`${ANIO} es el último año completo`);
const cadenas = filas.filter((f) => f.nombre !== "Total de exportaciones").map((f) => ({ ...f, pct: (f.usd / TOTAL) * 100 }));
for (const c of cadenas) if (Math.abs(c.pct - c.publicado) > 0.06) falla(`La parte de ${c.nombre} es la que publica el INDEC`);
const de = (nombre) => cadenas.find((c) => c.nombre === nombre) ?? falla(nombre);
const SOJA = de("Soja");
const PETROLEO = de("Petrolero-petroquímico");
const AUTOS = de("Automotriz");
const CARNE = de("Carne y cuero bovinos");
const orden = [...cadenas].sort((a, b) => b.pct - a.pct).map((c) => c.nombre);
if (orden[0] !== SOJA.nombre || orden[1] !== PETROLEO.nombre || orden[2] !== AUTOS.nombre) falla("Soja, petróleo y autos son las tres primeras");
// Las partes de cada complejo, del mismo informe, en millones de dólares
const partes = tabla(join(video, "datos", "exportaciones", "indec_complejos_2025_detalle.csv"));
const parte = (dato) => Number((partes.find((f) => f.dato === dato) ?? falla(dato)).millones_usd);
const HARINA = parte("Harina y pellets de soja");
const ACEITE = parte("Aceite de soja");
const CARNE_SOLA = parte("Carne bovina");
const CAMIONETAS = parte("Vehículos para transporte de mercancías");
const AUTOS_SOLOS = parte("Vehículos para transporte de personas");
const carneSola = (CARNE_SOLA / TOTAL) * 100;
const [S, P, A, C] = [SOJA.pct, PETROLEO.pct, AUTOS.pct, carneSola].map((v) => Math.round(v));
if (Math.round(CARNE.pct) !== C) falla("La carne da lo mismo con el cuero y sin él");
const AUTOPARTES = parte("Chasis partes y neumáticos");
if (Math.abs(CAMIONETAS + AUTOS_SOLOS + AUTOPARTES - AUTOS.usd) > 2) falla("Las partes del complejo automotriz suman el total");
if (Math.abs(CARNE_SOLA + parte("Cueros bovinos") - CARNE.usd) > 2) falla("La carne y el cuero suman el complejo");
const RESTO = 100 - S - P - A - C;
const elaborada = ((HARINA + ACEITE) / SOJA.usd) * 100;
if (elaborada < 60) falla("La mayor parte de la soja sale como harina o aceite");
// "Más vehículos que carne" tiene que valer sin las autopartes y aun contando el cuero. "Más autos que carne" es falso:
// los autos solos son la mitad que la carne, y lo que suma son las camionetas
if (CAMIONETAS + AUTOS_SOLOS <= CARNE.usd) falla("Se exportan más vehículos que carne");
// Lo que va del año siguiente: la tabla del sitio, del último semestre
const semestre = tabla(join(video, "..", "sitio", "datos", "exportaciones_complejos.csv"));
const deSemestre = (nombre) => n1(Number((semestre.find((f) => f.complejo === nombre) ?? falla(nombre)).pct));

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Qué vendemos los argentinos al mundo?";
const CONCLUSION = "Al mundo le vendemos más vehículos que carne y, sobre todo, soja";
const frases = [
  {
    id: "pregunta", paso: "La pregunta", pausa: 1500, texto: TITULO, golpe: "",
    ve: "Sobre azul, un buque visto de frente que llega con 100 contenedores cerrados, todos grises: una pared de 10 por 10",
  },
  {
    id: "total", paso: "Qué se cuenta", pausa: 700, texto: `De todo lo exportado en ${ANIO}, medido en plata:`, golpe: "plata:",
    ve: `Los contenedores saltan de a uno. "100 contenedores: todo lo exportado en ${ANIO}", y más chico: "Cada uno es 1% del valor"`,
  },
  {
    id: "soja", paso: "La que todos esperan", pausa: 1200, texto: `La soja, ${S}%, principalmente harina y aceite.`, golpe: `${S}%,`,
    ve: `Fondo celeste. ${S} contenedores se pintan y se abren: harina y aceite en casi tres de cada cuatro, poroto y lo demás en el resto. "Soja, ${n1(SOJA.pct)}%"`,
  },
  {
    id: "petroleo", paso: "La segunda", pausa: 1000, texto: `El petróleo, el gas y sus derivados, ${P}%.`, golpe: `${P}%.`,
    ve: `Fondo amarillo. Otros ${P} se pintan, con barriles: "Petróleo, gas y petroquímica, ${n1(PETROLEO.pct)}%"`,
  },
  {
    id: "autos", paso: "La tercera", pausa: 1000, texto: `Autos, camionetas y autopartes, ${A}%.`, golpe: `${A}%.`,
    ve: `Fondo celeste claro. Otros ${A} se pintan, con camionetas: "Autos, camionetas y autopartes, ${n1(AUTOS.pct)}%"`,
  },
  {
    id: "falta", paso: "Lo que falta", pausa: 1300, texto: "Y la famosa carne vacuna:", golpe: "carne",
    ve: `Fondo azul. El buque se va hacia abajo y queda un contenedor frigorífico cerrado, solo, con un "?"`,
  },
  {
    id: "respuesta", paso: "La respuesta", pausa: 1500, texto: `${C}%.`, golpe: `${C}%.`,
    ve: `El buque vuelve y el contenedor ocupa su lugar con otros ${C - 1}: "Carne vacuna, ${n1(carneSola)}%"`,
  },
  {
    id: "significa", paso: "Qué significa", pausa: 1700, texto: "Entonces: al mundo le vendemos más vehículos que carne y, sobre todo, soja.", golpe: "soja.",
    ve: `El buque entero, con sus colores y el nombre de cada parte. Se escribe "${CONCLUSION}" y cada grupo salta con su palabra. Sobre los ${RESTO} que quedaron grises: "Maíz, oro y plata, trigo, girasol, pescado y todo lo demás"`,
  },
  {
    id: "comentarios", paso: "Cierre", pausa: 250, texto: "¿Qué te sorprendió?", golpe: "",
    ve: "Sobre amarillo, \"La carne vacuna es la sexta: antes están también el maíz, y el oro y la plata\", y la pregunta para los comentarios, grande",
  },
  ...CIERRE,
];
controlarFrases(frases, [CONCLUSION], { tema: ["vender"] });
const EN_LETRAS = { 2025: "dosmilveinticinco", 100: "cien", 25: "veinticinco", 14: "catorce", 10: "diez", 5: "cinco" };
const { voz, reel, palabras } = duracion(frases, EN_LETRAS);

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const md = `# Guion para leer: ${TITULO}

Lo escribe \`node scripts/guion-voz-exportaciones-incognita.mjs\` con los datos del INDEC: no se edita a mano.

**Voz grabada el 19/12/2026** con "Datina - voz grave", velocidad 1,12, y las pausas de la tabla (32,2 s de voz). Si cambia una palabra hay que grabar de nuevo, que gasta crédito. El video es ExportacionesReel (\`src/videos/exportaciones-reel/\`). Usa la plantilla de la incógnita del informe v9. La soja, que es lo que todos esperan, va primera, y lo que falta hasta el final es la carne.

## La voz, de corrido

${frases.map((f) => f.texto).join("\n\n")}

${palabras} palabras, unos ${Math.round(voz)} s de voz y ${Math.round(reel)} s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: un buque visto de frente con 100 contenedores que se pintan por partes. Es el gráfico. Cada producto trae su color de fondo.

${tablaFrases(frases)}

Abajo, todo el video: "Fuente: INDEC (${ANIO})". En las escenas 2 a 7, chico, "Del valor exportado", para que no se lea como peso ni como volumen.

## Las cifras

Exportaciones de bienes por complejo exportador, ${ANIO}, en millones de dólares y en % del total (INDEC, "Complejos exportadores, año ${ANIO}", provisorio). Un complejo junta la materia prima y todo lo que se hace con ella.

| Complejo | Millones de dólares | Del total | La voz dice |
|---|---|---|---|
${[...cadenas].sort((a, b) => b.pct - a.pct).map((c) => `| ${c.nombre} | ${n0(c.usd)} | ${n1(c.pct)}% | ${{ [SOJA.nombre]: S, [PETROLEO.nombre]: P, [AUTOS.nombre]: A, [CARNE.nombre]: C }[c.nombre] ?? ""} |`).join("\n")}
| **Total** | ${n0(TOTAL)} | 100% | |

De la soja, ${n1((HARINA / SOJA.usd) * 100)}% es harina y pellets y ${n1((ACEITE / SOJA.usd) * 100)}%, aceite: ${n1(elaborada)}% entre los dos.

## Lo que hay que saber antes de publicar

- **Es la parte del valor, no del peso.** Los contenedores son una forma de repartirlo: la soja y el petróleo no viajan en contenedores. La pantalla dice "Del valor exportado" en cada escena.
- **Entre los autos y la carne hay dos que la voz no nombra:** el maíz (${n1(de("Maicero").pct)}%) y el oro y la plata (${n1(de("Oro y plata").pct)}%). La carne es la sexta, no la cuarta. Conviene decirlo en la descripción.
- **"Más vehículos que carne", nunca "más autos que carne".** Autos y camionetas, sin autopartes, son ${n0(CAMIONETAS + AUTOS_SOLOS)} millones contra ${n0(CARNE_SOLA)} de carne. Los autos solos son ${n0(AUTOS_SOLOS)}, la mitad que la carne. Lo que más suma son los vehículos de carga, sobre todo camionetas (${n0(CAMIONETAS)}).
- **Es lo que se vende, no lo que queda.** La industria automotriz importó más de lo que exportó: su saldo de ${ANIO} fue de −${n0(-parte("Saldo del complejo automotriz"))} millones de dólares. El de la soja fue de ${n0(parte("Saldo del complejo soja"))} millones a favor.
- **El ${C} es solo la carne vacuna** (${n0(CARNE_SOLA)} millones). Con el cuero, como la junta el INDEC, es ${n1(CARNE.pct)}%: también redondea en ${C}.
- "El petróleo, el gas y sus derivados" es el complejo petrolero-petroquímico entero. Solo petróleo y gas son ${n1(((parte("Petróleo") + parte("Gas")) / TOTAL) * 100)}%.
- **En 2026 el orden se mueve.** En el primer semestre la soja fue ${deSemestre("Complejo soja")}% y el petróleo, el gas y sus derivados, ${deSemestre("Complejo petrolero-petroquímico")}%, pero medio año no se compara con uno entero, porque la cosecha se vende por temporadas. Cuando salga 2026 completo (el informe de 2025 salió el 4 de marzo de 2026) hay que rehacer las cuentas.
- Son bienes. Los servicios (turismo, software, consultoría) no están.
- La tabla anual de complejos no está en el sitio, que muestra el último semestre. Está en \`video/datos/exportaciones/\`, con su origen.
`;
writeFileSync(join(video, "guiones", "exportaciones-incognita-voz.md"), md);
console.log(`exportaciones: ${palabras} palabras, ${n1(voz)} s de voz, ${n1(reel)} s de reel`);

// Para el video. La carne (con el cuero y también sola, que es la cifra de la pantalla) tiene que ser la sexta, que es lo que dice el cierre
if (orden[5] !== CARNE.nombre || orden[3] !== "Maicero" || orden[4] !== "Oro y plata") falla("La carne es la sexta, detrás del maíz y del oro y la plata");
if (cadenas.filter((c) => c.nombre !== CARNE.nombre && c.pct > carneSola).length !== 5) falla("La carne sola, sin el cuero, también es la sexta");
const deSoja = (usd) => Math.round((usd / SOJA.usd) * S);
escribirParaVideo("exportaciones-incognita", {
  titulo: TITULO, conclusion: CONCLUSION, frases, temaVariedad: ["vender"], enLetras: EN_LETRAS,
  datos: {
    anio: ANIO,
    fuente: `INDEC (${ANIO})`,
    soja: { n: S, pct: SOJA.pct, harina: deSoja(HARINA), aceite: deSoja(ACEITE) },
    petroleo: { n: P, pct: PETROLEO.pct },
    autos: { n: A, pct: AUTOS.pct },
    carne: { n: C, pct: carneSola },
    resto: RESTO,
  },
});
