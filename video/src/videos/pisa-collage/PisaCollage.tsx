// "¿Qué puntaje saca la Argentina en las pruebas PISA?" en el formato de afiches del reel de Neuquén (pedido del autor del
// 23 de diciembre de 2026: "el de PISA es larguísimo"). Qué es cada prueba, la Argentina frente a la OCDE, las provincias
// en Aprender y el cierre que no explica causas. La metáfora, una sola: los chicos de papel, en naranja los que llegan al
// nivel satisfactorio o avanzado, y las pilas de hojas de examen para el puntaje.
// La voz manda: el texto lo escribe scripts/guion-voz-pisa.mjs con los datos del sitio y cada pieza cae en su palabra.
// Ninguna cifra escrita a mano: salen de src/datos/pisa-voz.json. Vertical 1080x1920, 30 cuadros, 12 poses por segundo.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import vozFrases from "../../datos/pisa-frases.json"; // la voz elegida: node scripts/usar-voz.mjs pisa grave-femenina
import guion from "../../datos/pisa-voz.json";
import { n0 } from "../../estilo/textos";
import { cuadro, efectos, Filtros, Grano, MAPA, piezaMapa, Sonido } from "../collage/piezas";
import { FiltrosAfiche } from "../salarios-collage/afiche";
import {
  Afiche,
  ARENA,
  armarVoz,
  AZUL,
  Cae,
  CELESTE,
  CierreSitio,
  controlarLectura,
  cortes,
  CREMA,
  Cursiva,
  Escenas,
  Firma,
  Fuente,
  Gente,
  LADRILLO,
  Late,
  Leemos,
  NARANJA,
  Nota,
  OCDE,
  posado,
  SOL,
  TINTA,
} from "../reels/afiche-reel";

const G = guion.pantalla;
const P = G.puntaje;
const AP = G.aprender;
const TOP = AP[0];
const BAJO = AP[AP.length - 1];
const SERIE = G.serie;
const V = armarVoz(vozFrases, guion.frases);
const { w, cifra } = V;
const mayus = (s: string) => s.toLocaleUpperCase("es-AR");
const INFORMATIVO = G.informativo.map((cod) => {
  const p = AP.find((x) => x.codigo === cod);
  if (!p) throw new Error(`Aprender no tiene la jurisdicción ${cod}`);
  return p.nombre;
});
// los chicos: uno cada 5% (20 por fila doble)
const DE20 = (pct: number) => Math.round(pct / 5);
if (Math.min(...SERIE.map((s) => s.argentina)) !== SERIE[SERIE.length - 1].argentina) throw new Error("La última edición ya no es la más baja de la serie");

const ESCENAS = [
  { frase: "pregunta", color: CELESTE },
  { frase: "que-es", color: OCDE },
  { frase: "muestra", color: ARENA },
  { frase: "puntaje", color: TINTA },
  { frase: "ocde", color: SOL },
  { frase: "provincias", color: CELESTE },
  { frase: "aprender", color: ARENA },
  { frase: "pais", color: AZUL },
  { frase: "extremos", color: SOL },
  { frase: "entonces", color: LADRILLO },
  { frase: "comentarios", color: SOL },
  { frase: "datina", color: CELESTE },
];
const CORTES = cortes(V, ESCENAS);
const FIN = V.finVoz + 1.7;
const T = {
  puntaje: w("pregunta", "puntaje"),
  argentina: w("pregunta", "Argentina"),
  pisa: w("pregunta", "PISA"),
  evaluacion: w("que-es", "evaluación"),
  ocde: w("que-es", "OCDE"),
  muestra: w("muestra", "muestra"),
  quince: w("muestra", cifra("muestra")),
  anio: w("puntaje", cifra("puntaje")),
  saco: w("puntaje", cifra("puntaje", 2)),
  bajo: w("puntaje", "bajo"),
  promedio: w("ocde", "promedio"),
  ingresos: w("ocde", "ingresos"),
  cifraOcde: w("ocde", cifra("ocde")),
  entero: w("provincias", "entero"),
  provincias: w("provincias", "provincias"),
  aprender: w("provincias", "Aprender"),
  nacional: w("aprender", "nacional"),
  todo: w("aprender", "todo"),
  tomo: w("aprender", "tomó"),
  matematica: w("pais", "matemática"),
  logra: w("pais", cifra("pais")),
  nivel: w("pais", "nivel"),
  top: w("extremos", TOP.nombre.split(" ")[0]),
  cifraTop: w("extremos", cifra("extremos")),
  bajoNombre: w("extremos", BAJO.nombre.split(" ")[0]),
  cifraBajo: w("extremos", cifra("extremos", 2)),
  entonces: w("entonces", "Entonces"),
  diferencias: w("entonces", "diferencias"),
  datos: w("entonces", "estos"),
  provincia: w("comentarios", "provincia"),
  leemos: w("leemos", "Te"),
  estos: w("datina", "Estos"),
  encontralos: w("datina", "encontralos"),
  sitio: w("datina", "datina.com.ar"),
};
const GOLPES = [
  { en: T.pisa, fuerza: 0.6 },
  { en: T.ocde, fuerza: 0.7 },
  { en: T.saco, fuerza: 1 },
  { en: T.cifraOcde, fuerza: 0.8 },
  { en: T.aprender, fuerza: 0.7 },
  { en: T.logra, fuerza: 0.8 },
  { en: T.diferencias, fuerza: 0.6 },
];
controlarLectura(CORTES, FIN, [
  { escena: "muestra", en: T.quince + 0.25, que: "que van a la escuela" },
  { escena: "puntaje", en: T.bajo, que: "su puntaje más bajo" },
  { escena: "ocde", en: T.cifraOcde, que: "la OCDE" },
  { escena: "aprender", en: T.tomo, que: "sexto grado" },
  { escena: "pais", en: T.nivel, que: "el nivel" },
  { escena: "extremos", en: T.cifraBajo, que: "la última" },
  { escena: "entonces", en: T.datos, que: "no explican sus causas" },
  { escena: "comentarios", en: T.leemos, que: "Te leemos" },
]);

