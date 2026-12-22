// "¿Qué puntaje saca la Argentina en las pruebas PISA?" en collage de papel, con el formato de SalariosCollage (pedido
// del autor del 21 y 22 de diciembre de 2026): la portada que provoca, la pregunta con la Argentina y la OCDE, la serie
// de PISA en matemática desde 2006 y el mapa de Aprender por provincia. PISA y Aprender no se comparan: son pruebas
// distintas, con otra edad y otra escala, y el video lo dice con la voz. Pedido del autor del 22/12/2026: explicar qué
// es cada prueba y ser objetivo y sensible. La voz dice qué es PISA, qué es Aprender y sus cuatro niveles, que la OCDE
// reúne sobre todo a países de ingresos altos, y cierra con que los datos muestran diferencias, no sus causas. Neuquén
// lleva su aviso: su dato de Aprender es solo informativo. Cierre con CierreSol y el Himno.
// La voz manda: el texto lo escribe scripts/guion-voz-pisa.mjs con los datos del sitio, y cada escena entra con su
// palabra. Ninguna cifra escrita a mano: salen de src/datos/pisa-voz.json (pantalla). El violeta es solo la OCDE.
// Vertical 1080x1920, 30 cuadros por segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, interpolateColors, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import vozFrases from "../../datos/pisa-frases.json"; // la voz elegida: node scripts/usar-voz.mjs pisa grave-femenina
import guion from "../../datos/pisa-voz.json";
import { enPoses } from "../../estilo/reloj";
import { CierreSol, DATINA, DURACION_CIERRE_SOL, FirmaDatina } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import { cajaFuente } from "../../estilo/zonas";
import { Afiche, avance, clicsRodillo, CREMA, Cursiva, Entra, Fondo, FiltrosAfiche, mono, Rodillo, saira, vaivenSuave } from "../salarios-collage/afiche";
import {
  back,
  type Cam,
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
  HIMNO,
  io,
  lerp,
  MAPA,
  MapaPapel,
  OCDE,
  P,
  piezaMapa,
  partir,
  type Pieza,
  ROTULO,
  Sonido,
  TARJETA,
  TINTA,
  Tira,
  TITULO,
} from "../collage/piezas";

const G = guion.pantalla;
const VOZ = crearVoz(vozFrases, guion.frases);
const { v, pal } = VOZ;
const texto = (id: string) => {
  const f = guion.frases.find((x) => x.id === id);
  if (!f) throw new Error(`El guion no tiene la frase ${id}`);
  return f.texto;
};
const AP = G.aprender;
const TOP = AP[0];
const BAJO = AP[AP.length - 1];
const SERIE = G.serie;
const PRI = SERIE[0];
const ULT = SERIE[SERIE.length - 1];
if (ULT.anio !== G.puntaje.anio) throw new Error(`La serie termina en ${ULT.anio} y el puntaje es de ${G.puntaje.anio}`);
const puntos = (x: number) => n0(Math.round(x));

