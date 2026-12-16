// Escribe el texto de la voz del reel del petróleo (17 de diciembre de 2026). Pedido del autor: el video del petróleo
// en el formato de los últimos reels cortos (35 a 40 segundos, una sola tesis, título grande con una pregunta de
// gancho), sin la imagen satelital de la Argentina y con animaciones: "el barco yendo de Argentina hacia dónde va, lo
// que exportamos". Los tres videos anteriores del petróleo (petroleo, petroleo-viaje y petroleo-preguntas) quedan como
// estaban.
//
// Una sola tesis, la que contesta el barco: adónde va el petróleo crudo que se exporta. Son dólares de cada año, no
// barriles, y la voz dice "compró" y no "consumió" (como en petroleo-viaje). El recorrido del barco es estimado
// (la salida por Bahía Blanca sale de la prensa: firmeza "prensa" en rutas_exportaciones.csv) y la voz dice "unos".
// A Chile va por tierra según la misma tabla, y por eso no lleva barco.
//
// Segunda versión, del mismo día (pedido del autor): la pregunta pasa a ser "¿Quién compra el petróleo argentino?", la
// serie se alarga (desde 2015, el primer año que da la tabla por subrubro, y con los meses del año en curso), arriba va
// lo exportado en lo que va del año, se nombra a Neuquén y el cierre es más corto.
// - Lo que va del año en curso no está en el sitio (Rutas comerciales publica años completos): se lee, sin cambiarlo,
//   de datos/crudo/ (la misma tabla de la API del INDEC que usa 02_procesar.py, con sus vacíos como cero). Los meses
//   que cubre salen del archivo por mes, y se controla que los dos archivos sumen lo mismo.
// - Quién compró, el viaje y "9 de cada 10" siguen con el último año completo, como el sitio: con diez meses el
//   reparto es otro y puede cambiar. La voz y la pantalla dicen el año.
// - Neuquén: su parte de lo exportado en combustibles y energía (INDEC, Origen Provincial de las Exportaciones). Es
//   el rubro entero, no solo el crudo, y la pantalla lo dice.
//
// Sin voz grabada: escribe unos tiempos de borrador, palabra por palabra, con el ritmo medido de Claudio Antoci a
// 1,12 (el mismo cálculo de guion-voz-pbi-reels.mjs). Al grabar, el reel pasa a leer los tiempos de verdad.
//
// Uso, desde video/:  node scripts/preparar-petroleo-viaje.mjs && node scripts/guion-voz-petroleo-reel.mjs
// Lee:     src/datos/petroleo-viaje.json, ../sitio/datos/rutas_exportaciones.csv, ../sitio/datos/rutas.json,
//          ../sitio/datos/exportaciones_provincias.csv (y su .metadata.json) y, de ../datos/crudo/, las dos tablas de
//          la API del INDEC: indec_api_comercio_exterior_exportacion_bienes_anio_subrubro_pais.json y ..._mes_pais.json
// Escribe: src/datos/petroleo-reel.json (lo que el reel suma a petroleo-viaje.json: cómo sale a cada comprador y dónde
//          cruza a Chile), src/datos/petroleo-reel-voz.json, src/datos/petroleo-reel-palabras-borrador.json y
//          guiones/petroleo-reel-voz.md
// Después, con el sí del autor (gasta créditos de ElevenLabs):
//          node scripts/voz-elevenlabs.mjs petroleo-reel claudio --velocidad 1.12
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { controlarVariedad, familia } from "./variedad.mjs";

const video = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = join(video, "..");
const d = JSON.parse(
  readFileSync(join(video, "src", "datos", "petroleo-viaje.json"), "utf8"),
);
const rutas = JSON.parse(
  readFileSync(join(raiz, "sitio", "datos", "rutas.json"), "utf8"),
);

const f1 = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n1 = (v) => f1.format(v).replace(/,0$/, "");
const n0 = (v) => f0.format(Math.round(v));
const falla = (texto) => {
  throw new Error(`${texto}: la frase ya no es cierta con los datos de hoy`);
};

