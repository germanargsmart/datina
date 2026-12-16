// ¿Cuántos ceros le sacó la Argentina a su moneda? (16 de diciembre de 2026). El video entero con la sexta toma de la
// voz (guion "desde 1983", scripts/guion-voz-inflacion-ceros.mjs) en el estilo 3 que eligió el autor: documental, fondo
// oscuro, billetes recortados en color, cifras en el amarillo del sol, el edificio del Banco Central apagado atrás y la
// lluvia de billetes en la apertura y en "Entonces". Cada momento atado a la palabra que lo dice (cue()). Todo a 24 poses
// (familia B, como la lluvia).
//
// NO SE PUEDE PUBLICAR TODAVÍA: los billetes y la foto del edificio son las imágenes que pasó el autor (public/local/,
// fuera de git, sin licencia conocida). Ver ESTADO.md.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { PAPEL } from "../../estilo/papel";
import { enPoses } from "../../estilo/reloj";
import { n0, n2, pct } from "../../estilo/textos";
import { zonas } from "../../estilo/zonas";
import type { IdMusica } from "../../estilo/musicas";
import { ANTON, COURIER, Palabra, PLAYFAIR } from "../natalidad40/piezas";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import {
  duracionConCierre,
  type Efecto,
  enOrden,
  SonidoVox,
  tecleo,
  tiemposDeVoz,
} from "../otros-datos/voz";
import { VELOCIDAD_CIERRE } from "../pensiones-invalidez/Escena";
import { local, Lluvia, NOCHE, Recorte } from "./Serio";
import datos from "../../datos/inflacion.json";
import guion from "../../datos/inflacion-ceros-voz.json";
import vozClaudio from "../../datos/inflacion-ceros-40s-claudio-palabras-final.json";

const VOZ = {
  archivo: "voz/inflacion-ceros-40s-claudio-final.wav",
  palabras: vozClaudio as VozEditada,
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CLARO = "#b9b2a2"; // texto secundario sobre el fondo oscuro
const APAGADO = "#5b544a";

// ─── Los datos y lo que leyó la voz ────────────────────────────────────────────────────────────────────────────
const MONEDAS = datos.monedas.map((m) => ({
  ...m,
  anio: Number(m.vigencia.slice(0, 4)),
}));
const TOTAL = MONEDAS.reduce((a, m) => a + m.ceros, 0);
const DESDE = MONEDAS[0].anio;
const EN_DEMOCRACIA = MONEDAS.filter((m) => m.enDemocracia);
const DEMO = EN_DEMOCRACIA.reduce((a, m) => a + m.ceros, 0);
const ANIO_DEMO = Number(datos.democracia.slice(0, 4));
const AUSTRAL = MONEDAS.find((m) => m.moneda === "Austral")!;
const PESO = MONEDAS.at(-1)!;
// Toma 7 (16/12/2026): lo que compraba un peso de entonces y lo que vale hoy todo el efectivo de fines de 1983
const COMPRABA = Math.round(datos.pesoDemocraciaHoy);
const CIRC = datos.circulacion1983;
const PLATA_HOY = Math.round(datos.circulacion1983Hoy / 100) * 100;
const BOLETO = datos.colectivo;
const BOLETOS = datos.circulacion1983Hoy / BOLETO.precio;
const VIAJES = Math.ceil(BOLETOS);
// "1/12/2026", sin ceros adelante
const fecha = (iso: string) => iso.split("-").reverse().map(Number).join("/");
const MULT = Math.floor(datos.multiplicoDemocracia / 1e9) * 1e9;
const MULT_TEXTO = n0(MULT / 1e6);
const CON_DOS = datos.serie.filter((s) => s.valor >= 10);
const REGION = Object.fromEntries(datos.mundo.region.map((r) => [r.codigo, r]));
const PERU = REGION.PER;
const URU = REGION.URY;
const ANIO_ULT = datos.serie.at(-1)!.anio;
const ARG = datos.serie.filter((s) => s.anio > URU.ultimoAlto!);
const ARG_UN_DIGITO = ARG.filter((s) => s.valor < 10).length;
const MES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const MES_ULT = `${MES[Number(datos.mesUlt.slice(5, 7)) - 1]} de ${datos.mesUlt.slice(0, 4)}`;

const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => `${x.parte}.${x.id}` === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
// La voz tiene que haber leído lo que dicen los datos de hoy
if (
  !fraseDe("gancho.respuesta").startsWith(
    `${TOTAL} desde ${DESDE}, y ${DEMO} desde`,
  ) ||
  !fraseDe("gancho.compraba").includes(n0(COMPRABA)) ||
  !fraseDe("gancho.plata").includes(n0(PLATA_HOY)) ||
  !fraseDe("gancho.colectivo").includes(`${VIAJES} viajes`) ||
  !fraseDe("entonces.hoy").includes(`${MULT_TEXTO} millones`) ||
  !fraseDe("region.peru").includes(String(PERU.seguidosUnDigito)) ||
  !fraseDe("region.uruguay").includes(String(URU.seguidosUnDigito)) ||
  !fraseDe("region.argentina").includes(`${ARG_UN_DIGITO} veces`) ||
  guion.mesUlt !== datos.mesUlt ||
  guion.anioMide !== datos.anioIni - 1 ||
  !fraseDe("fondo.vivimos").includes(
    `${Math.round((CON_DOS.length / datos.serie.length) * 10)} de cada 10`,
  ) ||
  // "diez millones" lo escribe así el guion para 10 elevado a 7
  10 ** DEMO !== 1e7 ||
  !fraseDe("gancho.millones").includes("diez millones") ||
  // "En esos mismos 22 años": los de la Argentina son los de Uruguay
  ARG.length !== URU.seguidosUnDigito
) {
  throw new Error(
    "La voz leyó otro texto que el que dan los datos: node scripts/guion-voz-inflacion-ceros.mjs y volver a leer la voz",
  );
}
if (VIAJES - BOLETOS < 0.15)
  throw new Error(
    "El efectivo de 1983 ya casi paga el último boleto: reescribir la frase",
  );

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue, enPregunta } = tiemposDeVoz(
  guion.frases,
  VOZ.palabras,
  "guiones/inflacion-ceros-voz.md",
);
const PREGUNTA = guion.pregunta;
const COMENTARIOS = fraseDe("cierre.causa");
const M = {
  palabras: enPregunta("gancho.pregunta", PREGUNTA),
  trece: cue("gancho.respuesta", String(TOTAL)),
  siete: cue("gancho.respuesta", String(DEMO)),
  // 2. un peso de hoy
  corteMillones: cue("gancho.millones", "Un"),
  peso: cue("gancho.millones", "peso"),
  diez: cue("gancho.millones", "diez"),
  fines: cue("gancho.millones", "fines"),
  // 2b. lo que compraba uno de aquellos (en la misma escena)
  pero: cue("gancho.compraba", "Pero"),
  cuesta: cue("gancho.compraba", "cuesta"),
  // 3. todo el efectivo de 1983 y los boletos
  cortePlata: cue("gancho.plata", "Y"),
  efectivo: cue("gancho.plata", "efectivo"),
  seisMil: cue("gancho.plata", n0(PLATA_HOY)),
  boletos: cue("gancho.colectivo", "No"),
  viajes: cue("gancho.colectivo", String(VIAJES)),
  // 4. las monedas
  corteMonedas: cue("fondo.detras", "Cada"),
  monedas: ["moneda", "nueva", "vino", "borrar"].map((p) =>
    cue("fondo.detras", p),
  ),
  // 5. los años con dos dígitos
  corteAnios: cue("fondo.registro", "Hay"),
  mil943: cue("fondo.registro", String(datos.anioIni - 1) + "."),
  ocho: cue("fondo.vivimos", "8"),
  digitos: cue("fondo.vivimos", "dígitos."),
  // 6. la hiperinflación
  corteHiper: cue("giro.monedas", "Entre"),
  austral: cue("giro.monedas", "austral"),
  pesoActual: cue("giro.monedas", "peso"),
  // la cifra entra con "llegó": con "hiperinflación" no llegaba a verse 1,2 s antes de Perú
  hiper: cue("giro.monedas", "llegó"),
  // 7. la región
  corteRegion: cue("region.peru", "Perú"),
  peru: cue("region.peru", String(PERU.seguidosUnDigito)),
  uruguay: cue("region.uruguay", "Uruguay,"),
  uruguayCifra: cue("region.uruguay", `${URU.seguidosUnDigito}.`),
  argentina: cue("region.argentina", "Argentina"),
  argentinaCifra: cue("region.argentina", String(ARG_UN_DIGITO)),
  // 8. Entonces
  corteEntonces: cue("entonces.hoy", "Entonces,"),
  democracia: cue("entonces.hoy", "democracia,"),
  mas: cue("entonces.hoy", "más"),
  mult: cue("entonces.hoy", MULT_TEXTO),
  // 9. la pregunta para los comentarios
  corteCierre: cue("cierre.causa", "¿Por"),
  palabrasCierre: enPregunta("cierre.causa", COMENTARIOS),
  leemos: cue("cierre.leemos", "Te"),
  datina: cue("cierre.datina", "Datina."),
};
enOrden([
  ...M.palabras,
  M.trece,
  M.siete,
  M.corteMillones,
  M.peso,
  M.diez,
  M.fines,
  M.pero,
  M.cuesta,
  M.cortePlata,
  M.efectivo,
  M.seisMil,
  M.boletos,
  M.viajes,
  M.corteMonedas,
  ...M.monedas,
  M.corteAnios,
  M.mil943,
  M.ocho,
  M.digitos,
  M.corteHiper,
  M.austral,
  M.pesoActual,
  M.hiper,
  M.corteRegion,
  M.peru,
  M.uruguay,
  M.uruguayCifra,
  M.argentina,
  M.argentinaCifra,
  M.corteEntonces,
  M.democracia,
  M.mas,
  M.mult,
  ...M.palabrasCierre, // la primera es el corte
  M.leemos,
  M.datina,
]);
// Cada rótulo se ve entero 1,2 s (36 cuadros) antes de su corte. La entrada de un rótulo dura hasta 8 cuadros.
const ENTRA = 8;
// La montaña rusa de la inflación (escenas 5 y 6): la línea recorre todos los años y el techo del eje sube dos veces
const SERIE = datos.serie;
const TECHO_INICIO = 130; // por ciento: entran todos los años hasta que la línea lo pasa por primera vez
const I_SALTO = SERIE.findIndex((s) => s.valor > TECHO_INICIO);
const MIL = 1000; // los años que no entran hasta que el techo se aleja
const HIPER = SERIE.filter((s) => s.valor >= MIL);
const TECHO_MEDIO =
  1.1 * Math.max(...SERIE.filter((s) => s.valor < MIL).map((s) => s.valor));