// ---------- los tiempos, en segundos: cada escena entra con su frase
const T = (() => {
  const portada = 0.35;
  let fin = v("portada", portada);
  const fuerte = portada + pal("portada", "más") - 0.1;
  const materia = portada + pal("portada", "en") - 0.1;
  const w0 = Math.max(fin + 0.6, materia + 1.6);
  const pregunta = w0 + 0.5;
  fin = v("pregunta", pregunta);
  const pisa = pregunta + pal("pregunta", "PISA") - 0.15;
  const despeja = fin + 0.3;
  // qué es PISA
  const enQue = despeja + 0.45;
  fin = v("que-es", enQue);
  const queEs = [enQue + pal("que-es", "internacional") - 0.15, enQue + pal("que-es", "muestra") - 0.15, enQue + pal("que-es", "van") - 0.15];
  const enPuntaje = fin + 0.35;
  fin = v("puntaje", enPuntaje);
  const ingresos = enPuntaje + pal("puntaje", "reúne") - 0.1;
  const arg = enPuntaje + pal("puntaje", "Argentina") - 0.1;
  const cifraArg = enPuntaje + pal("puntaje", "367") - 0.25;
  const ocde = enPuntaje + pal("puntaje", "OCDE") - 0.1;
  const cifraOcde = enPuntaje + pal("puntaje", "463") - 0.25;
  const w1 = Math.max(fin + 0.6, cifraOcde + 2.2);
  // el gráfico: la Argentina se dibuja con "Son 11 puntos menos"
  const carta = w1 + 0.4;
  const enBaja = Math.max(fin + 0.35, w1 + 1.0);
  fin = v("baja", enBaja);
  const traza = enBaja;
  const baja = enBaja + pal("baja", "Son") - 0.1;
  const masBajo = enBaja + pal("baja", "más") - 0.1;
  const enMaterias = fin + 0.3;
  fin = v("materias", enMaterias);
  const materias = enMaterias + pal("materias", "lectura") - 0.1;
  const gancho = fin + 0.5;
  fin = v("gancho-ocde", gancho);
  const enOcde = fin + 0.35;
  fin = v("ocde", enOcde);
  const lineaOcde = enOcde + pal("ocde", "OCDE") - 0.2;
  const bajaOcde = enOcde + pal("ocde", "9") - 0.2;
  const enGiro = fin + 0.3;
  fin = v("giro", enGiro);
  const giro = enGiro + pal("giro", "27") - 0.2;
  const enBrecha = fin + 0.3;
  fin = v("brecha", enBrecha);
  const brechaIni = enBrecha + pal("brecha", "109") - 0.15;
  const brechaUlt = enBrecha + pal("brecha", "96") - 0.15;
  const achico = enBrecha + pal("brecha", "Se") - 0.1;
  const w2 = Math.max(fin + 0.5, achico + 2.6);
  fin = v("gancho-provincias", w2 + 0.3);
  const enAprender = fin + 0.3;
  fin = v("aprender", enAprender);
  const pisaPais = enAprender;
  const aprender = enAprender + pal("aprender", "Aprender") - 0.1;
  const tomo = enAprender + pal("aprender", "tomó") - 0.1;
  const enNiveles = fin + 0.3;
  fin = v("niveles", enNiveles);
  const niveles = [pal("niveles", "debajo"), pal("niveles", "básico", 2), pal("niveles", "satisfactorio"), pal("niveles", "avanzado")].map((x) => enNiveles + x - 0.1);
  const enPais = fin + 0.3;
  fin = v("pais", enPais);
  const pinta = enPais + pal("pais", "55%") - 0.2;
  const enExtremos = Math.max(fin + 0.3, pinta + 3.2);
  fin = v("extremos", enExtremos);
  const top = enExtremos + pal("extremos", TOP.nombre) - 0.1;
  const bajo = enExtremos + pal("extremos", BAJO.nombre) - 0.1;
  const enDebajo = fin + 0.35;
  fin = v("debajo", enDebajo);
  const debajo = enDebajo;
  const debPais = enDebajo + pal("debajo", "uno") - 0.1;
  const debBajo = enDebajo + pal("debajo", "uno", 2) - 0.1;
  const enLimite = Math.max(fin + 0.35, debBajo + 1.8);
  fin = v("limite", enLimite);
  const limite = enLimite;
  const publico = Math.max(enLimite + 3.2, fin + 0.45);
  fin = v("publico", publico);
  const sitio = fin + 0.1;
  const enSitio = sitio + pal("sitio", "datina.com.ar") - 0.1;
  fin = v("sitio", sitio);
  const himno = fin + 0.5;
  const cierre = himno + 1.4;
  return {
    portada, fuerte, materia, w0, abre: w0 + 0.08, pregunta, pisa, despeja, queEs, ingresos, arg, cifraArg, ocde, cifraOcde,
    w1, carta, traza, baja, masBajo, materias, gancho, lineaOcde, bajaOcde, giro, brechaIni, brechaUlt, achico,
    w2, pisaPais, aprender, tomo, niveles, pinta, top, bajo, debajo, debPais, debBajo, limite, publico, sitio, enSitio, himno, cierre,
  };
})();
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 3.3 };
export const DURACION_PISA_COLLAGE = Math.max(cuadro(T.cierre) + DURACION_CIERRE_SOL, cuadro(T.himno + HIMNO.segundos) + 6);
export const marcasPisaCollage = { escenas: [0, cuadro(T.w0), cuadro(T.w1), cuadro(T.w2)], cierre: cuadro(T.cierre) };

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

// ---------- escena 0: la portada. "La nota más baja / 367 / PUNTOS / en matemática"
const PORT = G.portada;
const [PORT_CIFRA, ...PORT_RESTO] = PORT.b.split(" ");
const Portada: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    {partir(PORT.a, 12).map((l, i) => (
      <Entra key={l} t={t} en={T.portada - 0.1 + i * 0.1} dy={36}>
        <Cursiva x={64} y={470 + i * 130} tam={124} color={CREMA}>
          {l}
        </Cursiva>
      </Entra>
    ))}
    <Entra t={t} en={T.fuerte} dur={0.4} desdeEscala={1.25} origen="490px 930px">
      <Afiche x={52} y={1020} tam={440} color={DATINA.sol}>
        {PORT_CIFRA}
      </Afiche>
    </Entra>
    <Entra t={t} en={T.fuerte + 0.15} dur={0.35} desdeEscala={1.2} origen="300px 1170px">
      <Afiche x={58} y={1190} tam={170} color={DATINA.sol}>
        {PORT_RESTO.join(" ")}
      </Afiche>
    </Entra>
    <Entra t={t} en={T.materia} dy={30}>
      <Cursiva x={64} y={1320} tam={120} color={CREMA}>
        {PORT.c}
      </Cursiva>
    </Entra>
    <Entra t={t} en={T.materia + 0.2} dy={14}>
      <div style={{ position: "absolute", left: 66, top: 1370, width: 840, fontFamily: mono, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: CREMA }}>
        {`Puntaje de la Argentina en PISA ${G.puntaje.anio}, chicos de 15 años. El más bajo desde ${PRI.anio}`}
      </div>
    </Entra>
  </AbsoluteFill>
);

