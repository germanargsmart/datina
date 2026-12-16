// Muestra animada del reel de Neuquén (21 de diciembre de 2026): un solo plano de cámara sobre el país en columnas, que baja al
// subsuelo y vuelve. Cada momento sale de la palabra de la voz y cada alto, de src/datos/neuquen.json.
import React, { createContext, useContext, useLayoutEffect, useRef } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import datos from "../../../datos/neuquen.json";
import guion from "../../../datos/neuquen-voz.json";
import voz from "../../../datos/neuquen-40s-grave-palabras-final.json";
import provincias from "../../../datos/provincias.json";
import { DATINA, FirmaDatina, robotoFlex, robotoMono } from "../../../estilo/datina";
import { n0, n1 } from "../../../estilo/textos";
import { GuiaZonasSeguras } from "../../../estilo/zonas";
import { CABA, Camara, CODIGOS, crearMundo, encuadre, enPantalla, Estado, lugar, NEUQUEN, SANTA_CRUZ } from "./mundo";

// ─── Los tiempos: el comienzo de cada palabra, en segundos ──────────────────────────────────────────────────────
const inicio: Record<string, number> = {};
let n = 0;
for (const f of guion.frases) { inicio[f.id] = n; n += f.texto.split(/\s+/).length; }
if (n !== voz.palabras.length) throw new Error(`El guion tiene ${n} palabras y la voz, ${voz.palabras.length}`);
const en = (id: string, palabra?: string) => {
  const f = guion.frases.find((x) => x.id === id)!;
  const k = palabra ? f.texto.split(/\s+/).findIndex((w) => w.replace(/[^\p{L}\p{N},%]/gu, "").replace(/,$/, "") === palabra) : 0;
  if (k < 0) throw new Error(`"${palabra}" no está en "${id}"`);
  return voz.palabras[inicio[id] + k].inicioMs / 1000;
};
const T = {
  triple: en("triple"), tripleW: en("triple", "triple"), caba: en("caba"), paso: en("caba", "pasó"), venia: en("caba", "que"),
  tierra: en("tierra"), pesos: en("pesos"), seis: en("pesos", "6"), petroleo: en("pesos", "petróleo"), sueldo: en("sueldo"),
  bruto: en("bruto"), cifra: en("bruto", "4,5"), doble: en("doble"), dobleW: en("doble", "doble"), santa: en("santacruz"), lideraba: en("santacruz", "lideraba"),
  pero: en("pero"), dos: en("dos"), dosCifra: en("dos", "2,1"), pet: en("dos", "petróleo"), petCifra: en("dos", "9,7"), tercio: en("tercio"), tercioW: en("tercio", "tercio"),
  entonces: en("entonces"), oficio: en("entonces", "cuánto"), final: en("comentarios"),
};
export const FPS = 30;
export const DURACION = Math.ceil((voz.duracionMs / 1000) * FPS);