const TECHO_FINAL = 1.07 * datos.record.valor;
const MARCAS_EJE = [50, 100, 250, 500, 1000, 2000, 3000, 4000];
const DECADAS = Array.from(
  new Set(SERIE.map((s) => Math.ceil(s.anio / 10) * 10)),
).filter((a) => a <= SERIE[SERIE.length - 1].anio);
const GRIS_RIEL = "#8f8777";
const INICIO_LINEA = M.corteAnios + 8;
const finLinea = M.ocho + 48; // la línea y la cuenta terminan acá, 1,2 s antes del corte
const cuadroDe = (i: number) =>
  INICIO_LINEA + (i / (SERIE.length - 1)) * (finLinea - INICIO_LINEA);
// a paso parejo, como el subrayado y la barra de marcador de estilo/02-movimiento.md
const cabezaEn = (f: number) =>
  interpolate(f, [INICIO_LINEA, finLinea], [0, SERIE.length - 1], clamp);
const suave = { ...clamp, easing: Easing.inOut(Easing.cubic) };
// el techo sube cuando la línea está por pasarlo, y se aleja del todo entre "peso actual" y "llegó"
const subeEn = (f: number) =>
  interpolate(
    f,
    [cuadroDe(I_SALTO - 2.5), cuadroDe(I_SALTO - 2.5) + 12],
    [0, 1],
    suave,
  );
const alejaEn = (f: number) =>
  interpolate(f, [M.pesoActual + 4, M.hiper - 2], [0, 1], suave);
const techoEn = (f: number) =>
  TECHO_INICIO *
  (TECHO_MEDIO / TECHO_INICIO) ** subeEn(f) *
  (TECHO_FINAL / TECHO_MEDIO) ** alejaEn(f);
const PASO_BOLETO = 3; // cuadros entre un boleto y el siguiente
for (const [rotulo, t, corte] of [
  ["el 7 de la democracia", M.siete, M.corteMillones],
  ["lo que compraba un peso de 1983", M.cuesta, M.cortePlata],
  ["el efectivo de 1983, hoy", M.seisMil, M.corteMonedas],
  ["el último boleto", M.boletos + PASO_BOLETO * (VIAJES - 1), M.corteMonedas],
  ["la última moneda", M.monedas[3], M.corteAnios],
  ["la cuenta de los años", finLinea, M.corteHiper],
  ["la hiperinflación", M.hiper + 4, M.corteRegion],
  ["las veces de la Argentina", M.argentinaCifra, M.corteEntonces],
  ["los 4.000 millones", M.mult, M.corteCierre],
  ["el pedido de comentarios", M.leemos, M.datina],
] as const) {
  if (corte - (t + ENTRA) < 36)
    throw new Error(
      `${rotulo} no se ve entero 1,2 s antes del corte (${corte - t - ENTRA} cuadros)`,
    );
}

export const DURACION_INFLACION_CEROS = duracionConCierre(
  VOZ.palabras,
  M.datina,
  VELOCIDAD_CIERRE,
);
export const marcasInflacionCeros: Marcas = {
  escenas: [
    0,
    M.corteMillones,
    M.pero,
    M.cortePlata,
    M.boletos,
    M.corteMonedas,
    M.corteAnios,
    M.corteHiper,
    M.corteRegion,
    M.corteEntonces,
    M.corteCierre,
  ],
  cierre: M.datina,
};

// ─── Piezas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const entra = (f: number, desde: number, dur = ENTRA) =>
  interpolate(f, [desde, desde + dur], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
const golpe = (f: number, desde: number) =>
  interpolate(f, [desde, desde + 6], [1.25, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });

const Edificio: React.FC<{ opacidad?: number; arriba?: number }> = ({
  opacidad = 0.2,
  arriba = 0.4,
}) => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <Img
      src={local("edificio-bcra-autor.png")}
      style={{
        position: "absolute",
        left: 0,
        top: arriba * H,
        width: W,
        opacity: opacidad,
        filter: "grayscale(1) contrast(1.2)",
        maskImage:
          "linear-gradient(transparent, black 30%, black 70%, transparent)",
      }}
    />
  );
};

