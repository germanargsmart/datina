// "¿Cuánto cobra un maestro de primaria en la Argentina?" con el formato de NatalidadCompleto (pedido del autor del 24 de
// diciembre de 2026, sobre la quinta versión en collage: "me gusta", pero el título que se pegaba con el mapa, la letra y
// el color no estaban "al estándar de nuestros videos"). La misma voz y el mismo texto, sobre el papel con cuadrícula,
// la pregunta en Playfair con su fuente debajo, el mapa gris con el degradé del sol, los rótulos con su caja y las
// cifras en Anton:
// 1. El país: la pregunta, el país de una sola pieza y, al costado, el promedio del país.
// 2. Las provincias: el país se divide en sus 24 con "provincia", se pinta con el sueldo de cada una y entran la que
//    más paga (con su pago extraordinario aparte) y la que menos.
// 3. Lo que rinde (corte): la canasta básica de la Patagonia y del Noreste, y cuántas canastas compra cada sueldo.
// 4. El tiempo (corte): el sueldo del país descontada la inflación desde 2003, con hace 20 años y el mejor momento.
// 5. El último año (corte): el mapa otra vez, con las provincias donde el sueldo le ganó a la inflación, la conclusión,
//    la pregunta para los comentarios con el sueldo de cada provincia, y el cierre con el sol.
// La voz manda: el texto lo escribe scripts/guion-voz-docentes.mjs con los datos del sitio y cada parte entra con su
// palabra. Ninguna cifra escrita a mano: salen de src/datos/docentes-voz.json (pantalla) con src/estilo/textos.ts.
// Vertical 1080x1920, 30 cuadros por segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import vozFrases from "../../datos/docentes-frases.json"; // la voz elegida: node scripts/usar-voz.mjs docentes grave-femenina
import guion from "../../datos/docentes-voz.json";
import { Cuadricula, Papel, PAPEL } from "../../estilo/papel";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina, pesos } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { pct, variacion } from "../../estilo/textos";
import { crearVoz, cuadro, efectos, mesTexto, Sonido } from "../collage/piezas";
import { ANTON, COURIER, FANTASMA, GRIS, TINTA } from "../natalidad40/piezas";
import { geo, zona } from "../lugares/Bocetos";
import { enDegrade, GRIS_MAPA, MapaGris } from "../lugares/mapas";
import { Bajada, barraQueCrece, clamp, EncabezadoAnimado, entradaRotulo, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";

const G = guion.pantalla;
const PROV = G.provincias;
const MES = G.mes;
const VOZ = crearVoz(vozFrases, guion.frases);
const { v, pal, marca } = VOZ;
const texto = (id: string) => {
  const f = guion.frases.find((x) => x.id === id);
  if (!f) throw new Error(`El guion no tiene la frase ${id}`);
  return f.texto;
};
const primera = (s: string) => s.split(" ")[0];
// el sueldo de cada provincia sin los pagos extraordinarios, como lo dice la voz de la que más paga
const FILAS: Fila[] = PROV.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.valor - p.extra }));
const ORDEN = [...FILAS].sort((a, b) => b.valor - a.valor);
const ALTA = ORDEN[0];
const BAJA = ORDEN[ORDEN.length - 1];
const EXTRA_ALTA = PROV.find((p) => p.codigo === ALTA.codigo)?.extra ?? 0;
// lo que dice la voz tiene que ser lo que muestra la pantalla
if (!texto("primera").includes(ALTA.nombre) || !texto("ultima").includes(BAJA.nombre)) throw new Error("La que más paga o la que menos ya no son las de la voz: node scripts/guion-voz-docentes.mjs");
if (Math.round(ALTA.valor) !== Math.round(G.base)) throw new Error("El sueldo de la que más paga sin el pago extraordinario no es el de la voz");
if (!(EXTRA_ALTA > 0)) throw new Error(`${ALTA.nombre} ya no tiene pago extraordinario: la voz dice "sin contar un pago extraordinario"`);
const GANAN = new Set(PROV.filter((p) => p.varReal > 0).map((p) => p.codigo));
if (GANAN.size !== G.suben) throw new Error("Las provincias que le ganaron a la inflación no son las que cuenta la voz");
const MENOR = Math.min(...FILAS.map((p) => p.valor));
const MAYOR = Math.max(...FILAS.map((p) => p.valor));
const enSueldo = (c: string) => enDegrade(((FILAS.find((p) => p.codigo === c)?.valor ?? MENOR) - MENOR) / (MAYOR - MENOR));
const ROTULOS = [ALTA.codigo, BAJA.codigo];
// la referencia del sueldo va debajo del rótulo de la que más paga (Neuquén cae a la altura de siempre, 0,52 H)
const ALTURA_REFERENCIA = 0.7;
// "Antes" y lo más bajo en el gris del mapa, "ahora" y lo más alto en el tono más oscuro del degradé, como NatalidadCompleto
const BAJO = GRIS_MAPA;
const ALTO = enDegrade(1);

