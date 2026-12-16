// Los tiempos de los dos reels de la vida como un árbol, a partir de la voz grabada (scripts/vida-arbol/trozos.py la corta en tramos). La misma voz va en los dos:
// "copa" (la copa que se llena) y "cien" (los cien arbolitos). Cada número se dice cuando su contador llega.
import trozos from "../../datos/vida-arbol-trozos.json";
import { LUGARES, VOCES } from "./guion";

export * from "./guion";
export type Tramo = { archivo: string; en: number; dura: number }; // en: cuadros desde el comienzo de su escena
const cuadros = (ms: number) => Math.round((ms * 30) / 1000);
const de = (e: number) => trozos.filter((t) => t.escena === e);
if (trozos.map((t) => t.palabras.map((p) => p.texto).join(" ")).join(" ") !== VOCES.join(" ")) throw new Error("La voz grabada no dice lo que dice guion.ts");

// En qué cuadro de su escena empieza cada tramo de voz. El segundo de "En Córdoba, | 77" espera al contador
const LLEGA = 52; // cuando termina de llenarse la copa, en Córdoba y en Chaco
const EN: number[][] = [[2], [8], [8], [14, 40], [14, 39], [16], [8], [5], [6, LLEGA - 10], [6, LLEGA - 10], [12], [8], [4]];
const tramos = (e: number, en = EN[e]): Tramo[] => de(e).map((t, k) => ({ archivo: t.archivo, en: en[k], dura: cuadros(t.ms) }));
// Cuándo se dice una palabra, en cuadros desde el comienzo de su escena
export const cue = (e: number, palabra: string, en = EN[e]) => {
  for (const [k, t] of de(e).entries()) {
    const p = t.palabras.find((w) => w.texto.replace(/[¿?.,:]/g, "") === palabra);
    if (p) return en[k] + cuadros(p.ms);
  }
  throw new Error(`"${palabra}" no está en la escena ${e + 1}`);
};
// Cuándo entran las letras de una palabra para que se vean justo cuando se dice, y cuándo tiene que estar puesta una cifra (las poses atrasan hasta dos cuadros)
export const ve = (e: number, palabra: string) => cue(e, palabra) - 2;
const fin = (e: number) => { const t = tramos(e).at(-1)!; return t.en + t.dura; };
const LISTO_CABA = cue(7, String(LUGARES[0].con)) + 16;
// El árbol de los años crece rápido y termina con la palabra. En la Ciudad, un brote espera quieto mientras dura la frase
export const CRECE = [{ en: ve(2, "viviría") + 8, hasta: ve(2, String(LUGARES[0].anios)), brote: 0.1 }, ...[3, 4].map((e, k) => ({ en: 12, hasta: ve(e, String(LUGARES[k + 1].anios)), brote: 0 }))];
export const COPA = [{ en: 12, hasta: LISTO_CABA }, { en: 12, hasta: LLEGA }, { en: 12, hasta: LLEGA }];

// ---------- Los cien arbolitos, dentro de su escena: cada lugar se pinta, la cámara entra, se ve el árbol grande, aparecen los cien, se prenden los que tienen cobertura y la cámara se aleja
export type Campo = { nombra?: number; tienen?: number; pinta: number; entra: number; llega: number; planta: number; prende: number; listo: number; sale: number; fin: number };
// Los cien ya están plantados cuando empieza la frase, el nombre aparece cuando se dice, y se prenden hasta que se dice el número
const PLANTAR = 14, ALEJA = 18, VOZ_CABA = 38;
const campo = (pinta: number, entra: number, llega: number, planta: number, nombra: number, tienen: number, listo: number, sale: number): Campo => ({ nombra, tienen, pinta, entra, llega, planta, prende: planta + PLANTAR, listo, sale, fin: sale + ALEJA });
const cadena = (() => {
  const c = (p: string) => cue(7, p, [VOZ_CABA]);
  const uno = campo(-90, -60, 0, 26, c("Ciudad") - 2, c("tienen") - 2, c(String(LUGARES[0].con)), c("personas") + 4);
  const otro = (antes: Campo, e: number, i: number) => {
    const p = antes.fin - 8, llega = p + 24, planta = llega + 12, voz = [planta + 12, planta + 12 + tramos(e)[0].dura + 8], l = LUGARES[i], listo = cue(e, String(l.con), voz);
    return { ...campo(p, p + 6, llega, planta, cue(e, l.nombre, voz) - 2, planta + PLANTAR, listo, listo + 32), voz };
  };
  const dos = otro(uno, 8, 1); return [{ ...uno, voz: [VOZ_CABA] }, dos, otro(dos, 9, 2)];
})();
export const CAMPOS = cadena;
const VOZ_CIEN: Tramo[] = [
  ...[7, 8, 9].flatMap((e, k) => tramos(e, cadena[k].voz)),
];

// ---------- Los dos planes
export type Escena = { id: string; desde: number; dura: number; voz: Tramo[] };
export type Version = "copa" | "cien";
const armar = (v: Version): Escena[] => {
  const e = (id: string, i: number, dura: number) => ({ id, dura: Math.max(dura, fin(i) + 8), voz: tramos(i) });
  const puesto = (i: number) => ({ id: `puesto-${i}`, dura: 42, voz: [] as Tramo[] });
  const l = [
    e("portada", 0, 120), e("lugares", 1, cue(1, "más") + 46), // Cada árbol se presenta de cerca, va a su lugar y se queda, y recién ahí viene el otro (como en la cobertura)
    e("anios-0", 2, cue(2, String(LUGARES[0].anios)) + 36), puesto(0), e("anios-1", 3, cue(3, String(LUGARES[1].anios)) + 32), puesto(1), e("anios-2", 4, cue(4, String(LUGARES[2].anios)) + 34), e("juntos", 5, 92),
    v === "copa" ? e("vacia", 6, 100) : e("titulo", 6, cue(6, "estatal") + 34),
    ...(v === "copa" ? [e("copa-0", 7, LISTO_CABA + 52), e("copa-1", 8, LLEGA + 52), e("copa-2", 9, LLEGA + 52)] : [{ id: "cien", dura: cadena[2].fin + 26, voz: VOZ_CIEN }]),
    e("final", 10, cue(10, "mismo") + 40), e("pregunta", 11, 96), e("cierre", 12, 138),
  ];
  let t = 0;
  return l.map((x) => { const desde = t; t += x.dura; return { ...x, desde }; });
};
export const PLANES: Record<Version, Escena[]> = { copa: armar("copa"), cien: armar("cien") };
export const duracion = (v: Version) => { const u = PLANES[v].at(-1)!; return u.desde + u.dura; };