// ---------- escena 1: la pregunta, la Argentina y la OCDE
const PARTES = texto("pregunta").match(/^(.*?)(PISA)(.*)$/);
if (!PARTES) throw new Error(`La pregunta no dice "PISA": ${texto("pregunta")}`);
const PREG_A = partir(PARTES[1].trim(), 20);
const QUE_ES = ["Prueba internacional de la OCDE", "Una muestra de chicos de 15 años", "que van a la escuela"];
const Apertura: React.FC<{ t: number }> = ({ t }) => {
  const sube = vaivenSuave(avance(t, T.despeja, 0.7));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "64px 420px", transform: `translateY(${(-200 * sube).toFixed(1)}px) scale(${lerp(1, 0.5, sube).toFixed(4)})` }}>
        {PREG_A.map((l, i) => (
          <Entra key={l} t={t} en={T.abre + i * 0.1} dy={36}>
            <Cursiva x={64} y={520 + i * 112} tam={104} color={CREMA}>
              {l}
            </Cursiva>
          </Entra>
        ))}
        <Entra t={t} en={T.pisa} dur={0.4} desdeEscala={1.16} origen="490px 720px">
          <Afiche x={58} y={520 + PREG_A.length * 112 + 250} tam={330} ancho={866} color={DATINA.sol}>
            {`${PARTES[2]}${PARTES[3]}`}
          </Afiche>
        </Entra>
      </div>
      {QUE_ES.map((l, i) => (
        <Tira key={l} t={t} desde={T.queEs[i]} x={50} y={700 + i * 100} ancla="izquierda" giro={[-1.2, 0.9, -0.6][i]} k={10 + i} sale={T.arg - 0.4 + i * 0.04} semilla={`que${i}`} fondo={i === 0 ? DATINA.sol : i === 1 ? CREMA : "#ffffff"} style={{ ...TITULO, fontSize: 50 }}>
          {l}
        </Tira>
      ))}
      <Tira t={t} desde={T.arg} x={50} y={690} ancla="izquierda" giro={-1.6} k={2} semilla="arg" fondo={DATINA.sol} style={ROTULO}>
        Argentina
      </Tira>
      <Entra t={t} en={T.cifraArg} dy={60} dur={0.4} desdeEscala={0.96}>
        <div style={{ position: "absolute", left: 56, top: 750 }}>
          <Rodillo t={t} en={T.cifraArg + 0.08} valor={G.puntaje.argentina} formato={puntos} tam={200} color={CREMA} />
        </div>
      </Entra>
      <Tira t={t} desde={T.ocde} x={50} y={1060} ancla="izquierda" giro={1.2} k={3} semilla="ocde" fondo={OCDE} style={{ ...ROTULO, color: "#ffffff" }}>
        Promedio de la OCDE
      </Tira>
      <Entra t={t} en={T.cifraOcde} dy={60} dur={0.4} desdeEscala={0.96}>
        <div style={{ position: "absolute", left: 56, top: 1120 }}>
          <Rodillo t={t} en={T.cifraOcde + 0.08} valor={G.puntaje.ocde} formato={puntos} tam={150} color={CREMA} />
        </div>
      </Entra>
      <Entra t={t} en={T.ingresos} dy={14}>
        <div style={{ position: "absolute", left: 66, top: 1300, width: 840, fontFamily: mono, fontWeight: 700, fontSize: 30, lineHeight: 1.35, color: CREMA }}>
          La OCDE reúne sobre todo a países de ingresos altos
        </div>
      </Entra>
      <Entra t={t} en={T.cifraOcde + 0.4} dy={14}>
        <div style={{ position: "absolute", left: 66, top: 1390, width: 840, fontFamily: mono, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: CREMA }}>
          {`Puntaje promedio en matemática, chicos de 15 años escolarizados, ${G.puntaje.anio}`}
        </div>
      </Entra>
      <Fuente texto={G.fuentePisa} color={CREMA} op={avance(t, T.cifraArg, 0.4)} />
    </AbsoluteFill>
  );
};

