// Un código QR como dibujo SVG, sin dependencias, para las hojas del laboratorio de problemas (scripts/laboratorio_hojas.mjs, 2 de enero de 2027).
// Hace una sola medida, la versión 4 con corrección M: 33 x 33 cuadrados y hasta 62 letras sin tildes, que alcanza para cualquier dirección del laboratorio.
// Norma ISO/IEC 18004. Cada código se leyó con un lector aparte (zxing) al escribirlo.
const N = 33;
// los restos de Reed y Solomon, en el cuerpo de 256 elementos con el polinomio 0x11D
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const por = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
const GENERADOR = Array.from({ length: 18 }).reduce((g, _, i) => [...g, 0].map((c, j) => c ^ por(j ? g[j - 1] : 0, EXP[i])), [1]);
const resto = (datos) => {
  const r = [...datos, ...Array(18).fill(0)];
  for (let i = 0; i < datos.length; i++) { const f = r[i]; if (f) GENERADOR.forEach((c, j) => (r[i + j] ^= por(c, f))); }
  return r.slice(datos.length);
};
const MASCARAS = [(f, c) => (f + c) % 2, (f) => f % 2, (f, c) => c % 3, (f, c) => (f + c) % 3, (f, c) => ((f >> 1) + Math.floor(c / 3)) % 2,
  (f, c) => ((f * c) % 2) + ((f * c) % 3), (f, c) => (((f * c) % 2) + ((f * c) % 3)) % 2, (f, c) => (((f + c) % 2) + ((f * c) % 3)) % 2];

export function cuadrados(texto) {
  const letras = [...new TextEncoder().encode(texto)];
  if (letras.length > 62) throw new Error(`«${texto}» tiene ${letras.length} letras y en el código QR entran 62`);
  // los datos: modo de ocho bits, cuántas letras son, las letras y el relleno, en dos tandas de 32 con sus 18 de corrección, intercaladas
  let bits = "0100" + [letras.length, ...letras].map((b) => b.toString(2).padStart(8, "0")).join("") + "0000";
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, "0").slice(0, 512);
  const datos = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let i = 0; datos.length < 64; i++) datos.push(i % 2 ? 0x11 : 0xec);
  const A = datos.slice(0, 32), B = datos.slice(32), a = resto(A), b = resto(B);
  const todo = [...A.flatMap((x, i) => [x, B[i]]), ...a.flatMap((x, i) => [x, b[i]])].map((x) => x.toString(2).padStart(8, "0")).join("") + "0000000";
  // los dibujos fijos: los tres ojos con su borde blanco, el cuarto ojo chico, las dos reglas y el lugar del formato
  const Q = Array.from({ length: N }, () => Array(N).fill(0)), fijo = Array.from({ length: N }, () => Array(N).fill(false));
  const pone = (f, c, v) => { if (f >= 0 && c >= 0 && f < N && c < N) { Q[f][c] = +!!v; fijo[f][c] = true; } };
  for (const [f0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]])
    for (let f = -1; f < 8; f++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(f - 3), Math.abs(c - 3)); pone(f0 + f, c0 + c, d === 3 || d < 2); }
  for (let f = -2; f < 3; f++) for (let c = -2; c < 3; c++) pone(26 + f, 26 + c, Math.max(Math.abs(f), Math.abs(c)) !== 1);
  for (let i = 8; i < N - 8; i++) { pone(6, i, i % 2 === 0); pone(i, 6, i % 2 === 0); }
  const formato = (m) => {
    let r = m << 10; // corrección M: 00, y la máscara
    for (let i = 14; i > 9; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10);
    const v = ((m << 10) | r) ^ 0x5412, bit = (i) => (v >> i) & 1;
    for (let i = 0; i < 6; i++) pone(i, 8, bit(i));
    pone(7, 8, bit(6)); pone(8, 8, bit(7)); pone(8, 7, bit(8));
    for (let i = 9; i < 15; i++) pone(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) pone(8, N - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) pone(N - 15 + i, 8, bit(i));
    pone(N - 8, 8, 1);
  };
  formato(0);
  // los datos, de a dos columnas, subiendo y bajando desde la esquina de abajo a la derecha
  const lugar = [];
  for (let c = N - 1, sube = true; c > 0; c -= 2, sube = !sube) {
    if (c === 6) c--;
    for (let i = 0; i < N; i++) for (const d of [0, 1]) { const f = sube ? N - 1 - i : i; if (!fijo[f][c - d]) lugar.push([f, c - d]); }
  }
  if (lugar.length !== todo.length) throw new Error(`el código QR tiene ${lugar.length} lugares y ${todo.length} datos`);
  // de las ocho máscaras, la que da un dibujo más fácil de leer
  const pena = () => {
    let p = 0, negros = 0;
    for (const M of [Q, Q[0].map((_, i) => Q.map((f) => f[i]))])
      for (const f of M) { const s = f.join(""); for (const x of s.match(/0{5,}|1{5,}/g) || []) p += x.length - 2; for (let i = 0; i < N - 10; i++) if (/^(10111010000|00001011101)/.test(s.slice(i))) p += 40; }
    for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) { negros += Q[f][c]; if (f < N - 1 && c < N - 1 && Q[f][c] === Q[f + 1][c] && Q[f][c] === Q[f][c + 1] && Q[f][c] === Q[f + 1][c + 1]) p += 3; }
    return p + 10 * Math.floor(Math.abs((100 * negros) / (N * N) - 50) / 5);
  };
  const arma = (m) => { formato(m); lugar.forEach(([f, c], i) => (Q[f][c] = +todo[i] ^ +(MASCARAS[m](f, c) === 0))); return pena(); };
  const penas = MASCARAS.map((_, m) => arma(m));
  arma(penas.indexOf(Math.min(...penas)));
  return Q;
}

// el dibujo, con el margen blanco de cuatro cuadrados que pide la norma. `nombre` es lo que dice para quien no lo ve
export const qr = (texto, nombre) =>
  `<svg class="qr" viewBox="-4 -4 ${N + 8} ${N + 8}" role="img" aria-label="${nombre}" shape-rendering="crispEdges"><path d="${cuadrados(texto)
    .flatMap((f, i) => [...f.join("").matchAll(/1+/g)].map((m) => `M${m.index} ${i}h${m[0].length}v1h-${m[0].length}z`))
    .join("")}"/></svg>`;