// ─── Las cuentas ────────────────────────────────────────────────────────────────────────────────────────────────
const ULT = d.serie[d.serie.length - 1];
const ANTES = d.serie.find((s) => s.anio === 2019);
if (!ANTES) falla("Lo exportado en 2019");
const [PRIMERO, SEGUNDO] = ULT.paises;
const veces = ULT.musd / ANTES.musd;

// Lo que va del año en curso: la tabla por subrubro de la API del INDEC trae el año sin terminar
const crudoApi = (nombre) =>
  JSON.parse(
    readFileSync(
      join(
        raiz,
        "datos",
        "crudo",
        `indec_api_comercio_exterior_exportacion_bienes_${nombre}.json`,
      ),
      "utf8",
    ),
  );
const porSubrubro = crudoApi("anio_subrubro_pais");
const porMes = crudoApi("mes_pais");
const CRUDO = "401";
const sumar = (filas, campo) => filas.reduce((s, f) => s + (f[campo] ?? 0), 0);
const crudoDe = (anio) =>
  sumar(
    porSubrubro.filter((f) => f.Anio === anio && f.subrubro_cod === CRUDO),
    "valor",
  ) / 1e6;
if (Math.abs(crudoDe(ULT.anio) - ULT.musd) > 0.1)
  falla(
    `El crudo de ${ULT.anio} da lo mismo en datos/crudo y en petroleo-viaje.json`,
  );
const EN_CURSO = ULT.anio + 1;
const mesesEnCurso = [
  ...new Set(
    porMes
      .filter((f) => f.Periodo.startsWith(String(EN_CURSO)))
      .map((f) => Number(f.Periodo.slice(4))),
  ),
].sort((a, b) => a - b);
if (!mesesEnCurso.length || mesesEnCurso.some((m, i) => m !== i + 1))
  falla(`Los meses de ${EN_CURSO} van de enero en adelante, sin saltos`);
if (mesesEnCurso.length === 12)
  throw new Error(
    `${EN_CURSO} ya está completo: correr preparar-petroleo-viaje.mjs y rehacer el guion con el año entero`,
  );
const totalSubrubro = sumar(
  porSubrubro.filter((f) => f.Anio === EN_CURSO),
  "valor",
);
const totalMes = sumar(
  porMes.filter((f) => f.Periodo.startsWith(String(EN_CURSO))),
  "sum",
);
if (Math.abs(totalSubrubro / totalMes - 1) > 0.001)
  falla(
    `La tabla por subrubro y la tabla por mes cubren los mismos meses de ${EN_CURSO}`,
  );
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const NUMEROS = [
  "cero",
  "un",
  "dos",
  "tres",
  "cuatro",
  "cinco",
  "seis",
  "siete",
  "ocho",
  "nueve",
  "diez",
  "once",
];
const PARCIAL = {
  anio: EN_CURSO,
  meses: mesesEnCurso.length,
  hasta: MESES[mesesEnCurso.length - 1],
  musd: Math.round(crudoDe(EN_CURSO) * 10) / 10,
};
if (PARCIAL.musd <= ULT.musd)
  falla(
    `En ${PARCIAL.meses} meses de ${EN_CURSO} se exportó más crudo que en todo ${ULT.anio}`,
  );
const CIENTOS_DICHOS = Math.round(PARCIAL.musd / 100) * 100;
if (Math.abs(PARCIAL.musd - CIENTOS_DICHOS) > 50)
  falla("Unos tantos millones de dólares");

// Neuquén: su parte de lo exportado en combustibles y energía, según la provincia de origen
const provMeta = JSON.parse(
  readFileSync(
    join(raiz, "sitio", "datos", "exportaciones_provincias.metadata.json"),
    "utf8",
  ),
);
const [provCab, ...provFilas] = readFileSync(
  join(raiz, "sitio", "datos", "exportaciones_provincias.csv"),
  "utf8",
)
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split(","));
const col = (nombre) => {
  const i = provCab.indexOf(nombre);
  if (i < 0) falla(`La columna ${nombre} de exportaciones_provincias.csv`);
  return i;
};
const provAnio = Number((provMeta.descripcion.match(/(\d{4})\s*$/) ?? [])[1]);
if (provAnio !== ULT.anio)
  falla(`Las exportaciones por provincia son de ${ULT.anio}`);