const Luz: React.FC<{ y?: number }> = ({ y = 50 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse 60% 40% at 50% ${y}%, rgba(255,240,200,0.13), transparent 70%)`,
    }}
  />
);

// Texto que entra subiendo un poco
const Entra: React.FC<{
  f: number;
  desde: number;
  style: React.CSSProperties;
  children: React.ReactNode;
}> = ({ f, desde, style, children }) => {
  const { height: H } = useVideoConfig();
  if (f < desde) return null;
  const k = entra(f, desde);
  return (
    <div
      style={{
        position: "absolute",
        opacity: k,
        translate: `${style.translate ?? "0 0"}`,
        marginTop: (1 - k) * 0.012 * H,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// La fuente de cada escena, abajo a la izquierda, dentro de la zona segura
const Fuente: React.FC<{ f: number; desde: number; texto: string }> = ({
  f,
  desde,
  texto,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zonas(W, H)!;
  const L = Math.min(W, H);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: z.bottom + 0.09 * H,
          background:
            "linear-gradient(rgba(27,25,22,0), rgba(27,25,22,0.92) 35%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: z.left,
          bottom: z.bottom,
          width: W - z.left - z.right,
          fontFamily: COURIER,
          fontStyle: "italic",
          fontSize: 0.025 * L,
          lineHeight: 1.3,
          color: CLARO,
          opacity: entra(f, desde + 4),
        }}
      >
        {texto}
      </div>
    </>
  );
};

// La pregunta del título, arriba todo el video, palabra por palabra con la voz
const Pregunta: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const z = zonas(W, H)!;
  const L = Math.min(W, H);
  return (
    <div
      style={{
        position: "absolute",
        left: z.left,
        top: z.top,
        width: W - z.left - z.right - 0.17 * W,
        filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.9))",
      }}
    >
      <div
        style={{
          fontFamily: PLAYFAIR,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: 0.062 * L,
          lineHeight: 1.08,
          color: PAPEL,
        }}
      >
        {PREGUNTA.split(" ").map((p, i) => (
          <React.Fragment key={i}>
            {i ? " " : null}
            <Palabra f={f} desde={M.palabras[i]} L={L}>
              {p}
            </Palabra>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

// Una franja oscura detrás de las cifras, para que se lean sobre la lluvia
const Franja: React.FC<{ arriba: number; alto: number; k: number }> = ({
  arriba,
  alto,
  k,
}) => {
  const { height: H } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: arriba * H,
        height: alto * H,
        opacity: k,
        background:
          "linear-gradient(rgba(27,25,22,0), rgba(27,25,22,0.8) 22%, rgba(27,25,22,0.8) 78%, rgba(27,25,22,0))",
      }}
    />
  );
};

// En las escenas con lluvia, una sombra arriba para que la pregunta se lea sobre los billetes que caen. Va debajo de
// los textos de la escena (si no, apaga "Los precios, de diciembre de...")
const SombraPregunta: React.FC = () => {
  const { height: H } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 0.3 * H,
        background:
          "linear-gradient(rgba(27,25,22,0.92) 72%, rgba(27,25,22,0))",
      }}
    />
  );
};

// ─── 1. La lluvia: 13 desde 1970, y 7 desde la vuelta de la democracia ────────────────────────────────────────────
// Aperturas de prueba (16/12/2026, el autor: "me faltan cosas más creativas, algo seguro para un hook"). La voz es la
// misma: cambia solo lo que se ve hasta el "13". "lluvia" es la que eligió el autor y la que sale si no se pide otra.
export type TipoApertura = "lluvia" | "ceros" | "rusa";
const LLUVIA_TARDE = M.trece - 14; // en las aperturas de prueba los billetes empiezan a caer recién con el "13"
const PASO_CERO = 2; // cuadros entre un cero que cae y el siguiente
const T_CEROS = M.trece - PASO_CERO * TOTAL - 2; // el último cae justo antes del "13"
const CerosQueCaen: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const letras = [...n0(10 ** TOTAL)];
  const cuantos = letras.filter((c) => c === "0").length;
  let visto = 0;
  const fuera = interpolate(f, [M.trece - 2, M.trece + 4], [1, 0], clamp);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0.47 * W,
          top: 0.315 * H,
          translate: "-50% -50%",
          display: "flex",
          alignItems: "baseline",
          whiteSpace: "nowrap",
          fontFamily: ANTON,
          fontSize: 0.105 * L,
          lineHeight: 1,
          opacity: entra(f, 4, 5),
        }}
      >
        {letras.map((c, i) => {
          // de derecha a izquierda: el cero de más a la derecha cae primero
          const esCero = c === "0";
          if (esCero) visto++;
          const orden = cuantos - (esCero ? visto : visto + 1); // el punto se va con el cero de su derecha
          const t = T_CEROS + Math.max(0, orden) * PASO_CERO;
          const d = Math.max(0, f - t);
          const lado = random(`cero-${i}`) - 0.5;
          if (!esCero && c !== ".")
            return (
              <span key={i} style={{ color: PAPEL, opacity: fuera }}>
                {c}
              </span>
            );
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: DATINA.sol,
                opacity:
                  c === "."
                    ? d > 0
                      ? 0
                      : 1
                    : interpolate(d, [10, 22], [1, 0], clamp),
                translate: `${lado * d * 0.01 * W}px ${0.0022 * H * d * d}px`,
                rotate: `${lado * d * 14}deg`,
              }}
            >
              {c}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0.47 * W,
          top: 0.365 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.032 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
          opacity: entra(f, 8, 5) * fuera,
        }}
      >
        {MONEDAS[0].equivale.replace(/^[\d.]+ /, "")} de {DESDE - 1} = {n0(1)}{" "}
        peso de hoy
      </div>
    </>
  );
};

const Apertura: React.FC<{ f: number; tipo?: TipoApertura }> = ({
  f,
  tipo = "lluvia",
}) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  return (
    <>
      <Edificio />
      <Luz />
      {tipo === "rusa" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: interpolate(f, [M.trece - 8, M.trece + 2], [1, 0], clamp),
          }}
        >
          {/* la montaña rusa de más adelante, de un tirón, hasta que se va por arriba */}
          <MontanaRusa
            f={interpolate(
              f,
              [4, M.trece - 12],
              [INICIO_LINEA, cuadroDe(SERIE.indexOf(HIPER[0])) + 1],
              clamp,
            )}
            carrito
          />
          <div
            style={{
              position: "absolute",
              left: 0.0556 * W,
              top: 0.235 * H,
              fontFamily: COURIER,
              fontSize: 0.028 * L,
              color: PAPEL,
              whiteSpace: "nowrap",
              opacity: entra(f, 6),
            }}
          >
            Inflación de cada año, desde {datos.anioIni}
          </div>
        </div>
      ) : null}
      {tipo === "lluvia" || f >= LLUVIA_TARDE ? (
        <Lluvia f={tipo === "lluvia" ? f : f - LLUVIA_TARDE} capa="fondo" />
      ) : null}
      <SombraPregunta />
      {tipo === "ceros" ? <CerosQueCaen f={f} /> : null}
      <Franja arriba={0.2} alto={0.37} k={entra(f, M.trece - 4)} />
      {f >= M.trece ? (
        <div
          style={{
            position: "absolute",
            left: 0.5 * W,
            top: 0.325 * H,
            translate: "-50% -50%",
            scale: golpe(f, M.trece),
            fontFamily: ANTON,
            fontSize: 0.36 * L,
            lineHeight: 1,
            color: DATINA.sol,
            textShadow: "0 8px 24px rgba(0,0,0,0.6)",
          }}
        >
          {n0(TOTAL)}
        </div>
      ) : null}
      <Entra
        f={f}
        desde={M.trece + 6}
        style={{
          left: 0.5 * W,
          top: 0.425 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.038 * L,
          color: PAPEL,
          letterSpacing: "0.08em",
          whiteSpace: "nowrap",
        }}
      >
        CEROS MENOS DESDE {DESDE}
      </Entra>
      {f >= M.siete ? (
        <div
          style={{
            position: "absolute",
            left: 0.5 * W,
            top: 0.49 * H,
            translate: "-50% -50%",
            scale: golpe(f, M.siete),
            display: "flex",
            alignItems: "center",
            gap: 0.02 * L,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: ANTON,
              fontSize: 0.12 * L,
              color: PAPEL,
              lineHeight: 1,
            }}
          >
            {n0(DEMO)}
          </span>
          <span
            style={{
              fontFamily: COURIER,
              fontSize: 0.034 * L,
              color: PAPEL,
              lineHeight: 1.2,
            }}
          >
            desde la vuelta
            <br />
            de la democracia
          </span>
        </div>
      ) : null}
      {tipo === "lluvia" || f >= LLUVIA_TARDE ? (
        <Lluvia f={tipo === "lluvia" ? f : f - LLUVIA_TARDE} capa="frente" />
      ) : null}
      {tipo === "rusa" && f < M.trece - 6 ? (
        <Fuente
          f={f}
          desde={6}
          texto={`Fuente: INDEC, IPC, con San Luis de 2007 a 2016 (${datos.anioIni} a ${ANIO_ULT})`}
        />
      ) : null}
      <Fuente
        f={f}
        desde={M.trece}
        texto={`Fuente: BCRA y normas de cada moneda (${DESDE} a ${PESO.anio})`}
      />
    </>
  );
};

// ─── 2. Un peso de hoy = 10.000.000 de los de fines de 1983 ───────────────────────────────────────────────────────
const Millones: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const cifra = n0(10 ** DEMO);
  let ceros = 0;
  return (
    <>
      <Edificio opacidad={0.14} />
      <Luz y={45} />
      <Entra
        f={f}
        desde={M.peso}
        style={{
          left: 0.5 * W,
          top: 0.31 * H,
          translate: "-50% -50%",
          display: "flex",
          alignItems: "baseline",
          gap: 0.02 * L,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ fontFamily: ANTON, fontSize: 0.12 * L, color: PAPEL }}>
          $1
        </span>
        <span style={{ fontFamily: COURIER, fontSize: 0.04 * L, color: PAPEL }}>
          de hoy
        </span>
      </Entra>
      {f >= M.diez ? (
        <div
          style={{
            position: "absolute",
            left: 0.47 * W,
            top: 0.46 * H,
            translate: "-50% -50%",
            display: "flex",
            alignItems: "baseline",
            whiteSpace: "nowrap",
            fontFamily: ANTON,
            fontSize: 0.155 * L,
            lineHeight: 1,
          }}
        >
          <span style={{ color: CLARO, marginRight: 0.03 * L }}>=</span>
          {[...cifra].map((c, i) => {
            // los ceros entran de a uno, en el amarillo del sol
            const esCero = c === "0";
            const t = M.diez + (esCero ? 2 * ceros++ : 0);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  color: esCero ? DATINA.sol : PAPEL,
                  opacity: f >= t ? 1 : 0,
                  scale: esCero ? golpe(f, t) : 1,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
      ) : null}
      <Entra
        f={f}
        desde={M.fines}
        style={{
          left: 0.5 * W,
          top: 0.56 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.036 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        pesos argentinos de fines de {ANIO_DEMO}
      </Entra>
      {/* "Pero uno de aquellos compraba lo que ahora cuesta 416" */}
      <Entra
        f={f}
        desde={M.pero}
        style={{
          left: 0.5 * W,
          top: 0.64 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.028 * L,
          color: CLARO,
          whiteSpace: "nowrap",
        }}
      >
        y con uno, en diciembre de {ANIO_DEMO}, comprabas
      </Entra>
      {f >= M.pero + 4 ? (
        <div
          style={{
            position: "absolute",
            left: 0.08 * W,
            top: 0.72 * H,
            translate: `${(1 - entra(f, M.pero + 4)) * -0.3 * W}px -50%`,
            rotate: "-3deg",
            width: 0.3 * L,
            height: 0.13 * L,
            background: "#e9e1cc",
            boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: COURIER,
            color: "#2b2723",
          }}
        >
          <span
            style={{ fontFamily: ANTON, fontSize: 0.065 * L, lineHeight: 1 }}
          >
            $a 1
          </span>
          <span style={{ fontSize: 0.024 * L }}>peso argentino</span>
        </div>
      ) : null}
      {f >= M.cuesta ? (
        <div
          style={{
            position: "absolute",
            left: 0.44 * W,
            top: 0.72 * H,
            translate: "0 -50%",
            display: "flex",
            alignItems: "baseline",
            gap: 0.02 * L,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontFamily: ANTON, fontSize: 0.07 * L, color: CLARO }}>
            =
          </span>
          <span
            style={{
              display: "inline-block",
              fontFamily: ANTON,
              fontSize: 0.12 * L,
              lineHeight: 1,
              color: DATINA.sol,
              scale: golpe(f, M.cuesta),
            }}
          >
            ${n0(COMPRABA)}
          </span>
          <span
            style={{ fontFamily: COURIER, fontSize: 0.032 * L, color: PAPEL }}
          >
            de hoy
          </span>
        </div>
      ) : null}
      {f < M.pero ? (
        <Fuente
          f={f}
          desde={M.diez}
          texto={`Fuente: BCRA y normas de cada moneda (${ANIO_DEMO} a ${PESO.anio})`}
        />
      ) : (
        <Fuente
          f={f}
          desde={M.pero}
          texto={`Fuente: INDEC, IPC, con San Luis de 2007 a 2016 (diciembre de ${ANIO_DEMO} a ${MES_ULT})`}
        />
      )}
    </>
  );
};

// ─── 3. Todo el efectivo de fines de 1983, hoy, y los boletos de colectivo ──────────────────────────────────────
const Plata: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  // la pila de billetes de la lluvia, quieta, que se achica cuando la voz dice "6.600"
  const achica = interpolate(f, [M.seisMil, M.seisMil + 10], [1, 0.35], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const tacha = interpolate(f, [M.seisMil - 4, M.seisMil + 4], [0, 1], clamp);
  const x0 = z.left;
  const x1 = W - z.right;
  const paso = (x1 - x0) / VIAJES;
  const ancho = 0.84 * paso;
  const alto = 1.35 * ancho;
  const arriba = 0.5 * H;
  const parcial = BOLETOS - (VIAJES - 1); // lo que se llega a pagar del último
  return (
    <>
      <Edificio opacidad={0.12} />
      <Luz y={40} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: achica,
          transformOrigin: "50% 70%",
          opacity: entra(f, M.cortePlata, 6),
        }}
      >
        <Lluvia f={400} capa="fondo" />
      </div>
      <Entra
        f={f}
        desde={M.cortePlata + 2}
        style={{
          left: z.left,
          top: 0.235 * H,
          fontFamily: COURIER,
          fontSize: 0.03 * L,
          color: CLARO,
          whiteSpace: "nowrap",
        }}
      >
        Todo el efectivo, al {fecha(CIRC.fecha)}
      </Entra>
      <Entra
        f={f}
        desde={M.efectivo}
        style={{ left: z.left, top: 0.265 * H, whiteSpace: "nowrap" }}
      >
        <span
          style={{
            position: "relative",
            fontFamily: ANTON,
            fontSize: 0.1 * L,
            color: PAPEL,
            lineHeight: 1.1,
          }}
        >
          $a {n0(Math.round(CIRC.valor / 1e6))} millones
          <span
            style={{
              position: "absolute",
              left: 0,
              top: "52%",
              width: `${tacha * 100}%`,
              height: 0.008 * L,
              background: DATINA.sol,
            }}
          />
        </span>
      </Entra>
      {f >= M.seisMil ? (
        <div
          style={{
            position: "absolute",
            left: z.left,
            top: 0.37 * H,
            display: "flex",
            alignItems: "baseline",
            gap: 0.02 * L,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{ fontFamily: COURIER, fontSize: 0.036 * L, color: PAPEL }}
          >
            hoy, unos
          </span>
          <span
            style={{
              display: "inline-block",
              fontFamily: ANTON,
              fontSize: 0.13 * L,
              lineHeight: 1,
              color: DATINA.sol,
              scale: golpe(f, M.seisMil),
              transformOrigin: "left center",
            }}
          >
            ${n0(PLATA_HOY)}
          </span>
        </div>
      ) : null}
      {/* los boletos: entran de a uno con "No alcanza", y al último le falta */}
      {Array.from({ length: VIAJES }, (_, i) => {
        const t = M.boletos + i * PASO_BOLETO;
        if (f < t) return null;
        const ultimo = i === VIAJES - 1;
        const k = entra(f, t, 5);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + i * paso + (paso - ancho) / 2,
              top: arriba + (1 - k) * 0.03 * H,
              width: ancho,
              height: alto,
              opacity: k,
              rotate: `${i % 2 ? 1.5 : -1.5}deg`,
              boxSizing: "border-box",
              border: ultimo ? `${0.003 * L}px dashed ${CLARO}` : "none",
              background: ultimo
                ? `linear-gradient(to top, ${DATINA.sol} ${parcial * 100}%, transparent ${parcial * 100}%)`
                : DATINA.sol,
              boxShadow: ultimo ? "none" : "0 4px 10px rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 0.01 * L,
              fontFamily: COURIER,
              fontWeight: 700,
              fontSize: 0.02 * L,
              color: NOCHE,
            }}
          >
            {ultimo ? "" : "BOLETO"}
          </div>
        );
      })}
      {f >= M.viajes ? (
        <div
          style={{
            position: "absolute",
            left: x0 + (VIAJES - 1) * paso + paso / 2,
            top: arriba - 0.03 * H,
            translate: "-50% 0",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: 0.026 * L,
            color: DATINA.sol,
            whiteSpace: "nowrap",
            opacity: entra(f, M.viajes, 5),
          }}
        >
          falta
        </div>
      ) : null}
      <Entra
        f={f}
        desde={M.boletos + 4}
        style={{
          left: z.left,
          top: arriba + alto + 0.015 * H,
          width: W - z.left - z.right,
          fontFamily: COURIER,
          fontSize: 0.028 * L,
          lineHeight: 1.3,
          color: PAPEL,
        }}
      >
        Boleto mínimo de colectivo en la {BOLETO.lugar}: ${n2(BOLETO.precio)},
        desde el {fecha(BOLETO.desde)}
      </Entra>
      <Fuente
        f={f}
        desde={M.efectivo}
        texto={`Fuente: ${CIRC.fuente.split(" (")[0]}, y ${BOLETO.fuente.split(" (")[0]} (el boleto)`}
      />
    </>
  );
};

// ─── 4. Cada moneda nueva vino a borrar lo que sumó la inflación ──────────────────────────────────────────────────
const IMAGEN_MONEDA: Record<string, string | null> = {
  "Peso ley 18.188": "peso-ley-1.png",
  "Peso argentino": null, // no hay imagen: va una ficha a máquina
  Austral: "austral-10000.png",
  Peso: "peso-hoy-10000.png",
};
const NOMBRE_MONEDA: Record<string, string> = {
  "Peso ley 18.188": "peso ley",
  "Peso argentino": "peso argentino",
  Austral: "austral",
  Peso: "peso",
};
const Monedas: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const ancho = 0.4 * L;
  return (
    <>
      <Edificio opacidad={0.12} />
      <Luz y={55} />
      {MONEDAS.map((m, i) => {
        const t = M.monedas[i];
        if (f < t) return null;
        const y = (0.29 + 0.135 * i) * H;
        const k = entra(f, t, 7);
        const img = IMAGEN_MONEDA[m.moneda];
        if (img === undefined)
          throw new Error(`Falta la imagen de ${m.moneda}`);
        return (
          <React.Fragment key={m.moneda}>
            <div
              style={{
                position: "absolute",
                left: 0.3 * W - (1 - k) * 0.5 * W,
                top: y,
                translate: "-50% -50%",
                rotate: `${i % 2 ? 2 : -2}deg`,
              }}
            >
              {img ? (
                <Recorte src={img} ancho={ancho} semilla={`mon${i}`} />
              ) : (
                <div
                  style={{
                    width: ancho,
                    height: 0.43 * ancho,
                    background: "#e9e1cc",
                    boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    fontFamily: COURIER,
                    color: "#2b2723",
                  }}
                >
                  <span style={{ fontSize: 0.045 * L, fontWeight: 700 }}>
                    PESO ARGENTINO
                  </span>
                  <span style={{ fontSize: 0.03 * L }}>
                    {m.norma.split(" (")[0]}
                  </span>
                </div>
              )}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0.55 * W,
                top: y,
                translate: "0 -50%",
                opacity: k,
                whiteSpace: "nowrap",
              }}
            >
              <div
                style={{
                  fontFamily: COURIER,
                  fontSize: 0.03 * L,
                  lineHeight: 1.2,
                  color: PAPEL,
                }}
              >
                {NOMBRE_MONEDA[m.moneda]},
                <br />
                desde {m.anio}
              </div>
              <div
                style={{
                  fontFamily: ANTON,
                  fontSize: 0.075 * L,
                  lineHeight: 1.05,
                  color: DATINA.sol,
                  scale: golpe(f, t + 3),
                  transformOrigin: "left center",
                }}
              >
                −{m.ceros} ceros
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <Fuente
        f={f}
        desde={M.monedas[0]}
        texto={`Fuente: BCRA y normas de cada moneda (${DESDE} a ${PESO.anio})`}
      />
    </>
  );
};

// ─── 5 y 6. La montaña rusa: la inflación de cada año en una sola línea ───────────────────────────────────────────
// Pedido del autor (16/12/2026): "un gráfico de línea que veas con magnitud la inflación más que unas cajas, quizás
// hasta puede verse como una montaña rusa roja, algo un poco más exagerado". El eje es siempre lineal y arranca en
// cero: lo que cambia es el techo, a la vista, con sus marcas. En rojo, los años con 10% o más.
// Las pendientes de una curva que no inventa picos ni pozos entre un año y el siguiente (Fritsch y Carlson)
const pendientes = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = ys.map((_, i) =>
    i === 0
      ? d[0]
      : i === n - 1
        ? d[n - 2]
        : d[i - 1] * d[i] <= 0
          ? 0
          : (d[i - 1] + d[i]) / 2,
  );
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return m;
};

const MontanaRusa: React.FC<{
  f: number;
  carrito?: boolean;
  hitos?: { anio: number; texto: string; desde: number }[];
}> = ({ f, carrito = false, hitos = [] }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  const n = SERIE.length;
  const x0 = z.left + 0.095 * W;
  const x1 = W - z.right - 0.006 * W;
  const base = 0.655 * H;
  const tope = 0.31 * H;
  const alto = base - tope;
  const techo = techoEn(f);
  const xEn = (c: number) => x0 + (c / (n - 1)) * (x1 - x0);
  const xs = SERIE.map((_, i) => xEn(i));
  const ys = SERIE.map((s) => base - (s.valor / techo) * alto);
  const m = pendientes(xs, ys);
  const r = (v: number) => v.toFixed(1);
  let d = `M ${r(xs[0])} ${r(ys[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (xs[i + 1] - xs[i]) / 3;
    d += ` C ${r(xs[i] + dx)} ${r(ys[i] + m[i] * dx)}, ${r(xs[i + 1] - dx)} ${r(ys[i + 1] - m[i + 1] * dx)}, ${r(xs[i + 1])} ${r(ys[i + 1])}`;
  }
  // por dónde va la línea en el año c (con decimales)
  const yEn = (c: number) => {
    const k = Math.max(0, Math.min(n - 1, c));
    const i = Math.min(n - 2, Math.floor(k));
    const t = k - i;
    const u = 1 - t;
    const dx = (xs[i + 1] - xs[i]) / 3;
    return (
      u * u * u * ys[i] +
      3 * u * u * t * (ys[i] + m[i] * dx) +
      3 * u * t * t * (ys[i + 1] - m[i + 1] * dx) +
      t * t * t * ys[i + 1]
    );
  };
  const cabeza = cabezaEn(f);
  const xCabeza = xEn(cabeza);
  const paso = (x1 - x0) / (n - 1);
  const grosor = 0.0075 * L;
  const margen = 0.012 * H; // la línea se corta un poco más arriba del tope
  // la inclinación del billete, sobre tres años para que no tiemble
  const angulo = Math.max(
    -50,
    Math.min(
      50,
      (Math.atan2(yEn(cabeza + 1.5) - yEn(cabeza - 1.5), 3 * paso) * 180) /
        Math.PI,
    ),
  );
  const seFue = HIPER.length > 0 && cabeza >= SERIE.indexOf(HIPER[0]) - 0.5;
  const alejado = alejaEn(f);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          {/* lo dibujado hasta ahora, sin pasar del tope */}
          <clipPath id="rusa-hecho">
            <rect
              x={0}
              y={tope - margen}
              width={xCabeza}
              height={H - tope + margen}
            />
          </clipPath>
          {/* los años con 10% o más */}
          <clipPath id="rusa-dos">
            {SERIE.map((s, i) =>
              s.valor >= 10 ? (
                <rect
                  key={s.anio}
                  x={xs[i] - paso / 2}
                  y={0}
                  width={paso + 0.5}
                  height={H}
                />
              ) : null,
            )}
          </clipPath>
        </defs>
        {/* las marcas del eje, que se van apretando cuando el techo sube */}
        {MARCAS_EJE.map((v) => {
          const k = v / techo;
          const o = Math.max(
            0,
            Math.min(1, (k - 0.11) / 0.08, (1.02 - k) / 0.04),
          );
          if (o <= 0) return null;
          const y = base - k * alto;
          return (
            <g key={v} opacity={o * entra(f, M.corteAnios + 2)}>
              <line
                x1={x0}
                x2={x1}
                y1={y}
                y2={y}
                stroke={APAGADO}
                strokeWidth={0.0015 * L}
                strokeDasharray={`${0.006 * L} ${0.008 * L}`}
              />
              <text
                x={x0 - 0.012 * W}
                y={y + 0.008 * L}
                textAnchor="end"
                fontFamily={COURIER}
                fontSize={0.022 * L}
                fill={CLARO}
              >
                {pct(v)}
              </text>
            </g>
          );
        })}
        <line
          x1={x0}
          x2={x1}
          y1={base}
          y2={base}
          stroke={CLARO}
          strokeWidth={0.002 * L}
          opacity={entra(f, M.corteAnios)}
        />
        {DECADAS.map((a) => (
          <text
            key={a}
            x={xEn(a - SERIE[0].anio)}
            y={base + 0.034 * L}
            textAnchor="middle"
            fontFamily={COURIER}
            fontSize={0.022 * L}
            fill={CLARO}
            opacity={
              entra(f, M.corteAnios + 2) *
              // la década que queda debajo de un hito le deja el lugar
              Math.min(
                1,
                ...hitos.map((h) =>
                  Math.abs(h.anio - a) < 4 ? 1 - entra(f, h.desde - 4, 4) : 1,
                ),
              )
            }
          >
            {a}
          </text>
        ))}
        <g clipPath="url(#rusa-hecho)">
          {/* los pilares, como los de una montaña rusa */}
          {SERIE.map((s, i) =>
            // el pilar aparece cuando la línea ya pasó por su año, no un cuadro antes
            ys[i] < base - 2 && i <= cabeza ? (
              <line
                key={s.anio}
                x1={xs[i]}
                x2={xs[i]}
                y1={ys[i]}
                y2={base}
                stroke={s.valor >= 10 ? DATINA.rojo : APAGADO}
                strokeWidth={0.002 * L}
                opacity={0.7}
              />
            ) : null,
          )}
          <path
            d={d}
            fill="none"
            stroke={GRIS_RIEL}
            strokeWidth={grosor}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {/* el resplandor va por fuera de los recortes: si no, brilla el tramo que todavía no se dibujó */}
        <g
          style={{
            filter: `drop-shadow(0 0 ${0.008 * L}px rgba(200,16,46,0.75))`,
          }}
        >
          <g clipPath="url(#rusa-hecho)">
            <g clipPath="url(#rusa-dos)">
              <path
                d={d}
                fill="none"
                stroke={DATINA.rojo}
                strokeWidth={grosor}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke="#ff8a96"
                strokeWidth={grosor * 0.22}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.8}
              />
            </g>
          </g>
        </g>
        {/* los años de cada moneda, con su raya */}
        {hitos.map((h) => {
          const x = xEn(h.anio - SERIE[0].anio);
          return (
            <line
              key={h.anio}
              x1={x}
              x2={x}
              y1={base}
              y2={base + 0.052 * L}
              stroke={PAPEL}
              strokeWidth={0.002 * L}
              opacity={entra(f, h.desde)}
            />
          );
        })}
      </svg>
      {hitos.map((h, i) => (
        <Entra
          key={h.anio}
          f={f}
          desde={h.desde}
          style={{
            left: xEn(h.anio - SERIE[0].anio),
            top: base + 0.056 * L,
            translate: i === 0 ? "-100% 0" : "0 0",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: 0.028 * L,
            color: PAPEL,
            background: NOCHE,
            padding: `0 ${0.008 * L}px`,
            whiteSpace: "nowrap",
          }}
        >
          {h.texto}
        </Entra>
      ))}
      {/* cuando la línea se va por arriba */}
      {seFue && alejado < 1 ? (
        <div
          style={{
            position: "absolute",
            left: xEn(SERIE.indexOf(HIPER[0])) - 0.02 * W,
            top: tope - margen - 0.004 * H,
            translate: "-100% -100%",
            fontFamily: COURIER,
            fontWeight: 700,
            fontSize: 0.026 * L,
            color: PAPEL,
            whiteSpace: "nowrap",
            opacity:
              entra(f, cuadroDe(SERIE.indexOf(HIPER[0])), 5) * (1 - alejado),
          }}
        >
          {HIPER.map((s) => s.anio).join(" y ")}: no entran
        </div>
      ) : null}
      {/* el billete que va montado */}
      {carrito && f >= INICIO_LINEA && f < finLinea + 8 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(${tope - margen}px 0 0 0)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: xCabeza,
              top: yEn(cabeza) - grosor / 2,
              translate: "-50% -100%",
              rotate: `${angulo}deg`,
              transformOrigin: "50% 100%",
              opacity:
                entra(f, INICIO_LINEA, 4) *
                interpolate(f, [finLinea, finLinea + 8], [1, 0], clamp),
            }}
          >
            <Recorte
              src="serie-100-frente.png"
              ancho={0.1 * L}
              semilla="rusa"
            />
          </div>
        </div>
      ) : null}
    </>
  );
};

