// El reel "¿Con quién viven los chicos cuando una pareja se separa?" (22 de diciembre de 2026). El texto y los tres primeros
// cuadros los aprobó el autor. Cada mochila es un chico de cada cien, siempre del mismo tamaño dentro de una escena.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import datos from "../../datos/divorcio-cuadros.json";
import borrador from "../../datos/divorcio-chicos-palabras-borrador.json";
import guion from "../../datos/divorcio-chicos-voz.json";
import { DATINA } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Lienzo, posado, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";
import type { VozEditada } from "../natalidad40/tiempos";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { duracionCierreSitio, momentosCierreSitio } from "../pbi-reels/cierre-sitio";
import { Rotulo } from "../voto-reel/papeles";
import { controlarLectura, type EscenaReel, Montaje, papel } from "./montaje";
import { COLOR, Entre, Fondo, lugarEnPila, Mochila, Nota, Pila, Piso, Puerta, SOMBRA, SUAVE, TONOS, va } from "./piezas";

const VOZ = borrador as VozEditada;
const { cue } = tiemposDeVoz(guion.frases, VOZ, "guiones/divorcio-chicos-propuesta.md");
const M = {
  viven: cue("pregunta", "viven"), separa: cue("pregunta", "separa"), de: cue("madre", "De"), madre: cue("madre", "86"), padre: cue("padre", "Con"), catorce: cue("padre", "el"),
  cambio: cue("tiempo", "Cambió"), tiempo: cue("tiempo", "tiempo"), un: cue("antes", "Un"), entre: cue("antes", "entre"), noventa: cue("antes", "eran"),
  y: cue("crecen", "Y"), edad: cue("crecen", "edad"), hasta: cue("bebes", "Hasta"), bebes: cue("bebes", "91"), enLa: cue("adolescentes", "En"), adol: cue("adolescentes", "85"),
  ahora: cue("adultos", "Ahora"), de30: cue("adultos", "separados"), siete: cue("ellas", "Siete"), mujeres: cue("ellas", "cada"), frente: cue("ellas", "están"), con: cue("ellas", "un"),
  varones: cue("ellos", "De"), cuarta: cue("ellos", "la"), la: cue("limite", "La"), una: cue("limite", "encuesta"), no: cue("limite", "no"), quienes: cue("limite", "quiénes"), semana: cue("limite", "semana"),
  entonces: cue("entonces", "Entonces"), papa: cue("entonces", "con"), pero: cue("entonces", "pero"), sigue: cue("entonces", "gran"), mama: cue("entonces", "mamá"),
};
enOrden(Object.values(M));
const FIN = momentosCierreSitio(cue);
export const DURACION_HIJOS = duracionCierreSitio(VOZ, FIN);
const C = { cien: M.de - 5, tiempo: M.cambio - 5, antes: M.un - 5, edad: M.y - 1, hasta: M.hasta + 2, adultos: M.ahora - 5, ellas: M.siete - 5, ellos: M.varones - 5, limite: M.la - 5, no: M.quienes, entonces: M.entonces - 5 };
controlarLectura([
  ["La pregunta", 0, C.cien], ["86", M.madre + 12, C.tiempo], ["14", M.catorce + 12, C.tiempo], ["El tiempo", M.cambio + 4, C.antes], ["86 y 14, otra vez", C.tiempo, M.entre], ["Entre 2016 y 2019", M.entre + 12, C.edad], ["90 y 10", M.noventa + 10, C.edad],
  ["La edad", C.edad, C.hasta], ["91", M.bebes + 12, C.adultos], ["Adolescencia", M.enLa + 9, C.adultos], ["85", M.adol + 10, C.adultos],
  ["De 30 a 49", M.de30 + 12, C.ellas], ["Mujeres", M.mujeres + 12, C.ellos], ["Al frente de un hogar", M.frente + 12, C.ellos], ["Con hijos menores", M.con + 8, C.ellos], ["La cuarta parte", M.cuarta + 12, C.limite],
  ["Una sola casa", M.una + 12, C.no], ["No dice quiénes", C.no, C.entonces], ["La semana", M.semana - 6, C.entonces],
  ["Algunos más", C.entonces, M.pero - 3], ["14, al final", M.papa + 12, FIN.desde + 14], ["Sigue con mamá", M.sigue + 12, FIN.desde + 14],
]);