const combustibles = provFilas
  .filter((c) => c[col("codigo_indec")] !== "00")
  .map((c) => ({
    codigo: c[col("codigo_indec")],
    nombre: c[col("territorio")],
    musd: Number(c[col("combustibles_energia")]) || 0,
  }));
const totalCombustibles = sumar(combustibles, "musd");
const nqn = combustibles.find((c) => c.codigo === "58");
if (!nqn || nqn.nombre !== "Neuquén") falla("La fila de Neuquén");
if (combustibles.some((c) => c.musd > nqn.musd))
  falla("Neuquén es la provincia que más combustibles y energía exporta");
const NEUQUEN = {
  anio: provAnio,
  musd: Math.round(nqn.musd * 10) / 10,
  pct: Math.round((nqn.musd / totalCombustibles) * 1000) / 10,
  fuente: "INDEC, Origen Provincial de las Exportaciones",
};
if (NEUQUEN.pct <= 50)
  falla("Más de la mitad de los combustibles exportados sale de Neuquén");
const NQN_DICHO = Math.floor(NEUQUEN.pct);

// Tercera versión (pedido del autor del mismo día): cuánto creció la producción y en qué años se importó más de lo que
// se exportó, como en el video de las preguntas. Son otras dos tablas del sitio, cada una con su unidad y su fuente:
// - producción de petróleo, en miles de barriles por día (Secretaría de Energía, hidrocarburos_anual.csv, desde 2006),
// - exportaciones de combustibles y energía e importaciones de combustibles y lubricantes, en millones de dólares
//   (INDEC, balanza_energetica.csv, desde 2004). Es todo el rubro (gas, gasoil, GNL...), no solo el petróleo: la voz y
//   la pantalla dicen "combustibles".
const tablaSitio = (nombre) => {
  const [cab, ...filas] = readFileSync(
    join(raiz, "sitio", "datos", nombre),
    "utf8",
  )
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split(","));
  return filas.map((c) =>
    Object.fromEntries(cab.map((k, i) => [k, Number(c[i])])),
  );
};
const prodSerie = tablaSitio("hidrocarburos_anual.csv").map((f) => ({
  anio: f.anio,
  kbd: Math.round(f.pet_total * 10) / 10,
}));
if (prodSerie.at(-1).anio !== ULT.anio)
  falla(`La producción de petróleo llega a ${ULT.anio}`);
const prodPiso = prodSerie.reduce((m, s) => (s.kbd < m.kbd ? s : m));
const prodUlt = prodSerie.at(-1);
if (prodSerie.some((s) => s.anio > prodPiso.anio && s.kbd < prodPiso.kbd))
  falla("El piso de la producción");
if (prodUlt.kbd < Math.max(...prodSerie.map((s) => s.kbd)))
  falla(`${ULT.anio} es el año de mayor producción de la serie`);
const PRODUCCION = {
  fuente: "Secretaría de Energía",
  unidad: "miles de barriles por día",
  piso: prodPiso.anio,
  pct: Math.round((prodUlt.kbd / prodPiso.kbd - 1) * 1000) / 10,
  serie: prodSerie,
};
const PROD_DICHO = Math.round(PRODUCCION.pct);
if (Math.abs(PRODUCCION.pct - PROD_DICHO) > 0.5)
  falla("El aumento de la producción que dice la voz");

const balSerie = tablaSitio("balanza_energetica.csv").map((f) => ({
  anio: f.anio,
  saldo: Math.round(f.saldo * 10) / 10,
  expo: Math.round(f.exportaciones * 10) / 10,
  impo: Math.round(f.importaciones * 10) / 10,
}));
// El crudo es una parte de lo exportado en combustibles y energía: van en la misma barra
for (const s of d.serie) {
  const b = balSerie.find((x) => x.anio === s.anio);
  if (!b || s.musd > b.expo)
    falla(
      `El crudo de ${s.anio} entra en lo exportado en combustibles y energía`,
    );
}
if (balSerie.at(-1).anio !== ULT.anio)
  falla(`La balanza de combustibles llega a ${ULT.anio}`);