const Anios: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  const cabeza = cabezaEn(f);
  const pintadas =
    f < INICIO_LINEA
      ? 0
      : CON_DOS.filter((s) => SERIE.indexOf(s) <= cabeza).length;
  return (
    <>
      <Luz y={45} />
      <Entra
        f={f}
        desde={M.corteAnios + 2}
        style={{
          left: z.left,
          top: 0.225 * H,
          fontFamily: COURIER,
          fontSize: 0.026 * L,
          color: CLARO,
          whiteSpace: "nowrap",
        }}
      >
        Inflación de cada año, de diciembre a diciembre
      </Entra>
      <Entra
        f={f}
        desde={M.mil943}
        style={{
          left: z.left,
          top: 0.252 * H,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: 0.03 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
        }}
      >
        IPC oficial desde {datos.anioIni - 1}
      </Entra>
      <MontanaRusa f={f} carrito />
      <Entra
        f={f}
        desde={INICIO_LINEA}
        style={{
          left: z.left,
          top: 0.7 * H,
          display: "flex",
          alignItems: "center",
          gap: 0.022 * L,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            fontFamily: ANTON,
            fontSize: 0.11 * L,
            color: DATINA.sol,
            lineHeight: 1,
            minWidth: 0.11 * L,
          }}
        >
          {n0(pintadas)}
        </span>
        <span
          style={{
            fontFamily: COURIER,
            fontSize: 0.034 * L,
            lineHeight: 1.25,
            color: PAPEL,
          }}
        >
          de {n0(SERIE.length)} años,
          <br />
          <span
            style={{
              display: "inline-block",
              width: 0.045 * L,
              height: 0.0075 * L,
              marginRight: 0.012 * L,
              verticalAlign: "middle",
              background: DATINA.rojo,
            }}
          />
          con 10% o más
        </span>
      </Entra>
      <Fuente
        f={f}
        desde={M.corteAnios}
        texto={`Fuente: INDEC, IPC, con San Luis de 2007 a 2016 (${datos.anioIni} a ${ANIO_ULT})`}
      />
    </>
  );
};

