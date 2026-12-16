// Reel de qué exporta la Argentina: "¿Qué vendemos los argentinos al mundo?" (19 de diciembre de 2026). Va en pareja con
// ../compradores-reel ("¿Quién nos compra y qué se lleva?"), con otro dibujo: el autor los pidió distintos. Guion:
// guiones/exportaciones-incognita-voz.md.
//
// Una sola imagen: un buque portacontenedores visto de frente, con una pared de 10 por 10. Cada contenedor es 1% del valor
// exportado en el año, así que el buque es el gráfico. Se pintan de abajo hacia arriba: la soja, el petróleo, los vehículos
// y, al final, la carne, que llega como un contenedor frigorífico cerrado con un "?". El fondo cambia con cada producto.
//
// La voz grave se grabó el 19/12/2026: los momentos salen de sus palabras, con las pausas del guion (scripts/pausar-voz.py).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import { n0, pct } from "../../estilo/textos";
import datos from "../../datos/exportaciones-incognita.json";
import tiempos from "../../datos/exportaciones-incognita-40s-grave-palabras-final.json";
import guion from "../../datos/exportaciones-incognita-voz.json";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { camara, CX, dato, Firma, Fuente, Hoja, Lienzo, Panel, Sobrelinea, tic, TituloConVoz, TituloPortada, Trama } from "../comercio/piezas";
import { Icono, type IdIcono } from "../comercio/iconos";
import { CierrePregunta, CierreReel, clamp, duracionReel, ENTRA_PEDIDO, Entra, entre, golpe, letra, REEL, SonidoReel, suave, tramo, useReel } from "../pbi-reels/sistema";

const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/exportaciones-incognita-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Las cifras ─────────────────────────────────────────────────────────────────────────────────────────────────
const { soja: SOJA, petroleo: PETROLEO, autos: AUTOS, carne: CARNE } = datos;
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => x.id === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (
  !fraseDe("soja").includes(`${SOJA.n}%`) ||
  !fraseDe("petroleo").includes(`${PETROLEO.n}%`) ||
  !fraseDe("autos").includes(`${AUTOS.n}%`) ||
  fraseDe("respuesta") !== `${CARNE.n}%.` ||
  SOJA.n + PETROLEO.n + AUTOS.n + CARNE.n + datos.resto !== 100
)
  throw new Error("La voz del reel de exportaciones dice otra cosa que los datos: node scripts/guion-voz-exportaciones-incognita.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/exportaciones-incognita-voz.md");
