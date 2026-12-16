// Los primeros cuadros fijos de los dos reels sobre separaciones (22 de diciembre de 2026), para que el autor elija el estilo
// antes de animar. El lenguaje es el de los afiches aprobados (../neuquen/gancho): un color por escena, foto recortada y letra
// gastada. En cada video un solo objeto es el gráfico: la torta (cada porción mide su dato) y las mochilas (cada una, un chico
// de cada cien). Recortes: scripts/preparar-recortes-divorcio.py. Datos: scripts/preparar-cuadros-divorcio.py. Fotos: IMAGENES.md
import React from "react";
import { Img } from "remotion";
import datos from "../../datos/divorcio-cuadros.json";
import { DATINA } from "../../estilo/datina";
import { n0, pct } from "../../estilo/textos";
import { Afiche, CREMA, Cursiva, Lienzo, TINTA } from "../comercio-afiches/materiales";
import { Rotulo } from "../voto-reel/papeles";
import { COLOR, Fondo, GLASEADO, Mochila, Nota, pieza, Pila, Piso, Puerta, SOMBRA, SUAVE, TONOS, Torta } from "./piezas";

// ─── Los separados ──────────────────────────────────────────────────────────────────────────────────────────────
const FUENTE_A = `INDEC, EPH (${datos.anio}), 31 aglomerados urbanos`;
export const SeparadosPregunta: React.FC = () => {
  const e = 0.98;
  return (
    <Fondo color={COLOR.frambuesa} oscuro>
      <Lienzo style={SOMBRA}>
        <Cursiva x={62} y={390} t={124} color={CREMA}>¿Hay más</Cursiva>
        <Afiche x={60} y={600} t={262} ancho={846} color={DATINA.sol}>SEPARADOS</Afiche>
        <Cursiva x={62} y={694} t={81} color={CREMA}>y divorciados que antes?</Cursiva>
      </Lienzo>
      <Img src={pieza("torta-novia")} style={{ position: "absolute", left: -112, top: 742, width: 660 * e, transform: "rotate(-1.6deg)", transformOrigin: "50% 100%", filter: "drop-shadow(16px 22px 16px rgba(30,0,8,.5))" }} />
      <Img src={pieza("torta-novio")} style={{ position: "absolute", left: 508, top: 742, width: 810 * e, transform: "rotate(1.6deg)", transformOrigin: "50% 100%", filter: "drop-shadow(16px 22px 16px rgba(30,0,8,.5))" }} />
    </Fondo>
  );
};
export const SeparadosOcho: React.FC = () => {
  const v = datos.adultos.separados_divorciados;
  return (
    <Fondo color={COLOR.celeste} fuente={FUENTE_A}>
      <Lienzo style={SUAVE}>
        <Cursiva x={62} y={360} t={82} color={TINTA}>De cada 100 adultos</Cursiva>
        <Cursiva x={62} y={444} t={82} color={TINTA}>de las ciudades,</Cursiva>
        <Afiche x={62} y={862} t={560} color={CREMA}>{n0(v)}</Afiche>
      </Lienzo>
      <Torta cx={487} cy={1096} r={312} desde={0.4} porciones={[{ valor: v, color: GLASEADO.separados, corre: 120 }, { valor: 100 - v }]} />
      <Rotulo centrado x={676} y={618} t={52} fondo={CREMA} color={TINTA} giro={-3}>SEPARADOS Y DIVORCIADOS</Rotulo>
      <Nota y={1494} color={TINTA}>{pct(v)} de las personas de 18 años o más, {datos.periodo}</Nota>
    </Fondo>
  );
};
export const SeparadosSuperan: React.FC = () => {
  const g = datos.de40a49;
  return (
    <Fondo color={COLOR.azul} oscuro fuente={FUENTE_A}>
      <Lienzo style={SOMBRA}>
        <Cursiva x={62} y={372} t={100} color={CREMA}>Ya superan</Cursiva>
        <Afiche x={60} y={590} t={270} ancho={846} color={DATINA.sol}>A LOS MATRIMONIOS</Afiche>
      </Lienzo>
      <Torta cx={487} cy={1062} r={338} desde={0} porciones={[
        { valor: g.casados, corre: 62 }, { valor: g.solteros, color: GLASEADO.solteros }, { valor: g.viudos, color: GLASEADO.viudos },
        { valor: g.separados_divorciados, color: GLASEADO.separados }, { valor: g.conviven, color: GLASEADO.conviven, corre: 40 },
      ]} />
      <Img src={pieza("novia")} style={{ position: "absolute", left: 640, top: 692, width: 146, filter: "drop-shadow(8px 12px 7px rgba(0,0,0,.45))" }} />
      <Img src={pieza("novio")} style={{ position: "absolute", left: 760, top: 692, width: 158, filter: "drop-shadow(8px 12px 7px rgba(0,0,0,.45))" }} />
      <Rotulo centrado x={236} y={850} t={128} fondo={CREMA} color={TINTA} giro={-3}>{`${n0(g.conviven)}%`}</Rotulo>
      <Rotulo centrado x={236} y={1012} t={54} fondo={TINTA} color={CREMA} giro={-3}>CONVIVEN</Rotulo>
      <Rotulo centrado x={772} y={1048} t={120} fondo={CREMA} color={TINTA} giro={2}>{`${n0(g.casados)}%`}</Rotulo>
      <Rotulo centrado x={772} y={1200} t={52} fondo={TINTA} color={CREMA} giro={2}>CASADOS</Rotulo>
      <Rotulo centrado x={330} y={1330} t={36} fondo={CREMA} color={TINTA} giro={-2}>{`SEPARADOS ${n0(g.separados_divorciados)}%`}</Rotulo>
      <Rotulo centrado x={606} y={1330} t={36} fondo={CREMA} color={TINTA} giro={2}>{`SOLTEROS ${n0(g.solteros)}%`}</Rotulo>
      <Nota y={1494} color={CREMA}>De 40 a 49 años, {datos.periodo}. Viudos: {n0(g.viudos)}%</Nota>
    </Fondo>
  );
};

