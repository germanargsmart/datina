// "¿Cuánto cobra un maestro en la Argentina?" en collage de papel, con el formato de SalariosCollage. Cuarta versión
// (pedido del autor del 23 de diciembre de 2026: un guion parecido al primero, primero el promedio y después lo otro,
// y otra vez el mapa de papel en lugar de los afiches): la pregunta y el promedio del país, el mapa satelital con la
// que más paga y la que menos, lo que cuesta vivir en cada región (la canasta básica del INDEC), y el sueldo descontada
// la inflación desde 2003. Cierre con la pregunta para los comentarios, CierreSol y el Himno.
// La voz manda: el texto lo escribe scripts/guion-voz-docentes.mjs con los datos del sitio, y cada escena entra con su
// palabra. Ninguna cifra escrita a mano: salen de src/datos/docentes-voz.json (pantalla).
// Vertical 1080x1920, 30 cuadros por segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, interpolateColors, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import vozFrases from "../../datos/docentes-frases.json"; // la voz elegida: node scripts/usar-voz.mjs docentes grave-femenina
import guion from "../../datos/docentes-voz.json";
import { enPoses } from "../../estilo/reloj";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina, pesos } from "../../estilo/datina";
import { IMAGENES } from "../../estilo/licencias";
import { pct } from "../../estilo/textos";
import { cajaFuente } from "../../estilo/zonas";
import { Afiche, avance, clicsRodillo, CREMA, Cursiva, Entra, Fondo, FiltrosAfiche, mono, Rodillo, saira, vaivenSuave } from "../salarios-collage/afiche";
import {
  back,
  CAM_ENTERO,
  camara,
  camEn,
  camSobre,
  CIFRA,
  cl,
  corte,
  Cortina,
  crearVoz,
  cuadro,
  efectos,
  Filtros,
  Final,
  Grano,
  io,
  lerp,
  MapaPapel,
  mesTexto,
  MONO,
  P,
  partir,
  Pegote,
  type Pieza,
  ROTULO,
  Sonido,
  TARJETA,
  TINTA,
  Tira,
  TITULO,
} from "../collage/piezas";