const M = {
  de: cue("total", "De"),
  plata: cue("total", "plata"),
  soja: cue("soja", "La"),
  sojaN: cue("soja", `${SOJA.n}%`),
  harina: cue("soja", "harina"),
  aceite: cue("soja", "aceite"),
  petroleo: cue("petroleo", "El"),
  petroleoN: cue("petroleo", `${PETROLEO.n}%`),
  autos: cue("autos", "Autos"),
  autosN: cue("autos", `${AUTOS.n}%`),
  carne: cue("falta", "Y"),
  famosa: cue("falta", "famosa"),
  carneN: cue("respuesta", `${CARNE.n}%`),
  entonces: cue("significa", "Entonces"),
  vehiculos: cue("significa", "vehículos"),
  queCarne: cue("significa", "carne"),
  masSoja: cue("significa", "soja"),
  pregunta: cue("comentarios", "Qué"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
const CORTE = M.de - 6;
const CORTE_CIERRE = M.pregunta - 8;
const OUTRO = M.datina;
const PINTA = 14; // cuadros que tarda un grupo en pintarse
enOrden([CORTE, M.plata, M.soja, M.sojaN, M.harina, M.aceite, M.petroleo, M.petroleoN, M.autos, M.autosN, M.carne, M.famosa, M.carneN, M.entonces, M.vehiculos, M.queCarne, M.masSoja, CORTE_CIERRE, M.leemos, OUTRO]);
const SE_VE: [string, number, number][] = [
  ["La soja", M.aceite + 6, M.petroleo],
  ["El petróleo", M.petroleoN + 6, M.autos],
  ["Los vehículos", M.autosN + 6, M.carne],
  ["La carne", M.carneN + 10, M.entonces],
  ["La conclusión", M.masSoja + 5, CORTE_CIERRE],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entera 1,2 s antes de irse (${hasta - desde} cuadros)`);
if (OUTRO - (M.leemos + ENTRA_PEDIDO) < 12) throw new Error("El pedido de comentarios se corta con el sol");

export const DURACION_REEL_EXPORTACIONES = duracionReel(VOZ.palabras, OUTRO);
export const marcasReelExportaciones: Marcas = {
  escenas: [0, CORTE, M.soja, M.harina, M.petroleo, M.autos, M.carne, M.carneN, M.entonces, CORTE_CIERRE],
  cierre: OUTRO,
};

// ─── El buque ───────────────────────────────────────────────────────────────────────────────────────────────────
// Visto de frente. La pared: 10 columnas por 10 filas, desde abajo a la izquierda
const CELDA = { w: 76, h: 62 };
const PARED = { x: CX - CELDA.w * 5, abajo: 1360 };
const CONTENEDORES = 100; // cada uno, 1% del valor
const lugar = (i: number) => ({ x: PARED.x + (i % 10) * CELDA.w + CELDA.w / 2, y: PARED.abajo - Math.floor(i / 10) * CELDA.h - CELDA.h / 2 });
const G1 = SOJA.n;
const G2 = G1 + PETROLEO.n;
const G3 = G2 + AUTOS.n;
const G4 = G3 + CARNE.n;
type Grupo = { id: "soja" | "petroleo" | "autos" | "carne"; desde: number; hasta: number; pinta: number; entra: number; color: string; salta: number | null };
const GRUPOS: Grupo[] = [
  { id: "soja", desde: 0, hasta: G1, entra: M.soja, pinta: M.sojaN - 2, color: REEL.celesteSuave, salta: M.masSoja },
  { id: "petroleo", desde: G1, hasta: G2, entra: M.petroleo, pinta: M.petroleoN - 2, color: REEL.grafito, salta: null },
  { id: "autos", desde: G2, hasta: G3, entra: M.autos, pinta: M.autosN - 2, color: REEL.azul, salta: M.vehiculos },
  { id: "carne", desde: G3, hasta: G4, entra: M.carne, pinta: M.carneN + 4, color: REEL.papel, salta: M.queCarne },
];
const iconoDe = (g: Grupo, orden: number): IdIcono => {
  if (g.id === "petroleo") return "barril";
  if (g.id === "autos") return "camioneta";
  if (g.id === "carne") return "vaca";
  return orden < SOJA.harina ? "harina" : orden < SOJA.harina + SOJA.aceite ? "aceite" : "poroto";
};
// la soja llega en porotos, y con su palabra cada contenedor muestra en qué se vende: harina o aceite
const cambiaSoja = (orden: number) => (orden < SOJA.harina ? M.harina : orden < SOJA.harina + SOJA.aceite ? M.aceite : Infinity) - 2 + (orden % 10) * 0.6;

// Un contenedor de frente, cerrado, con el centro en (0, 0): dos puertas y sus barras
const Cerrado: React.FC<{ w: number; h: number; color: string; trazo?: number }> = ({ w, h, color, trazo = 4 }) => (
  <g stroke={REEL.tinta} strokeWidth={trazo}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={color} />
    <path d={`M0 ${-h / 2} V${h / 2} M${-w * 0.2} ${-h * 0.38} V${h * 0.38} M${w * 0.2} ${-h * 0.38} V${h * 0.38}`} strokeWidth={trazo * 0.7} fill="none" />
    <path d={`M${-w * 0.28} ${h * 0.1} H${-w * 0.12} M${w * 0.12} ${h * 0.1} H${w * 0.28}`} strokeWidth={trazo * 1.1} fill="none" />
  </g>
);
const GRISES = [REEL.grisMedio, REEL.grisSuave];
const Contenedor: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const { x, y } = lugar(i);
  const g = GRUPOS.find((q) => i >= q.desde && i < q.hasta);
  const orden = g ? i - g.desde : 0;
  // el primero de la carne es el que llega de la escena de la pregunta
  if (g?.id === "carne" && orden === 0 && f < M.carneN + 11 && f >= M.carne + 2) return null;
  // saltan de a uno cuando se dice qué es cada uno
  const ola = f - (CORTE + 8 + (i % 10) * 1.2 + Math.floor(i / 10) * 1.6);
  const salto = ola > 0 && ola < 9 ? Math.sin((ola / 9) * Math.PI) * 9 : 0;
  const giro = g ? tramo(f, g.pinta + (orden / (g.hasta - g.desde)) * (PINTA - 6), 7, suave) : 0;
  const cambia = g?.id === "soja" ? cambiaSoja(orden) : -Infinity;
  const enPoroto = f < cambia;
  const abre = enPoroto || cambia === -Infinity ? 1 : tramo(f, cambia, 6, golpe);
  // con su palabra en la conclusión, cada grupo crece y vuelve
  const late = g?.salta ? 1 + 0.2 * Math.sin(interpolate(f, [g.salta, g.salta + 12], [0, Math.PI], clamp)) : 1;
  return (
    <g transform={`translate(${x} ${y - salto}) scale(${Math.max(0.02, Math.abs(1 - 2 * giro)) * late} ${late})`}>
      {g && giro >= 0.5 ? (
        <>
          <rect x={-CELDA.w / 2} y={-CELDA.h / 2} width={CELDA.w} height={CELDA.h} fill={g.color} stroke={REEL.tinta} strokeWidth={4} />
          {abre > 0 ? <Icono id={enPoroto ? "poroto" : iconoDe(g, orden)} x={0} y={0} lado={56 * abre} /> : null}
        </>
      ) : (
        <Cerrado w={CELDA.w} h={CELDA.h} color={GRISES[(i + Math.floor(i / 10)) % 2]} />
      )}
    </g>
  );
};

const Buque: React.FC<{ f: number; t: number; baja: number }> = ({ f, t, baja }) => {
  const y = PARED.abajo;
  return (
    <g transform={`translate(0 ${baja + 5 * Math.sin(t * 1.5)}) rotate(${0.45 * Math.sin(t * 1.1)} ${CX} ${y + 200})`}>
      {/* el casco, de proa */}
      <path d={`M${CX - 412} ${y + 6} H${CX + 412} Q${CX + 396} ${y + 120} ${CX + 290} ${y + 330} H${CX - 290} Q${CX - 396} ${y + 120} ${CX - 412} ${y + 6} Z`} fill={REEL.tinta} stroke={REEL.tinta} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${CX - 407} ${y + 38} H${CX + 407} L${CX + 400} ${y + 62} H${CX - 400} Z`} fill={REEL.sol} />
      <path d={`M${CX} ${y + 66} V${y + 330}`} stroke={REEL.grafito} strokeWidth={7} />
      {[-1, 1].map((l) => (
        <path key={l} transform={`translate(${CX + l * 210} ${y + 96})`} d="M0 -14 V30 M-20 10 Q-18 32 0 32 Q18 32 20 10 M-11 -3 H11" fill="none" stroke={REEL.grisSuave} strokeWidth={7} strokeLinecap="round" />
      ))}
      {Array.from({ length: CONTENEDORES }, (_, i) => (
        <Contenedor key={i} i={i} f={f} />
      ))}
    </g>
  );
};
// Una ola de borde a borde que se corre sin cortarse
const ola = (y: number, alto: number, largo: number, corre: number) => {
  const x0 = -largo + (((corre % largo) + largo) % largo) - largo;
  let d = `M${x0} ${y}`;
  for (let x = x0; x < 1080 + largo; x += largo) d += ` q${largo / 4} ${-alto} ${largo / 2} 0 t${largo / 2} 0`;
  return `${d} V1940 H${x0} Z`;
};
const Agua: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={REEL.tinta} strokeWidth={6}>
    <path d={ola(1492, 34, 260, t * 26)} fill={REEL.papel} />
    <path d={ola(1530, 28, 320, -t * 34)} fill={REEL.celesteSuave} />
  </g>
);