// ---------- los tiempos, en segundos: cada frase en su lugar y cada parte con su palabra
// cuándo dice la voz `palabra` de la frase `id` (ya puesta con v)
const w = (id: string, palabra: string, n = 1) => VOZ.en[id] + pal(id, palabra, n);
// el momento de cada palabra de una frase, para que la pregunta entre con la voz
const palabras = (id: string) => texto(id).split(/\s+/).map((_, k) => VOZ.en[id] + marca(id, k));
const ROTULO = 34 / 30; // lo que tarda un rótulo en quedar entero (DURACION_ROTULO)
const LEE = 1.2; // cada rótulo se ve entero 1,2 s antes de su corte
const ANIO_MEJOR = G.mejor.periodo.slice(0, 4);
const ANIO_HACE = G.hace.periodo.slice(0, 4);
const T = (() => {
  let fin = v("pregunta", 0.2);
  const enPromedio = fin + 0.3;
  fin = v("promedio", enPromedio);
  const cifraPais = w("promedio", "1.400.000");
  const brutos = w("promedio", "brutos");
  const antiguedad = w("promedio", "10");
  // 2. las provincias
  const provincias = Math.max(fin + 0.4, cifraPais + 0.6 + LEE);
  const enDepende = provincias + 0.55;
  fin = v("depende", enDepende);
  const bordes = w("depende", "provincia");
  const color = w("depende", "diferencias");
  const leyenda = color + 0.6;
  const enPrimera = Math.max(fin + 0.3, leyenda + 1.3);
  fin = v("primera", enPrimera);
  const alta = w("primera", primera(ALTA.nombre)) - 0.2;
  const sinEl = w("primera", "sin");
  const enUltima = Math.max(fin + 0.35, sinEl + 1.0);
  fin = v("ultima", enUltima);
  const baja = w("ultima", primera(BAJA.nombre)) - 0.2;
  // 3. lo que rinde
  const rinde0 = Math.max(fin + 0.5, baja + ROTULO + LEE);
  const enCosto = rinde0 + 0.35;
  fin = v("costo", enCosto);
  const canasta = enCosto;
  const filaTop = w("costo", "patagónica") - 0.1;
  const filaBajo = w("costo", G.canasta.bajo.region) - 0.1;
  const caro = w("costo", pct(G.canasta.caro)) - 0.5;
  const enRinde = fin + 0.35;
  fin = v("rinde", enRinde);
  const sueldos = w("rinde", "sueldo") - 0.1;
  const rinde = w("rinde", pct(G.canasta.rinde)) - 0.5;
  // 4. el tiempo
  const tiempo0 = Math.max(fin + 0.5, rinde + ROTULO + LEE);
  const enAntes = tiempo0 + 0.15;
  fin = v("antes", enAntes);
  const enTiempo = fin + 0.3;
  fin = v("tiempo", enTiempo);
  const linea = enTiempo;
  const hoy = w("tiempo", "ganan") - 0.1;
  const vsHace = w("tiempo", pct(Math.abs(G.vsHace))) - 0.5;
  const enMejor = fin + 0.25;
  fin = v("mejor", enMejor);
  const mejor = w("mejor", ANIO_MEJOR) - 0.1;
  const vsMejor = w("mejor", pct(Math.abs(G.vsMejor))) - 0.5;
  // 5. el último año, la conclusión, la pregunta para los comentarios y el cierre
  const anio0 = Math.max(fin + 0.5, vsMejor + ROTULO + LEE);
  const enAnio = anio0 + 0.5;
  fin = v("anio", enAnio);
  const pinta = w("anio", "superó") - 0.1;
  const cuantas = w("anio", `${G.suben}`) - 0.5;
  const enEntonces = Math.max(fin + 0.45, cuantas + ROTULO + 0.6);
  fin = v("entonces", enEntonces);
  const enComentarios = fin + 0.55;
  fin = v("comentarios", enComentarios);
  const enLeemos = fin + 0.15;
  fin = v("leemos", enLeemos);
  const enSitio = fin + 0.25;
  fin = v("datina", enSitio);
  return {
    cifraPais, brutos, antiguedad, provincias, bordes, color, leyenda, alta, sinEl, baja,
    rinde0, canasta, filaTop, filaBajo, caro, sueldos, rinde, tiempo0, linea, hoy, vsHace, mejor, vsMejor,
    anio0, pinta, cuantas, enEntonces, enComentarios, enLeemos, enSitio,
    // la frase final del Himno entra debajo de la última frase y el sol cierra cuando empieza (como la quinta versión)
    himno: fin - 3.2,
    fin: fin + 0.3,
  };
})();
// en cuadros
const C = Object.fromEntries(Object.entries(T).map(([k, s]) => [k, cuadro(s)])) as Record<keyof typeof T, number>;
const PALABRAS = {
  pregunta: palabras("pregunta").map(cuadro),
  antes: palabras("antes").map(cuadro),
  entonces: palabras("entonces").map(cuadro),
  comentarios: palabras("comentarios").map(cuadro),
};
const VELOCIDAD_CIERRE = 1.5;
export const DURACION_DOCENTES_MAPA = Math.max(C.fin, C.enSitio + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE)) + 6;
export const marcasDocentesMapa = { escenas: [0, C.provincias, C.alta, C.rinde0, C.tiempo0, C.anio0, C.enEntonces, C.enComentarios], cierre: C.enSitio };