// ---------- las escenas
const Pregunta: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Late t={t} en={T.puntaje} origen="20% 25%">
      <Cursiva x={60} y={470} tam={118} color={TINTA}>¿Qué puntaje saca</Cursiva>
    </Late>
    <Late t={t} en={T.argentina} origen="20% 32%">
      <Cursiva x={60} y={610} tam={118} color={TINTA}>la Argentina en</Cursiva>
      <Cursiva x={60} y={750} tam={118} color={TINTA}>las pruebas</Cursiva>
    </Late>
    <Late t={t} en={T.pisa} origen="45% 58%">
      <Afiche x={60} y={1240} tam={560} ancho={888} color={CREMA}>PISA?</Afiche>
    </Late>
  </>
);
const QueEs: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en["que-es"]} desde="izquierda">
      <Cursiva x={60} y={520} tam={110} color={CREMA}>Es la evaluación</Cursiva>
      <Cursiva x={60} y={650} tam={110} color={CREMA}>internacional de la</Cursiva>
    </Cae>
    <Cae t={t} en={T.ocde}>
      <Afiche x={60} y={1060} tam={440} ancho={888} color={CREMA}>OCDE</Afiche>
    </Cae>
    <Nota x={60} y={1140} color={CREMA} tam={25}>Organización para la Cooperación y el Desarrollo Económicos</Nota>
  </>
);
const Muestra: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.muestra} desde="izquierda">
      <Cursiva x={60} y={450} tam={84} color={TINTA}>La rinde una muestra</Cursiva>
      <Cursiva x={60} y={550} tam={84} color={TINTA}>de chicos de</Cursiva>
    </Cae>
    <Cae t={t} en={T.quince}>
      <Afiche x={60} y={830} tam={300} ancho={700} color={LADRILLO}>{`${cifra("muestra")} AÑOS`}</Afiche>
    </Cae>
    <Cae t={t} en={T.quince + 0.25} desde="derecha">
      <Cursiva x={60} y={930} tam={74} color={TINTA}>que van a la escuela.</Cursiva>
    </Cae>
    {/* muchos chicos y, en la palabra "muestra", algunos al azar con semilla: no todos rinden */}
    <Gente t={t} en={V.en.muestra} n={40} prendidos={0} cols={10} x={70} y={1010} ancho={880} paso={0.015} />
    <MuestraPrendida t={t} />
  </>
);
const ELEGIDOS = [3, 8, 12, 17, 21, 26, 30, 35, 39];
const MuestraPrendida: React.FC<{ t: number }> = ({ t }) => {
  const celda = 88;
  if (t < T.muestra) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {ELEGIDOS.map((i, k) =>
        t >= T.muestra + k * 0.05 ? (
          <path
            key={i}
            d="M30 4a15 15 0 1 1 0 30a15 15 0 1 1 0-30ZM8 112L10 58Q12 40 30 40Q48 40 50 58L52 112Z"
            transform={`translate(${70 + (i % 10) * celda + celda * 0.07} ${1010 + Math.floor(i / 10) * celda * 2.05}) scale(${(celda * 0.86) / 60})`}
            fill={NARANJA}
            stroke={CREMA}
            strokeWidth={6 / ((celda * 0.86) / 60)}
          />
        ) : null,
      )}
    </svg>
  );
};
// las hojas de examen apiladas: el alto es el puntaje, desde cero
const HOJA = 1.15; // píxeles por punto
const BASE = 1440;
const Hojas: React.FC<{ t: number; en: number; x: number; ancho: number; puntos: number; color: string; rotulo: string; colorRotulo?: string }> = ({ t, en, x, ancho, puntos, color, rotulo, colorRotulo = CREMA }) => {
  if (t < en) return null;
  const p = Math.min(1, (t - en) / 0.45);
  const alto = puntos * HOJA * (1 - Math.pow(1 - p, 3));
  return (
    <>
      <div style={{ position: "absolute", left: x, top: BASE - alto, width: ancho, height: alto, backgroundColor: color, background: `repeating-linear-gradient(180deg, ${color} 0 5px, rgba(0,0,0,.18) 5px 6px)`, boxShadow: "0 10px 16px rgba(0,0,0,.35)", borderRadius: 3 }} />
      <Nota x={x + ancho / 2} y={BASE + 44} ancla="middle" tam={26} color={colorRotulo}>{rotulo}</Nota>
    </>
  );
};
const Puntaje: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.puntaje} desde="izquierda">
      <Cursiva x={60} y={450} tam={64} color={CREMA}>{`En ${cifra("puntaje")}, la Argentina sacó`}</Cursiva>
    </Cae>
    <Cae t={t} en={T.saco}>
      <Afiche x={60} y={790} tam={380} ancho={520} color={SOL}>{cifra("puntaje", 2)}</Afiche>
    </Cae>
    <Cae t={t} en={T.saco + 0.3} desde="derecha">
      <Cursiva x={60} y={890} tam={74} color={CREMA}>en matemática:</Cursiva>
    </Cae>
    <Cae t={t} en={T.bajo} desde="derecha">
      <Cursiva x={60} y={975} tam={60} color={SOL}>{`su puntaje más bajo desde ${SERIE[0].anio}.`}</Cursiva>
    </Cae>
    {SERIE.map((s, i) => (
      <Hojas key={s.anio} t={t} en={V.en.puntaje + 0.2 + i * 0.12} x={70 + i * 146} ancho={118} puntos={s.argentina} color={i === SERIE.length - 1 ? SOL : CREMA} rotulo={String(s.anio)} />
    ))}
    <Fuente color={CREMA} texto={`OCDE, PISA (${P.anio}). Sin la edición 2015 de la Argentina, que la OCDE excluyó`} />
  </>
);
const Ocde: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.promedio} desde="izquierda">
      <Cursiva x={60} y={450} tam={80} color={TINTA}>El promedio de la OCDE,</Cursiva>
    </Cae>
    <Cae t={t} en={T.ingresos} desde="izquierda">
      <Cursiva x={60} y={530} tam={54} color={TINTA}>sobre todo naciones de ingresos altos,</Cursiva>
    </Cae>
    <Cae t={t} en={T.cifraOcde}>
      <Afiche x={60} y={840} tam={300} ancho={430} color={OCDE}>{cifra("ocde")}</Afiche>
    </Cae>
    <Hojas t={t} en={-1} x={560} ancho={170} puntos={P.argentina} color={CREMA} rotulo="ARGENTINA" colorRotulo={TINTA} />
    <Hojas t={t} en={T.promedio} x={760} ancho={170} puntos={P.ocde} color={OCDE} rotulo="OCDE" colorRotulo={TINTA} />
    <Nota x={645} y={BASE - P.argentina * HOJA - 22} ancla="middle" tam={30}>{n0(P.argentina)}</Nota>
    <Nota x={60} y={930} tam={25}>{`Puntaje en matemática, ${P.anio}`}</Nota>
    <Fuente texto={`OCDE, PISA (${P.anio})`} />
  </>
);
// el país entero y, en "provincias", las 24 piezas se separan
const CODIGOS = AP.map((a) => a.codigo);
const Mapa: React.FC<{ t: number; parte: number; color: string; x: number; y: number; esc: number }> = ({ t, parte, color, x, y, esc }) => {
  const p = t < parte ? 0 : Math.min(1, (t - parte) / 0.5);
  const e = 1 - Math.pow(1 - p, 3);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 14px 14px rgba(0,0,0,.35))" }}>
      <g transform={`translate(${x} ${y}) scale(${esc})`}>
        {CODIGOS.map((c) => {
          const pz = piezaMapa(c);
          const dx = (pz.c[0] - MAPA.ancho / 2) * 0.12 * e;
          const dy = (pz.c[1] - MAPA.alto / 2) * 0.06 * e;
          return <path key={c} d={pz.d} transform={`translate(${dx} ${dy})`} fill={color} stroke={CREMA} strokeWidth={(0.5 + 3 * e) / esc} strokeLinejoin="round" />;
        })}
      </g>
    </svg>
  );
};
const Provincias: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.provincias} desde="izquierda">
      <Cursiva x={60} y={440} tam={72} color={TINTA}>PISA mide al país entero.</Cursiva>
    </Cae>
    <Cae t={t} en={T.provincias - 0.4} desde="izquierda">
      <Cursiva x={60} y={540} tam={72} color={TINTA}>Para las provincias está</Cursiva>
    </Cae>
    <Cae t={t} en={T.aprender}>
      <Afiche x={60} y={790} tam={270} ancho={888} color={CREMA}>APRENDER</Afiche>
    </Cae>
    <Mapa t={t} parte={T.provincias} color={AZUL} x={330} y={850} esc={0.78} />
  </>
);
const Aprender: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.aprender} desde="izquierda">
      <Cursiva x={60} y={450} tam={84} color={TINTA}>Es la prueba nacional,</Cursiva>
      <Cursiva x={60} y={550} tam={72} color={TINTA}>{`y en ${cifra("aprender")} se tomó a todo`}</Cursiva>
    </Cae>
    <Cae t={t} en={T.tomo}>
      <Afiche x={60} y={830} tam={280} ancho={888} color={LADRILLO}>SEXTO GRADO</Afiche>
    </Cae>
    <Gente t={t} en={T.tomo} n={40} prendidos={40} cols={10} x={70} y={930} ancho={880} paso={0.012} />
    <Fuente texto={`Secretaría de Educación, Aprender (${G.aprenderAnio})`} />
  </>
);
const Pais: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.matematica} desde="izquierda">
      <Cursiva x={60} y={450} tam={84} color={CREMA}>En matemática,</Cursiva>
    </Cae>
    <Cae t={t} en={T.logra}>
      <Afiche x={60} y={790} tam={380} ancho={560} color={SOL}>{cifra("pais")}</Afiche>
      <Cursiva x={60} y={880} tam={68} color={CREMA}>de los chicos del país</Cursiva>
    </Cae>
    <Cae t={t} en={T.nivel} desde="derecha">
      <Cursiva x={60} y={960} tam={56} color={CREMA}>llegó al nivel satisfactorio o avanzado.</Cursiva>
    </Cae>
    <Gente t={t} en={V.en.pais} n={20} prendidos={DE20(G.pais.logra)} cols={10} x={70} y={1040} ancho={880} prende={T.logra} apagado="#5f7f9f" />
    <Nota x={60} y={1500} color={CREMA} tam={24}>Cada figura, 5% de los chicos de 6.º grado</Nota>
    <Fuente color={CREMA} texto={`Secretaría de Educación, Aprender (${G.aprenderAnio})`} />
  </>
);
const Extremos: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.top}>
      <Afiche x={60} y={540} tam={220} ancho={430} color={TINTA}>{mayus(TOP.nombre)}</Afiche>
    </Cae>
    <Cae t={t} en={T.cifraTop}>
      <Afiche x={950} y={540} tam={220} ancho={430} ancla="end" color={CREMA}>{cifra("extremos")}</Afiche>
    </Cae>
    <Gente t={t} en={T.top} n={20} prendidos={DE20(TOP.valor)} cols={10} x={70} y={580} ancho={880} prende={T.cifraTop} />
    <Cae t={t} en={T.bajoNombre}>
      <Afiche x={60} y={1120} tam={220} ancho={430} color={TINTA}>{mayus(BAJO.nombre)}</Afiche>
    </Cae>
    <Cae t={t} en={T.cifraBajo}>
      <Afiche x={950} y={1120} tam={220} ancho={430} ancla="end" color={CREMA}>{cifra("extremos", 2)}</Afiche>
    </Cae>
    <Gente t={t} en={T.bajoNombre} n={20} prendidos={DE20(BAJO.valor)} cols={10} x={70} y={1160} ancho={880} prende={T.cifraBajo} />
    {INFORMATIVO.length ? <Nota x={60} y={1530} tam={22}>{`${INFORMATIVO.join(", ")}: participación debajo del mínimo, dato solo informativo`}</Nota> : null}
    <Fuente texto={`Secretaría de Educación, Aprender (${G.aprenderAnio}). Matemática, 6.º grado`} />
  </>
);
const Entonces: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.entonces} desde="izquierda">
      <Cursiva x={60} y={480} tam={120} color={CREMA}>Entonces: hay</Cursiva>
    </Cae>
    <Cae t={t} en={T.diferencias - 0.3}>
      <Afiche x={60} y={760} tam={290} ancho={888} color={CREMA}>GRANDES</Afiche>
      <Afiche x={60} y={980} tam={230} ancho={888} color={SOL}>DIFERENCIAS,</Afiche>
    </Cae>
    <Cae t={t} en={T.datos} desde="derecha">
      <Cursiva x={60} y={1130} tam={84} color={CREMA}>y estos datos no</Cursiva>
      <Cursiva x={60} y={1240} tam={84} color={CREMA}>explican sus causas.</Cursiva>
    </Cae>
  </>
);
const Comentarios: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.comentarios} desde="izquierda">
      <Cursiva x={60} y={500} tam={170} color={TINTA}>¿Cómo le fue</Cursiva>
      <Cursiva x={60} y={680} tam={170} color={TINTA}>a tu</Cursiva>
    </Cae>
    <Cae t={t} en={T.provincia}>
      <Afiche x={60} y={1000} tam={320} ancho={860} color={CREMA}>PROVINCIA?</Afiche>
    </Cae>
    <Leemos t={t} en={T.leemos} />
  </>
);
const ESCENA: Record<string, React.FC<{ t: number }>> = {
  pregunta: Pregunta,
  "que-es": QueEs,
  muestra: Muestra,
  puntaje: Puntaje,
  ocde: Ocde,
  provincias: Provincias,
  aprender: Aprender,
  pais: Pais,
  extremos: Extremos,
  entonces: Entonces,
  comentarios: Comentarios,
};
const FIRMA: Record<string, string> = { "que-es": CREMA, puntaje: CREMA, pais: CREMA, entonces: CREMA };