// ─── Lo que va arriba: el producto, su cifra y su dibujo ────────────────────────────────────────────────────────
const Producto: React.FC<{
  f: number;
  desde: number;
  cifra: number;
  hasta: number;
  n: number;
  nombre: string;
  icono: IdIcono;
  cambios?: { icono: IdIcono; desde: number }[];
  color?: string;
}> = ({ f, desde, cifra, hasta, n, nombre, icono, cambios = [], color = REEL.tinta }) => {
  const { u, izq, ancho } = useReel();
  if (f < desde - 4 || f >= hasta - 2) return null;
  const cuenta = Math.round(entre(0, n, tramo(f, cifra - 2, PINTA - 2, suave)));
  const ico = [...cambios].reverse().find((c) => f >= c.desde - 2) ?? { icono, desde };
  return (
    <>
      <div style={{ position: "absolute", left: izq, top: 330 * u, width: ancho }}>
        <Entra f={f} desde={desde - 3} duracion={8} sube={18 * u}>
          <div style={{ ...letra(58 * u, 850, 76), color, lineHeight: 1, whiteSpace: "nowrap" }}>{nombre}</div>
        </Entra>
        {f >= cifra - 2 ? (
          <div style={{ ...letra(270 * u, 1000, 72), color, lineHeight: 0.92, letterSpacing: "-0.02em", whiteSpace: "nowrap", marginTop: 12 * u, scale: String(entre(0.6, 1, tramo(f, cifra - 2, 10, golpe))), transformOrigin: "0% 70%" }}>{pct(cuenta)}</div>
        ) : null}
      </div>
      <Lienzo>
        <Icono id={ico.icono} x={764} y={536} lado={256 * tramo(f, ico.desde - 2, 9, golpe)} opacidad={tramo(f, ico.desde - 2, 3)} />
      </Lienzo>
    </>
  );
};

