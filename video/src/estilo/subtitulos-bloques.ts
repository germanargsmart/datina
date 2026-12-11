// Los bloques de los subtítulos, a partir de los tiempos de cada palabra de una voz (*-palabras-editadas.json).
// Sin imports, para que la prueba (scripts/prueba-subtitulos.mjs) lo lea con Node sin compilar. Lo dibuja
// <Subtitulos /> (subtitulos.tsx). Motor v2, prompt B (11 de diciembre de 2026).
//
// El texto no sale tal cual de Whisper: una voz sintética dice "OCEE" y "mares menores". Cada video corrige su voz
// con una lista de correcciones, y el armado frena si una corrección no encuentra lo que esperaba o si una cifra
// del subtítulo no es ninguna de las que arma el video desde los datos.

export type PalabraVoz = { texto: string; inicioMs: number; finMs: number };

// Cambia la palabra número `i` (contando desde 0) de la voz, que tiene que decir `era`, por `es`. `es` vacío la
// borra. Con el número y la palabra esperada, si la voz se rearma y las palabras se corren, el video no se arma con
// una corrección puesta donde no va.
export type Correccion = { i: number; era: string; es: string };

export type Bloque = { desdeMs: number; hastaMs: number; palabras: PalabraVoz[] };

const tieneCifra = (s: string) => /\d/.test(s);
const terminaFrase = (s: string) => /[.,:;?!]["»]?$/.test(s);
// la cifra sin signos de puntuación alrededor, para compararla con las formas del video ("46,8%." → "46,8%")
export const cifraLimpia = (s: string) => s.replace(/^[¿¡"«]+|[.,:;?!"»]+$/g, "");

export const corregir = (palabras: PalabraVoz[], correcciones: Correccion[], nombre: string): PalabraVoz[] => {
  const salida = palabras.map((p) => ({ ...p }));
  for (const c of correcciones) {
    const p = salida[c.i];
    if (!p || p.texto !== c.era)
      throw new Error(`Subtítulos de ${nombre}: la palabra ${c.i} tendría que ser "${c.era}" y es "${p?.texto}". ¿Se rearmó la voz?`);
    p.texto = c.es;
  }
  return salida.filter((p) => p.texto !== "");
};

// Frena si una palabra con cifra no es ninguna de las formas permitidas (las que arma el video desde los datos).
export const controlarCifras = (palabras: PalabraVoz[], permitidas: string[], nombre: string) => {
  const formas = new Set(permitidas);
  const malas = palabras.filter((p) => tieneCifra(p.texto) && !formas.has(cifraLimpia(p.texto)));
  if (malas.length)
    throw new Error(
      `Subtítulos de ${nombre}: ${malas.map((p) => `"${p.texto}"`).join(", ")} no coincide con ninguna cifra de los datos (${[...formas].join(", ")})`,
    );
};

// Palabras con las que un bloque nunca termina: van con la que sigue ("en las / 24" no, "Tierra / del Fuego" no)
const DE_ENLACE = new Set(
  "a al con de del desde e el en entre la las lo los o para por que se sin su sus u un una y ya esos esas este esta estos estas cada más".split(" "),
);
const limpia = (s: string) => s.toLowerCase().replace(/^[¿¡"«]+|[.,:;?!"»]+$/g, "");

// Parte una lista de palabras en `k` pedazos lo más parejos posible, cortando solo donde se puede.
const repartir = (palabras: PalabraVoz[], k: number, cortable: (i: number) => boolean): PalabraVoz[][] => {
  const n = palabras.length;
  const meta = n / k;
  // costo[j][c]: el mejor reparto de las primeras j palabras en c pedazos
  const costo: number[][] = Array.from({ length: n + 1 }, () => Array(k + 1).fill(Infinity));
  const desde: number[][] = Array.from({ length: n + 1 }, () => Array(k + 1).fill(-1));
  costo[0][0] = 0;
  for (let c = 1; c <= k; c++)
    for (let j = 1; j <= n; j++)
      for (let i = 0; i < j; i++) {
        if (costo[i][c - 1] === Infinity || (j < n && !cortable(j - 1))) continue;
        const v = costo[i][c - 1] + (j - i - meta) ** 2;
        if (v < costo[j][c]) [costo[j][c], desde[j][c]] = [v, i];
      }
  if (costo[n][k] === Infinity) return [palabras];
  const pedazos: PalabraVoz[][] = [];
  for (let j = n, c = k; c > 0; c--) {
    const i = desde[j][c];
    pedazos.unshift(palabras.slice(i, j));
    j = i;
  }
  return pedazos;
};

// Bloques de 3 a 5 palabras y hasta `caracteres` letras. Cada frase (hasta un punto, dos puntos o una pausa larga de la voz) se arma aparte, y
// dentro de ella las partes que separan las comas se juntan mientras entren en 5 palabras. Una parte más larga se
// reparte en pedazos parejos. Un bloque nunca termina en una palabra de enlace ni separa una cifra de la palabra
// que la sigue ("777 mil", "24 jurisdicciones"). Una frase corta ("Datina.") puede quedar sola.
// `caracteres`: el largo máximo de un bloque, para que entre en un renglón (unos 30 en un cuadro vertical).
export const armarBloques = (
  palabras: PalabraVoz[],
  { maximo = 5, caracteres = 30, pausaMs = 600, sostenMs = 400 } = {},
): Bloque[] => {
  const largo = (ps: PalabraVoz[]) => ps.map((p) => p.texto).join(" ").length;
  const frases: PalabraVoz[][][] = []; // frases, cada una con sus partes entre comas
  let frase: PalabraVoz[][] = [];
  let parte: PalabraVoz[] = [];
  palabras.forEach((p, i) => {
    parte.push(p);
    const siguiente = palabras[i + 1];
    const fuerte = !siguiente || /[.:;?!]["»]?$/.test(p.texto) || siguiente.inicioMs - p.finMs > pausaMs;
    if (fuerte || /,$/.test(p.texto)) {
      frase.push(parte);
      parte = [];
    }
    if (fuerte) {
      frases.push(frase);
      frase = [];
    }
  });
  const bloques: PalabraVoz[][] = [];
  for (const partes of frases) {
    let actual: PalabraVoz[] = [];
    for (const parte of partes) {
      const cortable = (i: number) =>
        !DE_ENLACE.has(limpia(parte[i].texto)) && !(tieneCifra(parte[i].texto) && !terminaFrase(parte[i].texto));
      const k = Math.max(Math.ceil(parte.length / maximo), Math.ceil(largo(parte) / caracteres));
      const pedazos = k > 1 ? repartir(parte, Math.min(k, parte.length), cortable) : [parte];
      for (const pedazo of pedazos) {
        if (actual.length && (actual.length + pedazo.length > maximo || largo([...actual, ...pedazo]) > caracteres)) {
          bloques.push(actual);
          actual = [];
        }
        actual.push(...pedazo);
      }
    }
    if (actual.length) bloques.push(actual);
  }
  // cada bloque se queda hasta que empieza el siguiente, con un máximo de `sostenMs` después de su última palabra
  return bloques.map((b, k) => {
    const fin = b[b.length - 1].finMs + sostenMs;
    const proximo = bloques[k + 1]?.[0].inicioMs ?? Infinity;
    return { desdeMs: b[0].inicioMs, hastaMs: Math.min(fin, proximo), palabras: b };
  });
};