const H = datos.hijos;
const HA = datos.periodos.hijosAntes;
const FUENTE = `INDEC, EPH (${H.anio}), 31 aglomerados urbanos`;
const MADRE = Math.round(H.madre);
const ANTES = Math.round(H.antes);
const QUIENES = "Menores de 18 que viven con su madre o su padre separado, sin otra pareja en la casa";
const salto = Easing.out(Easing.back(1.5));

// ─── 1. La pregunta ─────────────────────────────────────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useF()!;
  const abre = va(f, M.viven, 12, 0, 1, salto);
  // la mochila mira para un lado y para el otro
  const duda = f < M.viven + 10 ? 0 : Math.sin((posado(f) - M.viven - 10) / 9) * interpolate(posado(f), [M.viven + 10, M.viven + 20], [0, 1], tope);
  return (
    <Fondo color={DATINA.sol}>
      <Piso y={1540} color="#8c3b22" />
      <Lienzo style={SUAVE}>
        <Cursiva x={62} y={352} t={96} color={TINTA}>¿Con quién viven</Cursiva>
        <Afiche x={60} y={540} t={232} ancho={846} color={TINTA}>LOS CHICOS</Afiche>
        <Cursiva x={62} y={634} t={92} color={TINTA}>cuando una pareja</Cursiva>
        <Cursiva x={62} y={724} t={92} color={TINTA}>se separa?</Cursiva>
      </Lienzo>
      <Puerta de="turquesa" x={70} piso={1548} w={290} h={745} abre={abre} />
      <Puerta de="madera" x={588} piso={1548} w={420} h={655} abre={abre} />
      <Mochila x={300 + duda * 34} piso={1640} w={370} tono="roja" giro={-3 + duda * 7} sombra="drop-shadow(16px 18px 14px rgba(40,10,0,.55))" />
    </Fondo>
  );
};

