// Las escenas del reel corto del empleo en blanco, sobre la misma ruta de noche y con las mismas piezas (../empleo-en-blanco/luces.tsx).
// Guion del autor, aprobado el 27 de diciembre de 2026: guiones/empleo-en-blanco-corto-voz.md. Sin reloj, cada escena es su cuadro fijo
import React from "react";
import { Easing, interpolate } from "remotion";
import { n1 } from "../../estilo/textos";
import { Afiche, CREMA, Cursiva, Lienzo, tope, useF } from "../comercio-afiches/materiales";
import { ANIOS, Chica, CIEN, CASI29, D, FIN, INI, MESES, millones, MILLONES, OEDE, Pie, t, T1, TECHO, UNA_DE } from "../empleo-en-blanco/comun";
import { AMARILLO, APAGADA, Brillos, type Camara, CELESTE, cerca, Cifra, Dicho, Estela, lejos, Linea, Llega, LUCES, NOTA_DESEMPLEO, type P, Pueblo, ROJO, Tramo, usePrende, X } from "../empleo-en-blanco/luces";
import { C, E, type IdEscena, M } from "./tiempos";

const TIBIA = "#fff3cf";
export const CREC66 = Math.round(D.crece.monotributo);
export const CAMARA: Record<IdEscena, Camara> = {
  techo: cerca(1430), seis: cerca(1500), poblacion: lejos(-180), lugar: cerca(1430), desempleo: cerca(1500, 0.35), respuesta: lejos(-740, 0.12), sumaron: cerca(1500, 0.45),
  mapa: cerca(1660, 0.45), cien: cerca(1660, 0.45), catorce: lejos(-40), pregunta: lejos(-560),
};
const salida = Easing.out(Easing.cubic);