const G = guion.pantalla;
const PROV = G.provincias;
const ALTA = PROV[0];
const BAJA = PROV[PROV.length - 1];
const MES = G.mes;
const VOZ = crearVoz(vozFrases, guion.frases);
const { v, pal } = VOZ;
const texto = (id: string) => {
  const f = guion.frases.find((x) => x.id === id);
  if (!f) throw new Error(`El guion no tiene la frase ${id}`);
  return f.texto;
};
const CIFRAS = (x: number) => (pesos(x).match(/\d/g) ?? []).length;
// en pantalla, la cifra redondeada como la dice la voz (pesos() de scripts/guion-voz-docentes.mjs, a 10.000)
const comoLaVoz = (x: number) => Math.round(x / 1e4) * 1e4;
const may = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ENTONCES = partir(texto("entonces"), 24);
// ---------- los tiempos, en segundos: cada escena entra con su frase
const primera = (s: string) => s.split(" ")[0];
const T = (() => {
  const abre = 0.08;
  const pregunta = 0.5;
  let fin = v("pregunta", pregunta);
  const despeja = fin + 0.35; // la pregunta sube y entra el país
  const promedio = despeja + 0.45;
  fin = v("promedio", promedio);
  const pais = promedio + 0.1;
  const cifra = promedio + pal("promedio", "1.400.000") - 0.25;
  const unidad = promedio + pal("promedio", "pesos");
  const w1 = Math.max(fin + 0.5, cifra + 3.2);
  const enDepende = w1 + 0.25;
  fin = v("depende", enDepende);
  const aAlta = Math.max(w1 + 2.3, fin + 0.2);
  const alta = aAlta + 0.8;
  // el nombre de la que más paga suena cuando se ilumina
  const enPrimera = Math.max(fin + 0.3, alta - pal("primera", primera(ALTA.nombre)));
  fin = v("primera", enPrimera);
  const arriba = enPrimera + pal("primera", "Arriba") - 0.1;
  const cifraAlta = enPrimera + pal("primera", "2.410.000") - 0.2;
  const sinEl = enPrimera + pal("primera", "sin") - 0.1;
  const aBaja = Math.max(fin + 0.15, sinEl + 0.4 + 1.3);
  const enUltima = Math.max(fin + 0.35, aBaja + 0.75 - pal("ultima", primera(BAJA.nombre)));
  fin = v("ultima", enUltima);
  const extremo = enUltima + pal("ultima", "otro") - 0.1;
  const baja = enUltima + pal("ultima", primera(BAJA.nombre));
  const cifraBaja = enUltima + pal("ultima", "1.090.000") - 0.2;
  // lo que cuesta vivir: la cámara se aleja hasta ver las dos provincias
  const enCosto = Math.max(fin + 0.4, cifraBaja + 0.4 + 1.5);
  const aDos = enCosto - 0.25;
  fin = v("costo", enCosto);
  const canasta = enCosto + pal("costo", "canasta") - 0.1;
  const filas = [enCosto + pal("costo", "patagónica") - 0.1, enCosto + pal("costo", G.canasta.bajo.region) - 0.1];
  const caro = enCosto + pal("costo", `${G.canasta.caro}%`) - 0.2;
  const enRinde = fin + 0.3;
  fin = v("rinde", enRinde);
  const rinde = enRinde + pal("rinde", "Aun") - 0.1;
  const w2 = Math.max(fin + 0.5, rinde + 0.35 * 2 + 0.4 + 1.3);
  const enAntes = w2 + 0.3;
  fin = v("antes", enAntes);
  const queAntes = enAntes + pal("antes", "que") - 0.15;
  const enTiempo = fin + 0.25;
  fin = v("tiempo", enTiempo);
  const no = enTiempo - 0.05;
  const hoy = enTiempo + pal("tiempo", "ganan") - 0.1;
  const textoHace = enTiempo + pal("tiempo", "12,4%") - 0.2;
  const hace = enTiempo + pal("tiempo", "hace") - 0.1;
  const enMejor = fin + 0.2;
  fin = v("mejor", enMejor);
  const mejor = enMejor + pal("mejor", "2015") - 0.1;
  const textoMejor = enMejor + pal("mejor", "29,9%") - 0.2;
  // el último año: el gráfico baja y deja lugar al número de provincias (nota de Clara Radunsky, 24/12)
  const enAnio = Math.max(fin + 0.35, textoMejor + 0.4 + 1.4);
  fin = v("anio", enAnio);
  const anio = enAnio + pal("anio", `${G.suben}`) - 0.15;
  const entonces = Math.max(fin + 0.45, anio + 0.4 + 0.6);
  fin = v("entonces", entonces);
  const lineas = ENTONCES.map((l) => entonces + pal("entonces", l.split(" ")[0].replace(/[.,:?!]+$/, "")) - 0.1);
  const publico = Math.max(fin + 0.45, lineas[lineas.length - 1] + 0.4 + 1.3);
  fin = v("comentarios", publico);
  const leemos = fin + 0.15;
  fin = v("leemos", leemos);
  const sitio = fin + 0.15;
  fin = v("datina", sitio);
  const enSitio = sitio + pal("datina", "datina.com.ar") - 0.1;
  // la frase final del Himno entra debajo de la última frase y el sol cierra apenas termina la voz (pedido del autor del
  // 23/12: más corto, sin cinco segundos de cierre)
  const himno = fin - 3.2;
  const cierre = fin + 0.3;
  return {
    abre, pregunta, sub: pregunta + 1, despeja, pais, cifra, unidad, w1, piezas: w1 + 0.55, enDepende, aAlta, alta, arriba, cifraAlta, sinEl,
    aBaja, extremo, baja, cifraBaja, aDos, canasta, filas, caro, rinde,
    w2, carta: w2 + 0.4, traza: w2 + 1.0, queAntes, no, hoy, textoHace, hace, mejor, textoMejor, enAnio, anio, entonces, lineas, publico, leemos, sitio, enSitio, himno, cierre,
  };
})();
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 };
const VELOCIDAD_CIERRE = 1.5;
export const DURACION_DOCENTES_COLLAGE = cuadro(T.cierre) + Math.ceil(DURACION_CIERRE_SOL / VELOCIDAD_CIERRE);
export const marcasDocentesCollage = { escenas: [0, cuadro(T.w1), cuadro(T.w2)], cierre: cuadro(T.cierre) };