// ─── 2 a 5, y 13. Las cien mochilas repartidas ──────────────────────────────────────────────────────────────────
const PISO = 1398;
const Lados: React.FC<{ madre: number; padre: number; enM: number; enP: number; color: string }> = ({ madre, padre, enM, enP, color }) => (
  <>
    <Cae en={enM} centro="23% 28%"><Lienzo style={SUAVE}><Afiche x={248} y={600} t={290} ancla="middle" color={color}>{n0(madre)}</Afiche></Lienzo></Cae>
    <Cae en={enP} centro="66% 28%"><Lienzo style={SUAVE}><Afiche x={710} y={600} t={290} ancla="middle" color={color}>{n0(padre)}</Afiche></Lienzo></Cae>
  </>
);
const Casas: React.FC<{ nota?: string; tinta?: string }> = ({ nota = QUIENES, tinta = TINTA }) => (
  <>
    <Puerta de="turquesa" x={104} piso={1377} w={285} h={732} />
    <Puerta de="madera" x={510} piso={1377} w={400} h={622} />
    <Rotulo centrado x={248} y={1406} t={50} fondo={CREMA} color={TINTA} giro={-2}>CON LA MADRE</Rotulo>
    <Rotulo centrado x={710} y={1406} t={50} fondo={CREMA} color={TINTA} giro={2}>CON EL PADRE</Rotulo>
    <Nota y={1494} color={tinta}>{nota}</Nota>
  </>
);
const Cien: React.FC = () => (
  <Fondo color={COLOR.arena} fuente={FUENTE}>
    <Piso y={1372} color="#b98c5a" />
    <Lienzo style={SUAVE}><Cursiva x={62} y={360} t={92} color={TINTA}>De cada 100,</Cursiva></Lienzo>
    <Casas />
    <Pila n={MADRE} x={58} piso={PISO} semilla="m" en={C.cien + 2} dura={M.madre - C.cien + 6} />
    <Pila n={100 - MADRE} x={520} piso={PISO} semilla="p" en={M.padre - 2} dura={M.catorce - M.padre} />
    <Lados madre={MADRE} padre={100 - MADRE} enM={M.madre} enP={M.catorce} color={COLOR.azul} />
  </Fondo>
);
// Unas pocas pasan de un lado al otro: hacia atrás en el tiempo hasta "90", y de vuelta a hoy
const Tiempo: React.FC = () => {
  const f = useF()!;
  const cruzan = ANTES - MADRE;
  const cuantas = (x: number) => tramo(f, x, 14, Easing.inOut(Easing.cubic));
  const enAntes = f >= M.noventa;
  return (
    <Fondo color={COLOR.celeste} fuente={`INDEC, EPH (${HA[0]} a ${HA[1]} y ${H.anio})`}>
      <Piso y={1372} color="#3d8cc0" />
      <Entre b={C.antes}><Cae en={M.cambio - 6} centro="40% 18%"><Lienzo style={SUAVE}><Cursiva x={62} y={360} t={86} color={TINTA}>¿Cambió con el tiempo?</Cursiva></Lienzo></Cae></Entre>
      <Entre a={C.antes}><Lienzo style={SUAVE}><Cursiva x={62} y={360} t={92} color={TINTA}>Un poco</Cursiva></Lienzo></Entre>
      <Entre a={M.entre}><Cae en={M.entre} centro="66% 17%"><Rotulo x={420} y={290} t={62} fondo={CREMA} color={TINTA} giro={2}>{`ENTRE ${HA[0]} Y ${HA[1]}`}</Rotulo></Cae></Entre>
      <Casas nota={`Menores de 18 con su madre o su padre separado, sin otra pareja en la casa. En ${H.anio}, ${n0(MADRE)} con la madre`} />
      <Pila n={MADRE} x={58} piso={PISO} semilla="m" />
      <Pila n={100 - ANTES} x={520} piso={PISO} semilla="p" />
      {Array.from({ length: cruzan }, (_, i) => {
        const [p, m] = [lugarEnPila(100 - ANTES + i, 520, PISO, "p"), lugarEnPila(MADRE + i, 58, PISO, "m")];
        const k = cuantas(M.entre + 6 + i * 7);
        return <Mochila key={i} x={p.x + (m.x - p.x) * k} piso={p.piso + (m.piso - p.piso) * k - Math.sin(Math.PI * k) * 260} w={50 * (1 + Math.sin(Math.PI * k) * 0.9)} tono={p.tono} giro={k * 360} />;
      })}
      <Entre b={M.entre}><Lados madre={MADRE} padre={100 - MADRE} enM={-20} enP={-20} color={CREMA} /></Entre>
      {enAntes ? <Lados madre={ANTES} padre={100 - ANTES} enM={M.noventa} enP={M.noventa + 3} color={DATINA.sol} /> : null}
    </Fondo>
  );
};
const Entonces: React.FC = () => (
  <Fondo color={COLOR.frambuesa} oscuro fuente={FUENTE}>
    <Piso y={1372} color="#5f1021" />
    <Entre b={M.pero - 3}><Lienzo style={SOMBRA}>
      <Cursiva x={62} y={340} t={92} color={CREMA}>Con papá viven</Cursiva>
      <Afiche x={60} y={560} t={214} ancho={846} color={CREMA}>ALGUNOS MÁS</Afiche>
    </Lienzo></Entre>
    <Entre a={M.pero - 3}>
      <Lienzo style={SOMBRA}><Cursiva x={62} y={332} t={76} color={CREMA}>pero la gran mayoría sigue</Cursiva></Lienzo>
      <Cae en={M.sigue} centro="45% 24%"><Lienzo style={SOMBRA}><Afiche x={60} y={560} t={214} ancho={846} color={DATINA.sol}>CON MAMÁ</Afiche></Lienzo></Cae>
    </Entre>
    <Casas tinta={CREMA} />
    <Pila n={MADRE} x={58} piso={PISO} semilla="m" />
    <Pila n={100 - MADRE} x={520} piso={PISO} semilla="p" />
    <Cae en={M.papa} centro="66% 50%"><Rotulo centrado x={710} y={936} t={110} fondo={CREMA} color={TINTA} giro={2}>{n0(100 - MADRE)}</Rotulo></Cae>
    <Cae en={M.pero + 4} centro="23% 50%"><Rotulo centrado x={248} y={936} t={150} fondo={DATINA.sol} color={TINTA} giro={-3}>{n0(MADRE)}</Rotulo></Cae>
  </Fondo>
);