// El techo: la serie larga (OEDE, desde que empieza) sube, y desde 2012 corre por debajo del máximo, que se enciende como un vidrio cuando la
// voz dice que choca. No se escribe ningún valor: esta serie y la del SIPA, la de los 6 millones, no empalman
const u = OEDE[OEDE.length - 1], BASE = 1430, XA = (a: number) => 70 + ((a - OEDE[0].anio) / (u.anio - OEDE[0].anio)) * 800, YA = (v: number) => BASE - (v / 7000) * 520;
const LARGA = OEDE.map((d): P => [XA(d.anio), YA(d.v)]), ALTO_TECHO = YA(TECHO.v) - 34;
export const Techo: React.FC = () => {
  const f = useF(), va = f === null ? u.anio : interpolate(f, [0, M.choco, M.invisible, M.invisible + 12], [2008, INI.anio, TECHO.anio, u.anio], tope);
  const luz = usePrende(M.choco, M.choco + 10, salida), abre = usePrende(M.choco, M.choco + 26, salida), golpe = f === null ? 0 : interpolate(f, [M.choco, M.choco + 3, M.choco + 20], [0, 1, 0], tope);
  const x0 = XA(INI.anio), izq = x0 - (x0 - 62) * abre, der = x0 + (890 - x0) * abre;
  return (
    <Tramo c={CAMARA.techo}>
      <Dicho en={0}><Cursiva x={60} y={345} t={76} color={CREMA}>{`Desde ${INI.anio}, la Argentina`}</Cursiva></Dicho>
      <Dicho en={M.choco}><Afiche x={56} y={570} t={205} ancho={852} color={CREMA}>CHOCÓ CONTRA UN</Afiche></Dicho>
      <Dicho en={M.techo}><Afiche x={56} y={775} t={245} ancho={852} color={AMARILLO}>TECHO INVISIBLE</Afiche></Dicho>
      <Lienzo>
        <Brillos />
        {luz > 0 ? (
          <g opacity={luz}>
            <line x1={izq} x2={der} y1={ALTO_TECHO} y2={ALTO_TECHO} stroke="#bfe3ff" strokeWidth={26} opacity={0.3 + golpe * 0.5} filter="url(#brillito)" />
            <line x1={izq} x2={der} y1={ALTO_TECHO} y2={ALTO_TECHO} stroke="#eaf6ff" strokeWidth={4} opacity={0.85} />
          </g>
        ) : null}
        <Estela p={LARGA} k={(va - OEDE[0].anio) / (u.anio - OEDE[0].anio)} color={ROJO} />
        {golpe > 0 ? <circle cx={x0} cy={ALTO_TECHO} r={70 * golpe} fill="#fff6df" opacity={golpe * 0.8} filter="url(#brillo)" /> : null}
        <circle cx={x0} cy={YA(D.oede["2012"])} r={va >= INI.anio ? 12 : 0} fill="#fff" />
      </Lienzo>
      {va >= INI.anio ? <Cifra x={x0} y={YA(D.oede["2012"]) + 104} t={64} ancla="middle">{String(INI.anio)}</Cifra> : null}
      <Chica x={66} y={BASE - 62}>{String(OEDE[0].anio)}</Chica><Chica x={890} y={BASE - 62} derecha>{String(u.anio)}</Chica>
      <Pie caja nota="Empleos privados en blanco, promedio de cada año" fuente={D.fuentes.oede} />
    </Tramo>
  );
};
// Dos estelas a escala, desde el borde: el largo es la cantidad
export const Seis: React.FC = () => {
  const recta = (y: number, v: number): P[] => [[0, y], [(v / 6500) * 900, y]];
  const antes = usePrende(E.seis.a2012, E.seis.a2012 + 34, salida), hoy = usePrende(E.seis.a2026, E.seis.a2026 + 34, salida);
  return (
    <Tramo c={CAMARA.seis}>
      <Linea en={E.seis.noLogra}><Cursiva x={60} y={350} t={72} color={CREMA}>no logra despegarse de los</Cursiva></Linea>
      <Linea en={E.seis.millones}><Afiche x={56} y={600} t={285} ancho={852} color={AMARILLO}>{`${MILLONES} MILLONES`}</Afiche></Linea>
      <Linea en={E.seis.de}><Cursiva x={60} y={710} t={66} color={CREMA}>de empleos privados en blanco</Cursiva></Linea>
      <Lienzo><Brillos /><Estela p={recta(990, INI.privado)} k={antes} color={ROJO} gorda={1.5} /><Estela p={recta(1250, FIN.privado)} k={hoy} color={ROJO} gorda={1.5} /></Lienzo>
      <Llega en={E.seis.a2012}><Cifra x={62} y={940} t={92}>{`${INI.anio}: ${millones(INI.privado)} millones`}</Cifra></Llega>
      <Llega en={E.seis.a2026}><Cifra x={62} y={1200} t={92}>{`${FIN.anio}: ${millones(FIN.privado)} millones`}</Cifra></Llega>
      <Pie caja nota="Asalariados privados en blanco, septiembre de cada año" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
export const Poblacion: React.FC = () => (
  <Tramo c={CAMARA.poblacion}>
    <Linea en={E.poblacion.mientras}><Cursiva x={60} y={345} t={84} color={CREMA}>Mientras la población</Cursiva></Linea>
    <Linea en={E.poblacion.siguio}><Afiche x={56} y={645} t={290} ancho={640} color={AMARILLO}>SIGUIÓ</Afiche></Linea>
    <Linea en={E.poblacion.creciendo}><Afiche x={56} y={895} t={290} ancho={856} color={AMARILLO}>CRECIENDO</Afiche></Linea>
    <Linea en={E.poblacion.durante}><Cursiva x={60} y={1000} t={84} color={CREMA}>durante catorce años</Cursiva></Linea>
    <Pueblo cuando={[C.poblacion, C.lugar - 8]} cuantas={[14, 420]} />
  </Tramo>
);
const PRIVADO = MESES.map((d): P => [X(t(d.anio, d.mes)), BASE - (d.privado / 7000) * 560]);
export const Lugar: React.FC = () => {
  const f = useF(), va = usePrende(C.lugar + 4, E.lugar.fin + 4), xa = (a: number) => X(t(a, INI.mes));
  const pasados = ANIOS.filter((a) => f === null || xa(a) <= 62 + 790 * va + 1);
  return (
    <Tramo c={CAMARA.lugar}>
      <Linea en={E.lugar.sector}><Cursiva x={60} y={350} t={72} color={CREMA}>el sector privado formal</Cursiva></Linea>
      <Linea en={E.lugar.quedo}><Cursiva x={60} y={436} t={72} color={CREMA}>quedó casi en el</Cursiva></Linea>
      <Linea en={E.lugar.mismo}><Afiche x={56} y={680} t={260} ancho={856} color={AMARILLO}>MISMO LUGAR</Afiche></Linea>
      <Lienzo>{pasados.map((a) => <line key={a} x1={xa(a)} x2={xa(a)} y1={820} y2={BASE - 78} stroke={CREMA} strokeWidth={2} opacity={0.4} />)}</Lienzo>
      <Lienzo><Brillos /><Estela p={PRIVADO} k={va} color={ROJO} /></Lienzo>
      <Llega en={E.lugar.ini}><Cifra x={62} y={1120}>{millones(INI.privado)}</Cifra></Llega><Llega en={E.lugar.fin}><Cifra x={752} y={1120}>{millones(FIN.privado)}</Cifra></Llega>
      {ANIOS.filter((_, k) => k % 2 === 0).map((a) => <Chica key={a} x={Math.max(62, xa(a) - 31)} y={BASE - 62} w={70} t={25}>{String(a)}</Chica>)}
      <Pie caja nota="Millones de asalariados privados en blanco" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
// Doce luces: una de cada doce personas que trabajan o buscan trabajo no lo encuentra. Con la cifra, una titila y se apaga
export const Desempleo: React.FC = () => {
  const f = useF(), apaga = E.desempleo.p83 + 6, luz = f === null || f >= apaga + 14 ? 0 : f < apaga ? 1 : Math.floor((f - apaga) / 3) % 2 ? 0.75 : 0.2;
  const van = Array.from({ length: UNA_DE }, (_, i) => ({ i, cx: 118 + (i % 6) * 146, cy: 1165 + Math.floor(i / 6) * 160, l: i === UNA_DE - 1 ? luz : 1 })).filter(({ i }) => f === null || f >= C.desempleo + 8 + i * 4);
  return (
    <Tramo c={CAMARA.desempleo}>
      <Linea en={E.desempleo.como}><Cursiva x={60} y={345} t={70} color={CREMA}>¿Cómo hizo entonces el país</Cursiva></Linea>
      <Linea en={E.desempleo.para}><Cursiva x={60} y={428} t={70} color={CREMA}>para que no explotara</Cursiva></Linea>
      <Linea en={E.desempleo.desempleo}><Afiche x={56} y={625} t={215} ancho={856} color={CREMA}>EL DESEMPLEO,</Afiche></Linea>
      <Linea en={E.desempleo.que}><Cursiva x={60} y={725} t={70} color={CREMA}>que hoy marca</Cursiva></Linea>
      <Linea en={E.desempleo.p83}><Afiche x={56} y={1020} t={330} color={AMARILLO}>{`${n1(D.desempleo)}%?`}</Afiche></Linea>
      <Lienzo>
        <Brillos />
        <g filter="url(#brillo)" opacity={0.4}>{van.map(({ i, cx, cy, l }) => <circle key={i} cx={cx} cy={cy} r={64} fill="#ffd98a" opacity={l} />)}</g>
        {van.map(({ i, cx, cy, l }) => <g key={i}>{l < 1 ? <circle cx={cx} cy={cy} r={44} fill="#05081f" stroke={APAGADA} strokeWidth={5} /> : null}{l > 0 ? <circle cx={cx} cy={cy} r={46} fill={TIBIA} opacity={l} /> : null}</g>)}
      </Lienzo>
      <Pie caja nota={NOTA_DESEMPLEO} fuente={D.fuentes.desempleo} />
    </Tramo>
  );
};
export const Respuesta: React.FC = () => (
  <Tramo c={CAMARA.respuesta}>
    <Linea en={E.respuesta.respuesta}><Cursiva x={60} y={380} t={92} color={CREMA}>La respuesta está en</Cursiva></Linea>
    <Linea en={E.respuesta.otro}><Afiche x={56} y={660} t={300} ancho={852} color={AMARILLO}>OTRO LADO:</Afiche></Linea>
    <Linea en={E.respuesta.trabajo}><Cursiva x={60} y={800} t={92} color={CREMA}>el trabajo en blanco</Cursiva></Linea>
    <Linea en={E.respuesta.noCrearon}><Cursiva x={60} y={910} t={92} color={CREMA}>que no crearon</Cursiva></Linea>
    <Linea en={E.respuesta.empresas}><Cursiva x={60} y={1020} t={88} color={CREMA}>las empresas privadas</Cursiva></Linea>
  </Tramo>
);
// Cuánto cambió cada uno desde septiembre de 2012: las tres estelas salen del mismo punto
const CERO = 1330, YP = (p: number) => CERO - p * 7.2;
const crece = (k: "privado" | "publico" | "monotributo") => MESES.map((d): P => [X(t(d.anio, d.mes)) * 0.76 + 15, YP((d[k] / INI[k] - 1) * 100)]);
const S = { privado: crece("privado"), publico: crece("publico"), monotributo: crece("monotributo") };
export const Sumaron: React.FC = () => {
  const x = X(T1) * 0.76 + 35, dice = (en: number, p: number, cifra: number, color: string, que: string) => <Llega en={en}><Cifra x={x} y={YP(p) + 22} color={color}>{`${cifra}%`}</Cifra><Chica x={x} y={YP(p) + 34} w={226} t={26}>{que}</Chica></Llega>;
  const pri = usePrende(C.sumaron + 4, C.sumaron + 34), pub = usePrende(M.estado, M.estado + 34), mono = usePrende(M.mono, M.n66 + 10);
  return (
    <Tramo c={CAMARA.sumaron}>
      <Linea en={E.sumaron.sumaron}><Cursiva x={60} y={350} t={72} color={CREMA}>lo sumaron el Estado</Cursiva></Linea>
      <Linea en={E.sumaron.yEl}><Cursiva x={60} y={436} t={72} color={CREMA}>y el monotributo,</Cursiva></Linea>
      <Linea en={E.sumaron.crecio}><Cursiva x={60} y={522} t={72} color={CREMA}>que creció un</Cursiva></Linea>
      <Linea en={E.sumaron.p66}><Afiche x={56} y={740} t={250} color={AMARILLO}>{`${CREC66}%`}</Afiche></Linea>
      <Linea en={E.sumaron.desde}><Cursiva x={440} y={735} t={72} color={CREMA}>{`desde ${INI.anio}`}</Cursiva></Linea>
      <Lienzo><Brillos /><line x1={62} x2={690} y1={CERO} y2={CERO} stroke={CREMA} strokeWidth={3} strokeDasharray="10 12" opacity={0.7} /><Estela p={S.monotributo} k={mono} color={AMARILLO} gorda={0.75} /><Estela p={S.publico} k={pub} color={CELESTE} gorda={0.75} /><Estela p={S.privado} k={pri} color={ROJO} gorda={0.75} /></Lienzo>
      {dice(M.n66 + 6, D.crece.monotributo, CREC66, AMARILLO, "monotributo")}
      {dice(E.sumaron.publico, D.crece.publico, CASI29, CELESTE, "Estado")}
      {dice(E.sumaron.privado, D.crece.privado, Math.round(D.crece.privado), "#ff8a70", "empresas privadas")}
      <Chica x={62} y={CERO + 76}>{String(INI.anio)}</Chica><Chica x={652} y={CERO + 76} derecha>{String(FIN.anio)}</Chica>
      <Pie caja nota="Variación de la cantidad de trabajadores registrados" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
// Cien luces, una por puesto: en la primera escena aparecen apagadas y en la siguiente cada grupo toma su forma cuando la voz lo nombra
const Apagadas: React.FC<{ luces: typeof LUCES }> = ({ luces }) => <>{luces.map((l) => <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={14} fill={APAGADA} opacity={0.55} />)}</>;
export const Mapa: React.FC = () => {
  const f = useF();
  return (
    <Tramo c={CAMARA.mapa}>
      <Linea en={E.mapa.mira}><Cursiva x={60} y={345} t={76} color={CREMA}>Mirá cómo quedó</Cursiva></Linea>
      <Linea en={E.mapa.partido}><Afiche x={56} y={525} t={210} ancho={660} color={AMARILLO}>PARTIDO</Afiche></Linea>
      <Linea en={E.mapa.mapa}><Cursiva x={60} y={604} t={70} color={CREMA}>el mapa laboral hoy</Cursiva></Linea>
      <Lienzo><Apagadas luces={LUCES.filter((l) => f === null || f >= C.mapa + 6 + ((l.cy - 650) / 752) * 26)} /></Lienzo>
    </Tramo>
  );
};
export const Cien: React.FC = () => {
  const f = useF(), grupos = [{ de: 0, n: CIEN.blanco, en: M.menos }, { de: CIEN.blanco, n: CIEN.negro, en: E.cien.n25 }, { de: CIEN.blanco + CIEN.negro, n: CIEN.cuenta, en: E.cien.n27 }];
  const hechas = grupos.map((g) => LUCES.slice(g.de, g.de + g.n).filter((_, i) => f === null || f >= g.en + (i / g.n) * 26));
  const linea = (en: number, y: number, n: number, color: string, dice: string) => <Llega en={en}><Cifra x={600} y={y} t={150} color={color}>{String(n)}</Cifra><Chica x={604} y={y + 16} w={306} t={29}>{dice}</Chica></Llega>;
  return (
    <Tramo c={CAMARA.cien}>
      <Linea en={E.cien.cada}><Cursiva x={60} y={350} t={76} color={CREMA}>De cada</Cursiva></Linea>
      <Linea en={E.cien.cien}><Afiche x={56} y={540} t={200} ancho={852} color={AMARILLO}>100 PUESTOS DE TRABAJO</Afiche></Linea>
      <Lienzo>
        <Brillos />
        <Apagadas luces={grupos.flatMap((g, k) => LUCES.slice(g.de + hechas[k].length, g.de + g.n))} />
        <g filter="url(#brillito)" opacity={0.3}>{[0, 2].flatMap((k) => hechas[k].map((l) => <circle key={`${k}-${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r + 10} fill={k ? AMARILLO : TIBIA} />))}</g>
        {hechas.flatMap((h, k) => h.map((l) => (k === 1 ? <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r - 2} fill="#05081f" stroke={APAGADA} strokeWidth={3} /> : <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r} fill={k ? AMARILLO : TIBIA} opacity={0.93} />)))}
      </Lienzo>
      <Linea en={E.cien.menos}><Cursiva x={600} y={672} t={66} color={CREMA}>menos de</Cursiva></Linea>
      <Linea en={E.cien.mitad}><Cursiva x={600} y={742} t={66} color={CREMA}>la mitad,</Cursiva></Linea>
      {linea(E.cien.n48, 870, CIEN.blanco, TIBIA, "asalariados en blanco, entre empresas y Estado")}
      {linea(E.cien.n25, 1130, CIEN.negro, "#aab2d6", "asalariados en negro")}
      {linea(E.cien.n27, 1350, CIEN.cuenta, AMARILLO, "trabajan por su cuenta")}
      <Pie caja nota="Cada luz: un puesto. Una persona puede tener más de uno" fuente={D.fuentes.puestos} />
    </Tramo>
  );
};
// Un punto de luz por septiembre, sobre la estela de la foto
export const Catorce: React.FC = () => {
  const f = useF(), x = (a: number) => 84 + ((a - INI.anio) / (FIN.anio - INI.anio)) * 800;
  const van = ANIOS.filter((_, i) => f === null || f >= interpolate(i, [0, ANIOS.length - 1], [E.catorce.a2012 + 2, E.catorce.a2026]));
  return (
    <Tramo c={CAMARA.catorce}>
      <Linea en={E.catorce.son}><Cursiva x={60} y={335} t={90} color={CREMA}>Son</Cursiva></Linea>
      <Linea en={E.catorce.catorce}><Afiche x={56} y={595} t={300} ancho={856} color={AMARILLO}>CATORCE</Afiche></Linea>
      <Linea en={E.catorce.anios}><Afiche x={56} y={905} t={290} ancho={600} color={AMARILLO}>AÑOS</Afiche></Linea>
      <Linea en={E.catorce.casi}><Cursiva x={60} y={1010} t={80} color={CREMA}>casi sin sumar</Cursiva></Linea>
      <Linea en={E.catorce.empleo}><Cursiva x={60} y={1105} t={74} color={CREMA}>empleo privado en blanco</Cursiva></Linea>
      <Lienzo><Brillos /><g filter="url(#brillito)" opacity={0.75}>{van.map((a) => <circle key={a} cx={x(a)} cy={1410} r={26} fill={TIBIA} />)}</g>{van.map((a) => <circle key={a} cx={x(a)} cy={1410} r={12} fill="#fff" />)}</Lienzo>
      <Llega en={E.catorce.a2012}><Cifra x={62} y={1345} t={76}>{String(INI.anio)}</Cifra></Llega>
      <Llega en={E.catorce.a2026}><Cifra x={850} y={1345} t={76} ancla="middle">{String(FIN.anio)}</Cifra></Llega>
    </Tramo>
  );
};
export const Pregunta: React.FC = () => (
  <Tramo c={CAMARA.pregunta}>
    <Linea en={E.pregunta.que}><Cursiva x={60} y={530} t={130} color={CREMA}>¿Qué</Cursiva></Linea>
    <Linea en={E.pregunta.traba}><Afiche x={360} y={530} t={260} ancho={548} color={CREMA}>TRABA</Afiche></Linea>
    <Linea en={E.pregunta.masHoy}><Cursiva x={60} y={635} t={92} color={CREMA}>más hoy</Cursiva></Linea>
    <Linea en={E.pregunta.contratar}><Afiche x={56} y={840} t={245} ancho={852} color={AMARILLO}>CONTRATAR</Afiche></Linea>
    <Linea en={E.pregunta.enBlanco}><Afiche x={56} y={1045} t={245} ancho={852} color={AMARILLO}>EN BLANCO</Afiche></Linea>
    <Linea en={E.pregunta.enLa}><Cursiva x={60} y={1145} t={92} color={CREMA}>en la Argentina?</Cursiva></Linea>
    <Linea en={E.pregunta.leemos}><Cursiva x={60} y={1255} t={84} color={CREMA}>Te leemos</Cursiva></Linea>
  </Tramo>
);