// la fuente, encima de la línea de abajo de la zona segura
const Fuente: React.FC<{ texto: string; color: string; op?: number; fondo?: string }> = ({ texto, color, op = 1, fondo }) => {
  const { width: W, height: H } = useVideoConfig();
  const c = cajaFuente(W, H, { zonaSegura: true });
  return (
    <div style={{ position: "absolute", left: c.left, right: c.right, bottom: c.bottom + 8, fontFamily: mono, fontWeight: 500, fontSize: 21, lineHeight: 1.3, color, opacity: op, ...(fondo ? { backgroundColor: fondo, padding: "6px 10px" } : {}) }}>
      {`Fuente: ${texto}`}
    </div>
  );
};

// ---------- escena 0: la pregunta y el promedio del país
const PARTES = texto("pregunta").match(/^(.*?)(maestro)(.*)$/i);
if (!PARTES) throw new Error(`La pregunta no dice "maestro": ${texto("pregunta")}`);
const Apertura: React.FC<{ t: number }> = ({ t }) => {
  const sube = vaivenSuave(avance(t, T.despeja, 0.7));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "64px 520px", transform: `translateY(${(-300 * sube).toFixed(1)}px) scale(${lerp(1, 0.56, sube).toFixed(4)})` }}>
        <Entra t={t} en={T.abre} dy={36}>
          <Cursiva x={64} y={560} tam={118} color={CREMA}>
            {PARTES[1].trim()}
          </Cursiva>
        </Entra>
        <Entra t={t} en={T.pregunta + 0.35} dur={0.4} desdeEscala={1.16} origen="490px 720px">
          <Afiche x={58} y={830} tam={250} ancho={866} color={DATINA.sol}>
            {PARTES[2].toLocaleUpperCase("es")}
          </Afiche>
        </Entra>
        {partir(PARTES[3].trim(), 19).map((l, i) => (
          <Entra key={l} t={t} en={T.pregunta + 0.9 + i * 0.08} dy={30}>
            <Cursiva x={64} y={952 + i * 100} tam={92} color={CREMA}>
              {l}
            </Cursiva>
          </Entra>
        ))}
      </div>
      <Tira t={t} desde={T.pais} x={50} y={800} ancla="izquierda" giro={-1.6} k={2} semilla="pais" fondo={DATINA.sol} style={ROTULO}>
        En promedio
      </Tira>
      <Entra t={t} en={T.cifra} dy={60} dur={0.4} desdeEscala={0.96}>
        <div style={{ position: "absolute", left: 56, top: 866 }}>
          <Rodillo t={t} en={T.cifra + 0.08} valor={comoLaVoz(G.pais)} tam={184} color={CREMA} />
        </div>
      </Entra>
      <Entra t={t} en={T.unidad} dy={24}>
        <Cursiva x={66} y={1175} tam={60} color={CREMA}>
          {`brutos por mes, ${MES}`}
        </Cursiva>
      </Entra>
      <Entra t={t} en={T.unidad + 0.3} dy={14}>
        <div style={{ position: "absolute", left: 66, top: 1230, width: 840, fontFamily: mono, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: CREMA }}>
          Maestro de grado, jornada simple, 10 años de antigüedad. Promedio ponderado del país
        </div>
      </Entra>
      <Pegote t={t} desde={T.unidad + 0.5} x={800} y={1430} giro={12} />
      <Fuente texto={G.fuente} color={CREMA} op={avance(t, T.cifra, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- escena 1: el mapa satelital de papel
const FOTO_EN: Record<string, keyof typeof IMAGENES> = {
  "58": "araucarias-neuquen",
  "78": "glaciar-perito-moreno",
  "94": "faro-les-eclaireurs",
  "26": "pinguino-peninsula-valdes",
  "54": "cataratas-del-iguazu",
};
const CAM = {
  alta: camEn(ALTA.codigo, 2.6, 1230),
  baja: camEn(BAJA.codigo, 3.4, 1240),
  dos: camSobre([ALTA.codigo, BAJA.codigo], 370, 860, 1330),
};
const TRAMOS: Parameters<typeof camara>[1] = [
  [T.aAlta, CAM_ENTERO, CAM.alta],
  [T.aBaja, CAM.alta, CAM.baja],
  [T.aDos, CAM.baja, CAM.dos],
];
const desdeDe = (cod: string) => {
  if (cod === ALTA.codigo) return T.alta;
  if (cod === BAJA.codigo) return T.baja;
  return null;
};
// blanca y suave en las que no se nombran, el color del dato en las que sí. La más baja queda sin lavar, con su foto
const piezaDocente = (cod: string, t: number): Pieza => {
  const atenua = 0.42 + 0.18 * P(t, T.aBaja, 0.6);
  const desde = desdeDe(cod);
  if (desde === null) return { color: "#ffffff", op: atenua };
  const p = P(t, desde, 0.3);
  const color = cod === ALTA.codigo ? DATINA.sol : "#ffffff";
  const borde = cod === ALTA.codigo ? DATINA.sol : TINTA;
  return {
    color: interpolateColors(p, [0, 1], ["#ffffff", color]),
    op: cod === BAJA.codigo ? lerp(atenua, 0, p) : lerp(atenua, 0.6, p),
    levanta: back(P(t, desde, 0.45), 2),
    tinta: cod === BAJA.codigo ? p : 0,
    foto: FOTO_EN[cod] ? { imagen: FOTO_EN[cod], desde, borde } : undefined,
  };
};
const ARRIBA = [ALTA.codigo, BAJA.codigo];
if (!(ALTA.extra > 0)) throw new Error(`${ALTA.nombre} ya no tiene pago extraordinario: la voz dice "sin contar un pago extraordinario"`);
const RINDE = partir(texto("rinde").replace(/\.$/, ""), 26);
const EscenaMapa: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <MapaPapel t={t} entra={T.piezas} cam={camara(t, TRAMOS)} pieza={piezaDocente} arriba={ARRIBA} satelite />
    <div style={{ position: "absolute", inset: 0, opacity: 1 - avance(t, T.aAlta, 0.3) }}>
      {partir(texto("depende").replace(/^Pero /, "").replace(/,.*$/, "").replace(/\.$/, ""), 18).map((l, i) => (
        <Entra key={l} t={t} en={T.enDepende + i * 0.35} dy={30}>
          <Cursiva x={540} y={370 + i * 110} tam={100} ancla="middle" color={DATINA.celesteFuerte}>
            {i ? l : may(l)}
          </Cursiva>
        </Entra>
      ))}
    </div>
    {/* la que más paga */}
    <Tira t={t} desde={T.arriba} x={540} y={385} giro={-1.1} k={1} dy={420} sale={T.aBaja} semilla="alta-rotulo" style={{ ...TITULO, fontSize: 46 }}>
      Arriba de todo
    </Tira>
    <Tira t={t} desde={T.alta} x={540} y={490} giro={1.5} k={2} sale={T.aBaja} semilla="alta-nombre" fondo={DATINA.sol} style={ROTULO}>
      {ALTA.nombre}
    </Tira>
    <Tira t={t} desde={T.cifraAlta} x={540} y={645} giro={-1.2} k={3} dy={700} sale={T.aBaja + 0.05} semilla="alta-cifra" fondo={CREMA} style={CIFRA}>
      <Rodillo t={t} en={T.cifraAlta + 0.15} valor={comoLaVoz(G.base)} desde={comoLaVoz(G.pais)} tam={138} color={TINTA} />
    </Tira>
    <Tira t={t} desde={T.sinEl} x={540} y={780} giro={-0.9} k={5} sale={T.aBaja + 0.12} semilla="alta-extra" style={{ ...MONO, fontSize: 32 }}>
      {`Sin contar un pago extraordinario de ${pesos(ALTA.extra)}`}
    </Tira>
    {/* la que menos paga */}
    <Tira t={t} desde={T.extremo} x={540} y={385} giro={1.1} k={1} dy={420} sale={T.aDos} semilla="baja-rotulo" fondo={DATINA.sol} style={{ ...TITULO, fontSize: 46 }}>
      En el otro extremo
    </Tira>
    <Tira t={t} desde={T.baja} x={540} y={490} giro={-1.4} k={2} sale={T.aDos + 0.04} semilla="baja-nombre" fondo={TINTA} style={{ ...ROTULO, color: CREMA }}>
      {BAJA.nombre}
    </Tira>
    <Tira t={t} desde={T.cifraBaja} x={540} y={645} giro={1.2} k={3} dy={700} sale={T.aDos + 0.08} semilla="baja-cifra" fondo={CREMA} style={CIFRA}>
      <Rodillo t={t} en={T.cifraBaja + 0.15} valor={comoLaVoz(BAJA.valor)} desde={comoLaVoz(G.base)} tam={138} color={TINTA} />
    </Tira>
    {/* lo que cuesta vivir en cada región */}
    <Tira t={t} desde={T.aDos + 0.2} x={540} y={385} giro={-1} k={20} semilla="costo" fondo={TINTA} style={{ ...TITULO, fontSize: 48, color: CREMA }}>
      Vivir no cuesta lo mismo
    </Tira>
    <Tira t={t} desde={T.canasta} x={540} y={478} giro={0.9} k={21} semilla="canasta" style={{ ...MONO, fontSize: 30 }}>
      {`Canasta básica total por adulto, ${mesTexto(G.canasta.periodo)}`}
    </Tira>
    {[G.canasta.top, G.canasta.bajo].map((c, i) => (
      <Tira key={c.region} t={t} desde={T.filas[i]} x={150} y={572 + i * 88} ancla="izquierda" giro={[-0.8, 0.7][i]} k={22 + i} dy={500} semilla={`fila${i}`} fondo={i ? "#ffffff" : CREMA} style={{ fontSize: 46, fontWeight: 800, display: "flex", alignItems: "center", gap: 22, padding: "8px 28px 12px" }}>
        <span style={{ width: 26, height: 26, borderRadius: 13, background: i ? TINTA : DATINA.sol, display: "inline-block" }} />
        <span style={{ width: 390 }}>{`${c.region} (${i ? BAJA.nombre : ALTA.nombre})`}</span>
        <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 900 }}>{pesos(c.cbt)}</span>
      </Tira>
    ))}
    <Tira t={t} desde={T.caro} x={540} y={772} giro={-1.2} k={24} semilla="caro" fondo={DATINA.celesteFuerte} style={{ ...TITULO, fontSize: 46, color: "#ffffff" }}>
      {`${pct(G.canasta.caro)} más cara en ${G.canasta.top.region}`}
    </Tira>
    {RINDE.map((l, i) => (
      <Tira key={l} t={t} desde={T.rinde + i * 0.35} x={540 + [-10, 14][i % 2]} y={880 + i * 84} giro={[1, -0.9][i % 2]} k={25 + i} semilla={`rinde${i}`} fondo={i === RINDE.length - 1 ? DATINA.sol : "#ffffff"} style={{ ...TITULO, fontSize: 54 }}>
        {l}
      </Tira>
    ))}
    <Fuente texto={G.fuente} color="#3a3f47" fondo="rgba(246,238,219,.88)" op={avance(t, T.alta, 0.4) * (1 - avance(t, T.aDos, 0.25))} />
    <Fuente texto={G.fuenteCanasta} color="#3a3f47" fondo="rgba(246,238,219,.88)" op={avance(t, T.aDos + 0.25, 0.3)} />
  </AbsoluteFill>
);