// ─── 6 a 8. La edad: dos cuadros de cien ────────────────────────────────────────────────────────────────────────
const Cuadricula: React.FC<{ x: number; v: number; en: number; semilla: string }> = ({ x, v, en, semilla }) => {
  const f = useF()!;
  return <>{Array.from({ length: 100 }, (_, i) => {
    const k = tramo(f, en + Math.floor(i / 10) * 2, 7, salto);
    return k <= 0 ? null : <Mochila key={i} x={x + (i % 10) * 39.5} piso={866 + Math.floor(i / 10) * 47} w={39 * k} tono={lugarEnPila(i, 0, 0, semilla).tono} apagada={i >= v} />;
  })}</>;
};
const Crece: React.FC = () => {
  const f = useF()!;
  // la misma mochila, de jardín a secundario
  const w = va(f, C.edad + 4, C.hasta - C.edad - 6, 170, 640);
  return (
    <Fondo color={COLOR.azul} oscuro fuente={FUENTE}>
      <Piso y={1420} color="#17456f" />
      <Lienzo style={SOMBRA}><Cursiva x={62} y={380} t={124} color={CREMA}>¿Y con</Cursiva></Lienzo>
      <Lienzo style={SOMBRA}><Afiche x={60} y={630} t={300} ancho={846} color={DATINA.sol}>LA EDAD?</Afiche></Lienzo>
      <Mochila x={487 - w / 2} piso={1500} w={w} tono="roja" giro={-3} sombra="drop-shadow(16px 18px 14px rgba(0,10,30,.55))" />
    </Fondo>
  );
};
const Edad: React.FC = () => {
  const grupos = [
    { x: 64, arriba: "Hasta los", grande: "5 AÑOS", v: Math.round(H.hasta5), en: C.hasta - 6, cifra: M.bebes, nota: "0 a 5" },
    { x: 514, arriba: "En la", grande: "ADOLESCENCIA", v: Math.round(H.adolescentes), en: M.enLa - 3, cifra: M.adol, nota: "13 a 17" },
  ];
  return (
    <Fondo color={COLOR.azul} oscuro fuente={FUENTE}>
      {grupos.map((g, i) => (
        <React.Fragment key={g.x}>
          <Cae en={g.en} desde={i ? "derecha" : "izquierda"}><Lienzo style={SOMBRA}>
            <Cursiva x={g.x} y={346} t={78} color={CREMA}>{g.arriba}</Cursiva>
            <Afiche x={g.x} y={510} t={158} ancho={396} color={DATINA.sol}>{g.grande}</Afiche>
          </Lienzo></Cae>
          <Cuadricula x={g.x - 2} v={g.v} en={g.en + 4} semilla={g.nota} />
          <Cae en={g.cifra} centro={`${((g.x + 198) / 1080) * 100}% 38%`}><Lienzo style={SOMBRA}><Afiche x={g.x + 198} y={800} t={330} ancla="middle" color={CREMA}>{n0(g.v)}</Afiche></Lienzo></Cae>
          <Cae en={g.cifra} centro={`${((g.x + 198) / 1080) * 100}% 71%`}><Rotulo centrado x={g.x + 198} y={1330} t={48} fondo={CREMA} color={TINTA} giro={i ? 2 : -2}>CON LA MADRE</Rotulo></Cae>
        </React.Fragment>
      ))}
      <Nota y={1456} color={CREMA}>De cada 100 chicos de 0 a 5 y de 13 a 17 años que viven con su madre o su padre separado, sin otra pareja en la casa. En gris, con el padre</Nota>
    </Fondo>
  );
};