// ---------- las preguntas y las fuentes de cada parte
const PREGUNTAS = {
  provincias: "¿En qué provincia cobra más un maestro?",
  rinde: "¿Cuánto rinde el sueldo en cada lugar?",
  anio: "¿Dónde le ganó el sueldo a la inflación?",
};
const DOCENTE = "Maestro de grado, jornada simple, 10 años de antigüedad";
const FUENTES = {
  pais: `Sueldo bruto por mes, promedio del país, ${MES}. ${DOCENTE}. Fuente: CGECSE, Secretaría de Educación`,
  provincias: `Sueldo bruto por mes sin pagos extraordinarios, ${MES}. ${DOCENTE}. Fuente: CGECSE, Secretaría de Educación`,
  rinde: `Canasta básica total por adulto equivalente, ${mesTexto(G.canasta.periodo)}. Sueldo sin pagos extraordinarios, ${MES}. Fuentes: INDEC y CGECSE, Secretaría de Educación`,
  tiempo: `Sueldo bruto del país descontada la inflación, en pesos de ${MES}. ${DOCENTE}. Fuente: ${G.fuenteSerie}`,
  anio: `Sueldo bruto descontada la inflación, ${G.anterior} a ${MES}. ${DOCENTE}. Fuentes: CGECSE e INDEC`,
};

// ---------- piezas de este video