// ─── 6. Entre el austral y el peso actual, llegó la hiperinflación: el techo se aleja ────────────────────────────
const Hiper: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const australes = [
    "austral-10000-lamina.png",
    "austral-100000-lamina.png",
    "austral-500000-lamina.png",
  ];
  return (
    <>
      <Luz y={45} />
      <MontanaRusa
        f={f}
        hitos={[
          {
            anio: AUSTRAL.anio,
            texto: `${AUSTRAL.anio}: austral`,
            desde: M.austral,
          },
          { anio: PESO.anio, texto: `${PESO.anio}: peso`, desde: M.pesoActual },
        ]}
      />
      {australes.map((a, i) => {
        const t = M.corteHiper + 2 + i * 4;
        if (f < t) return null;
        const k = entra(f, t, 8);
        return (
          <div
            key={a}
            style={{
              position: "absolute",
              left: (0.17 + 0.085 * i) * W,
              top: 0.742 * H + (1 - k) * 0.25 * H,
              translate: "-50% -50%",
              rotate: `${-12 + i * 8}deg`,
            }}
          >
            <Recorte src={a} ancho={0.19 * L} semilla={`hip${i}`} />
          </div>
        );
      })}
      {f >= M.hiper ? (
        <div
          style={{
            position: "absolute",
            left: 0.47 * W,
            top: 0.263 * H,
            translate: "-50% -50%",
            scale: golpe(f, M.hiper),
            fontFamily: ANTON,
            fontSize: 0.148 * L,
            lineHeight: 1,
            color: DATINA.sol,
            whiteSpace: "nowrap",
            textShadow: "0 8px 24px rgba(0,0,0,0.6)",
          }}
        >
          {pct(datos.record.valor)}
        </div>
      ) : null}
      <Entra
        f={f}
        desde={M.hiper + 4}
        style={{
          left: 0.47 * W,
          top: 0.316 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.034 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
          letterSpacing: "0.06em",
        }}
      >
        INFLACIÓN DE {datos.record.anio}
      </Entra>
      <Fuente
        f={f}
        desde={M.corteHiper - 20}
        texto={`Fuente: INDEC, IPC, con San Luis de 2007 a 2016 (${datos.anioIni} a ${ANIO_ULT})`}
      />
    </>
  );
};