// Los fondos: cada color entra de costado, detrás del buque, que sigue en su lugar
const FONDOS = [
  { desde: CORTE, color: REEL.azul },
  { desde: M.soja - 6, color: REEL.celeste },
  { desde: M.petroleo - 6, color: REEL.sol },
  { desde: M.autos - 6, color: REEL.celesteSuave },
  { desde: M.carne - 6, color: REEL.azul },
  { desde: M.entonces - 6, color: REEL.celeste },
];
const Fondos: React.FC<{ f: number }> = ({ f }) => (
  <>
    {FONDOS.map((q, i) => {
      const k = i ? tramo(f, q.desde, 9, suave) : 1;
      const tapado = i + 1 < FONDOS.length && f >= FONDOS[i + 1].desde + 9;
      return k > 0 && !tapado ? <AbsoluteFill key={i} style={{ backgroundColor: q.color, clipPath: `inset(0 0 0 ${(1 - k) * 100}%)` }} /> : null;
    })}
    <Trama />
  </>
);

// El nombre de cada parte, encima de sus contenedores
const Rotulo: React.FC<{ f: number; desde: number; x: number; y: number; children: React.ReactNode }> = ({ f, desde, x, y, children }) => {
  const { u } = useReel();
  return (
    <div style={{ position: "absolute", left: x * u, top: y * u, translate: "-50% -50%" }}>
      <Entra f={f} desde={desde} duracion={8} sube={10 * u} origen="50% 50%" conGolpe>
        <div style={{ ...letra(33 * u, 850, 84), backgroundColor: REEL.papel, border: `${4 * u}px solid ${REEL.tinta}`, borderRadius: 12 * u, padding: `${3 * u}px ${14 * u}px`, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.08 }}>{children}</div>
      </Entra>
    </div>
  );
};

