// El volumen de la música de fondo en cada momento (motor v2, prompt B; decisión del autor del 11 de diciembre de
// 2026: probar música argentina de licencia libre). Sin imports, para probarlo con Node (scripts/prueba-musica.mjs).
//
// La música va muy baja, `nivel` del volumen de la voz (de 0,08 a 0,12), y baja todavía más mientras habla la voz
// (`bajoVoz`). Entra suave al principio y se apaga antes de que empiece el Himno. Cada pieza se recorta ya pareja
// a −14 LUFS, como la voz (preparar-musica.mjs), así que el mismo nivel suena igual con cualquiera.

export type TramoVoz = { inicioMs: number; finMs: number };

// Los tramos en que habla la voz: cada palabra con un margen, y unidas si las separa menos de `juntarMs`
export const tramosDeVoz = (palabras: TramoVoz[], { antesMs = 150, despuesMs = 250, juntarMs = 400 } = {}): TramoVoz[] => {
  const tramos: TramoVoz[] = [];
  for (const p of palabras) {
    const t = { inicioMs: p.inicioMs - antesMs, finMs: p.finMs + despuesMs };
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && t.inicioMs - ultimo.finMs < juntarMs) ultimo.finMs = Math.max(ultimo.finMs, t.finMs);
    else tramos.push(t);
  }
  return tramos;
};

const rampa = (x: number) => Math.min(1, Math.max(0, x));

// Volumen de la música (multiplica al de la voz) en el milisegundo `ms`
export const volumenMusica = (
  ms: number,
  {
    tramos,
    apagarEnMs, // cuando empieza el Himno: la música ya está apagada
    nivel = 0.1,
    bajoVoz = 0.55, // mientras habla la voz, el 55% del nivel (unos 5 dB menos)
    rampaMs = 250,
    entradaMs = 800,
    salidaMs = 1500,
  }: {
    tramos: TramoVoz[];
    apagarEnMs: number;
    nivel?: number;
    bajoVoz?: number;
    rampaMs?: number;
    entradaMs?: number;
    salidaMs?: number;
  },
) => {
  // cuánto "habla" la voz en este momento, de 0 a 1, con rampas suaves en los bordes de cada tramo
  const habla = tramos.reduce(
    (m, t) => Math.max(m, Math.min(rampa((ms - (t.inicioMs - rampaMs)) / rampaMs), rampa((t.finMs + rampaMs - ms) / rampaMs))),
    0,
  );
  const duck = 1 - (1 - bajoVoz) * habla;
  const entra = rampa(ms / entradaMs);
  const sale = rampa((apagarEnMs - ms) / salidaMs);
  return nivel * duck * entra * sale;
};