// "Asentamiento después de un corte (C)": lo nuevo sube 0,03 H y aparece en 15 cuadros, ease-out
const Asienta: React.FC<{ f: number; desde: number; children: React.ReactNode }> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 15, Easing.out(Easing.cubic));
  return <AbsoluteFill style={k < 1 ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` } : undefined}>{children}</AbsoluteFill>;
};

// Las letras de los cuadros, como el detalle del país de NatalidadCompleto (el autor pidió el 13/12/2026 que los
// rótulos de un cuadro no bajen de unos 0,033 L)
const LETRA = { nombre: 0.036, unidad: 0.026, fila: 0.034, cifra: 0.063, caja: 1.4 };

// Una cifra en su caja de sol, que se barre como la de los rótulos del mapa (como en NatalidadCompleto)
const CifraEnCaja: React.FC<{ L: number; t0: number; f: number; nombre?: React.ReactNode; renglones?: number; cifra: string; escala?: number }> = ({
  L,
  t0,
  f,
  nombre,
  renglones = 1,
  cifra,
  escala = LETRA.caja,
}) => {
  const e = entradaRotulo(f, t0);
  return (
    <div>
      {nombre ? (
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L * escala, lineHeight: 1.15, color: TINTA, clipPath: e.nombre < 1 ? "inset(0 -20% 0 -20%)" : undefined }}>
          <span style={{ position: "relative", top: `${(1 - e.nombre) * 1.3 * renglones}em`, opacity: e.nombre > 0 ? 1 : 0 }}>{nombre}</span>
        </div>
      ) : null}
      <div
        style={{
          fontFamily: ANTON,
          fontSize: 0.05 * L * escala,
          lineHeight: 1.05,
          color: TINTA,
          background: DATINA.sol,
          padding: `0 ${0.008 * L}px`,
          display: "inline-block",
          marginTop: 0.003 * L,
          whiteSpace: "nowrap",
          clipPath: e.caja < 1 ? `inset(0 ${(1 - Math.max(0, e.caja)) * 100}% 0 0)` : undefined,
        }}
      >
        <span style={{ opacity: e.texto }}>{cifra}</span>
      </div>
    </div>
  );
};
// la caja se barre desde t0 + 16 (18 cuadros): cajaEn(c) la hace empezar a barrerse en el cuadro c, que va medio segundo
// antes de que la voz diga la cifra, para que esté entera cuando la dice
const cajaEn = (barrido: number) => barrido - 16;

// Una fila de un cuadro: el nombre, la barra que crece y su cifra (como DetalleAnios, con las letras más grandes)
const FilaBarra: React.FC<{ f: number; desde: number; nombre: string; ancho: number; largo: number; color: string; cifra?: string }> = ({ f, desde, nombre, ancho, largo, color, cifra }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const L = Math.min(W, H);
  const barra = barraQueCrece(f, desde, fps);
  const sube = tramo(f, desde + 8, 5, Easing.out(Easing.cubic));
  return (
    <div style={{ marginTop: 0.012 * H, opacity: f < desde ? 0 : interpolate(f, [desde, desde + 3], [0.4, 1], clamp) }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", width: ancho }}>
        <div style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA.fila * L, color: TINTA }}>{nombre}</div>
        {cifra ? (
          <div style={{ fontFamily: ANTON, fontSize: 0.052 * L, lineHeight: 1.05, color: TINTA, opacity: sube, translate: sube < 1 ? `0px ${(1 - sube) * 0.01 * H}px` : undefined }}>{cifra}</div>
        ) : null}
      </div>
      <div style={{ width: largo * barra, height: 0.018 * H, marginTop: 0.004 * H, background: color }} />
    </div>
  );
};

// 1. El promedio del país, en el lugar de la referencia del mapa (que todavía no está): se va cuando cambia la pregunta
const DetallePais: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris(ROTULOS);
  const sale = tramo(f, C.provincias, 12, Easing.inOut(Easing.quad));
  if (sale >= 1) return null;
  const y = 0.47 * H;
  return (
    <div style={{ position: "absolute", left: referencia.x, top: y, width: W - z.right - referencia.x, opacity: 1 - sale }}>
      <Bajada f={f} desde={C.cifraPais - 14} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA.nombre * L, lineHeight: 1.2, color: TINTA }}>
        Argentina
      </Bajada>
      <Bajada f={f} desde={C.cifraPais - 11} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA.unidad * L, lineHeight: 1.25, color: GRIS }}>
        promedio del país
      </Bajada>
      <div style={{ marginTop: 0.014 * L }}>
        <CifraEnCaja L={L} f={f} t0={cajaEn(C.cifraPais - 12)} cifra={pesos(G.pais)} escala={1.25} />
      </div>
      <Bajada f={f} desde={C.brutos} L={L} H={H} style={{ marginTop: 0.012 * L, fontFamily: COURIER, fontWeight: 700, fontSize: LETRA.unidad * L, lineHeight: 1.3, color: TINTA }}>
        brutos por mes
      </Bajada>
      <Bajada f={f} desde={C.antiguedad} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA.unidad * L, lineHeight: 1.3, color: GRIS }}>
        con 10 años de antigüedad, {MES}
      </Bajada>
    </div>
  );
};

// 3. Lo que rinde: la canasta básica de las dos regiones y, con la misma barra, cuántas canastas compra cada sueldo
const CANASTAS = {
  alta: ALTA.valor / G.canasta.top.cbt,
  baja: BAJA.valor / G.canasta.bajo.cbt,
};
if (Math.round((CANASTAS.alta / CANASTAS.baja - 1) * 100) !== G.canasta.rinde) throw new Error("Lo que compra cada sueldo no da lo que dice la voz");
const EscenaRinde: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const ancho = W - z.left - z.right;
  const filas = 0.6 * ancho; // las filas a la izquierda, la caja a la derecha
  const barra = 0.62 * filas;
  const mayorCanasta = Math.max(G.canasta.top.cbt, G.canasta.bajo.cbt);
  const bloques = [
    {
      top: 0.36 * H,
      titulo: "Canasta básica total por adulto",
      unidad: `la línea de pobreza, ${mesTexto(G.canasta.periodo)}`,
      desde: C.canasta,
      filas: [
        { desde: C.filaTop, nombre: G.canasta.top.region, valor: G.canasta.top.cbt / mayorCanasta, color: ALTO, cifra: pesos(G.canasta.top.cbt) },
        { desde: C.filaBajo, nombre: G.canasta.bajo.region, valor: G.canasta.bajo.cbt / mayorCanasta, color: BAJO, cifra: pesos(G.canasta.bajo.cbt) },
      ],
      caja: { t0: cajaEn(C.caro), nombre: `Más cara en la ${G.canasta.top.region}`, cifra: variacion(G.canasta.caro) },
    },
    {
      top: 0.585 * H,
      titulo: "Canastas que compra el sueldo",
      unidad: `el de un maestro, ${MES}`,
      desde: C.sueldos,
      filas: [
        { desde: C.sueldos + 6, nombre: ALTA.nombre, valor: 1, color: ALTO, cifra: undefined },
        { desde: C.sueldos + 12, nombre: BAJA.nombre, valor: CANASTAS.baja / CANASTAS.alta, color: BAJO, cifra: undefined },
      ],
      caja: { t0: cajaEn(C.rinde), nombre: `Cuánto más compra en ${ALTA.nombre}`, cifra: variacion(G.canasta.rinde) },
    },
  ];
  return (
    <AbsoluteFill>
      {bloques.map((b) => (
        <div key={b.titulo} style={{ position: "absolute", left: z.left, top: b.top, width: ancho }}>
          <Bajada f={f} desde={b.desde} L={L} H={H} style={{ fontFamily: COURIER, fontWeight: 700, fontSize: LETRA.nombre * L, lineHeight: 1.2, color: TINTA }}>
            {b.titulo}
          </Bajada>
          <Bajada f={f} desde={b.desde + 3} L={L} H={H} style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: LETRA.unidad * L, lineHeight: 1.25, color: GRIS }}>
            {b.unidad}
          </Bajada>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ width: filas }}>
              {b.filas.map((r) => (
                <FilaBarra key={r.nombre} f={f} desde={r.desde} nombre={r.nombre} ancho={filas} largo={barra * r.valor} color={r.color} cifra={r.cifra} />
              ))}
            </div>
            <div style={{ width: ancho - filas - 0.04 * W }}>
              <CifraEnCaja L={L} f={f} t0={b.caja.t0} nombre={b.caja.nombre} renglones={3} cifra={b.caja.cifra} />
            </div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// 4. El tiempo: el sueldo del país descontada la inflación, de 2003 a hoy. La línea se dibuja con "No." en 40 cuadros
// (Easing.inOut(Easing.quad), como las de NatalidadCompleto), y con cada cifra de la voz una línea punteada va del año
// con que se compara hasta hoy, y su caja entra al costado
const SERIE = G.serie;
const ULT = SERIE[SERIE.length - 1];
const buscar = (iso: string) => {
  const s = SERIE.find((x) => x.periodo === iso);
  if (!s) throw new Error(`La serie no tiene ${iso}`);
  return s;
};
const HACE = buscar(G.hace.periodo);
const MEJOR = buscar(G.mejor.periodo);
if (!(G.vsHace < 0 && G.vsMejor < 0)) throw new Error("El sueldo ya no está debajo de hace 20 años o del mejor momento: rehacer la escena del tiempo");
if (pct(Math.abs((ULT.valor / HACE.valor - 1) * 100)) !== pct(Math.abs(G.vsHace)) || pct(Math.abs((ULT.valor / MEJOR.valor - 1) * 100)) !== pct(Math.abs(G.vsMejor))) {
  throw new Error("La serie no da las cifras que dice la voz");
}
const fecha = (iso: string) => +iso.slice(0, 4) + (+iso.slice(5, 7) - 1) / 12;
const X0 = fecha(SERIE[0].periodo);
const X1 = fecha(ULT.periodo);
// con lugar arriba del mejor momento para su rótulo
const TOPE = Math.ceil((Math.max(...SERIE.map((s) => s.valor)) * 1.12) / 5e5) * 5e5;
const DIBUJO = 40;
const EscenaTiempo: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left + 0.19 * W;
  const der = W - z.right - 0.08 * W;
  const arriba = 0.37 * H;
  const abajo = 0.65 * H;
  // debajo del gráfico, los años y las dos cajas con cuánto menos que cada año
  const cajas = abajo + 0.06 * H;
  if (cajas + 0.08 * H > H - z.bottom) throw new Error("El gráfico del tiempo no deja lugar a sus cajas sobre la zona de abajo");
  const x = (iso: string) => izq + ((fecha(iso) - X0) / (X1 - X0)) * (der - izq);
  const y = (valor: number) => abajo - (valor / TOPE) * (abajo - arriba);
  const avance = tramo(f, C.linea, DIBUJO, Easing.inOut(Easing.quad));
  const hasta = X0 + (X1 - X0) * avance;
  const puntos = SERIE.filter((s) => fecha(s.periodo) <= hasta).map((s) => [x(s.periodo), y(s.valor)]);
  const d = puntos.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
  const ejes = tramo(f, C.tiempo0, 10, Easing.out(Easing.quad));
  const marcas = Array.from({ length: Math.round(TOPE / 5e5) + 1 }, (_, i) => i * 5e5);
  const anios = Array.from({ length: Math.floor(X1) - Math.ceil(X0) + 1 }, (_, i) => Math.ceil(X0) + i).filter((a) => a % 5 === 0);
  const fin = tramo(f, C.linea + DIBUJO, 9, Easing.out(Easing.exp));
  // las comparaciones: el punto del año, una línea punteada hasta hoy (lineal, como el subrayado a mano) y su caja
  const comparaciones = [
    // el de hace 20 años va debajo y a la derecha de su punto, donde la línea ya subió
    { s: HACE, anio: ANIO_HACE, desde: C.vsHace, cifra: variacion(G.vsHace), abajo: true },
    { s: MEJOR, anio: ANIO_MEJOR, desde: C.vsMejor, cifra: variacion(G.vsMejor), abajo: false },
  ];
  const yHoy = y(ULT.valor);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", opacity: ejes }}>
        {marcas.map((m) => (
          <line key={m} x1={izq} x2={der} y1={y(m)} y2={y(m)} stroke={FANTASMA} strokeOpacity={m === 0 ? 0.9 : 0.45} strokeWidth={m === 0 ? 0.0022 * L : 0.0012 * L} />
        ))}
      </svg>
      {marcas
        .filter((m) => m > 0)
        .map((m) => (
          <div key={m} style={{ position: "absolute", left: z.left, width: izq - z.left - 0.012 * W, top: y(m), translate: "0 -50%", textAlign: "right", fontFamily: COURIER, fontSize: 0.021 * L, color: GRIS, opacity: ejes }}>
            {pesos(m)}
          </div>
        ))}
      {anios.map((a) => (
        <div key={a} style={{ position: "absolute", left: izq + ((a - X0) / (X1 - X0)) * (der - izq), top: abajo + 0.012 * H, translate: "-50% 0", fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, opacity: ejes }}>
          {a}
        </div>
      ))}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {comparaciones.map((c) => {
          const k = tramo(f, c.desde - 6, 22, (t) => t);
          if (k <= 0) return null;
          const x0 = x(c.s.periodo);
          const x1 = x0 + (der - x0) * k;
          return (
            <g key={c.anio}>
              <line x1={x0} x2={x1} y1={y(c.s.valor)} y2={y(c.s.valor)} stroke={TINTA} strokeWidth={0.0022 * L} strokeDasharray={`${0.008 * L} ${0.008 * L}`} />
              <line x1={der} x2={der} y1={y(c.s.valor)} y2={y(c.s.valor) + (yHoy - y(c.s.valor)) * tramo(f, c.desde + 10, 8, (t) => t)} stroke={TINTA} strokeWidth={0.0022 * L} />
            </g>
          );
        })}
        <path d={d} fill="none" stroke={ALTO} strokeWidth={0.0075 * L} strokeLinejoin="round" strokeLinecap="round" />
        {fin > 0 ? <circle cx={x(ULT.periodo)} cy={yHoy} r={0.011 * L * fin} fill={ALTO} stroke={PAPEL} strokeWidth={0.003 * L} /> : null}
        {comparaciones.map((c) => {
          const k = tramo(f, c.desde - 10, 9, Easing.out(Easing.exp));
          return k > 0 ? <circle key={c.anio} cx={x(c.s.periodo)} cy={y(c.s.valor)} r={0.01 * L * k} fill={TINTA} stroke={PAPEL} strokeWidth={0.003 * L} /> : null;
        })}
      </svg>
      {/* el año de cada comparación, arriba de su punto */}
      {comparaciones.map((c) => (
        <div key={c.anio} style={{ position: "absolute", left: c.abajo ? x(c.s.periodo) + 0.012 * W : x(c.s.periodo), top: c.abajo ? y(c.s.valor) + 0.012 * H : y(c.s.valor) - 0.055 * H, translate: c.abajo ? undefined : "-50% 0" }}>
          <Bajada f={f} desde={c.desde - 8} L={L} H={H} style={{ textAlign: c.abajo ? "left" : "center", fontFamily: COURIER, fontWeight: 700, fontSize: 0.026 * L, lineHeight: 1.15, color: TINTA, whiteSpace: "nowrap" }}>
            {c.anio}
            <div style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 0.036 * L }}>{pesos(c.s.valor)}</div>
          </Bajada>
        </div>
      ))}
      {/* hoy, debajo del final de la línea, como los otros dos años (alineado a la derecha, para no salir de la zona) */}
      <div style={{ position: "absolute", left: x(ULT.periodo) + 0.012 * W, top: yHoy + 0.02 * H, translate: "-100% 0" }}>
        <Bajada f={f} desde={C.hoy} L={L} H={H} style={{ textAlign: "right", fontFamily: COURIER, fontWeight: 700, fontSize: 0.026 * L, lineHeight: 1.15, color: TINTA, whiteSpace: "nowrap" }}>
          {ULT.periodo.slice(0, 4)}
          <div style={{ fontFamily: ANTON, fontWeight: 400, fontSize: 0.036 * L }}>{pesos(ULT.valor)}</div>
        </Bajada>
      </div>
      <div style={{ position: "absolute", left: z.left, top: cajas, width: W - z.left - z.right, display: "flex", gap: 0.08 * W }}>
        {comparaciones.map((c) => (
          <CifraEnCaja key={c.anio} L={L} f={f} t0={cajaEn(c.desde)} nombre={`Hoy, frente a ${c.anio}`} cifra={c.cifra} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 5. El último año y el final: el mismo mapa, ahora con las provincias donde el sueldo le ganó a la inflación en sol y
// las demás en gris, pintadas de norte a sur cuando la voz dice "superó". Con la conclusión se apaga, y con la pregunta
// para los comentarios vuelve con el sueldo de cada provincia.
const MapaFinal: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, camino } = useMapaGris([]);
  // de norte a sur, como se pinta el mapa de las provincias
  const orden = [...geo.features].sort((a, b) => camino.centroid(a)[1] - camino.centroid(b)[1]).map((g) => g.properties.codigo_indec);
  const vuelve = tramo(f, C.enComentarios, 18, Easing.inOut(Easing.quad));
  const apaga = tramo(f, C.enEntonces, 12, (t) => t) * (1 - vuelve);
  const relleno = (c: string) => {
    const i = orden.indexOf(c);
    const k = tramo(f, C.pinta + i * 0.6, 5, Easing.out(Easing.quad));
    const anio = interpolateColors(k, [0, 1], [GRIS_MAPA, GANAN.has(c) ? DATINA.sol : GRIS_MAPA]);
    return vuelve > 0 ? interpolateColors(tramo(f, C.enComentarios + i * 0.6, 6, Easing.out(Easing.quad)), [0, 1], [anio, enSueldo(c)]) : anio;
  };
  return (
    <AbsoluteFill style={{ opacity: 1 - 0.65 * apaga }}>
      <MapaGris W={W} H={H} L={L} camino={camino} resaltadas={new Set()} relleno={relleno} />
    </AbsoluteFill>
  );
};
const DetalleAnio: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris([]);
  const sale = tramo(f, C.enEntonces, 10, Easing.in(Easing.quad));
  if (sale >= 1) return null;
  const muestra = (color: string, texto: string, desde: number) => (
    <Bajada f={f} desde={desde} L={L} H={H} style={{ display: "flex", alignItems: "center", gap: 0.012 * L, fontFamily: COURIER, fontWeight: 700, fontSize: LETRA.unidad * L, lineHeight: 1.5, color: TINTA }}>
      <span style={{ display: "inline-block", width: 0.034 * L, height: 0.022 * L, background: color }} />
      {texto}
    </Bajada>
  );
  return (
    <div style={{ position: "absolute", left: referencia.x, top: 0.45 * H, width: W - z.right - referencia.x, opacity: 1 - sale }}>
      <CifraEnCaja L={L} f={f} t0={cajaEn(C.cuantas)} nombre="Provincias" cifra={`${G.suben} de ${PROV.length}`} />
      <div style={{ marginTop: 0.02 * L }}>
        {muestra(DATINA.sol, "le ganó", C.pinta + 4)}
        {muestra(GRIS_MAPA, "le perdió", C.pinta + 8)}
      </div>
    </div>
  );
};
// La referencia del sueldo, otra vez, con la pregunta para los comentarios
const LeyendaFinal: React.FC<{ f: number }> = ({ f }) => {
  const { W, H, L, z, referencia } = useMapaGris([]);
  const k = tramo(f, C.enComentarios + 10, 10, Easing.out(Easing.cubic));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: referencia.x, top: 0.47 * H, width: W - z.right - referencia.x, opacity: k, fontFamily: COURIER, fontWeight: 700, fontSize: 0.024 * L, color: TINTA, lineHeight: 1.6 }}>
      <div>Sueldo bruto por mes</div>
      <div style={{ height: 0.022 * L, background: `linear-gradient(90deg, ${enDegrade(0)}, ${enDegrade(0.5)}, ${enDegrade(1)})`, clipPath: `inset(0 ${(1 - barraQueCrece(f, C.enComentarios + 12, 30)) * 100}% 0 0)` }} />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span>{pesos(MENOR)}</span>
        <span>{pesos(MAYOR)}</span>
      </div>
    </div>
  );
};

// ---------- sonido: la tecla en cada palabra de los títulos, el lápiz en cada borde y en cada línea, el golpe de sello
// en cada caja con su cifra (los de NatalidadCompleto) y el papel en cada corte
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  const tecla = (cuadros: number[]) => cuadros.forEach((c) => pon("tecla", c / 30, 0.75));
  const enCincos = (desde: number, pregunta: string) => pregunta.split(" ").map((_, i) => desde + 5 * i);
  const caja = (barrido: number) => pon("caja-golpe", barrido / 30, 0.75);
  tecla(PALABRAS.pregunta);
  pon("whoosh-camara", 0, 0.6);
  caja(C.cifraPais - 12);
  // las provincias
  papel(T.provincias - 0.2, 0.75);
  tecla(enCincos(C.provincias, PREGUNTAS.provincias));
  pon("lapiz", T.bordes, 0.5);
  papel(T.color, 0.75);
  pon("lapiz", T.alta, 0.5);
  caja(C.alta + 16); // entradaRotulo barre la caja desde t0 + 16
  pon("lapiz", T.baja, 0.5);
  caja(C.baja + 16);
  // lo que rinde
  papel(T.rinde0 - 0.2, 0.75);
  tecla(enCincos(C.rinde0, PREGUNTAS.rinde));
  pon("tick-dato", T.filaTop + 0.3, 0.9);
  pon("tick-dato", T.filaBajo + 0.3, 0.9);
  caja(C.caro);
  caja(C.rinde);
  // el tiempo
  papel(T.tiempo0 - 0.2, 0.75);
  tecla(PALABRAS.antes);
  pon("lapiz", T.linea, 0.5);
  pon("tick-dato", T.hoy, 0.9);
  pon("lapiz", T.vsHace - 0.2, 0.4);
  caja(C.vsHace);
  pon("lapiz", T.vsMejor - 0.2, 0.4);
  caja(C.vsMejor);
  // el último año y el final
  papel(T.anio0 - 0.2, 0.75);
  tecla(enCincos(C.anio0, PREGUNTAS.anio));
  papel(T.pinta, 0.75);
  caja(C.cuantas);
  tecla(PALABRAS.entonces);
  tecla(PALABRAS.comentarios);
  papel(T.enComentarios, 0.6);
  return e;
})();
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 };

// ---------- el video
export const DocentesMapa: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const f = enPoses(frame, fps);
  // las partes cambian en el cuadro exacto (corte), y lo que entra se anima con el reloj a 12 poses
  const parte = frame < C.provincias ? "pais" : frame < C.rinde0 ? "provincias" : frame < C.tiempo0 ? "rinde" : frame < C.anio0 ? "tiempo" : frame < C.enEntonces ? "anio" : frame < C.enComentarios ? "entonces" : "comentarios";
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < C.rinde0 ? (
        <>
          <MapaGrisAnimado
            marco={false}
            bordes={C.bordes}
            filas={FILAS}
            rotulos={ROTULOS}
            cifra={pesos}
            leyenda={{ titulo: "Sueldo bruto por mes", formato: pesos }}
            nota={[]}
            pregunta={PREGUNTAS.provincias}
            fuente={FUENTES.provincias}
            momentos={{ mapa: 0, titulo: C.provincias, color: C.color, leyenda: C.leyenda, rotulos: [C.alta, C.baja] }}
            alturaReferencia={ALTURA_REFERENCIA}
            aclaraciones={{ [ALTA.codigo]: { texto: `sin contar un pago extraordinario de ${pesos(EXTRA_ALTA)}`, desde: C.sinEl } }}
          />
          <DetallePais f={f} />
        </>
      ) : frame < C.tiempo0 ? (
        <Asienta f={f} desde={C.rinde0}>
          <EscenaRinde f={f} />
        </Asienta>
      ) : frame < C.anio0 ? (
        <Asienta f={f} desde={C.tiempo0}>
          <EscenaTiempo f={f} />
        </Asienta>
      ) : (
        <Asienta f={f} desde={C.anio0}>
          <MapaFinal f={f} />
          <DetalleAnio f={f} />
          <LeyendaFinal f={f} />
        </Asienta>
      )}
      {parte === "pais" ? <EncabezadoAnimado f={f} desde={PALABRAS.pregunta[0]} pregunta={texto("pregunta")} fuente={FUENTES.pais} papel={false} tiempos={PALABRAS.pregunta} /> : null}
      {parte === "provincias" ? <EncabezadoAnimado f={f} desde={C.provincias} pregunta={PREGUNTAS.provincias} fuente={FUENTES.provincias} papel={false} /> : null}
      {parte === "rinde" ? <EncabezadoAnimado f={f} desde={C.rinde0} pregunta={PREGUNTAS.rinde} fuente={FUENTES.rinde} papel={false} /> : null}
      {parte === "tiempo" ? <EncabezadoAnimado f={f} desde={C.tiempo0} pregunta={texto("antes")} fuente={FUENTES.tiempo} papel={false} tiempos={PALABRAS.antes} /> : null}
      {parte === "anio" ? <EncabezadoAnimado f={f} desde={C.anio0} pregunta={PREGUNTAS.anio} fuente={FUENTES.anio} papel={false} /> : null}
      {parte === "entonces" ? <EncabezadoAnimado f={f} desde={C.enEntonces} pregunta={texto("entonces")} fuente="" papel={false} tiempos={PALABRAS.entonces} /> : null}
      {parte === "comentarios" ? <EncabezadoAnimado f={f} desde={C.enComentarios} pregunta={texto("comentarios")} fuente={texto("leemos")} papel={false} tiempos={PALABRAS.comentarios} /> : null}
      <FirmaDatina zonaSegura />
      <Sequence from={C.enSitio} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
      <Sonido voz={vozFrases} en={VOZ.en} efectos={EFECTOS} musica={MUSICA} himno={T.himno} cierre={T.fin} />
    </AbsoluteFill>
  );
};