const balNeg = balSerie.filter((s) => s.saldo < 0).map((s) => s.anio);
const BALANZA = {
  fuente: "INDEC",
  unidad: "millones de dólares de cada año",
  desde: balNeg[0],
  hasta: balNeg.at(-1),
  serie: balSerie,
};
BALANZA.salvo = balSerie
  .filter(
    (s) => s.anio > BALANZA.desde && s.anio < BALANZA.hasta && s.saldo >= 0,
  )
  .map((s) => s.anio);
if (BALANZA.salvo.length !== 1)
  falla(
    "Una sola excepción en los años en que se importó más de lo que se exportó",
  );
if (BALANZA.hasta >= ULT.anio)
  falla(`En ${ULT.anio} se exportó más de lo que se importó`);
const suma = PRIMERO.pct + SEGUNDO.pct;

// Cómo sale a cada comprador: la tabla del sitio (subrubro 401, petróleo crudo), el último año
const filas = readFileSync(
  join(raiz, "sitio", "datos", "rutas_exportaciones.csv"),
  "utf8",
)
  .split(/\r?\n/)
  .map((l) => l.split(","))
  .filter((c) => c[0] === String(ULT.anio) && c[3] === "401");
const fila = (codigo) => {
  const c = filas.find((x) => x[1] === codigo);
  if (!c) falla(`La fila del petróleo crudo a ${codigo}`);
  return {
    salida: c[6],
    firmeza: c[7],
    modo: c[8],
    destino: c[9],
    musd: Number(c[10]),
  };
};
const A_PRIMERO = fila(PRIMERO.codigo);
const A_SEGUNDO = fila(SEGUNDO.codigo);

if (PRIMERO.codigo !== "US") falla("El primer comprador es Estados Unidos");
if (SEGUNDO.codigo !== "CL") falla("El segundo comprador es Chile");
if (Math.abs(A_PRIMERO.musd - PRIMERO.musd) > 1)
  falla(
    "petroleo-viaje.json y rutas_exportaciones.csv dan lo mismo: node scripts/preparar-petroleo-viaje.mjs",
  );
if (
  A_PRIMERO.modo !== "mar" ||
  d.barco.destino !== "US" ||
  d.barco.salida !== A_PRIMERO.salida ||
  d.barco.puerto !== A_PRIMERO.destino
)
  falla("A Estados Unidos va en barco, de Bahía Blanca a Houston");
if (A_SEGUNDO.modo !== "tierra") falla("A Chile va por tierra");
const PASO = rutas.pasos[A_SEGUNDO.destino];
if (!PASO) falla(`El paso ${A_SEGUNDO.destino} tiene su lugar en rutas.json`);
if (SEGUNDO.pct < 30 || SEGUNDO.pct >= 100 / 3)
  falla("Casi un tercio fue a Chile");
if (Math.round(suma / 10) !== 9) falla("Entre los dos, 9 de cada 10 dólares");
const KM = Math.round(d.barco.km / 100) * 100;
if (!d.barco.estimado)
  throw new Error(
    'El recorrido del barco dejó de ser estimado: sacar "unos" de la voz y el aviso de la pantalla',
  );

