// Las mismas funciones de texto que usa el sitio (scripts/datina.js: n0, n1, pct, veces, cambioPct, deLas24),
// para que el video diga las cifras con la misma redacción y el mismo redondeo que la ficha.
const f0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const f1 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const n0 = (v: number) => f0.format(v);
export const n1 = (v: number) => f1.format(v);
// con centavos, para precios: "996,60" (el boleto del video de la inflación, 16/12/2026)
const f2 = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const n2 = (v: number) => f2.format(v);
// sin el ",0" final: "3,0" da "3"
const sin0 = (s: string) => s.replace(/,0$/, "");
// como pct() del sitio desde el 2 de diciembre de 2026: "10%" y no "10,0%"
export const pct = (v: number) => `${sin0(n1(v))}%`;
// Variación con signo, para sellos y cifras sueltas: "−46,8%" (signo menos tipográfico, U+2212), "+12,3%", "0%".
// El signo sale del valor redondeado: −0,04 da "0%".
export const variacion = (v: number) => {
  const texto = pct(Math.abs(v));
  return texto === "0%" ? texto : `${v < 0 ? "−" : "+"}${texto}`;
};
// una tasa, con un decimal y sin ",0": "20,5", "9" (como la dice la voz)
export const tasa = (v: number) => sin0(n1(v));
// una cifra sobre otra, con un decimal y sin ",0": "2 veces", "1,9 veces"
export const veces = (a: number, b: number) => sin0(n1(a / b));
export const cambioPct = (v: number) =>
  Math.round(Math.abs(v) * 10) === 0 ? "no cambió" : `${v < 0 ? "bajó" : "subió"} ${pct(Math.abs(v))}`;
export const deLas24 = (n: number) =>
  n === 24 ? "en las 24 jurisdicciones" : n === 0 ? "en ninguna de las 24 jurisdicciones" : `en ${n} de las 24 jurisdicciones`;
// "mayo de 2026" → "Mayo de 2026"
export const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Región Patagonia del INDEC (Chubut, Neuquén, Río Negro, Santa Cruz y Tierra del Fuego), por código.
export const PATAGONIA = new Set(["26", "58", "62", "78", "94"]);