// ─── Los datos, en altos ────────────────────────────────────────────────────────────────────────────────────────
const { anio: ANIO, sueldos: S, puestos: P } = datos;
const NOMBRES: Record<string, string> = { "Ciudad Autónoma de Buenos Aires": "CABA", "Tierra del Fuego, Antártida e Islas del Atlántico Sur": "Tierra del Fuego" };
const nombreDe = CODIGOS.map((c) => { const x = provincias.features.find((f) => f.properties.codigo_indec === c)!.properties.nombre; return NOMBRES[x] ?? x; });
const indice = (nombre: string, anio: number) => {
  const f = datos.produccion.find((x) => x.nombre === nombre && x.anio === anio);
  if (!f || f.indice === null) throw new Error(`Falta ${nombre} en ${anio}`);
  return f.indice;
};
const PAIS = 100; // el índice se define con el promedio del país en 100
const HASTA = guion.frases.find((x) => x.id === "santacruz")!.texto.match(/\d{4}/)![0]; // hasta qué año lideró Santa Cruz, como lo dice la voz
const E = 0.6 / indice("Neuquén", ANIO); // el alto de un punto del índice
const M = 0.6 / S.neuquen; // y el de un peso de sueldo
const HOY = nombreDe.map((x) => indice(x, ANIO) * E);
const ANTES = nombreDe.map((x) => indice(x, ANIO - 1) * E);
const [iNqn, iCaba, iSc] = ["Neuquén", "CABA", "Santa Cruz"].map((x) => nombreDe.indexOf(x));
const mesTexto = (m: string) => new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m}-15T12:00:00Z`));
// Los meses de los últimos doce en que Santa Cruz pagó más que Neuquén
const sueldoDe = (zona: string, mes: string) => datos.lineaSueldos.find((x) => x.zona === zona && x.mes === mes)!.sueldo;
const GANO_SC = [...new Set(datos.lineaSueldos.map((x) => x.mes))].sort().slice(-12).filter((m) => sueldoDe("SANTA CRUZ", m) > sueldoDe("NEUQUEN", m)).map((m) => (m.slice(0, 4) === datos.mesSueldos.slice(0, 4) ? mesTexto(m).split(" ")[0] : mesTexto(m)));
const BLOQUES = datos.produccion.find((x) => x.nombre === "Neuquén" && x.anio === ANIO)!.petroleo / 10;

// ─── Movimiento ─────────────────────────────────────────────────────────────────────────────────────────────────
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.65, 0, 0.35, 1);
const sale = Easing.bezier(0.16, 1, 0.3, 1);
const tramo = (t: number, a: number, b: number, e = suave) => interpolate(t, [a, b], [0, 1], { ...tope, easing: e });
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

type Toma = { t: number; pasa?: true } & Camara; // pasa: la cámara no frena ahí
const [nx, nz] = NEUQUEN;
const [bx, bz] = CABA;
const [sx, sz] = SANTA_CRUZ;
const [px, pz] = lugar(-68.55, -38.2); // la parte de Neuquén que se separa
type P = [number, number, number];
const ALTO = 0.6; // el alto de Neuquén, en producción y en sueldo
const col = (y: number): P => [nx, y, nz];
// Neuquén solo: la columna va de un alto de la pantalla a otro
const sola = (giro: number, picado: number, foco: number, x: number, punta: number, pie: number, a = ALTO, b = 0) => encuadre(giro, picado, foco, [[col(b), x, pie], [col(a), null, punta]]);
// Neuquén y otra columna: la punta de Neuquén en un lugar y la otra a un costado
const dos = (giro: number, picado: number, foco: number, x: number, punta: number, otra: P, xOtra: number) => encuadre(giro, picado, foco, [[col(ALTO), x, punta], [otra, xOtra, null]]);
const TOMAS: Toma[] = [
  { t: 0, ...sola(36, 7, 1.15, 420, 700, 1600) },
  { t: 2.8, ...sola(28, 15, 1.15, 420, 760, 1500) },
  { t: 4.9, ...dos(10, 31, 1.25, 330, 870, [bx, 0.5, bz], 740) },
  { t: 6.7, ...dos(4, 28, 1.25, 320, 870, [bx, 0.5, bz], 750) },
  { t: 7.9, ...dos(6, 19, 1.22, 262, 860, [bx, 0.5, bz], 800) },
  { t: 9.6, ...dos(-3, 16, 1.22, 250, 850, [bx, 0.5, bz], 815) },
  { t: 10.45, pos: [nx + 0.1, 0.42, nz + 0.78], mira: [nx + 0.02, 0.06, nz], foco: 1.0 },
  { t: 10.98, pos: [nx + 0.05, 0.05, nz + 0.3], mira: [nx + 0.02, -0.2, nz], foco: 0.9, pasa: true }, // se zambulle pegada a Neuquén
  { t: 11.75, ...sola(16, 3, 0.75, 470, 690, 1420, -0.16, -0.78) },
  { t: 15.9, ...sola(-8, 6, 0.77, 450, 680, 1420, -0.16, -0.78) },
  { t: 16.6, pos: [nx + 0.02, -0.1, nz + 0.42], mira: [nx + 0.01, -0.06, nz], foco: 0.9, pasa: true }, // y sale por el mismo lugar
  { t: 17.3, ...sola(24, 13, 1.0, 400, 860, 1430) },
  { t: 23.3, ...sola(34, 17, 1.15, 400, 870, 1420) },
  { t: 24.6, ...sola(27, 11, 1.15, 380, 880, 1420) },
  { t: 26.7, ...sola(32, 10, 1.15, 380, 870, 1420) },
  { t: 28.2, ...dos(82, 13, 1.05, 770, 900, [sx, 0.5, sz], 280) },
  { t: 30.2, ...dos(75, 12, 1.05, 780, 890, [sx, 0.5, sz], 270) },
  { t: 32.0, ...sola(20, 14, 1.12, 420, 740, 1400, S.petroleo * M) },
  { t: 41.2, ...sola(38, 17, 1.12, 420, 730, 1400, S.petroleo * M) },
  { t: 44.0, ...dos(9, 32, 1.25, 330, 930, [bx, 0.5, bz], 740) },
  { t: 51.3, ...dos(1, 37, 1.25, 340, 920, [bx, 0.5, bz], 730) },
];
const camaraEn = (t: number): Camara => {
  const i = Math.max(0, Math.min(TOMAS.length - 2, TOMAS.filter((x) => x.t <= t).length - 1));
  const [a, b] = [TOMAS[i], TOMAS[i + 1]];
  const largo = b.t - a.t > 1.75; // los tramos largos son una deriva pareja, los cortos arrancan y frenan
  const k = tramo(t, a.t, b.t, b.pasa ? Easing.in(Easing.quad) : a.pasa ? Easing.out(Easing.quad) : largo ? (x) => x : suave);
  const m = (p: number[], q: number[]) => p.map((v, j) => mezcla(v, q[j], k)) as [number, number, number];
  return { pos: m(a.pos, b.pos), mira: m(a.mira, b.mira), foco: mezcla(a.foco, b.foco, k) };
};
const estadoEn = (t: number, cuadro: number): Estado => {
  const sube = (i: number) => tramo(t, T.triple + 0.12 + (i % 8) * 0.07, T.triple + 1.25 + (i % 8) * 0.07, sale);
  const previo = tramo(t, 6.75, 7.35);
  const pasa = tramo(t, T.paso - 0.05, T.paso + 0.75, sale);
  const hunde = tramo(t, T.tierra - 0.05, T.tierra + 0.45);
  const vuelve = tramo(t, T.entonces, T.entonces + 1.6, sale);
  const alto = (i: number) => {
    const v = mezcla(mezcla(HOY[i], ANTES[i], previo), HOY[i], pasa);
    const prod = v * (i === iNqn ? 1 : sube(i)) * (1 - hunde);
    if (t < 16) return prod;
    if (t >= T.entonces) return HOY[i] * vuelve;
    const s = i === iNqn ? mezcla(S.neuquen, S.sinPetroleo, tramo(t, T.pero, T.pero + 1.1)) * tramo(t, T.sueldo + 0.9, T.sueldo + 2, sale)
      : i === iSc ? S.santaCruz * tramo(t, T.santa - 0.1, T.santa + 0.8, sale) * (1 - tramo(t, T.pero - 0.2, T.pero + 0.5))
      : 0;
    return s * M;
  };
  const altos = CODIGOS.map((_, i) => (i === iCaba ? 0.0005 : alto(i)));
  const parte = tramo(t, T.pero, T.pero + 1.1);
  const cierra = 1 - tramo(t, T.entonces - 0.1, T.entonces + 0.8);
  return {
    camara: camaraEn(t), altos, caba: alto(iCaba), cuadro,
    plano: t < 10 ? [PAIS * E, tramo(t, T.tripleW - 0.35, T.tripleW + 0.1) * (1 - tramo(t, 6.6, 7.1))] : [S.pais * M, tramo(t, T.doble + 0.5, T.doble + 1) * (1 - tramo(t, T.santa - 0.3, T.santa + 0.1))],
    petroleo: BLOQUES * tramo(t, T.seis - 0.75, T.petroleo + 0.35, Easing.bezier(0.45, 0, 0.2, 1)),
    luz: tramo(t, T.final + 0.1, T.final + 1.4),
    corte: [0, mezcla(S.neuquen, S.petroleo, tramo(t, T.pero, T.petCifra + 0.2)) * M * cierra, 0.011 * parte * cierra],
  };
};

// ─── El lienzo ──────────────────────────────────────────────────────────────────────────────────────────────────
const Mundo: React.FC<{ escala: number; muestras: number }> = ({ escala, muestras }) => {
  const cuadro = useCurrentFrame();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const dibuja = useRef<((e: Estado) => void) | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  useLayoutEffect(() => {
    const espera = delayRender(`Mundo ${cuadro}`, { timeoutInMilliseconds: 120000 });
    dibuja.current ??= crearMundo(lienzo.current!, muestras, P.cuota);
    dibuja.current(estadoEn(cuadro / FPS, cuadro));
    continueRender(espera);
  }, [cuadro, muestras, delayRender, continueRender]);
  return <canvas ref={lienzo} width={1080 * escala} height={1920 * escala} style={{ width: 1080, height: 1920, position: "absolute" }} />;
};

// Cada texto se ve entero al menos 1,2 s antes de irse: si su palabra llega tarde, el texto se adelanta
const LEER = 1.2;
const aTiempo = (cuando: number, hasta: number, entra: number) => Math.min(cuando, hasta - LEER - entra);
const Hasta = createContext(Infinity);

// ─── Las letras ─────────────────────────────────────────────────────────────────────────────────────────────────
const CREMA = "#fff6e2";
const SOMBRA = "0 3px 22px rgba(8,18,32,.55), 0 1px 3px rgba(8,18,32,.6)";
const Bloque: React.FC<{ t: number; de: number; a: number; children: React.ReactNode }> = ({ t, de, a, children }) =>
  t < de - 0.05 || t > a + 0.2 ? null : <div style={{ position: "absolute", left: 64, top: 268, width: 880, opacity: t < a - 0.05 ? 1 : 1 - tramo(t, a - 0.05, a + 0.02), textShadow: SOMBRA }}><Hasta.Provider value={a}>{children}</Hasta.Provider></div>;
const Renglon: React.FC<{ t: number; en: number; grande?: number; color?: string; children: React.ReactNode }> = ({ t, en: palabra, grande, color = CREMA, children }) => {
  const cuando = aTiempo(palabra, useContext(Hasta), 0.32);
  const k = tramo(t, cuando - 0.08, cuando + 0.32, sale);
  // Estirada, cada letra mide unas 0,39 veces su cuerpo: el renglón nunca pasa de los 880 píxeles del margen
  const letras = String(children).length;
  const cuerpo = grande && Math.min(grande, 880 / (0.39 * letras));
  return (
    <div style={{ opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 26}px) scale(${mezcla(grande ? 1.12 : 1, 1, k)})`, transformOrigin: "0 80%", filter: k < 1 ? `blur(${(1 - k) * 7}px)` : undefined, color, fontFamily: robotoFlex, whiteSpace: "nowrap",
      ...(cuerpo ? { fontSize: cuerpo, fontWeight: 900, lineHeight: 0.86, letterSpacing: "-0.005em", textTransform: "uppercase", fontVariationSettings: '"wdth" 25, "opsz" 144', margin: "10px 0 12px" } : { fontSize: Math.min(54, 880 / (0.45 * letras)), fontWeight: 640, lineHeight: 1.14 }) }}>
      {children}
    </div>
  );
};
const Nota: React.FC<{ t: number; de: number; a: number; children: React.ReactNode }> = ({ t, de: desde, a, children }) => {
  const de = aTiempo(desde, a, 0.3);
  return t < de || t > a + 0.2 ? null : (
    <div style={{ position: "absolute", left: 64, width: 860, bottom: 400, fontFamily: robotoFlex, fontWeight: 560, fontSize: 32, lineHeight: 1.28, color: CREMA, textShadow: SOMBRA, opacity: tramo(t, de, de + 0.3) * (1 - tramo(t, a, a + 0.2)), textWrap: "balance" }}>{children}</div>
  );
};
// Un rótulo pegado a la punta de su columna
const Rotulo: React.FC<{ t: number; de: number; a: number; c: Camara; p: [number, number, number]; cifra?: string; nombre: string; color?: string; lado?: "arriba" | "derecha" | "izquierda" }> = ({ t, de: desde, a, c, p, cifra, nombre, color = CREMA, lado = "arriba" }) => {
  const de = aTiempo(desde, a, 0.35);
  if (t < de || t > a + 0.2) return null;
  const q = enPantalla(c, p);
  const k = tramo(t, de, de + 0.35, sale);
  const mueve = { arriba: "translate(-50%, -100%)", derecha: "translate(0, -50%)", izquierda: "translate(-100%, -50%)" }[lado];
  return (
    <div style={{ position: "absolute", left: q.x + (lado === "derecha" ? 26 : lado === "izquierda" ? -26 : 0), top: q.y - (lado === "arriba" ? 40 : 0), transform: `${mueve} translateY(${(1 - k) * 18}px)`, opacity: k * (1 - tramo(t, a, a + 0.18)), textAlign: lado === "arriba" ? "center" : lado === "derecha" ? "left" : "right", color, fontFamily: robotoFlex, textShadow: SOMBRA, whiteSpace: "nowrap" }}>
      {cifra && <div style={{ fontWeight: 900, fontSize: 118, lineHeight: 0.84, fontVariationSettings: '"wdth" 25, "opsz" 144' }}>{cifra}</div>}
      <div style={{ fontWeight: 650, fontSize: 35, lineHeight: 1.15, whiteSpace: "pre", marginTop: 6 }}>{nombre}</div>
    </div>
  );
};
// Una raya a una altura del mundo: hasta dónde llega un sueldo
const Marca: React.FC<{ t: number; de: number; a: number; c: Camara; puntos: [P, P] }> = ({ t, de, a, c, puntos }) => {
  if (t < de || t > a + 0.2) return null;
  const [p, q] = puntos.map((x) => enPantalla(c, x));
  const k = tramo(t, de, de + 0.4, sale);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><line x1={p.x} y1={p.y} x2={mezcla(p.x, q.x, k)} y2={mezcla(p.y, q.y, k)} stroke={DATINA.tinta} strokeWidth={6} opacity={1 - tramo(t, a, a + 0.18)} /></svg>;
};
const mill = (v: number) => n1(v / 1e6);
const FUENTES = {
  prod: `Fuentes: CEPAL e INDEC (${ANIO})`,
  petroleo: `Fuente: Secretaría de Energía (${datos.mesPetroleo.slice(0, 4)})`,
  sueldo: `Fuente: OEDE, Secretaría de Trabajo (${datos.mesSueldos.slice(0, 4)})`,
};
const Textos: React.FC<{ t: number }> = ({ t }) => {
  const e = estadoEn(t, 0);
  const c = e.camara;
  const cifra = (i: number) => n0((i === iCaba ? e.caba : e.altos[i]) / E);
  const sol = DATINA.sol;
  const celeste = "#a9d3f7";
  const fuente = t < 9.9 || t >= T.entonces ? FUENTES.prod : t < T.seis - 0.75 ? FUENTES.petroleo : t < T.sueldo ? FUENTES.prod : FUENTES.sueldo;
  const FIN = T.entonces - 0.25;
  return (
    <AbsoluteFill>
      <Bloque t={t} de={-1} a={T.triple - 0.25}>
        <Renglon t={t} en={-1}>¿Por qué</Renglon>
        <Renglon t={t} en={-1} grande={250} color={sol}>Neuquén</Renglon>
        <Renglon t={t} en={-1}>es la provincia más rica del país?</Renglon>
      </Bloque>
      <Bloque t={t} de={T.triple} a={T.caba - 0.1}>
        <Renglon t={t} en={T.triple}>Ninguna produce tanto por habitante:</Renglon>
        <Renglon t={t} en={T.tripleW} grande={210} color={sol}>el triple</Renglon>
        <Renglon t={t} en={T.tripleW + 0.35}>del promedio</Renglon>
      </Bloque>
      <Nota t={t} de={T.triple + 0.6} a={T.caba - 0.3}>{`Producción por habitante, ${ANIO}, con el país en ${n0(PAIS)}. No es lo que ganan las familias. CABA va ampliada.`}</Nota>
      <Rotulo t={t} de={T.triple + 1.1} a={T.caba - 0.4} c={c} p={[nx, e.altos[iNqn], nz]} cifra={cifra(iNqn)} nombre="Neuquén" color={sol} />
      <Rotulo t={t} de={T.tripleW} a={T.caba - 0.4} c={c} p={[0.97, PAIS * E, 1.3]} cifra={n0(PAIS)} nombre={"promedio\ndel país"} color="#ffffff" lado="izquierda" />

      <Bloque t={t} de={T.caba} a={T.tierra - 0.1}>
        <Renglon t={t} en={T.caba}>{`En ${ANIO}`}</Renglon>
        <Renglon t={t} en={T.paso} grande={210} color={sol}>pasó a CABA,</Renglon>
        <Renglon t={t} en={T.venia}>que venía primera</Renglon>
      </Bloque>
      <Rotulo t={t} de={T.caba + 0.1} a={T.tierra - 0.3} c={c} p={[nx, e.altos[iNqn], nz]} cifra={cifra(iNqn)} nombre={t < T.paso ? "Neuquén" : `Neuquén\n${n0(indice("Neuquén", ANIO - 1))} en ${ANIO - 1}`} color={sol} />
      <Rotulo t={t} de={T.caba + 0.1} a={T.tierra - 0.3} c={c} p={[bx, e.caba, bz]} cifra={cifra(iCaba)} nombre={t < T.paso ? "CABA" : `CABA\n${n0(indice("CABA", ANIO - 1))} en ${ANIO - 1}`} color={celeste} />
      <Nota t={t} de={T.caba + 0.1} a={T.tierra - 0.3}>
        <span style={{ fontFamily: robotoMono, fontWeight: 700, fontSize: 62, letterSpacing: "0.02em" }}>{t < T.paso ? ANIO - 1 : ANIO}</span>
      </Nota>

      <Bloque t={t} de={T.tierra} a={T.pesos - 0.1}>
        <Renglon t={t} en={T.tierra}>La explicación está</Renglon>
        <Renglon t={t} en={T.tierra + 0.85} grande={230}>bajo tierra</Renglon>
      </Bloque>
      <Nota t={t} de={T.tierra + 0.45} a={T.seis - 0.9}>{`De cada 100 barriles de petróleo del país, ${n0(datos.petroleo.hoy)} salen de Neuquén. En ${datos.mesPetroleoAntes.slice(0, 4)} eran ${n0(datos.petroleo.antes)}.`}</Nota>

      <Bloque t={t} de={T.pesos} a={T.sueldo - 0.1}>
        <Renglon t={t} en={T.pesos}>De cada 10 pesos que genera,</Renglon>
        <Renglon t={t} en={T.seis - 0.3} grande={250} color={sol}>{`casi ${Math.ceil(BLOQUES)}`}</Renglon>
        <Renglon t={t} en={T.petroleo - 0.5}>salen del petróleo y el gas</Renglon>
      </Bloque>
      <Rotulo t={t} de={T.seis + 0.3} a={T.sueldo - 0.25} c={c} p={[nx + 0.09, -0.78 + 0.031 * BLOQUES, nz + 0.02]} nombre={"petróleo\ny gas"} lado="derecha" />
      <Nota t={t} de={T.seis - 0.65} a={T.sueldo - 0.2}>{`Cada bloque, 1 de cada 10 pesos. ${n1(BLOQUES * 10)}% del valor agregado de ${ANIO}, a precios de 2004.`}</Nota>

      <Bloque t={t} de={T.sueldo} a={T.bruto - 0.1}>
        <Renglon t={t} en={T.sueldo}>Si trabajás ahí, también se nota</Renglon>
        <Renglon t={t} en={T.sueldo + 1.3} grande={210} color={sol}>en el sueldo</Renglon>
      </Bloque>
      <Bloque t={t} de={T.bruto} a={T.doble - 0.1}>
        <Renglon t={t} en={T.bruto}>En un empleo privado registrado</Renglon>
        <Renglon t={t} en={T.cifra} grande={230} color={sol}>{`${mill(S.neuquen)} millones`}</Renglon>
        <Renglon t={t} en={T.cifra + 1}>brutos por mes, en promedio</Renglon>
      </Bloque>
      <Bloque t={t} de={T.doble} a={T.santa - 0.1}>
        <Renglon t={t} en={T.doble}>Ninguna paga mejor: es</Renglon>
        <Renglon t={t} en={T.dobleW - 0.25} grande={210} color={sol}>casi el doble</Renglon>
        <Renglon t={t} en={T.dobleW + 0.4}>que en todo el país</Renglon>
      </Bloque>
      <Nota t={t} de={T.cifra} a={T.santa - 0.25}>{`En millones de pesos brutos por mes, ${mesTexto(datos.mesSueldos)}. Empleo privado registrado, sin aguinaldo.`}</Nota>
      <Nota t={t} de={T.santa + 0.5} a={T.pero - 0.2}>{`En ${GANO_SC.join(" y en ")} de ${datos.mesSueldos.slice(0, 4)}, Santa Cruz pagó más. Las cifras son de ${mesTexto(datos.mesSueldos)}.`}</Nota>
      <Rotulo t={t} de={T.doble} a={T.pero - 0.2} c={c} p={[nx, e.altos[iNqn], nz]} cifra={mill(S.neuquen)} nombre="Neuquén" color={sol} />
      <Rotulo t={t} de={T.doble + 0.9} a={T.santa - 0.3} c={c} p={[nx + 0.34, S.pais * M, nz + 0.05]} cifra={mill(S.pais)} nombre="todo el país" color="#ffffff" />
      <Bloque t={t} de={T.santa} a={T.pero - 0.1}>
        <Renglon t={t} en={T.santa} grande={210}>Santa Cruz</Renglon>
        <Renglon t={t} en={T.santa + 0.8}>le disputa el puesto,</Renglon>
        <Renglon t={t} en={T.lideraba}>{`y lideraba hasta ${HASTA}`}</Renglon>
      </Bloque>
      <Rotulo t={t} de={T.santa + 0.5} a={T.pero - 0.2} c={c} p={[sx, e.altos[iSc], sz]} cifra={mill(S.santaCruz)} nombre="Santa Cruz" />

      <Bloque t={t} de={T.pero} a={T.dos - 0.1}>
        <Renglon t={t} en={T.pero}>Pero</Renglon>
        <Renglon t={t} en={T.pero + 0.25} grande={230}>no todos</Renglon>
        <Renglon t={t} en={T.pero + 0.75}>ganan eso</Renglon>
      </Bloque>
      <Bloque t={t} de={T.dos} a={T.tercio - 0.1}>
        <Renglon t={t} en={T.dos}>{`Un comercio minorista paga ${mill(S.comercio)} millones.`}</Renglon>
        <Renglon t={t} en={T.pet} grande={210}>{`El petróleo, ${mill(S.petroleo)}`}</Renglon>
      </Bloque>
      <Bloque t={t} de={T.tercio} a={FIN}>
        <Renglon t={t} en={T.tercio}>{`Esa actividad da 1 de cada ${Math.round(1 / P.cuota)} empleos`}</Renglon>
        <Renglon t={t} en={T.tercioW - 0.25} grande={230}>y un tercio</Renglon>
        <Renglon t={t} en={T.tercioW + 0.4}>de los sueldos</Renglon>
      </Bloque>
      <Rotulo t={t} de={T.petCifra} a={FIN} c={c} p={[px + 0.02, S.petroleo * M * 0.72, pz]} cifra={t < T.tercio ? undefined : mill(S.petroleo)} nombre={t < T.tercio ? "petróleo y gas" : `${n1(P.cuota * 100)}% de los empleos\n${n0(P.masa * 100)}% de los sueldos`} lado="derecha" />
      <Rotulo t={t} de={T.dosCifra} a={FIN} c={c} p={[nx - 0.1, S.comercio * M - 0.05, nz + 0.05]} nombre={t < T.tercio ? "comercio\nminorista" : `comercio\nminorista: ${mill(S.comercio)}`} color={sol} lado="izquierda" />
      <Rotulo t={t} de={T.dos + 0.2} a={FIN} c={c} p={[nx - 0.1, S.sinPetroleo * M + 0.06, nz + 0.05]} cifra={mill(S.sinPetroleo)} nombre="los demás" color={sol} lado="izquierda" />
      <Marca t={t} de={T.dosCifra - 0.1} a={FIN} c={c} puntos={[[nx - 0.1, S.comercio * M, nz + 0.06], [px - 0.02, S.comercio * M, nz + 0.06]]} />
      <Nota t={t} de={T.dos + 0.3} a={T.tercio - 0.1}>El ancho es cuántos empleos hay. El alto, cuánto se cobra. Sueldo bruto promedio, empleo privado registrado.</Nota>
      <Nota t={t} de={T.tercio + 0.1} a={FIN}>{`En CABA, el promedio es ${mill(S.caba)} millones. Las partes de Neuquén son un cálculo aproximado, con el empleo privado registrado.`}</Nota>

      <Bloque t={t} de={T.entonces} a={T.final - 0.25}>
        <Renglon t={t} en={T.entonces}>Entonces: la riqueza sale del subsuelo,</Renglon>
        <Renglon t={t} en={T.oficio}>y cuánto te toca depende de</Renglon>
        <Renglon t={t} en={T.oficio + 1.1} grande={210} color={sol}>tu oficio</Renglon>
      </Bloque>
      <Bloque t={t} de={T.final} a={60}>
        <Renglon t={t} en={T.final}>¿Y en</Renglon>
        <Renglon t={t} en={T.final + 0.2} grande={210} color={sol}>tu provincia,</Renglon>
        <Renglon t={t} en={T.final + 0.9}>de qué se vive?</Renglon>
      </Bloque>
      <div style={{ position: "absolute", left: 64, bottom: 336, fontFamily: robotoFlex, fontWeight: 500, fontSize: 27, color: CREMA, textShadow: SOMBRA, opacity: 0.92 }}>{fuente}</div>
    </AbsoluteFill>
  );
};
export type Props = { escala: number; muestras: number; guias: boolean };
export const Muestra: React.FC<Props> = ({ escala, muestras, guias }) => {
  const cuadro = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0d1a2a" }}>
      <Mundo escala={escala} muestras={muestras} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(8,24,44,.34) 0%, rgba(8,24,44,0) 38%, rgba(8,24,44,0) 66%, rgba(8,24,44,.46) 80%, rgba(8,24,44,.34) 100%)" }} />
      {/* Al pasar pegada al suelo, la piedra clara queda detrás del título: se oscurece un instante */}
      <AbsoluteFill style={{ opacity: tramo(cuadro / FPS, 10.55, 10.8) * (1 - tramo(cuadro / FPS, 11.2, 11.4)), background: "linear-gradient(to bottom, rgba(24,16,10,.72) 0%, rgba(24,16,10,.62) 32%, rgba(24,16,10,.12) 52%, rgba(24,16,10,.55) 76%, rgba(24,16,10,.55) 100%)" }} />
      <Textos t={cuadro / FPS} />
      <FirmaDatina zonaSegura color="#ffffff" />
      <GuiaZonasSeguras visible={guias} />
      <Audio src={staticFile("voz.wav")} />
    </AbsoluteFill>
  );
};