// ─── El guion ───────────────────────────────────────────────────────────────────────────────────────────────────
const TITULO = "¿Quién compra el petróleo argentino?";
const DESDE = d.serie[0].anio;
const reel = {
  titulo: TITULO,
  bajada: `Petróleo crudo exportado, ${ULT.anio} y ${PARCIAL.anio}, en dólares`,
  // Otras preguntas que se pensaron para la portada (el reel las muestra con la propiedad `portada`, solo para comparar)
  otrasPortadas: [
    "¿Adónde va el petróleo que exporta la Argentina?",
    "¿Adónde va el petróleo que exportamos?",
  ],
  cierre: {
    antes: "Con estos datos,",
    pregunta: "¿Pensás que somos un país petrolero?",
    // la escribió el autor el 17 de diciembre de 2026
    dicha: "Con estos datos, ¿pensás que somos un país petrolero?",
    // Otras que se pensaron para el cierre
    otrasPreguntas: [
      "¿Adónde creías que iba?",
      "¿Sabías que Chile recibía tanto?",
    ],
    leemos: "Te leemos en los comentarios",
  },
  tema: [familia("petróleo")],
  frases: [
    {
      parte: "gancho",
      id: "pregunta",
      pausa: 2500,
      ve: "Portada: una gota de petróleo cae, revienta y cubre la pantalla, y de ahí sale la pregunta gigante. Después el petróleo escurre y queda el petrolero en collage sobre un mar de papel",
      texto: TITULO,
    },
    {
      parte: "saldo",
      id: "antes",
      pausa: 300,
      enfasis: "importaciones",
      ve: `Un solo gráfico, de ${balSerie[0].anio} a ${PARCIAL.anio}, que no se va: por año, lo exportado en combustibles y energía hacia arriba y lo importado hacia abajo. Una franja marca ${BALANZA.desde} a ${BALANZA.hasta}, cuando se importó más (salvo ${BALANZA.salvo[0]})`,
      texto: `De ${BALANZA.desde} a ${BALANZA.hasta} las importaciones de combustible superaron a las ventas, salvo ${BALANZA.salvo[0]}.`,
    },
    {
      parte: "monto",
      id: "produccion",
      pausa: 250,
      enfasis: `${PROD_DICHO}%.`,
      ve: `Sobre las mismas barras se dibuja la línea de la producción de petróleo, de ${n0(prodPiso.kbd)} mil barriles por día en ${PRODUCCION.piso} a ${n0(prodUlt.kbd)} mil en ${ULT.anio}: ${n1(PRODUCCION.pct)}% más`,
      texto: `Desde ${PRODUCCION.piso}, la producción de petróleo creció ${PROD_DICHO}%.`,
    },
    {
      parte: "monto",
      id: "total",
      pausa: 400,
      enfasis: "superó",
      ve: `En las mismas barras se pinta la parte del crudo desde ${DESDE} y entra la barra rayada de ${PARCIAL.anio} (solo crudo, enero a ${PARCIAL.hasta}): "${n0(PARCIAL.musd)} millones de dólares", más que todo ${ULT.anio} (${n0(ULT.musd)})`,
      texto: `En ${PARCIAL.anio}, el crudo vendido afuera ya superó a todo ${ULT.anio}.`,
    },
    {
      parte: "neuquen",
      id: "origen",
      pausa: 300,
      enfasis: "Neuquén.",
      ve: `Corte al mapa, muy cerca: Neuquén está hecho de la foto de las bardas de Añelo, con ${n1(NEUQUEN.pct)}% de lo exportado en combustibles y energía en ${NEUQUEN.anio}. Después la cámara se aleja`,
      texto: "Más de la mitad del combustible exportado sale de Neuquén.",
    },
    {
      parte: "barco",
      id: "comprador",
      pausa: 1150,
      enfasis: "Unidos.",
      ve: `La cámara va de Neuquén a ${d.barco.salida}: el petrolero zarpa, la cámara lo sigue por el Atlántico mientras se dibuja el recorrido y corren los kilómetros (${n0(d.barco.km)} km, recorrido estimado, que la voz no dice), y al llegar a ${d.barco.puerto} se aleja: Estados Unidos se pinta en amarillo con ${n1(PRIMERO.pct)}% de los dólares de ${ULT.anio}`,
      texto: `En ${ULT.anio}, el mayor comprador fue Estados Unidos.`,
    },
    {
      parte: "chile",
      id: "tercio",
      pausa: 350,
      enfasis: "Chile,",
      ve: `Chile se pinta en azul: ${n1(SEGUNDO.pct)}% de los dólares, por tierra`,
      texto: "Casi un tercio fue a Chile, por tierra.",
    },
    {
      parte: "chile",
      id: "suma",
      pausa: 900,
      enfasis: "9",
      ve: `El mapa se apaga y entran diez monedas: seis amarillas, tres azules y una gris. "9 de cada 10 dólares" enorme (${n1(suma)}%)`,
      texto: "Juntos, 9 de cada 10 dólares.",
    },
  ],
};
reel.frases.push(
  {
    parte: "cierre",
    id: "pregunta",
    pausa: 250,
    ve: `La pregunta para los comentarios, grande y sola`,
    texto: reel.cierre.dicha,
  },
  {
    parte: "cierre",
    id: "leemos",
    pausa: 250,
    ve: `"${reel.cierre.leemos}" debajo de la pregunta, con el Himno que entra`,
    texto: "Te leemos.",
  },
  {
    parte: "cierre",
    id: "datina",
    pausa: 0,
    ve: "El cierre del sol y Datina, con el Himno",
    texto: "Más datos, en Datina.",
  },
);