// ─── 9 a 11. Del otro lado de la puerta ─────────────────────────────────────────────────────────────────────────
const Ellas: React.FC = () => {
  const f = useF()!;
  const siete = Math.round(H.jefas / 10);
  return (
    <Fondo color={COLOR.teja} oscuro fuente={FUENTE}>
      <Entre b={C.ellas}>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={372} t={92} color={CREMA}>Ahora mirá a</Cursiva></Lienzo>
        <Cae en={M.de30} centro="45% 27%"><Lienzo style={SOMBRA}><Afiche x={60} y={580} t={250} ancho={846} color={CREMA}>LOS SEPARADOS</Afiche></Lienzo><Rotulo x={64} y={622} t={74} fondo={DATINA.sol} color={TINTA} giro={-1}>DE ENTRE 30 Y 49</Rotulo></Cae>
      </Entre>
      <Entre a={C.ellas}>
        <Lienzo style={SOMBRA}><Cursiva x={62} y={346} t={84} color={CREMA}>Siete de cada diez</Cursiva></Lienzo>
        <Cae en={M.mujeres} centro="45% 24%"><Lienzo style={SOMBRA}><Afiche x={60} y={518} t={215} ancho={846} color={DATINA.sol}>MUJERES</Afiche></Lienzo><Rotulo x={64} y={538} t={46} fondo={CREMA} color={TINTA} giro={-1}>SEPARADAS DE 30 A 49 AÑOS</Rotulo></Cae>
        <Cae en={M.frente} centro="40% 34%"><Lienzo style={SOMBRA}><Cursiva x={62} y={672} t={76} color={CREMA}>están al frente de un hogar</Cursiva></Lienzo></Cae>
        <Cae en={M.con - 4} centro="30% 38%"><Lienzo style={SOMBRA}><Cursiva x={62} y={750} t={76} color={CREMA}>con hijos menores</Cursiva></Lienzo></Cae>
      </Entre>
      {Array.from({ length: 10 }, (_, i) => {
        const [x, piso] = [66 + (i % 5) * 172, 1118 + Math.floor(i / 5) * 345];
        const sube = tramo(f, C.adultos + 4 + i * 2.5, 9, salto);
        const cuelga = tramo(f, M.siete + 4 + i * 5, 8, Easing.in(Easing.quad));
        return sube <= 0 ? null : (
          <React.Fragment key={i}>
            <Puerta de="turquesa" x={x} piso={piso + (1 - sube) * 900} w={126} h={324} />
            {i < siete && cuelga > 0 ? <Mochila x={x + 13} piso={piso - 34 - (1 - cuelga) * 500} w={100} tono={TONOS[i % 4]} sombra="drop-shadow(5px 7px 5px rgba(0,0,0,.5))" /> : null}
          </React.Fragment>
        );
      })}
      <Entre a={C.ellas}><Nota y={1490} color={CREMA}>{pct(H.jefas)} de las separadas y divorciadas de esa edad son jefas de un hogar con un hijo menor de 18</Nota></Entre>
    </Fondo>
  );
};
const Ellos: React.FC = () => {
  const f = useF()!;
  return (
    <Fondo color={COLOR.celeste} fuente={FUENTE}>
      <Piso y={1380} color="#3d8cc0" />
      <Lienzo style={SUAVE}><Cursiva x={62} y={366} t={100} color={TINTA}>De los varones,</Cursiva></Lienzo>
      <Cae en={M.cuarta} centro="45% 27%"><Lienzo style={SUAVE}><Afiche x={60} y={580} t={256} ancho={846} color={CREMA}>LA CUARTA PARTE</Afiche></Lienzo><Rotulo x={64} y={616} t={50} fondo={TINTA} color={CREMA} giro={-1}>SEPARADOS DE 30 A 49 AÑOS</Rotulo></Cae>
      {Array.from({ length: 4 }, (_, i) => {
        const sube = tramo(f, C.ellos + i * 3, 9, salto);
        const cuelga = tramo(f, M.cuarta + 6, 9, Easing.in(Easing.quad));
        const x = 64 + i * 216;
        return sube <= 0 ? null : (
          <React.Fragment key={i}>
            <Puerta de="madera" x={x} piso={1400 + (1 - sube) * 900} w={200} h={440} />
            {i === 0 && cuelga > 0 ? <Mochila x={x + 26} piso={1370 - (1 - cuelga) * 700} w={148} tono="roja" sombra="drop-shadow(6px 8px 6px rgba(0,0,0,.55))" /> : null}
          </React.Fragment>
        );
      })}
      <Nota y={1490} color={TINTA}>{pct(H.jefes)} de los separados y divorciados de esa edad son jefes de un hogar con un hijo menor de 18</Nota>
    </Fondo>
  );
};