// ---------- escena 3: el sueldo descontada la inflación, desde 2003
const SERIE = G.serie;
const ULT = SERIE[SERIE.length - 1];
const buscar = (iso: string) => {
  const s = SERIE.find((x) => x.periodo === iso);
  if (!s) throw new Error(`La serie no tiene ${iso}`);
  return s;
};
const HACE = buscar(G.hace.periodo);
const MEJOR = buscar(G.mejor.periodo);
const GRAF = { x: 230, y: 745, ancho: 650, alto: 420 };
const fecha = (iso: string) => +iso.slice(0, 4) + (+iso.slice(5, 7) - 1) / 12;
const X0 = fecha(SERIE[0].periodo);
const X1 = fecha(ULT.periodo);
const MAXY = Math.ceil(Math.max(...SERIE.map((s) => s.valor)) / 1e6) * 1e6;
const gx = (iso: string) => GRAF.x + ((fecha(iso) - X0) / (X1 - X0)) * GRAF.ancho;
const gy = (x: number) => GRAF.y + GRAF.alto - (x / MAXY) * GRAF.alto;
const RUTA = SERIE.map((s, i) => `${i ? "L" : "M"}${gx(s.periodo).toFixed(1)},${gy(s.valor).toFixed(1)}`).join("");
const ANIOS = Array.from({ length: Math.floor(X1) - Math.ceil(X0) + 1 }, (_, i) => Math.ceil(X0) + i).filter((a) => a % 5 === 0);
const TEXTOS_TIEMPO = [`${pct(Math.abs(G.vsHace))} menos que hace ${G.anios} años`, `${pct(Math.abs(G.vsMejor))} menos que en su mejor momento`];
if (!(G.vsHace < 0 && G.vsMejor < 0)) throw new Error("El sueldo ya no está debajo de hace 20 años o del mejor momento: rehacer la escena del tiempo");
const Punto: React.FC<{ t: number; desde: number; s: { periodo: string; valor: number }; lado: "izq" | "der" | "centro"; color: string; abajo?: boolean }> = ({ t, desde, s, lado, color, abajo = false }) => {
  const a = back(P(t, desde, 0.4), 2);
  if (a <= 0) return null;
  const x = gx(s.periodo) + (lado === "izq" ? 6 : lado === "der" ? -6 : 0);
  return (
    <g>
      <circle cx={gx(s.periodo)} cy={gy(s.valor)} r={13 * a} fill={color} stroke={TINTA} strokeWidth={3} />
      <text x={x} y={gy(s.valor) + (abajo ? 52 : -62)} textAnchor={lado === "izq" ? "start" : lado === "der" ? "end" : "middle"} fontFamily={mono} fontWeight={700} fontSize={23} fill={TINTA} opacity={cl(a)}>
        <tspan x={x}>{may(mesTexto(s.periodo))}</tspan>
        <tspan x={x} dy={28}>
          {pesos(s.valor)}
        </tspan>
      </text>
    </g>
  );
};
const ANTES = texto("antes").match(/^(.*?)\s(que antes\?)$/i);
if (!ANTES) throw new Error(`La pregunta del tiempo ya no termina en "que antes?": ${texto("antes")}`);
if (!texto("tiempo").startsWith("No.")) throw new Error(`La frase del tiempo ya no empieza con "No.": ${texto("tiempo")}`);
const EscenaTiempo: React.FC<{ t: number }> = ({ t }) => {
  const traza = io(P(t, T.traza, 1.8));
  const pc = P(t, T.carta, 0.55);
  const bc = back(pc);
  const deja = io(P(t, T.anio - 0.35, 0.35)); // el gráfico baja y deja lugar al último año y a la conclusión
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - deja, transform: `translateY(${(deja * 260).toFixed(1)}px)` }}>
        <Entra t={t} en={T.w2 + 0.25} dy={30}>
          <Cursiva x={64} y={330} tam={92} color={TINTA}>
            {ANTES[1]}
          </Cursiva>
        </Entra>
        <Entra t={t} en={T.queAntes} dur={0.4} desdeEscala={1.12} origen="480px 440px">
          <Afiche x={60} y={500} tam={180} ancho={860} color={TINTA}>
            {ANTES[2].toLocaleUpperCase("es")}
          </Afiche>
        </Entra>
        <Tira t={t} desde={T.no} x={792} y={316} giro={-6} k={3} dy={300} semilla="no" fondo={TINTA} style={{ ...ROTULO, fontSize: 62, color: CREMA, padding: "6px 34px 12px" }}>
          No
        </Tira>
        <Entra t={t} en={T.queAntes + 0.35} dy={14}>
          <div style={{ position: "absolute", left: 66, top: 530, width: 850, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.3, color: TINTA }}>
            {`Sueldo bruto de un maestro de grado con 10 años de antigüedad, promedio del país, descontada la inflación, en pesos de ${MES}`}
          </div>
        </Entra>
        {pc > 0 ? (
          <div style={{ position: "absolute", left: GRAF.x - 200, top: GRAF.y - 115, transform: `translateY(${(800 * (1 - bc)).toFixed(1)}px) rotate(${(-0.6 + 8 * (1 - bc)).toFixed(2)}deg)`, filter: "drop-shadow(0 14px 12px rgba(24,33,43,.2))" }}>
            <div style={{ width: GRAF.ancho + 240, height: GRAF.alto + 290, clipPath: corte("carta", 30, 8), backgroundColor: CREMA, position: "relative" }}>
              <Grano />
            </div>
          </div>
        ) : null}
        {pc >= 1 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
            {[1, 2, 3].filter((m) => m * 1e6 <= MAXY).map((m) => (
              <g key={m}>
                <line x1={GRAF.x} x2={GRAF.x + GRAF.ancho} y1={gy(m * 1e6)} y2={gy(m * 1e6)} stroke="#ddd3bb" strokeWidth={2} />
                <text x={GRAF.x - 10} y={gy(m * 1e6) + 8} textAnchor="end" fontFamily={mono} fontSize={22} fill="#56606c">
                  {pesos(m * 1e6)}
                </text>
              </g>
            ))}
            <line x1={GRAF.x} x2={GRAF.x + GRAF.ancho} y1={gy(0)} y2={gy(0)} stroke="#898676" strokeWidth={2.5} />
            {ANIOS.map((a) => (
              <text key={a} x={GRAF.x + ((a - X0) / (X1 - X0)) * GRAF.ancho} y={gy(0) + 36} textAnchor="middle" fontFamily={mono} fontSize={22} fill="#56606c">
                {a}
              </text>
            ))}
            <path d={RUTA} fill="none" stroke={DATINA.celesteFuerte} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - traza} />
            <Punto t={t} desde={T.hoy} s={ULT} lado="der" color={DATINA.sol} abajo />
            <Punto t={t} desde={T.hace} s={HACE} lado="izq" color={DATINA.sol} abajo />
            <Punto t={t} desde={T.mejor} s={MEJOR} lado="centro" color={DATINA.celesteFuerte} />
            <text fontFamily={mono} fontSize={19} fill="#56606c" opacity={cl(traza * 2)}>
              {partir(`Fuente: ${G.fuenteSerie}`, 70).map((r, i) => (
                <tspan key={r} x={GRAF.x - 170} y={gy(0) + 80 + i * 25}>
                  {r}
                </tspan>
              ))}
            </text>
          </svg>
        ) : null}
        {TEXTOS_TIEMPO.map((txt, i) => (
          <Tira key={txt} t={t} desde={i ? T.textoMejor : T.textoHace} x={540} y={[1420, 1530][i]} giro={[-0.8, 1][i]} k={i + 4} semilla={`tiempo${i}`} fondo={i === 0 ? TINTA : "#ffffff"} style={{ ...TARJETA, fontSize: i === 0 ? 50 : 44, color: i === 0 ? CREMA : TINTA, fontWeight: 800, width: undefined, whiteSpace: "nowrap", padding: "14px 34px 18px" }}>
            {txt}
          </Tira>
        ))}
      </div>
      {/* el último año */}
      <Tira t={t} desde={T.anio} x={540} y={430} giro={-1.4} k={10} dy={500} sale={T.publico - 0.3} semilla="anio" fondo={DATINA.celesteFuerte} style={{ ...TITULO, fontSize: 74, fontWeight: 900, color: "#ffffff", padding: "12px 40px 18px" }}>
        {`${G.suben} de ${G.provincias.length} provincias`}
      </Tira>
      <Tira t={t} desde={T.anio + 0.25} x={540} y={525} giro={0.9} k={11} sale={T.publico - 0.28} semilla="anio-sub" fondo="#ffffff" style={{ ...TITULO, fontSize: 46 }}>
        le ganaron a la inflación
      </Tira>
      <Tira t={t} desde={T.anio + 0.45} x={540} y={600} giro={-0.6} k={12} sale={T.publico - 0.26} semilla="anio-per" style={{ ...MONO, fontSize: 28 }}>
        {`${may(G.anterior)} a ${MES}`}
      </Tira>
      {/* la conclusión */}
      {ENTONCES.map((l, i) => (
        <Tira key={l} t={t} desde={T.lineas[i]} x={540 + [-14, 20, -6, 12][i % 4]} y={740 + i * 96} giro={[1.2, -1, 0.8, -0.9][i % 4]} k={i + 12} sale={T.publico - 0.25 + i * 0.03} semilla={`entonces${i}`} fondo={i === ENTONCES.length - 1 ? TINTA : i % 2 ? CREMA : "#ffffff"} style={{ ...TITULO, fontSize: 64, ...(i === ENTONCES.length - 1 ? { color: CREMA } : {}) }}>
          {l}
        </Tira>
      ))}
      <Final t={t} publico={T.publico} sitio={T.leemos} enSitio={T.enSitio} pregunta={texto("comentarios")} busca={texto("leemos").replace(/\.$/, "")} />
    </AbsoluteFill>
  );
};