// ─── Los hijos de separados ─────────────────────────────────────────────────────────────────────────────────────
const FUENTE_B = `INDEC, EPH (${datos.hijos.anio}), 31 aglomerados urbanos`;
const MADRE = Math.round(datos.hijos.madre);

export const HijosPregunta: React.FC = () => (
  <Fondo color={DATINA.sol}>
    <Piso y={1540} color="#8c3b22" />
    <Lienzo style={SUAVE}>
      <Cursiva x={62} y={352} t={96} color={TINTA}>¿Con quién viven</Cursiva>
      <Afiche x={60} y={540} t={232} ancho={846} color={TINTA}>LOS CHICOS</Afiche>
      <Cursiva x={62} y={634} t={92} color={TINTA}>cuando una pareja</Cursiva>
      <Cursiva x={62} y={724} t={92} color={TINTA}>se separa?</Cursiva>
    </Lienzo>
    <Puerta de="turquesa" x={70} piso={1548} w={290} h={745} />
    <Puerta de="madera" x={588} piso={1548} w={420} h={655} />
    <Mochila x={300} piso={1640} w={370} tono="roja" giro={-3} sombra="drop-shadow(16px 18px 14px rgba(40,10,0,.55))" />
  </Fondo>
);
export const HijosOchentaYSeis: React.FC = () => (
  <Fondo color={COLOR.arena} fuente={FUENTE_B}>
    <Piso y={1372} color="#b98c5a" />
    <Lienzo style={SUAVE}>
      <Cursiva x={62} y={360} t={92} color={TINTA}>De cada 100,</Cursiva>
      <Afiche x={248} y={600} t={290} ancla="middle" color={COLOR.azul}>{MADRE}</Afiche>
      <Afiche x={710} y={600} t={290} ancla="middle" color={COLOR.azul}>{100 - MADRE}</Afiche>
    </Lienzo>
    <Puerta de="turquesa" x={104} piso={1377} w={285} h={732} />
    <Puerta de="madera" x={510} piso={1377} w={400} h={622} />
    <Pila n={MADRE} x={58} piso={1398} semilla="m" />
    <Pila n={100 - MADRE} x={520} piso={1398} semilla="p" />
    <Rotulo centrado x={248} y={1406} t={50} fondo={CREMA} color={TINTA} giro={-2}>CON LA MADRE</Rotulo>
    <Rotulo centrado x={710} y={1406} t={50} fondo={CREMA} color={TINTA} giro={2}>CON EL PADRE</Rotulo>
    <Nota y={1494} color={TINTA}>Menores de 18 que viven con su madre o su padre separado, sin otra pareja en la casa</Nota>
  </Fondo>
);
export const HijosSiete: React.FC = () => {
  const siete = Math.round(datos.hijos.jefas / 10);
  return (
    <Fondo color={COLOR.teja} oscuro fuente={FUENTE_B}>
      <Lienzo style={SOMBRA}>
        <Cursiva x={62} y={346} t={84} color={CREMA}>Siete de cada diez</Cursiva>
        <Afiche x={60} y={518} t={215} ancho={846} color={DATINA.sol}>MUJERES</Afiche>
        <Cursiva x={62} y={672} t={76} color={CREMA}>están al frente de un hogar</Cursiva>
        <Cursiva x={62} y={750} t={76} color={CREMA}>con hijos menores</Cursiva>
      </Lienzo>
      {Array.from({ length: 10 }, (_, i) => {
        const [x, piso] = [66 + (i % 5) * 172, 1118 + Math.floor(i / 5) * 345];
        return <React.Fragment key={i}><Puerta de="turquesa" x={x} piso={piso} w={126} h={324} />{i < siete ? <Mochila x={x + 13} piso={piso - 34} w={100} tono={TONOS[i % 4]} sombra="drop-shadow(5px 7px 5px rgba(0,0,0,.5))" /> : null}</React.Fragment>;
      })}
      <Rotulo x={64} y={538} t={46} fondo={CREMA} color={TINTA} giro={-1}>SEPARADAS DE 30 A 49 AÑOS</Rotulo>
      <Nota y={1490} color={CREMA}>{pct(datos.hijos.jefas)} de las separadas y divorciadas de esa edad son jefas de un hogar con un hijo menor de 18</Nota>
    </Fondo>
  );
};