// ─── 12. Lo que la encuesta no dice ─────────────────────────────────────────────────────────────────────────────
const Limite: React.FC = () => {
  const f = useF()!;
  // la mochila va y viene: un salto cada 26 cuadros, y cada puerta se abre cuando llega
  const PASO = 26;
  const t = Math.max(0, posado(f) - M.no) / PASO;
  const tramoDeIda = Math.floor(t) % 2 === 0;
  const k = Easing.inOut(Easing.cubic)(t % 1);
  const lado = f < M.no ? 0 : tramoDeIda ? k : 1 - k;
  const abreM = interpolate(lado, [0, 0.45], [1, 0], tope);
  const abreP = interpolate(lado, [0.55, 1], [0, 1], tope);
  return (
    <Fondo color={DATINA.sol} pisoOscuro fuente={FUENTE}>
      <Piso y={1420} color="#8c3b22" />
      <Entre b={C.no}>
        <Lienzo style={SUAVE}><Cursiva x={62} y={366} t={96} color={TINTA}>La encuesta anota</Cursiva></Lienzo>
        <Cae en={M.una} centro="45% 27%"><Lienzo style={SUAVE}><Afiche x={60} y={580} t={256} ancho={846} color={TINTA}>UNA SOLA CASA</Afiche></Lienzo></Cae>
      </Entre>
      <Entre a={C.no}>
        <Lienzo style={SUAVE}><Cursiva x={62} y={366} t={84} color={TINTA}>no dice quiénes reparten</Cursiva></Lienzo>
        <Cae en={M.semana - 18} centro="45% 27%"><Lienzo style={SUAVE}><Afiche x={60} y={580} t={256} ancho={846} color={TINTA}>LA SEMANA</Afiche></Lienzo></Cae>
      </Entre>
      <Puerta de="turquesa" x={70} piso={1428} w={270} h={693} abre={abreM} />
      <Puerta de="madera" x={520} piso={1428} w={400} h={622} abre={abreP} />
      <Mochila x={110 + lado * 470} piso={1462 - Math.sin(Math.PI * lado) * 210} w={200} tono="roja" giro={-4 + lado * 8} sombra="drop-shadow(10px 14px 10px rgba(40,10,0,.5))" />
    </Fondo>
  );
};

const ESCENAS: EscenaReel[] = [[0, Pregunta], [C.cien, Cien], [C.tiempo, Tiempo], [C.edad, Crece], [C.hasta, Edad], [C.adultos, Ellas], [C.ellos, Ellos], [C.limite, Limite], [C.entonces, Entonces]];
const GOLPES: [number, number][] = [[M.madre + 3, 10], [M.catorce + 3, 7], [M.noventa + 3, 9], [M.bebes + 3, 8], [M.adol + 3, 8], [M.mujeres + 3, 7], [M.cuarta + 3, 8], [M.sigue + 3, 9]];
const caida = (desde: number, hasta: number, n: number): Efecto[] => Array.from({ length: n }, (_, i) => tic(Math.round(desde + ((hasta - desde) * i) / n), 0.12));
const EFECTOS: Efecto[] = [
  papel(M.viven, 0.34), camara(C.cien, 0.24), ...caida(C.cien + 10, M.madre, 4), dato(M.madre, 0.4), ...caida(M.padre + 6, M.catorce, 2), dato(M.catorce, 0.34),
  papel(C.tiempo), papel(C.antes), camara(M.entre + 6, 0.22), dato(M.noventa, 0.38),
  papel(C.edad), camara(C.edad + 6, 0.24), papel(C.hasta), dato(M.bebes, 0.36), papel(M.enLa - 3), dato(M.adol, 0.36),
  camara(C.adultos, 0.26), tic(M.de30, 0.26), papel(C.ellas), ...caida(M.siete + 12, M.siete + 47, 7), dato(M.mujeres, 0.3), papel(C.ellos), dato(M.cuarta + 6, 0.36),
  papel(C.limite), tic(M.una, 0.28), papel(M.no, 0.24), papel(M.no + 26, 0.24), papel(M.no + 52, 0.24), camara(C.entonces, 0.26), tic(M.papa, 0.26), tic(M.pero + 4, 0.3), dato(M.sigue, 0.4),
];
export const ReelHijos: React.FC<{ guias?: boolean }> = ({ guias }) => {
  useCurrentFrame();
  return <Montaje escenas={ESCENAS} golpes={GOLPES} fin={FIN} voz={null} tiempos={VOZ} musica="tangoDeManzana" efectos={EFECTOS} guias={guias} />;
};