// ─── Controles de redacción ─────────────────────────────────────────────────────────────────────────────────────
for (const f of reel.frases) {
  if (f.enfasis && !f.texto.split(/\s+/).includes(f.enfasis))
    throw new Error(`Falta "${f.enfasis}" en "${f.id}"`);
  const n = f.texto.split(/\s+/).length;
  if (n > 14)
    throw new Error(`La frase "${f.id}" tiene ${n} palabras: partirla`);
}
const todo = [
  reel.titulo,
  reel.bajada,
  reel.cierre.pregunta,
  ...reel.otrasPortadas,
  ...reel.frases.map((f) => f.texto),
  ...reel.frases.map((f) => f.ve),
].join(" ");
if (todo.includes(";")) throw new Error("Un texto tiene punto y coma");
if (/\by (i|hi[^aeou])/i.test(todo))
  throw new Error('Un "y" va delante del sonido de la i');
if (/consum/i.test(todo))
  throw new Error("La tabla dice quién compra, no quién consume");
controlarVariedad(reel.frases, { tema: reel.tema });

// ─── Tiempos de borrador (el cálculo de guion-voz-pbi-reels.mjs) ────────────────────────────────────────────────
const UNIDADES = [
  "cero",
  "uno",
  "dos",
  "tres",
  "cuatro",
  "cinco",
  "seis",
  "siete",
  "ocho",
  "nueve",
  "diez",
  "once",
  "doce",
  "trece",
  "catorce",
  "quince",
  "dieciséis",
  "diecisiete",
  "dieciocho",
  "diecinueve",
  "veinte",
];
const DECENAS = {
  20: "veinti",
  30: "treinta",
  40: "cuarenta",
  50: "cincuenta",
  60: "sesenta",
  70: "setenta",
  80: "ochenta",
  90: "noventa",
};
const CIENTOS = {
  100: "ciento",
  200: "doscientos",
  300: "trescientos",
  400: "cuatrocientos",
  500: "quinientos",
  600: "seiscientos",
  700: "setecientos",
  800: "ochocientos",
  900: "novecientos",
};
const enLetras = (n) => {
  if (n <= 20) return UNIDADES[n];
  if (n < 30) return DECENAS[20] + UNIDADES[n - 20];
  if (n < 100)
    return DECENAS[n - (n % 10)] + (n % 10 ? " y " + UNIDADES[n % 10] : "");
  if (n === 100) return "cien";
  if (n < 1000)
    return CIENTOS[n - (n % 100)] + (n % 100 ? " " + enLetras(n % 100) : "");
  const miles = Math.floor(n / 1000);
  return (
    (miles === 1 ? "mil" : enLetras(miles) + " mil") +
    (n % 1000 ? " " + enLetras(n % 1000) : "")
  );
};
// "12.600" lleva punto de miles
const dicho = (ficha) => {
  const m = ficha.match(/^(\d+(?:\.\d{3})*)(?:,(\d))?(%)?/);
  if (!m) return ficha;
  return (
    enLetras(Number(m[1].replace(/\./g, ""))) +
    (m[2] ? " coma " + enLetras(Number(m[2])) : "") +
    (m[3] ? " por ciento" : "")
  );
};
const MS_LETRA = 55.6;
const ENTRE = 77;
const COMA = 150;
const borrador = (frases) => {
  let t = 300; // la voz arranca a los 0,3 s
  const palabras = [];
  for (const f of frases) {
    for (const ficha of f.texto.split(/\s+/)) {
      const letras = dicho(ficha).replace(/[^\p{L}]/gu, "").length;
      const dura = Math.max(110, Math.round(letras * MS_LETRA));
      palabras.push({
        texto: ficha,
        inicioMs: Math.round(t),
        finMs: Math.round(t + dura),
      });
      t += dura + (/[,:]$/.test(ficha) ? COMA : ENTRE);
    }
    t += f.pausa - ENTRE;
  }
  const fin = palabras[palabras.length - 1].finMs;
  return { borrador: true, duracionMs: fin + 250, palabras };
};