// ---------- escena 2: PISA en matemática desde 2006, la Argentina y la OCDE
const GRAF = { x: 200, y: 720, ancho: 640, alto: 420, min: 340, max: 500 };
if (Math.min(...SERIE.map((s) => s.argentina)) < GRAF.min || Math.max(...SERIE.map((s) => s.ocde)) > GRAF.max) throw new Error("La serie de PISA se sale del eje: cambiar GRAF.min o GRAF.max");
const gx = (anio: number) => GRAF.x + ((anio - PRI.anio) / (ULT.anio - PRI.anio)) * GRAF.ancho;
const gy = (x: number) => GRAF.y + GRAF.alto - ((x - GRAF.min) / (GRAF.max - GRAF.min)) * GRAF.alto;
const ruta = (k: "argentina" | "ocde") => SERIE.map((s, i) => `${i ? "L" : "M"}${gx(s.anio).toFixed(1)},${gy(s[k]).toFixed(1)}`).join("");
const RUTA_ARG = ruta("argentina");
const RUTA_OCDE = ruta("ocde");
const TIRA_CHICA: React.CSSProperties = { ...TARJETA, fontSize: 40, fontWeight: 800, width: undefined, whiteSpace: "nowrap", padding: "12px 32px 16px" };
const SLOT = [1360, 1450, 1540];
// la llave de la distancia entre las dos líneas en un año, con su cifra
const Distancia: React.FC<{ t: number; desde: number; anio: number; valor: number; lado: "izq" | "der" }> = ({ t, desde, anio, valor, lado }) => {
  const a = back(P(t, desde, 0.4), 1.6);
  if (a <= 0) return null;
  const s = SERIE.find((x) => x.anio === anio);
  if (!s) throw new Error(`La serie no tiene ${anio}`);
  const x = gx(anio) + (lado === "izq" ? 22 : -22);
  const y0 = gy(s.ocde) + 12, y1 = gy(s.argentina) - 12;
  const ym = lerp(y0, y1, 0.5);
  return (
    <g opacity={cl(a)}>
      <path d={`M${x - (lado === "izq" ? 10 : -10)},${y0} H${x} V${lerp(y0, y1, cl(a))} H${x - (lado === "izq" ? 10 : -10)}`} fill="none" stroke={TINTA} strokeWidth={3} />
      <text x={x + (lado === "izq" ? 14 : -14)} y={ym + 12} textAnchor={lado === "izq" ? "start" : "end"} fontFamily={saira} fontWeight={900} fontSize={40} fill={TINTA}>
        {n0(valor)}
      </text>
    </g>
  );
};
const EscenaSerie: React.FC<{ t: number }> = ({ t }) => {
  const pc = P(t, T.carta, 0.55);
  const bc = back(pc);
  const trazaArg = io(P(t, T.traza, 1.4));
  const trazaOcde = io(P(t, T.lineaOcde, 1.2));
  const ultimo = back(P(t, T.masBajo, 0.4), 2);
  return (
    <AbsoluteFill>
      <Entra t={t} en={T.w1 + 0.25} dy={30}>
        <Cursiva x={64} y={330} tam={92} color={TINTA}>
          Matemática en PISA
        </Cursiva>
      </Entra>
      <Entra t={t} en={T.w1 + 0.5} dur={0.4} desdeEscala={1.12} origen="480px 440px">
        <Afiche x={60} y={490} tam={160} ancho={860} color={TINTA}>
          {`${PRI.anio} A ${ULT.anio}`}
        </Afiche>
      </Entra>
      {pc > 0 ? (
        <div style={{ position: "absolute", left: GRAF.x - 160, top: GRAF.y - 140, transform: `translateY(${(800 * (1 - bc)).toFixed(1)}px) rotate(${(-0.6 + 8 * (1 - bc)).toFixed(2)}deg)`, filter: "drop-shadow(0 14px 12px rgba(24,33,43,.2))" }}>
          <div style={{ width: GRAF.ancho + 280, height: GRAF.alto + 300, clipPath: corte("carta-pisa", 30, 8), backgroundColor: CREMA, position: "relative" }}>
            <Grano />
          </div>
        </div>
      ) : null}
      {pc >= 1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
          <text x={GRAF.x - 120} y={GRAF.y - 90} fontFamily={mono} fontWeight={500} fontSize={22} fill="#56606c">
            Puntaje promedio, chicos de 15 años
          </text>
          {[350, 400, 450, 500].map((m) => (
            <g key={m}>
              <line x1={GRAF.x} x2={GRAF.x + GRAF.ancho} y1={gy(m)} y2={gy(m)} stroke="#ddd3bb" strokeWidth={2} />
              <text x={GRAF.x - 12} y={gy(m) + 8} textAnchor="end" fontFamily={mono} fontSize={22} fill="#56606c">
                {n0(m)}
              </text>
            </g>
          ))}
          {SERIE.map((s) => (
            <text key={s.anio} x={gx(s.anio)} y={GRAF.y + GRAF.alto + 40} textAnchor="middle" fontFamily={mono} fontSize={22} fill="#56606c">
              {s.anio}
            </text>
          ))}
          {/* la OCDE, en violeta, entra cuando la voz la nombra */}
          {trazaOcde > 0 ? (
            <>
              <path d={RUTA_OCDE} fill="none" stroke={OCDE} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trazaOcde} />
              <text x={gx(PRI.anio)} y={gy(PRI.ocde) - 22} fontFamily={mono} fontWeight={700} fontSize={24} fill={OCDE} opacity={cl(trazaOcde * 3)}>
                OCDE
              </text>
            </>
          ) : null}
          <path d={RUTA_ARG} fill="none" stroke={DATINA.celesteFuerte} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trazaArg} />
          <text x={gx(PRI.anio)} y={gy(PRI.argentina) + 44} fontFamily={mono} fontWeight={700} fontSize={24} fill={DATINA.celesteFuerte} opacity={cl(trazaArg * 3)}>
            Argentina
          </text>
          {SERIE.map((s) => (
            <circle key={s.anio} cx={gx(s.anio)} cy={gy(s.argentina)} r={7} fill={DATINA.celesteFuerte} opacity={cl((trazaArg - (s.anio - PRI.anio) / (ULT.anio - PRI.anio)) * 8)} />
          ))}
          {ultimo > 0 ? (
            <g>
              <circle cx={gx(ULT.anio)} cy={gy(ULT.argentina)} r={14 * ultimo} fill={DATINA.sol} stroke={TINTA} strokeWidth={3} />
              <text x={gx(ULT.anio) - 6} y={gy(ULT.argentina) + 50} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={24} fill={TINTA} opacity={cl(ultimo)}>
                {`${puntos(ULT.argentina)} en ${ULT.anio}`}
              </text>
            </g>
          ) : null}
          <text fontFamily={mono} fontSize={19} fill="#56606c">
            {partir(`Fuente: ${G.fuentePisa}`, 70).map((r, i) => (
              <tspan key={r} x={GRAF.x - 130} y={GRAF.y + GRAF.alto + 85 + i * 25}>
                {r}
              </tspan>
            ))}
          </text>
          <Distancia t={t} desde={T.brechaIni} anio={PRI.anio} valor={G.brecha.ini} lado="izq" />
          <Distancia t={t} desde={T.brechaUlt} anio={ULT.anio} valor={G.brecha.ult} lado="der" />
        </svg>
      ) : null}
      {/* abajo del gráfico, lo que dice la voz */}
      <Tira t={t} desde={T.baja} x={540} y={SLOT[0]} giro={-0.8} k={4} sale={T.gancho} semilla="baja" fondo={TINTA} style={{ ...TIRA_CHICA, color: CREMA }}>
        {`${G.baja.puntos} puntos menos que en ${G.baja.anterior}`}
      </Tira>
      <Tira t={t} desde={T.masBajo} x={540} y={SLOT[1]} giro={1} k={5} sale={T.gancho + 0.04} semilla="masbajo" fondo={DATINA.sol} style={TIRA_CHICA}>
        {`El más bajo desde ${G.baja.desde}`}
      </Tira>
      <Tira t={t} desde={T.materias} x={540} y={SLOT[2]} giro={-0.6} k={6} sale={T.gancho + 0.08} semilla="materias" style={{ ...TIRA_CHICA, fontSize: 36 }}>
        {`En lectura, ${G.materias.lectura} menos. En ciencias, ${G.materias.ciencias} menos`}
      </Tira>
      <Tira t={t} desde={T.gancho} x={540} y={SLOT[1]} giro={-1.2} k={7} sale={T.bajaOcde} semilla="gancho" fondo={TINTA} style={{ ...TIRA_CHICA, color: CREMA, fontSize: 50 }}>
        {texto("gancho-ocde")}
      </Tira>
      <Tira t={t} desde={T.bajaOcde} x={540} y={SLOT[0]} giro={0.8} k={8} semilla="bajaocde" fondo={OCDE} style={{ ...TIRA_CHICA, color: "#ffffff" }}>
        {`OCDE: ${G.ocde.baja} puntos menos que en ${G.baja.anterior}`}
      </Tira>
      <Tira t={t} desde={T.giro} x={540} y={SLOT[1]} giro={-0.7} k={9} semilla="giro" style={{ ...TIRA_CHICA, fontSize: 36 }}>
        {`Desde ${PRI.anio}: OCDE, ${G.ocde.bajaLarga} menos. Argentina, ${G.ocde.bajaArgLarga} menos`}
      </Tira>
      <Tira t={t} desde={T.achico} x={540} y={SLOT[2]} giro={1.1} k={10} semilla="achico" fondo={DATINA.sol} style={{ ...TIRA_CHICA, fontSize: 38 }}>
        Se achicó, pero no porque la Argentina mejorara
      </Tira>
    </AbsoluteFill>
  );
};

