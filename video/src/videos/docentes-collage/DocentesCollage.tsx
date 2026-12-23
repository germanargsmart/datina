// "¿Dónde cobra menos un maestro en la Argentina?" en el formato de afiches del reel de Neuquén (pedido del autor del 23 de
// diciembre de 2026). La pregunta es la del reel de maestros más visto de @argenmetricas, con el corte propio de Datina: lo
// que cuesta vivir en cada región y el promedio del país frente a hace 20 años. La metáfora, una sola: fajos de 100
// billetes de $10.000, un millón cada uno, a la misma escala en todo el video.
// La voz manda: el texto lo escribe scripts/guion-voz-docentes.mjs con los datos del sitio y cada pieza cae en su palabra.
// Ninguna cifra escrita a mano: salen de src/datos/docentes-voz.json. Vertical 1080x1920, 30 cuadros, 12 poses por segundo.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import vozFrases from "../../datos/docentes-frases.json"; // la voz elegida: node scripts/usar-voz.mjs docentes grave-femenina
import guion from "../../datos/docentes-voz.json";
import { pesos } from "../../estilo/datina";
import { cuadro, efectos, Filtros, Grano, Sonido } from "../collage/piezas";
import { FiltrosAfiche } from "../salarios-collage/afiche";
import {
  Afiche,
  ARENA,
  armarVoz,
  AZUL,
  Cae,
  CELESTE,
  Chapa,
  CierreSitio,
  controlarLectura,
  cortes,
  CREMA,
  Cursiva,
  Escenas,
  Firma,
  Fuente,
  LADRILLO,
  Late,
  Leemos,
  Nota,
  Pila,
  PISO,
  posado,
  SOL,
  Ticket,
  TINTA,
  U,
} from "../reels/afiche-reel";

const G = guion.pantalla;
const ALTA = G.provincias[0];
const BAJA = G.provincias[G.provincias.length - 1];
const ULT = G.serie[G.serie.length - 1];
const M = (x: number) => x / 1e6;
const V = armarVoz(vozFrases, guion.frases);
const { w, cifra } = V;
const ANIO = G.mes.slice(-4);
const CANASTA_ANIO = G.canasta.periodo.slice(0, 4);
const mayus = (s: string) => s.toLocaleUpperCase("es-AR");
// lo que dice la pantalla tiene que seguir siendo cierto con los datos de hoy
if (!(G.base / BAJA.valor > 2)) throw new Error(`${ALTA.nombre} ya no cobra más del doble que ${BAJA.nombre}`);
const RINDE = (G.base / G.canasta.top.cbt) * G.canasta.bajo.cbt; // el sueldo de Neuquén a precios del Noreste
if (Math.abs(RINDE / BAJA.valor - (1 + G.canasta.rinde / 100)) > 0.01) throw new Error("El montón a precios del Noreste ya no da lo que dice la voz");

const ESCENAS = [
  { frase: "pregunta", color: CELESTE },
  { frase: "ultima", color: ARENA },
  { frase: "primera", color: AZUL },
  { frase: "costo", color: SOL },
  { frase: "rinde", color: CELESTE },
  { frase: "tiempo", color: LADRILLO },
  { frase: "mejor", color: TINTA },
  { frase: "entonces", color: ARENA },
  { frase: "comentarios", color: SOL },
  { frase: "datina", color: CELESTE },
];
const CORTES = cortes(V, ESCENAS);
const FIN = V.finVoz + 1.7;
const T = {
  menos: w("pregunta", "menos"),
  maestro: w("pregunta", "maestro"),
  argentina: w("pregunta", "Argentina"),
  misiones: w("ultima", BAJA.nombre.split(" ")[0]),
  cifraBaja: w("ultima", cifra("ultima")),
  brutos: w("ultima", "brutos"),
  antiguedad: w("ultima", "con"),
  neuquen: w("primera", ALTA.nombre.split(" ")[0]),
  cifraAlta: w("primera", cifra("primera")),
  sinContar: w("primera", "sin"),
  canasta: w("costo", "canasta"),
  caro: w("costo", cifra("costo")),
  cuenta: w("rinde", "cuenta"),
  compra: w("rinde", "compra"),
  rinde: w("rinde", cifra("rinde")),
  inflacion: w("tiempo", "inflación"),
  hace: w("tiempo", cifra("tiempo")),
  frente: w("mejor", "Frente"),
  mejor: w("mejor", "mejor"),
  caida: w("mejor", cifra("mejor", 2)),
  entonces: w("entonces", "Entonces"),
  donde: w("entonces", "dónde"),
  pero: w("entonces", "pero"),
  todavia: w("entonces", "todavía"),
  provincia: w("comentarios", "provincia"),
  cuanto: w("comentarios", "cuánto"),
  leemos: w("leemos", "Te"),
  estos: w("datina", "Estos"),
  encontralos: w("datina", "encontralos"),
  sitio: w("datina", "datina.com.ar"),
};
const GOLPES = [
  { en: T.menos, fuerza: 1 },
  { en: T.cifraBaja, fuerza: 0.8 },
  { en: T.cifraAlta, fuerza: 1 },
  { en: T.caro, fuerza: 0.8 },
  { en: T.rinde, fuerza: 0.7 },
  { en: T.hace, fuerza: 0.8 },
  { en: T.caida, fuerza: 0.9 },
  { en: T.todavia, fuerza: 0.6 },
];
controlarLectura(CORTES, FIN, [
  { escena: "ultima", en: T.antiguedad, que: "con 10 años de antigüedad" },
  { escena: "primera", en: T.sinContar, que: "sin contar un pago extraordinario" },
  { escena: "costo", en: T.caro + 0.25, que: "a la del Noreste" },
  { escena: "rinde", en: T.compra + 0.5, que: "el montón a precios del Noreste" },
  { escena: "tiempo", en: T.hace + 0.25, que: "menos que hace 20 años" },
  { escena: "mejor", en: T.caida, que: "la caída" },
  { escena: "entonces", en: T.todavia, que: "no se recuperó" },
  { escena: "comentarios", en: T.leemos, que: "Te leemos" },
]);