// ─── Lo que escribe ─────────────────────────────────────────────────────────────────────────────────────────────
const tiempos = borrador(reel.frases);
const palabras = reel.frases.reduce(
  (n, f) => n + f.texto.split(/\s+/).length,
  0,
);
const total = tiempos.duracionMs / 1000 + 4.1; // la frase del Himno entra 3 s antes del final de la voz y dura 7,1 s
const datos = join(video, "src", "datos");
writeFileSync(
  join(datos, "petroleo-reel.json"),
  JSON.stringify(
    {
      anio: ULT.anio,
      fuente: d.fuente,
      parcial: PARCIAL,
      neuquen: NEUQUEN,
      produccion: PRODUCCION,
      balanza: BALANZA,
      primero: { codigo: PRIMERO.codigo, ...A_PRIMERO },
      segundo: { codigo: SEGUNDO.codigo, ...A_SEGUNDO, paso: PASO },
    },
    null,
    2,
  ) + "\n",
);
writeFileSync(
  join(datos, "petroleo-reel-voz.json"),
  JSON.stringify(
    {
      titulo: reel.titulo,
      bajada: reel.bajada,
      otrasPortadas: reel.otrasPortadas,
      cierre: reel.cierre,
      temaVariedad: reel.tema,
      frases: reel.frases.map(({ parte, id, texto, pausa, enfasis, ve }) => ({
        parte,
        id,
        texto,
        pausa,
        ve,
        ...(enfasis ? { enfasis } : {}),
      })),
    },
    null,
    2,
  ) + "\n",
);
writeFileSync(
  join(datos, "petroleo-reel-palabras-borrador.json"),
  JSON.stringify(tiempos, null, 1) + "\n",
);