// El contenedor frigorífico de la pregunta: solo, cerrado y enorme. Con la respuesta se achica hasta su lugar del buque
const FRIO = { w: 520, h: 470, y: 1090 };
const Frigorifico: React.FC<{ f: number }> = ({ f }) => {
  if (f < M.carne || f >= M.carneN + 11) return null;
  const entra = tramo(f, M.carne, 10, golpe);
  const vuelve = tramo(f, M.carneN - 1, 12, suave);
  const destino = lugar(G3);
  const tiembla = f > M.famosa && f < M.carneN ? 4 * Math.sin(f * 1.7) * interpolate(f, [M.famosa, M.carneN], [0.2, 1], clamp) : 0;
  const { w, h } = FRIO;
  return (
    <g transform={`translate(${entre(CX, destino.x, vuelve) + tiembla} ${entre(FRIO.y, destino.y, vuelve)}) scale(${entra * entre(1, CELDA.w / w, vuelve)} ${entra * entre(1, CELDA.h / h, vuelve)})`}>
      <rect x={-w / 2 + 14} y={-h / 2 + 16} width={w} height={h} fill={REEL.tinta} opacity={0.22 * (1 - vuelve)} />
      <Cerrado w={w} h={h} color={REEL.papel} trazo={11} />
      {/* el equipo de frío, arriba */}
      <rect x={-w / 2} y={-h / 2} width={w} height={84} fill={REEL.celesteSuave} stroke={REEL.tinta} strokeWidth={11} />
      {[-160, -80, 0, 80, 160].map((x) => (
        <path key={x} d={`M${x - 24} ${-h / 2 + 42} H${x + 24}`} stroke={REEL.tinta} strokeWidth={9} strokeLinecap="round" />
      ))}
      <g opacity={1 - vuelve}>
        <circle cx={0} cy={50} r={134} fill={REEL.sol} stroke={REEL.tinta} strokeWidth={11} />
        <text x={0} y={130} textAnchor="middle" style={{ ...letra(230, 1000, 80), fill: REEL.tinta }}>
          ?
        </text>
      </g>
    </g>
  );
};

const RENGLONES = [{ texto: "¿Qué vendemos" }, { texto: "los argentinos" }, { texto: "al mundo?", resalte: true }];
if (RENGLONES.map((x) => x.texto).join(" ") !== guion.titulo) throw new Error("La portada no dice el título del guion");
// La conclusión, palabra por palabra con la voz
const RESALTA = new Set(["más", "vehículos", "que", "carne"]);
const TITULO_FIN = guion.conclusion.split(" ").map((texto) => {
  const limpio = texto.toLowerCase().replace(/[,.]/g, "");
  return { texto, desde: cue("significa", limpio) - 2, resalte: RESALTA.has(limpio) };
});