// ---------- sonido
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  const conteo = (desde: number, cifras: number) => {
    const c = clicsRodillo(desde, cifras);
    c.forEach((s, i) => pon("tick-dato", s, 0.34 - i * 0.02));
    pon("caja-campana", c[c.length - 1] + 0.12, 0.35);
  };
  pon("whoosh-camara", T.abre, 0.7);
  pon("caja-golpe", T.pregunta + 0.39, 0.5);
  pon("whoosh-camara", T.despeja, 0.8);
  papel(T.pais, 0.36);
  pon("caja-golpe", T.cifra + 0.05, 0.35);
  conteo(T.cifra + 0.08, CIFRAS(G.pais));
  papel(T.unidad);
  pon("caja-pop", T.unidad + 0.6, 0.35);
  for (const w of [T.w1, T.w2]) pon("whoosh-camara", w - 0.4, 0.75);
  papel(T.enDepende, 0.22);
  for (let i = 0; i < 24; i += 3) papel(T.piezas + i * 0.05, 0.18);
  pon("whoosh-camara", T.aAlta, 0.6);
  papel(T.arriba, 0.28);
  pon("caja-pop", T.alta + 0.1, 0.35);
  papel(T.alta);
  conteo(T.cifraAlta + 0.15, CIFRAS(G.base));
  papel(T.sinEl, 0.28);
  pon("whoosh-camara", T.aBaja, 0.6);
  papel(T.extremo, 0.28);
  pon("caja-pop", T.baja + 0.1, 0.35);
  papel(T.baja);
  conteo(T.cifraBaja + 0.15, CIFRAS(BAJA.valor));
  pon("whoosh-camara", T.aDos, 0.6);
  papel(T.aDos + 0.2, 0.32);
  papel(T.canasta, 0.26);
  T.filas.forEach((s) => papel(s, 0.28));
  pon("caja-pop", T.caro + 0.1, 0.35);
  RINDE.forEach((_, i) => papel(T.rinde + i * 0.35, 0.3));
  pon("sello", T.rinde + RINDE.length * 0.35 + 0.1, 0.42);
  papel(T.w2 + 0.25, 0.22);
  pon("caja-golpe", T.queAntes + 0.04, 0.45);
  papel(T.carta, 0.36);
  pon("sello", T.no + 0.2, 0.5);
  pon("lapiz", T.traza, 0.3);
  pon("caja-pop", T.hoy, 0.3);
  pon("caja-pop", T.hace, 0.3);
  papel(T.textoHace, 0.36);
  pon("sello", T.textoHace + 0.3, 0.4);
  pon("caja-pop", T.mejor, 0.3);
  papel(T.textoMejor, 0.3);
  pon("whoosh-camara", T.anio - 0.35, 0.6);
  papel(T.anio, 0.36);
  pon("caja-golpe", T.anio + 0.05, 0.4);
  papel(T.anio + 0.3, 0.26);
  T.lineas.forEach((s) => papel(s, 0.3));
  pon("sello", T.lineas[T.lineas.length - 1] + 0.3, 0.42);
  papel(T.publico, 0.36);
  papel(T.leemos, 0.3);
  pon("caja-golpe", T.enSitio + 0.05, 0.4);
  return e;
})();