const ms = (v) => (v ? `${n1(v / 1000)} s` : "");
const md = `# Voz del reel del petróleo: ${reel.titulo}

Lo escribe \`node scripts/guion-voz-petroleo-reel.mjs\` con \`src/datos/petroleo-viaje.json\` (lo exportado de petróleo crudo por año y país, hasta ${ULT.anio}) y las tablas de Rutas comerciales del sitio: no se edita a mano. Si el sitio se actualiza, se corre otra vez.

**Sin grabar:** la voz se graba solo con el sí del autor (gasta crédito de ElevenLabs). Los tiempos son de borrador, calculados con el ritmo de Claudio Antoci a 1,12.

Bajada de la portada: ${reel.bajada}. ${palabras} palabras, unos ${n1(tiempos.duracionMs / 1000)} s de voz y ${n1(total)} s en total con el cierre de siempre (la voz lee la pregunta, pide los comentarios y nombra a Datina sobre la frase final del Himno).

| # | Parte | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
${reel.frases.map((f, i) => `| ${i + 1} | ${f.parte} | ${f.texto} | ${f.ve} | ${ms(f.pausa)} | ${f.enfasis ?? ""} |`).join("\n")}

## La pregunta de la portada

Elegida: **${reel.titulo}** Es la que contesta el barco, sin cifras ni años.

Otras dos que se pensaron (se ven con la propiedad \`portada\` del reel, para comparar):

${reel.otrasPortadas.map((p) => `- ${p}`).join("\n")}

## Las cifras, con su fuente

| Cifra | Valor | Fuente |
|---|---|---|
| Petróleo crudo exportado de enero a ${PARCIAL.hasta} de ${PARCIAL.anio} | ${n0(PARCIAL.musd)} millones de dólares (la voz dice "unos ${n0(CIENTOS_DICHOS)}") | INDEC, tabla de la API por subrubro (datos/crudo) |
| Lo mismo en todo ${ULT.anio} | ${n0(ULT.musd)} millones de dólares de cada año | INDEC |
| Producción de petróleo, ${PRODUCCION.piso} y ${ULT.anio} | ${n0(prodPiso.kbd)} y ${n0(prodUlt.kbd)} mil barriles por día (${n1(PRODUCCION.pct)}% más) | Secretaría de Energía |
| Años en que se importaron más combustibles de los que se exportaron | ${BALANZA.desde} a ${BALANZA.hasta}, salvo ${BALANZA.salvo[0]} (combustibles y energía contra combustibles y lubricantes, en dólares) | INDEC, Intercambio Comercial Argentino |
| Neuquén, de lo exportado en combustibles y energía en ${NEUQUEN.anio} | ${n1(NEUQUEN.pct)}% (${n0(NEUQUEN.musd)} millones de dólares) | ${NEUQUEN.fuente} |
| ${PRIMERO.nombre} | ${n1(PRIMERO.pct)}% de los dólares (${n0(PRIMERO.musd)} millones), por ${A_PRIMERO.modo}, de ${A_PRIMERO.salida} a ${A_PRIMERO.destino} | INDEC y Rutas comerciales de Datina |
| ${SEGUNDO.nombre} | ${n1(SEGUNDO.pct)}% de los dólares (${n0(SEGUNDO.musd)} millones), por ${A_SEGUNDO.modo}, por ${A_SEGUNDO.destino} | INDEC y Rutas comerciales de Datina |
| Entre los dos | ${n1(suma)}% | INDEC |
| El viaje del barco | ${n0(d.barco.km)} km (la voz dice "unos ${n0(KM)}") | Estimado por Datina: la salida por ${d.barco.salida} sale de la prensa |

## Lo que hay que saber antes de publicar

- Son dólares de cada año, no barriles. La voz dice "comprador" y la pantalla "pagaron", no "consumió".
- La cifra de arriba es lo que va de ${PARCIAL.anio} (enero a ${PARCIAL.hasta}), que no es un año entero: la barra va rayada y dice los meses. Quién compró, el viaje y "9 de cada 10" son de ${ULT.anio}, el último año completo. En lo que va de ${PARCIAL.anio} el reparto es otro.
- Lo de Neuquén es su parte de todo el rubro combustibles y energía (crudo, gas y derivados), por provincia de origen, no solo del crudo.
- El puerto de salida (${d.barco.salida}) y el recorrido por mar son una estimación de la herramienta Rutas comerciales (firmeza "${A_PRIMERO.firmeza}"). La pantalla dice "recorrido estimado" y la descripción tiene que decirlo.
- A Chile, la tabla del sitio dice "por tierra" por ${A_SEGUNDO.destino} (firmeza "${A_SEGUNDO.firmeza}"). El reel solo pinta a Chile y lo escribe, sin dibujar ningún recorrido.
- El petrolero es el recorte del Standard Arrow (1916-1917, dominio público, \`licencias.ts\`): no es un barco argentino ni de hoy. La descripción lo nombra, como en el video del viaje.

## Fuentes (van en la descripción)

- ${d.fuente}, en ${d.unidad}
- Recorrido del barco: Rutas comerciales de Datina (estimado)
`;
writeFileSync(join(video, "guiones", "petroleo-reel-voz.md"), md);

console.log(
  `${palabras} palabras, ${n1(tiempos.duracionMs / 1000)} s de voz, ${n1(total)} s en total`,
);
reel.frases.forEach((f, i) => console.log(`  ${i + 1}. ${f.texto}`));