const Escena: React.FC = () => {
  const { f, frame, t, u, izq, ancho } = useReel();
  const tinta = f < M.soja - 2 || (f >= M.carne - 2 && f < M.entonces - 2) ? REEL.papel : REEL.tinta;
  // el buque llega en la portada, se va para dejar sola a la carne y vuelve con la respuesta
  const llega = (1 - tramo(f, -10, 34)) * 210;
  const seVa = tramo(f, M.carne - 6, 10, suave) * (1 - tramo(f, M.carneN - 4, 10, suave));
  return (
    <AbsoluteFill style={{ backgroundColor: REEL.azul }}>
      <Fondos f={f} />
      <Lienzo>
        <Buque f={f} t={t} baja={llega + seVa * 980} />
        <Frigorifico f={f} />
        <Agua t={t} />
      </Lienzo>

      {frame < CORTE ? <TituloPortada renglones={RENGLONES} tamano={114} /> : null}
      {f >= CORTE && f < M.soja - 4 ? (
        <div style={{ position: "absolute", left: izq, top: 330 * u, width: ancho }}>
          <Entra f={f} desde={CORTE} duracion={8} sube={18 * u}>
            <div style={{ ...letra(94 * u, 900, 76), color: REEL.papel, lineHeight: 1 }}>
              {n0(CONTENEDORES)} contenedores:
              <br />
              todo lo exportado
              <br />
              en {datos.anio}
            </div>
          </Entra>
          <Entra f={f} desde={M.plata - 14} duracion={8} sube={14 * u}>
            <div style={{ ...letra(48 * u, 750, 90), color: REEL.papel, marginTop: 14 * u }}>Cada uno es {pct(100 / CONTENEDORES)} del valor</div>
          </Entra>
        </div>
      ) : null}
      {f >= M.soja - 4 ? (
        <Sobrelinea f={f} desde={M.soja - 4} color={tinta}>
          Del valor exportado en {datos.anio}
        </Sobrelinea>
      ) : null}
      <Producto f={f} desde={M.soja} cifra={M.sojaN} hasta={M.petroleo} n={SOJA.n} nombre="Soja, sobre todo harina y aceite" icono="soja" cambios={[{ icono: "harina", desde: M.harina }, { icono: "aceite", desde: M.aceite }]} />
      <Producto f={f} desde={M.petroleo} cifra={M.petroleoN} hasta={M.autos} n={PETROLEO.n} nombre="Petróleo, gas y derivados" icono="barril" />
      <Producto f={f} desde={M.autos} cifra={M.autosN} hasta={M.carne} n={AUTOS.n} nombre="Autos, camionetas y autopartes" icono="camioneta" />
      <Producto f={f} desde={M.famosa} cifra={M.carneN} hasta={M.entonces} n={CARNE.n} nombre="Carne vacuna" icono="vaca" color={REEL.papel} />

      {f >= M.entonces - 2 ? <TituloConVoz f={f} palabras={TITULO_FIN} tamano={72} /> : null}
      {f >= M.entonces ? (
        <>
          <Rotulo f={f} desde={M.entonces + 2} x={CX} y={PARED.abajo - CELDA.h}>
            Soja, {pct(SOJA.n)}
          </Rotulo>
          <Rotulo f={f} desde={M.entonces + 5} x={CX - 130} y={PARED.abajo - CELDA.h * 3.5}>
            Petróleo y gas, {pct(PETROLEO.n)}
          </Rotulo>
          <Rotulo f={f} desde={M.entonces + 8} x={CX + 110} y={PARED.abajo - CELDA.h * 4.5}>
            Vehículos, {pct(AUTOS.n)}
          </Rotulo>
          <Rotulo f={f} desde={M.entonces + 11} x={CX - 190} y={PARED.abajo - CELDA.h * 5.5}>
            Carne, {pct(CARNE.n)}
          </Rotulo>
          <Rotulo f={f} desde={M.entonces + 14} x={CX} y={PARED.abajo - CELDA.h * 8}>
            Los otros {datos.resto}: maíz, oro y plata, trigo,
            <br />
            girasol, pescado y todo lo demás
          </Rotulo>
        </>
      ) : null}
      <Firma color={tinta} />
      {f >= CORTE ? <Fuente f={f} desde={CORTE + 4} texto={datos.fuente} /> : null}
      <Hoja frame={frame} f={f} desde={CORTE_CIERRE} hasta={Infinity}>
        <Panel color={REEL.sol} />
        <Trama />
        <CierrePregunta
          estilo="marcador"
          f={f}
          desde={CORTE_CIERRE + 3}
          antes="La carne vacuna es la sexta: antes están también el maíz, y el oro y la plata."
          pregunta={fraseDe("comentarios")}
          leemos={M.leemos}
          pedido="Te leemos en los comentarios"
          tamano={132}
        />
        <Firma color={REEL.tinta} />
      </Hoja>
      <CierreReel desde={OUTRO} />
    </AbsoluteFill>
  );
};

const EFECTOS: Efecto[] = [
  camara(CORTE),
  ...Array.from({ length: 5 }, (_, i) => tic(CORTE + 8 + i * 5, 0.12)),
  ...GRUPOS.flatMap((g) => [camara(g.entra - 6, 0.2), ...Array.from({ length: 4 }, (_, i) => tic(g.pinta + i * 3, 0.14)), dato(g.pinta + PINTA - 2, 0.34)]),
  tic(M.harina, 0.2),
  tic(M.aceite, 0.2),
  dato(M.carne + 5, 0.24),
  camara(M.entonces - 6),
  tic(M.vehiculos, 0.26),
  tic(M.queCarne, 0.26),
  tic(M.masSoja, 0.26),
  camara(CORTE_CIERRE),
  dato(CORTE_CIERRE + 6, 0.25),
];

// marcas: la lee la inspección por hoja de contacto, el video no la usa
export const ReelExportaciones: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => (
  <AbsoluteFill>
    <Escena />
    <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
  </AbsoluteFill>
);