// la pregunta en celeste, el mapa sobre papel crema y el tiempo en el amarillo del sol
const FONDOS = [DATINA.celesteFuerte, CREMA, DATINA.sol];
export const DocentesCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = enPoses(frame, fps) / fps;
  const escena = t < T.w1 ? 0 : t < T.w2 ? 1 : 2;
  return (
    <AbsoluteFill style={{ fontFamily: saira }}>
      <Filtros />
      <FiltrosAfiche />
      <Fondo color={FONDOS[escena]} />
      {escena === 0 ? <Apertura t={t} /> : null}
      {escena === 1 ? <EscenaMapa t={t} /> : null}
      {escena === 2 ? <EscenaTiempo t={t} /> : null}
      <Cortina t={t} medio={T.w1} color={DATINA.sol} semilla="cortina1" />
      <Cortina t={t} medio={T.w2} color={DATINA.celesteFuerte} semilla="cortina3" />
      {frame < cuadro(T.cierre) + 40 ? <FirmaDatina zonaSegura color={escena === 0 ? CREMA : "#5d5b54"} /> : null}
      <Sequence from={cuadro(T.cierre)}>
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
      <Sonido voz={vozFrases} en={VOZ.en} efectos={EFECTOS} musica={MUSICA} himno={T.himno} cierre={T.cierre} />
    </AbsoluteFill>
  );
};