// ---------- las escenas
const Pregunta: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Late t={t} en={T.maestro} origen="20% 30%">
      <Cursiva x={60} y={560} tam={150} color={TINTA}>¿Dónde cobra</Cursiva>
    </Late>
    <Late t={t} en={T.menos} origen="45% 45%">
      <Afiche x={60} y={930} tam={430} ancho={888} color={CREMA}>MENOS</Afiche>
    </Late>
    <Late t={t} en={T.maestro} origen="30% 55%">
      <Cursiva x={60} y={1090} tam={130} color={TINTA}>un maestro en</Cursiva>
    </Late>
    <Late t={t} en={T.argentina} origen="30% 62%">
      <Cursiva x={60} y={1230} tam={130} color={TINTA}>la Argentina?</Cursiva>
    </Late>
  </>
);
const Ultima: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.misiones}>
      <Afiche x={60} y={500} tam={230} ancho={888} color={TINTA}>{mayus(BAJA.nombre)}</Afiche>
    </Cae>
    <Cae t={t} en={T.cifraBaja}>
      <Afiche x={60} y={720} tam={190} ancho={760} color={LADRILLO}>{`$${cifra("ultima")}`}</Afiche>
    </Cae>
    <Cae t={t} en={T.brutos} desde="izquierda">
      <Cursiva x={60} y={820} tam={74} color={TINTA}>pesos brutos por mes,</Cursiva>
    </Cae>
    <Cae t={t} en={T.antiguedad} desde="izquierda">
      <Cursiva x={60} y={910} tam={74} color={TINTA}>con 10 años de antigüedad.</Cursiva>
    </Cae>
    <Pila t={t} en={T.cifraBaja} x={540} valor={M(BAJA.valor)} />
    {t >= T.cifraBaja + 0.3 ? <Chapa x={540} y={PISO + 26}>{mayus(BAJA.nombre)}</Chapa> : null}
    <Nota x={540} y={1110} ancla="middle" tam={24}>1 fajo = 100 billetes de $10.000 = 1 millón</Nota>
    <Fuente texto={`CGECSE, Secretaría de Educación (${ANIO}). Maestro de grado, jornada simple`} />
  </>
);
const IZQ = 270;
const DER = 700;
const Primera: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.neuquen}>
      <Afiche x={60} y={500} tam={230} ancho={888} color={CREMA}>{mayus(ALTA.nombre)}</Afiche>
    </Cae>
    <Cae t={t} en={T.cifraAlta}>
      <Afiche x={60} y={710} tam={190} ancho={760} color={SOL}>{`$${cifra("primera")}`}</Afiche>
    </Cae>
    <Cae t={t} en={T.sinContar} desde="izquierda">
      <Cursiva x={60} y={810} tam={70} color={CREMA}>sin contar un pago</Cursiva>
      <Cursiva x={60} y={890} tam={70} color={CREMA}>extraordinario.</Cursiva>
    </Cae>
    <Pila t={t} en={-1} x={IZQ} valor={M(BAJA.valor)} apagada />
    <Pila t={t} en={T.cifraAlta} x={DER} valor={M(G.base)} paso={0.14} />
    <Chapa x={IZQ} y={PISO + 26} giro={2} tam={40}>{mayus(BAJA.nombre)}</Chapa>
    {t >= T.cifraAlta + 0.3 ? <Chapa x={DER} y={PISO + 26}>{mayus(ALTA.nombre)}</Chapa> : null}
    <Fuente color={CREMA} texto={`CGECSE, Secretaría de Educación (${ANIO})`} />
  </>
);
const PX_CANASTA = 1.05 / 1000; // píxeles por peso del ticket
const Costo: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.costo} desde="izquierda">
      <Cursiva x={60} y={470} tam={84} color={TINTA}>Pero la canasta básica</Cursiva>
      <Cursiva x={60} y={570} tam={84} color={TINTA}>patagónica supera en</Cursiva>
    </Cae>
    <Cae t={t} en={T.caro}>
      <Afiche x={60} y={850} tam={300} ancho={520} color={CREMA}>{`+${cifra("costo")}`}</Afiche>
    </Cae>
    <Cae t={t} en={T.caro + 0.25} desde="derecha">
      <Cursiva x={950} y={760} tam={64} color={TINTA} ancla="end">a la del</Cursiva>
      <Cursiva x={950} y={840} tam={64} color={TINTA} ancla="end">Noreste.</Cursiva>
    </Cae>
    <Ticket t={t} en={T.canasta} x={110} y={900} largo={G.canasta.top.cbt * PX_CANASTA} giro={-2} filas={["CANASTA BÁSICA", mayus(G.canasta.top.region)]} cifra={pesos(G.canasta.top.cbt)} />
    <Ticket t={t} en={T.caro + 0.25} x={560} y={900} largo={G.canasta.bajo.cbt * PX_CANASTA} giro={1.5} filas={["CANASTA BÁSICA", mayus(G.canasta.bajo.region)]} cifra={pesos(G.canasta.bajo.cbt)} />
    <Fuente texto={`INDEC (${CANASTA_ANIO}). Por adulto, junio`} />
  </>
);
const Rinde: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.cuenta} desde="izquierda">
      <Cursiva x={60} y={450} tam={74} color={TINTA}>Con eso en cuenta,</Cursiva>
      <Cursiva x={60} y={540} tam={68} color={TINTA}>{`el sueldo de ${ALTA.nombre} compra`}</Cursiva>
    </Cae>
    <Cae t={t} en={T.rinde}>
      <Afiche x={60} y={790} tam={250} ancho={888} color={CREMA}>{`${cifra("rinde")} MÁS`}</Afiche>
    </Cae>
    <Pila t={t} en={-1} x={IZQ} valor={M(BAJA.valor)} />
    <Pila t={t} en={-1} x={DER} valor={M(G.base)} queda={{ en: T.compra, valor: M(RINDE) }} />
    <Chapa x={IZQ} y={PISO + 26} giro={2} tam={40}>{mayus(BAJA.nombre)}</Chapa>
    <Chapa x={DER} y={PISO + 26}>{mayus(ALTA.nombre)}</Chapa>
    {t >= T.compra + 0.5 ? <Nota x={DER} y={PISO - M(RINDE) * U - 70} ancla="middle" tam={23}>a precios del Noreste</Nota> : null}
    <Fuente texto={`CGECSE e INDEC (${CANASTA_ANIO})`} />
  </>
);
const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
const fechaCorta = (iso: string) => `${MESES[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
const Tiempo: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.inflacion} desde="izquierda">
      <Cursiva x={60} y={450} tam={74} color={CREMA}>Descontada la inflación,</Cursiva>
      <Cursiva x={60} y={540} tam={74} color={CREMA}>un maestro promedio gana</Cursiva>
    </Cae>
    <Cae t={t} en={T.hace}>
      <Afiche x={60} y={800} tam={290} ancho={620} color={CREMA}>{cifra("tiempo")}</Afiche>
    </Cae>
    <Cae t={t} en={T.hace + 0.25} desde="derecha">
      <Cursiva x={60} y={890} tam={70} color={CREMA}>menos que hace 20 años.</Cursiva>
    </Cae>
    <Pila t={t} en={V.en.tiempo + 0.1} x={IZQ} valor={M(G.hace.valor)} paso={0.1} apagada={t < T.hace} />
    <Pila t={t} en={V.en.tiempo + 0.1} x={DER} valor={M(ULT.valor)} paso={0.1} />
    <Chapa x={IZQ} y={PISO + 26} giro={2} tam={40}>{fechaCorta(G.hace.periodo)}</Chapa>
    <Chapa x={DER} y={PISO + 26}>HOY</Chapa>
    <Nota x={540} y={990} ancla="middle" tam={24} color={CREMA}>Promedio del país, en pesos de hoy</Nota>
    <Fuente color={CREMA} texto={`CGECSE e INDEC (${ANIO})`} />
  </>
);
const TRES = [IZQ - 60, 540, DER + 90];
const Mejor: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.frente} desde="izquierda">
      <Cursiva x={60} y={450} tam={74} color={CREMA}>{`Frente a ${G.mejor.periodo.slice(0, 4)},`}</Cursiva>
    </Cae>
    <Cae t={t} en={T.mejor} desde="izquierda">
      <Cursiva x={60} y={540} tam={74} color={CREMA}>su mejor momento,</Cursiva>
    </Cae>
    <Cae t={t} en={T.caida}>
      <Cursiva x={60} y={650} tam={66} color={CREMA}>la caída llega a</Cursiva>
      <Afiche x={60} y={870} tam={250} ancho={560} color={SOL}>{cifra("mejor", 2)}</Afiche>
    </Cae>
    <Pila t={t} en={-1} x={TRES[0]} valor={M(G.hace.valor)} apagada />
    <Pila t={t} en={T.frente} x={TRES[1]} valor={M(G.mejor.valor)} paso={0.1} />
    <Pila t={t} en={-1} x={TRES[2]} valor={M(ULT.valor)} />
    <Chapa x={TRES[0]} y={PISO + 26} giro={2} tam={36}>{fechaCorta(G.hace.periodo)}</Chapa>
    <Chapa x={TRES[1]} y={PISO + 26} giro={-1} tam={36} fondo={SOL}>{fechaCorta(G.mejor.periodo)}</Chapa>
    <Chapa x={TRES[2]} y={PISO + 26} tam={36}>HOY</Chapa>
    <Fuente color={CREMA} texto={`CGECSE e INDEC (${ANIO})`} />
  </>
);
const Entonces: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={T.entonces} desde="izquierda">
      <Cursiva x={60} y={480} tam={120} color={TINTA}>Entonces:</Cursiva>
    </Cae>
    <Cae t={t} en={T.donde}>
      <Afiche x={60} y={730} tam={240} ancho={888} color={AZUL}>DÓNDE ENSEÑA</Afiche>
      <Cursiva x={60} y={840} tam={74} color={TINTA}>cambia mucho el sueldo,</Cursiva>
    </Cae>
    <Cae t={t} en={T.pero} desde="derecha">
      <Cursiva x={60} y={1010} tam={74} color={TINTA}>pero en promedio todavía</Cursiva>
    </Cae>
    <Cae t={t} en={T.todavia}>
      <Afiche x={60} y={1250} tam={220} ancho={888} color={LADRILLO}>NO SE RECUPERÓ</Afiche>
    </Cae>
  </>
);
const Comentarios: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cae t={t} en={V.en.comentarios} desde="izquierda">
      <Cursiva x={60} y={500} tam={180} color={TINTA}>¿Y en tu</Cursiva>
    </Cae>
    <Cae t={t} en={T.provincia}>
      <Afiche x={60} y={820} tam={330} ancho={860} color={CREMA}>PROVINCIA,</Afiche>
    </Cae>
    <Cae t={t} en={T.cuanto} desde="derecha">
      <Cursiva x={60} y={980} tam={104} color={TINTA}>cuánto cobra</Cursiva>
      <Cursiva x={60} y={1100} tam={104} color={TINTA}>un maestro?</Cursiva>
    </Cae>
    <Leemos t={t} en={T.leemos} />
  </>
);
const ESCENA: Record<string, React.FC<{ t: number }>> = { pregunta: Pregunta, ultima: Ultima, primera: Primera, costo: Costo, rinde: Rinde, tiempo: Tiempo, mejor: Mejor, entonces: Entonces, comentarios: Comentarios };
const FIRMA: Record<string, string> = { tiempo: CREMA, mejor: CREMA, primera: CREMA };

// ---------- el sonido: papel en cada corte, la caja en las cifras grandes (solo hasta el segundo 33, como pidió el
// autor en el de Neuquén) y un tic por fajo
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  CORTES.slice(1).forEach((c) => papel(c.desde - 0.22, 0.3));
  for (const s of [T.cifraBaja, T.cifraAlta, T.caro, T.rinde, T.hace, T.caida]) if (s < 33) pon("caja-dato", s, 0.32);
  for (let i = 0; i < Math.ceil(M(G.base)); i++) pon("tick-dato", T.cifraAlta + i * 0.14, 0.16);
  pon("whoosh-camara", T.compra, 0.25);
  return e;
})();
const MUSICA = { archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 };
export const DURACION_DOCENTES_COLLAGE = cuadro(FIN);
export const marcasDocentesCollage = { escenas: CORTES.map((c) => cuadro(c.desde)), cierre: cuadro(V.en.datina) };

export const DocentesCollage: React.FC = () => {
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