// ─── 7. Perú, Uruguay y la Argentina ─────────────────────────────────────────────────────────────────────────────
const FilaAnios: React.FC<{
  f: number;
  desde: number;
  anios: { anio: number; alto: boolean }[];
  y: number;
  x1: number;
  paso: number;
  titulo: React.ReactNode;
  tituloDesde: number;
}> = ({ f, desde, anios, y, x1, paso, titulo, tituloDesde }) => {
  const { height: H, width: W } = useVideoConfig();
  const L = Math.min(W, H);
  const n = anios.length;
  return (
    <>
      {anios.map((a, i) => {
        const t = desde + i * 0.7;
        return (
          <div
            key={a.anio}
            style={{
              position: "absolute",
              left: x1 - (n - i) * paso + 0.1 * paso,
              top: y,
              width: 0.8 * paso,
              height: 0.055 * H,
              opacity: entra(f, t, 4),
              background: a.alto ? DATINA.sol : "transparent",
              border: `${0.003 * L}px solid ${a.alto ? DATINA.sol : CLARO}`,
              boxSizing: "border-box",
            }}
          />
        );
      })}
      <Entra
        f={f}
        desde={tituloDesde}
        style={{
          left: x1 - n * paso,
          top: y - 0.05 * H,
          fontFamily: COURIER,
          fontSize: 0.03 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
        }}
      >
        {titulo}
      </Entra>
    </>
  );
};