const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  CORTES.slice(1).forEach((c) => papel(c.desde - 0.22, 0.3));
  for (const s of [T.saco, T.cifraOcde, T.logra]) if (s < 33) pon("caja-dato", s, 0.32);
  pon("whoosh-camara", T.provincias, 0.25);
  return e;
})();
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 };
export const DURACION_PISA_COLLAGE = cuadro(FIN);
export const marcasPisaCollage = { escenas: CORTES.map((c) => cuadro(c.desde)), cierre: cuadro(V.en.datina) };

export const PisaCollage: React.FC = () => {
  const f = useCurrentFrame();
  const t = posado(f) / 30;
  const id = CORTES.reduce((k, c) => (f / 30 >= c.desde ? c.id : k), CORTES[0].id);
  return (
    <AbsoluteFill style={{ backgroundColor: CELESTE }}>
      <Filtros />
      <FiltrosAfiche />
      <Escenas cortes={CORTES.slice(0, -1)} fin={FIN} golpes={GOLPES}>
        {(esc, tt) => {
          const E = ESCENA[esc];
          return E ? <E t={tt} /> : null;
        }}
      </Escenas>
      {id === "datina" ? <CierreSitio t={t} desde={CORTES[CORTES.length - 1].desde} renglones={[T.estos, T.encontralos, T.sitio]} fin={FIN} /> : <Firma color={FIRMA[id] ?? TINTA} />}
      <Grano />
      <Sonido voz={vozFrases} en={V.en} efectos={EFECTOS} musica={MUSICA} himno={V.en.datina - 1.5} cierre={V.en.datina + 0.5} />
    </AbsoluteFill>
  );
};