// ---------- escena 3: Aprender por provincia, en un mapa de papel
const VALOR = Object.fromEntries(AP.map((p) => [p.codigo, p.valor]));
const MIN = BAJO.valor, MAX = TOP.valor;
const escala = (x: number) => interpolateColors((x - MIN) / (MAX - MIN), [0, 1], [DATINA.celesteSuave, DATINA.celesteFuerte]);
const CAM_PAIS: Cam = { fx: MAPA.ancho / 2, fy: MAPA.alto / 2, s: 1.0, sx: 715, sy: 1080 };
// dónde queda en el cuadro el centro de una jurisdicción, con la cámara del país
const enCuadro = (cod: string) => {
  const c = piezaMapa(cod).c;
  return { x: CAM_PAIS.sx + (c[0] - CAM_PAIS.fx) * CAM_PAIS.s, y: CAM_PAIS.sy + (c[1] - CAM_PAIS.fy) * CAM_PAIS.s };
};
// un anillo alrededor de una jurisdicción chica, que se dibuja con la voz
const Anillo: React.FC<{ t: number; desde: number; hasta: number; cod: string; color: string }> = ({ t, desde, hasta, cod, color }) => {
  const a = back(P(t, desde, 0.4), 1.6) * (1 - avance(t, hasta, 0.25));
  if (a <= 0) return null;
  const { x, y } = enCuadro(cod);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={x} cy={y} r={34 * a} fill="none" stroke={color} strokeWidth={7} />
      <circle cx={x} cy={y} r={34 * a} fill="none" stroke={TINTA} strokeWidth={2} />
    </svg>
  );
};
const piezaAprender = (cod: string, t: number): Pieza => {
  const pinta = P(t, T.pinta + (AP.findIndex((p) => p.codigo === cod) / AP.length) * 0.8, 0.3);
  const x = VALOR[cod];
  if (x === undefined) throw new Error(`Aprender no tiene la jurisdicción ${cod}`);
  if (cod === TOP.codigo) {
    const p = P(t, T.top, 0.3);
    return { color: interpolateColors(p, [0, 1], [interpolateColors(pinta, [0, 1], ["#ffffff", escala(x)]), DATINA.sol]), op: lerp(0.55, 0.95, Math.max(pinta, p)), levanta: back(P(t, T.top, 0.45), 2) };
  }
  if (cod === BAJO.codigo) {
    const p = P(t, T.bajo, 0.3);
    return { color: interpolateColors(pinta, [0, 1], ["#ffffff", escala(x)]), op: lerp(0.55, 0.95, pinta), levanta: back(P(t, T.bajo, 0.45), 2), tinta: p };
  }
  return { color: interpolateColors(pinta, [0, 1], ["#ffffff", escala(x)]), op: lerp(0.55, 0.95, pinta) };
};
// "uno de cada cinco": cuántos chicos dibujar
const NUMEROS: Record<string, number> = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const cuantos = (u: string) => {
  const n = NUMEROS[u.split(" ").at(-1) ?? ""];
  if (!n) throw new Error(`No sé cuántos chicos dibujar para "${u}"`);
  return n;
};
const N_PAIS = cuantos(G.pais.unoDeCada);
const N_BAJO = cuantos(G.bajo.unoDeCada);
const NIVELES = ["Debajo del básico", "Básico", "Satisfactorio", "Avanzado"];
const LIMITE = partir(texto("limite"), 24);
const INFORMATIVO = G.informativo.map((cod) => {
  const p = AP.find((x) => x.codigo === cod);
  if (!p) throw new Error(`Aprender no tiene la jurisdicción ${cod}`);
  return p.nombre;
});
// una fila de chicos (figuras de personas, en naranja la que cuenta)
const NARANJA = "#f0861a";
const Chicos: React.FC<{ t: number; desde: number; n: number; x: number; y: number }> = ({ t, desde, n, x, y }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = back(P(t, desde + i * 0.08, 0.4), 1.8);
      if (a <= 0) return null;
      const cx = x + i * 92;
      const color = i === 0 ? NARANJA : "#c9c2b0";
      return (
        <g key={i} transform={`translate(${cx} ${y + 40 * (1 - a)}) scale(${a})`}>
          <circle cx={0} cy={-58} r={20} fill={color} stroke={TINTA} strokeWidth={3} />
          <path d="M-30,30 V-12 Q-30,-32 -10,-32 H10 Q30,-32 30,-12 V30 Z" fill={color} stroke={TINTA} strokeWidth={3} />
        </g>
      );
    })}
  </svg>
);
const EscenaMapa: React.FC<{ t: number }> = ({ t }) => {
  const deja = io(P(t, T.publico - 0.2, 0.35));
  const leyenda = avance(t, T.pinta, 0.4) * (1 - avance(t, T.top - 0.3, 0.3));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - deja }}>
        <MapaPapel t={t} entra={T.w2 + 0.55} cam={CAM_PAIS} pieza={piezaAprender} arriba={[TOP.codigo, BAJO.codigo]} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - avance(t, T.pisaPais, 0.3) }}>
        <Entra t={t} en={T.w2 + 0.25} dy={30}>
          <Cursiva x={540} y={370} tam={100} ancla="middle" color={DATINA.celesteFuerte}>
            {texto("gancho-provincias")}
          </Cursiva>
        </Entra>
      </div>
      <Tira t={t} desde={T.pisaPais} x={540} y={385} giro={-1} k={1} sale={T.pinta - 0.3} semilla="pisapais" style={{ ...TITULO, fontSize: 48 }}>
        PISA mide al país entero
      </Tira>
      <Tira t={t} desde={T.aprender} x={540} y={490} giro={1.2} k={2} sale={T.pinta - 0.26} semilla="aprender" fondo={DATINA.sol} style={{ ...TITULO, fontSize: 48 }}>
        {`Las provincias, con Aprender ${G.aprenderAnio}`}
      </Tira>
      <Tira t={t} desde={T.aprender + 0.5} x={540} y={580} giro={-0.6} k={3} sale={T.pinta - 0.22} semilla="sexto" style={{ ...TITULO, fontSize: 40 }}>
        Se tomó a todo 6.º grado
      </Tira>
      {/* los cuatro niveles de Aprender */}
      {NIVELES.map((n, i) => (
        <Tira key={n} t={t} desde={T.niveles[i]} x={60} y={720 + i * 92} ancla="izquierda" giro={[-1, 0.8, -0.6, 1][i]} k={30 + i} sale={T.pinta - 0.3 + i * 0.03} semilla={`nivel${i}`} fondo={[TINTA, "#ffffff", DATINA.celeste, DATINA.celesteFuerte][i]} style={{ ...TITULO, fontSize: 46, color: i === 0 || i === 3 ? "#ffffff" : TINTA }}>
          {n}
        </Tira>
      ))}
      {/* el país y la escala de colores */}
      <Tira t={t} desde={T.pinta - 0.4} x={60} y={420} ancla="izquierda" giro={-1.4} k={4} sale={T.top - 0.3} semilla="todo" fondo={DATINA.sol} style={ROTULO}>
        Todo el país
      </Tira>
      <Tira t={t} desde={T.pinta - 0.2} x={60} y={560} ancla="izquierda" giro={1} k={5} dy={700} sale={T.top - 0.26} semilla="todo-cifra" fondo={CREMA} style={CIFRA}>
        <Rodillo t={t} en={T.pinta} valor={G.pais.logra} formato={pct} tam={120} color={TINTA} />
      </Tira>
      <div style={{ position: "absolute", left: 66, top: 660, width: 400, fontFamily: mono, fontWeight: 500, fontSize: 25, lineHeight: 1.3, color: TINTA, opacity: leyenda }}>
        {`llegó al nivel satisfactorio o avanzado en matemática, 6.º grado, ${G.aprenderAnio}`}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: leyenda }}>
        <defs>
          <linearGradient id="pisa-escala">
            <stop offset="0" stopColor={DATINA.celesteSuave} />
            <stop offset="1" stopColor={DATINA.celesteFuerte} />
          </linearGradient>
        </defs>
        <rect x={66} y={1370} width={360} height={26} fill="url(#pisa-escala)" stroke={TINTA} strokeWidth={2} />
        <text x={66} y={1428} fontFamily={mono} fontSize={22} fill={TINTA}>
          {pct(MIN)}
        </text>
        <text x={426} y={1428} textAnchor="end" fontFamily={mono} fontSize={22} fill={TINTA}>
          {pct(MAX)}
        </text>
      </svg>
      {/* Neuquén: la Secretaría de Educación publica su dato solo a título informativo */}
      {INFORMATIVO.length ? (
        <div style={{ position: "absolute", left: 66, top: 1448, width: 420, fontFamily: mono, fontWeight: 500, fontSize: 21, lineHeight: 1.3, color: TINTA, opacity: avance(t, T.pinta, 0.4) * (1 - avance(t, T.limite - 0.2, 0.3)) }}>
          {`${INFORMATIVO.join(", ")}: participación debajo del mínimo, dato solo informativo`}
        </div>
      ) : null}
      {/* la primera y la última */}
      <Tira t={t} desde={T.top} x={60} y={420} ancla="izquierda" giro={1.4} k={6} sale={T.bajo - 0.3} semilla="top" fondo={DATINA.sol} style={ROTULO}>
        {TOP.nombre}
      </Tira>
      <Tira t={t} desde={T.top + 0.15} x={60} y={575} ancla="izquierda" giro={-1.1} k={7} dy={700} sale={T.bajo - 0.26} semilla="top-cifra" fondo={CREMA} style={CIFRA}>
        <Rodillo t={t} en={T.top + 0.2} valor={TOP.valor} formato={pct} tam={130} color={TINTA} />
      </Tira>
      <Tira t={t} desde={T.bajo} x={60} y={420} ancla="izquierda" giro={-1.3} k={8} sale={T.debajo} semilla="bajo" fondo={TINTA} style={{ ...ROTULO, color: CREMA }}>
        {BAJO.nombre}
      </Tira>
      <Tira t={t} desde={T.bajo + 0.15} x={60} y={575} ancla="izquierda" giro={1} k={9} dy={700} sale={T.debajo + 0.04} semilla="bajo-cifra" fondo={CREMA} style={CIFRA}>
        <Rodillo t={t} en={T.bajo + 0.2} valor={BAJO.valor} desde={TOP.valor} formato={pct} tam={130} color={TINTA} />
      </Tira>
      {/* debajo del nivel básico */}
      <Tira t={t} desde={T.debajo} x={540} y={385} giro={-1} k={11} sale={T.limite - 0.2} semilla="debajo" fondo={DATINA.sol} style={{ ...TITULO, fontSize: 50 }}>
        Debajo del nivel básico
      </Tira>
      <Tira t={t} desde={T.debPais} x={60} y={520} ancla="izquierda" giro={0.8} k={12} sale={T.limite - 0.16} semilla="deb-pais" style={{ ...TITULO, fontSize: 40 }}>
        {`Todo el país: ${G.pais.unoDeCada}`}
      </Tira>
      <Tira t={t} desde={T.debBajo} x={60} y={760} ancla="izquierda" giro={-0.9} k={13} sale={T.limite - 0.12} semilla="deb-bajo" fondo={TINTA} style={{ ...TITULO, fontSize: 40, color: CREMA }}>
        {`${BAJO.nombre}: ${G.bajo.unoDeCada}`}
      </Tira>
      {LIMITE.map((l, i) => (
        <Tira key={l} t={t} desde={T.limite + i * 0.45} x={540 + [-12, 16, -6][i % 3]} y={400 + i * 86} giro={[1, -0.9, 0.7][i % 3]} k={40 + i} sale={T.publico - 0.2 + i * 0.03} semilla={`limite${i}`} fondo={i === 0 ? TINTA : "#ffffff"} style={{ ...TITULO, fontSize: 50, color: i === 0 ? CREMA : TINTA }}>
          {l}
        </Tira>
      ))}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - avance(t, T.limite - 0.2, 0.3) }}>
        <Chicos t={t} desde={T.debPais + 0.2} n={N_PAIS} x={110} y={640} />
        <Chicos t={t} desde={T.debBajo + 0.2} n={N_BAJO} x={110} y={880} />
      </div>
      <Anillo t={t} desde={T.top} hasta={T.debajo} cod={TOP.codigo} color={DATINA.sol} />
      <Fuente texto={G.fuenteAprender} color="#3a3f47" fondo="rgba(246,238,219,.88)" op={avance(t, T.pinta, 0.4) * (1 - deja)} />
      <Final t={t} publico={T.publico} sitio={T.sitio} enSitio={T.enSitio} pregunta={texto("publico")} busca="Buscala en" />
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
  pon("whoosh-camara", T.portada - 0.25, 0.6);
  pon("caja-golpe", T.fuerte + 0.04, 0.55);
  pon("caja-golpe", T.fuerte + 0.19, 0.35);
  papel(T.materia, 0.3);
  pon("whoosh-camara", T.abre, 0.7);
  pon("caja-golpe", T.pisa + 0.04, 0.5);
  pon("whoosh-camara", T.despeja, 0.8);
  papel(T.arg, 0.36);
  conteo(T.cifraArg + 0.08, 3);
  T.queEs.forEach((x, i) => papel(x, 0.3 - i * 0.03));
  papel(T.ocde, 0.36);
  conteo(T.cifraOcde + 0.08, 3);
  for (const w of [T.w0, T.w1, T.w2]) pon("whoosh-camara", w - 0.4, 0.75);
  papel(T.w1 + 0.25, 0.22);
  pon("caja-golpe", T.w1 + 0.54, 0.45);
  papel(T.carta, 0.36);
  pon("lapiz", T.traza, 0.3);
  papel(T.baja, 0.32);
  pon("caja-pop", T.masBajo, 0.35);
  papel(T.masBajo, 0.28);
  papel(T.materias, 0.28);
  papel(T.gancho, 0.36);
  pon("sello", T.gancho + 0.3, 0.4);
  pon("lapiz", T.lineaOcde, 0.3);
  papel(T.bajaOcde, 0.32);
  papel(T.giro, 0.32);
  pon("caja-pop", T.brechaIni, 0.3);
  pon("caja-pop", T.brechaUlt, 0.3);
  papel(T.achico, 0.32);
  pon("sello", T.achico + 0.3, 0.4);
  papel(T.w2 + 0.25, 0.22);
  for (let i = 0; i < 24; i += 3) papel(T.w2 + 0.55 + i * 0.05, 0.18);
  papel(T.pisaPais, 0.3);
  papel(T.aprender, 0.3);
  papel(T.tomo, 0.26);
  T.niveles.forEach((x) => papel(x, 0.26));
  pon("lapiz", T.pinta, 0.3);
  conteo(T.pinta, 2);
  pon("caja-pop", T.top + 0.1, 0.35);
  conteo(T.top + 0.2, 3);
  pon("caja-pop", T.bajo + 0.1, 0.35);
  conteo(T.bajo + 0.2, 3);
  papel(T.debajo, 0.32);
  papel(T.debPais, 0.28);
  papel(T.debBajo, 0.28);
  LIMITE.forEach((_, i) => papel(T.limite + i * 0.45, 0.3));
  papel(T.publico, 0.36);
  papel(T.sitio, 0.3);
  pon("caja-golpe", T.enSitio + 0.05, 0.4);
  return e;
})();