const Region: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  const x1 = W - z.right;
  const paso = (x1 - z.left) / PERU.seguidosUnDigito!;
  const anios = (desde: number) =>
    Array.from({ length: ANIO_ULT - desde + 1 }, (_, i) => desde + i);
  const cifra = (v: number, t: number) => (
    <span
      style={{
        fontFamily: ANTON,
        fontSize: 0.05 * L,
        color: DATINA.sol,
        display: "inline-block",
        scale: golpe(f, t),
        marginRight: 0.012 * L,
      }}
    >
      {n0(v)}
    </span>
  );
  return (
    <>
      <Luz y={45} />
      <div
        style={{
          position: "absolute",
          left: z.left,
          top: 0.235 * H,
          display: "flex",
          gap: 0.03 * L,
          fontFamily: COURIER,
          fontSize: 0.026 * L,
          color: CLARO,
          opacity: entra(f, M.corteRegion + 2),
          whiteSpace: "nowrap",
        }}
      >
        <span>
          <span
            style={{
              display: "inline-block",
              width: 0.022 * L,
              height: 0.022 * L,
              border: `${0.003 * L}px solid ${CLARO}`,
              verticalAlign: "middle",
              marginRight: 0.01 * L,
            }}
          />
          un dígito
        </span>
        <span>
          <span
            style={{
              display: "inline-block",
              width: 0.022 * L,
              height: 0.022 * L,
              background: DATINA.sol,
              verticalAlign: "middle",
              marginRight: 0.01 * L,
            }}
          />
          10% o más
        </span>
        <span>(cada barra, un año)</span>
      </div>
      <FilaAnios
        f={f}
        desde={M.corteRegion + 4}
        anios={anios(PERU.ultimoAlto! + 1).map((anio) => ({
          anio,
          alto: false,
        }))}
        y={0.34 * H}
        x1={x1}
        paso={paso}
        tituloDesde={M.corteRegion}
        titulo={
          <>
            Perú: {f >= M.peru ? cifra(PERU.seguidosUnDigito!, M.peru) : null}
            {f >= M.peru ? "años seguidos" : null}
          </>
        }
      />
      <FilaAnios
        f={f}
        desde={M.uruguay}
        anios={anios(URU.ultimoAlto! + 1).map((anio) => ({
          anio,
          alto: false,
        }))}
        y={0.47 * H}
        x1={x1}
        paso={paso}
        tituloDesde={M.uruguay}
        titulo={
          <>
            Uruguay:{" "}
            {f >= M.uruguayCifra
              ? cifra(URU.seguidosUnDigito!, M.uruguayCifra)
              : null}
            {f >= M.uruguayCifra ? "años seguidos" : null}
          </>
        }
      />
      <FilaAnios
        f={f}
        desde={M.argentina - 8}
        anios={ARG.map((s) => ({ anio: s.anio, alto: s.valor >= 10 }))}
        y={0.6 * H}
        x1={x1}
        paso={paso}
        tituloDesde={M.argentina - 8}
        titulo={
          <>
            Argentina:{" "}
            {f >= M.argentinaCifra
              ? cifra(ARG_UN_DIGITO, M.argentinaCifra)
              : null}
            {f >= M.argentinaCifra ? "años, sueltos" : null}
          </>
        }
      />
      {/* los años, abajo */}
      {[PERU.ultimoAlto! + 1, URU.ultimoAlto! + 1, ANIO_ULT].map((a) => (
        <div
          key={a}
          style={{
            position: "absolute",
            left: x1 - (ANIO_ULT - a + 1) * paso + paso / 2,
            top: 0.67 * H,
            translate: a === ANIO_ULT ? "-80% 0" : "-20% 0",
            fontFamily: COURIER,
            fontSize: 0.024 * L,
            color: CLARO,
            opacity: entra(f, M.corteRegion + 6),
          }}
        >
          {a}
        </div>
      ))}
      <Fuente
        f={f}
        desde={M.corteRegion}
        texto={`Fuente: ${datos.mundo.fuente.split(",")[0]} (Perú y Uruguay) e INDEC con San Luis de 2007 a 2016 (${PERU.ultimoAlto! + 1} a ${ANIO_ULT})`}
      />
    </>
  );
};