// la portada en tinta, la pregunta en celeste, la serie en el amarillo del sol y el mapa sobre papel crema
const FONDOS = [TINTA, DATINA.celesteFuerte, DATINA.sol, CREMA];
export const PisaCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = enPoses(frame, fps) / fps;
  const escena = t < T.w0 ? 0 : t < T.w1 ? 1 : t < T.w2 ? 2 : 3;
  return (
    <AbsoluteFill style={{ fontFamily: saira }}>
      <Filtros />
      <FiltrosAfiche />
      <Fondo color={FONDOS[escena]} />
      {escena === 0 ? <Portada t={t} /> : null}
      {escena === 1 ? <Apertura t={t} /> : null}
      {escena === 2 ? <EscenaSerie t={t} /> : null}
      {escena === 3 ? <EscenaMapa t={t} /> : null}
      <Cortina t={t} medio={T.w0} color={DATINA.celeste} semilla="cortina0" />
      <Cortina t={t} medio={T.w1} color={DATINA.celesteFuerte} semilla="cortina1" />
      <Cortina t={t} medio={T.w2} color={DATINA.sol} semilla="cortina2" />
      {frame < cuadro(T.cierre) + 40 ? <FirmaDatina zonaSegura color={escena < 2 ? CREMA : "#5d5b54"} /> : null}
      <Sequence from={cuadro(T.cierre)}>
        <CierreSol />
      </Sequence>
      <Sonido voz={vozFrases} en={VOZ.en} efectos={EFECTOS} musica={MUSICA} himno={T.himno} cierre={T.cierre} />
    </AbsoluteFill>
  );
};