// ─── 8. Entonces: los precios, por más de 4.000 millones ──────────────────────────────────────────────────────────
const Entonces: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const lluvia = f - M.corteEntonces;
  return (
    <>
      <Edificio />
      <Luz />
      <Lluvia f={lluvia} capa="fondo" />
      <SombraPregunta />
      <Franja arriba={0.2} alto={0.4} k={entra(f, M.democracia - 4)} />
      <Entra
        f={f}
        desde={M.democracia}
        style={{
          left: 0.5 * W,
          top: 0.27 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontSize: 0.034 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        Los precios, de diciembre de {ANIO_DEMO}
        <br />a {MES_ULT}
      </Entra>
      <Entra
        f={f}
        desde={M.mas}
        style={{
          left: 0.5 * W,
          top: 0.335 * H,
          translate: "-50% -50%",
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: 0.036 * L,
          color: PAPEL,
          whiteSpace: "nowrap",
          letterSpacing: "0.08em",
        }}
      >
        SE MULTIPLICARON POR MÁS DE
      </Entra>
      {f >= M.mult ? (
        <div
          style={{
            position: "absolute",
            left: 0.47 * W,
            top: 0.44 * H,
            translate: "-50% -50%",
            scale: golpe(f, M.mult),
            textAlign: "center",
            lineHeight: 0.95,
            textShadow: "0 8px 24px rgba(0,0,0,0.6)",
          }}
        >
          <div
            style={{ fontFamily: ANTON, fontSize: 0.26 * L, color: DATINA.sol }}
          >
            {MULT_TEXTO}
          </div>
          <div
            style={{
              fontFamily: ANTON,
              fontSize: 0.1 * L,
              color: DATINA.sol,
              letterSpacing: "0.04em",
            }}
          >
            MILLONES
          </div>
        </div>
      ) : null}
      {/* sin los billetes grandes de adelante: cruzaban el texto */}
      <Fuente
        f={f}
        desde={M.democracia}
        texto={`Fuente: INDEC, IPC, con San Luis de 2007 a 2016 (${ANIO_DEMO} a ${datos.mesUlt.slice(0, 4)})`}
      />
    </>
  );
};

// ─── 9. ¿Por qué creés que tuvimos tantos años de inflación? ──────────────────────────────────────────────────────
const Cierre: React.FC<{ f: number }> = ({ f }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = Math.min(W, H);
  const z = zonas(W, H)!;
  return (
    <>
      <Edificio opacidad={0.3} arriba={0.35} />
      <Luz y={40} />
      {/* la pila de la lluvia, quieta */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.85 }}>
        <Lluvia f={400} capa="fondo" />
      </div>
      <Franja arriba={0.26} alto={0.3} k={1} />
      <div
        style={{
          position: "absolute",
          left: z.left,
          top: 0.3 * H,
          width: W - z.left - z.right,
          fontFamily: PLAYFAIR,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: 0.075 * L,
          lineHeight: 1.12,
          color: PAPEL,
        }}
      >
        {COMENTARIOS.split(" ").map((p, i) => (
          <React.Fragment key={i}>
            {i ? " " : null}
            <Palabra f={f} desde={M.palabrasCierre[i]} L={L}>
              {p}
            </Palabra>
          </React.Fragment>
        ))}
      </div>
      <Entra
        f={f}
        desde={M.leemos}
        style={{
          left: z.left,
          top: 0.49 * H,
          fontFamily: COURIER,
          fontWeight: 700,
          fontSize: 0.036 * L,
          color: DATINA.sol,
        }}
      >
        {fraseDe("cierre.leemos")}
      </Entra>
    </>
  );
};

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
const Escena: React.FC<{ apertura: TipoApertura }> = ({ apertura }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps, 24);
  const escena =
    f < M.corteMillones ? (
      <Apertura f={f} tipo={apertura} />
    ) : f < M.cortePlata ? (
      <Millones f={f} />
    ) : f < M.corteMonedas ? (
      <Plata f={f} />
    ) : f < M.corteAnios ? (
      <Monedas f={f} />
    ) : f < M.corteHiper ? (
      <Anios f={f} />
    ) : f < M.corteRegion ? (
      <Hiper f={f} />
    ) : f < M.corteEntonces ? (
      <Region f={f} />
    ) : f < M.corteCierre ? (
      <Entonces f={f} />
    ) : (
      <Cierre f={f} />
    );
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      {escena}
      <Pregunta f={f} />
      <FirmaDatina zonaSegura color={CLARO} />
      <Sequence
        from={M.datina}
        durationInFrames={Math.max(1, durationInFrames - M.datina)}
        layout="none"
      >
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};

// Los sonidos: la tecla en cada palabra de la pregunta, el papel en cada corte, la marimba con cada cifra grande y el
// tic con lo que entra de a uno
const marimba = (desde: number): Efecto => ({
  archivo: "caja-dato",
  desde,
  volumen: 0.35,
});
const tic = (desde: number, volumen = 0.3): Efecto => ({
  archivo: "tick-dato",
  desde,
  volumen,
});
const papel = (desde: number): Efecto => ({
  archivo: "papel",
  desde,
  volumen: 0.3,
});
const EFECTOS: Efecto[] = [
  ...tecleo(M.palabras),
  { archivo: "whoosh-camara", desde: 0, volumen: 0.2 },
  marimba(M.trece),
  tic(M.siete, 0.35),
  papel(M.corteMillones),
  marimba(M.diez),
  tic(M.pero + 4, 0.3),
  marimba(M.cuesta),
  papel(M.cortePlata),
  { archivo: "lapiz", desde: M.seisMil - 4, volumen: 0.2 },
  marimba(M.seisMil),
  ...Array.from({ length: VIAJES - 1 }, (_, i) =>
    tic(M.boletos + i * PASO_BOLETO, 0.25),
  ),
  papel(M.corteMonedas),
  ...M.monedas.map((t) => tic(t + 3)),
  papel(M.corteAnios),
  tic(M.mil943),
  { archivo: "lapiz", desde: INICIO_LINEA, volumen: 0.2 },
  {
    archivo: "whoosh-camara",
    desde: Math.round(cuadroDe(I_SALTO - 2.5)),
    volumen: 0.15,
  },
  marimba(Math.round(finLinea)),
  // sin papel en el corte de la hiperinflación: el gráfico sigue, no hay corte a la vista
  tic(M.austral, 0.3),
  tic(M.pesoActual, 0.3),
  { archivo: "whoosh-camara", desde: M.pesoActual + 4, volumen: 0.22 },
  marimba(M.hiper),
  papel(M.corteRegion),
  tic(M.peru, 0.35),
  tic(M.uruguayCifra, 0.35),
  marimba(M.argentinaCifra),
  { archivo: "whoosh-camara", desde: M.corteEntonces, volumen: 0.2 },
  marimba(M.mult),
  papel(M.corteCierre),
  ...tecleo(M.palabrasCierre).map((e) => ({ ...e, volumen: 0.2 })),
];

export const InflacionCeros: React.FC<{
  musica?: IdMusica | null;
  marcas?: Marcas;
  apertura?: TipoApertura;
}> = ({ musica = null, apertura = "lluvia" }) => (
  <AbsoluteFill>
    <Escena apertura={apertura} />
    <SonidoVox
      archivo={VOZ.archivo}
      voz={VOZ.palabras}
      musica={musica}
      efectos={EFECTOS}
    />
  </AbsoluteFill>
);
