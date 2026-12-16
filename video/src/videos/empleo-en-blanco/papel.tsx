// Camino A: la gente cortada en papel. Una figura vale siempre lo mismo (50 mil trabajadores), salvo en los cien puestos.
// Colores: naranja, privado en blanco. Celeste, público. Amarillo, independiente. En los cien puestos cambian, porque ahí
// "en blanco" junta empresas y Estado: papel crema, tinta y cartón.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Afiche, CREMA, Cursiva, Firma, Lienzo, textura, TINTA } from "../comercio-afiches/materiales";
import { Cartel, FORMAS_CHICAS, Gente, LuzGente, NARANJA, Rasgado, Rotulo } from "../voto-reel/papeles";
import { CASI29, Chica, CIEN, CREC46, D, FIN, Fondo, INI, Letras, ANIOS, PICO90, PISO, QUIEBRE, TECHO, MESES, millones, Pie, OEDE, t, T0, T1 } from "./comun";

const AZUL = "#1f5fa6", CELESTE = "#7cc0ee", SOL = "#f4b51e", BORDO = "#8d1d35", VERDE = "#0f5a50";
const UNA = 50; // miles de trabajadores por figura
const cuantas = (miles: number) => Math.round(miles / UNA);

// `n` figuras de a `porFila`, de abajo hacia arriba. Las que pasan de `antes` son las nuevas y llevan borde de papel
export const Bloque: React.FC<{ n: number; porFila: number; x: number; base: number; ancho: number; alto?: number; color: string; antes?: number; semilla: number; arriba?: boolean; filo?: string; apagada?: number }> = ({ n, porFila, x, base, ancho, alto = ancho * 1.5, color, antes = n, semilla, arriba, filo, apagada }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const cx = x + ((i % porFila) + 0.5) * ancho * 1.12, fila = Math.floor(i / porFila), cy = arriba ? base + (fila + 1) * alto : base - fila * alto;
      const d = FORMAS_CHICAS[Math.floor(random(`e${semilla}-${i}`) * FORMAS_CHICAS.length)], nueva = i >= antes;
      return (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${(random(`g${semilla}-${i}`) - 0.5) * 6}) scale(${ancho * (random(`s${semilla}-${i}`) > 0.5 ? 1 : -1)} ${ancho})`}>
          <path d={d} fill="#000" opacity={0.3} transform="translate(.05 .06)" />
          {nueva ? <path d={d} fill={CREMA} stroke={CREMA} strokeWidth={0.2} strokeLinejoin="round" /> : null}
          <path d={d} fill={i === apagada ? "#0b1238" : color} stroke={i === apagada ? "#aab2d6" : filo} strokeWidth={0.045} strokeLinejoin="round" />
          <path d={d} fill="#000" opacity={random(`l${semilla}-${i}`) * 0.14} />
        </g>
      );
    })}
  </g>
);

export const A1Portada: React.FC = () => (
  <Fondo color={AZUL}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={355} t={84} color={CREMA}>{`Desde ${INI.anio},`}</Cursiva>
      <Afiche x={58} y={545} t={196} ancho={852} color={CREMA}>EL EMPLEO PRIVADO</Afiche>
      <Afiche x={58} y={735} t={196} ancho={560} color={CREMA}>EN BLANCO</Afiche>
      <Cursiva x={650} y={715} t={96} color={CREMA}>casi</Cursiva>
      <Afiche x={56} y={985} t={290} ancho={856} color={SOL}>NO CRECE</Afiche>
    </Letras>
    <Lienzo>
      <LuzGente />
      {Array.from({ length: 6 }, (_, f) => Array.from({ length: 8 }, (_, i) => <Gente key={`${f}-${i}`} x={i * 152 + (f % 2) * 76 - 20} y={1310 + f * 132 + random(`y${f}${i}`) * 26} ancho={158} semilla={f * 20 + i + 3} filo={0.055} />))}
    </Lienzo>
  </Fondo>
);

// La línea entera, desde cero, con su máximo
const X = (v: number) => 62 + ((v - T0) / (T1 - T0)) * 846;
const camino = (Y: (v: number) => number) => MESES.map((d, i) => `${i ? "L" : "M"}${X(t(d.anio, d.mes)).toFixed(1)} ${Y(d.privado).toFixed(1)}`).join("");
const Hoja: React.FC<{ base: number; alto: number; linea?: string; hasta?: number; id?: string }> = ({ base, alto, hasta = 908, id = "hoja", ...p }) => {
  const Y = (v: number) => base - (v / 7000) * alto, linea = p.linea ?? camino(Y);
  return (
    <Lienzo style={{ filter: "drop-shadow(0 12px 12px rgba(0,0,0,.4))" }}>
      <defs><clipPath id={id}><path d={`${linea}L${hasta} ${base}L62 ${base}Z`} /></clipPath></defs>
      <path d={linea} fill="none" stroke={CREMA} strokeWidth={22} strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}>
        <rect x={0} y={0} width={1080} height={1920} fill="#a9500a" />
        <LuzGente />
        {Array.from({ length: 12 }, (_, f) => Array.from({ length: 11 }, (_, i) => <Gente key={`${f}-${i}`} x={i * 96 + (f % 2) * 48 - 10} y={base - alto + 130 + f * 74} ancho={98} semilla={f * 17 + i + 200} filo={0.05} />))}
        <image href={textura("papel.png")} width={1080} height={1920} preserveAspectRatio="none" style={{ mixBlendMode: "multiply" }} />
      </g>
    </Lienzo>
  );
};
// La serie larga, en dos cuadros con la misma escala: el segundo sigue donde termina el primero. Sin cifras de nivel, porque el del OEDE (6,30 en
// 2011) y el del SIPA (6,02 en 2012), seguidos, parecen una caída que no existió
const XA = (a: number) => 62 + ((a - OEDE[0].anio) / (OEDE[OEDE.length - 1].anio - OEDE[0].anio)) * 846;
const BASE = 1440, ALTO = 560, YA = (v: number) => BASE - (v / 7000) * ALTO;
const tramoLargo = (hasta: number) => OEDE.filter((d) => d.anio <= hasta).map((d, i) => `${i ? "L" : "M"}${XA(d.anio).toFixed(1)} ${YA(d.v).toFixed(1)}`).join("");
const Marca: React.FC<{ d: { anio: number; v: number }; abajo?: boolean; dice?: string }> = ({ d, abajo, dice }) => (
  <><Lienzo><circle cx={XA(d.anio)} cy={YA(d.v)} r={14} fill={TINTA} stroke={CREMA} strokeWidth={6} /></Lienzo><Rotulo centrado x={Math.min(dice ? 800 : 908, Math.max(110, XA(d.anio)))} y={YA(d.v) + (abajo ? 34 : -88)} t={42} fondo={abajo ? TINTA : CREMA} color={abajo ? CREMA : TINTA}>{dice ?? String(d.anio)}</Rotulo></>
);
const PieLargo: React.FC = () => <Pie nota="Empleos privados en blanco, promedio de cada año" fuente={D.fuentes.oede} />;
const u = OEDE[OEDE.length - 1];
export const A2Todo: React.FC = () => (
  <Fondo color={VERDE}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={350} t={76} color={CREMA}>{`Desde ${OEDE[0].anio}`}</Cursiva>
      <Afiche x={56} y={560} t={230} ancho={820} color={SOL}>HUBO DE TODO</Afiche>
      <Cursiva x={60} y={655} t={68} color={CREMA}>creció, cayó con la crisis</Cursiva>
      <Cursiva x={60} y={735} t={68} color={CREMA}>{`y volvió a crecer hasta ${QUIEBRE.anio}`}</Cursiva>
    </Letras>
    <Lienzo><rect x={XA(QUIEBRE.anio)} y={BASE - ALTO + 60} width={908 - XA(QUIEBRE.anio)} height={ALTO - 60} fill="#000" opacity={0.12} /></Lienzo>
    <Hoja base={BASE} alto={ALTO} linea={tramoLargo(QUIEBRE.anio)} hasta={XA(QUIEBRE.anio)} id="larga1" />
    <Marca d={PICO90} /><Marca d={PISO} abajo /><Marca d={QUIEBRE} />
    <Chica x={62} y={BASE + 12} t={30}>{String(OEDE[0].anio)}</Chica><Chica x={908} y={BASE + 12} t={30} derecha>{String(u.anio)}</Chica>
    <PieLargo />
  </Fondo>
);
export const A3Freno: React.FC = () => (
  <Fondo color={BORDO}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={355} t={84} color={CREMA}>Después, ese motor</Cursiva>
      <Afiche x={56} y={615} t={245} ancho={800} color={SOL}>SE FRENÓ</Afiche>
      <Cursiva x={60} y={700} t={76} color={CREMA}>subió, bajó y no despegó</Cursiva>
    </Letras>
    <Hoja base={BASE} alto={ALTO} linea={tramoLargo(u.anio)} id="larga2" />
    <Lienzo><path d={`${tramoLargo(QUIEBRE.anio)}V${BASE}H62Z`} fill="#5c0f20" opacity={0.55} /></Lienzo>
    <Marca d={QUIEBRE} abajo /><Marca d={TECHO} dice={`Máximo: ${TECHO.anio}`} />
    <Chica x={62} y={BASE + 12} t={30}>{String(OEDE[0].anio)}</Chica><Chica x={908} y={BASE + 12} t={30} derecha>{String(u.anio)}</Chica>
    <PieLargo />
  </Fondo>
);

export const A4Mismos: React.FC = () => {
  const a = cuantas(INI.privado), b = cuantas(FIN.privado);
  return (
    <Fondo color={AZUL}>
      <Firma color={CREMA} />
      <Letras>
        <Cursiva x={60} y={350} t={72} color={CREMA}>{`En septiembre de ${FIN.anio}`}</Cursiva>
        <Cursiva x={60} y={432} t={72} color={CREMA}>había algo más de</Cursiva>
        <Afiche x={56} y={620} t={210} ancho={700} color={SOL}>6 MILLONES</Afiche>
      </Letras>
      <Lienzo><Bloque n={b} porFila={20} x={62} base={650} ancho={36} alto={50} color={NARANJA} antes={a} semilla={2} arriba /></Lienzo>
      <Rotulo x={130} y={944} t={46} fondo={SOL}>{`${FIN.anio}: ${millones(FIN.privado)} millones`}</Rotulo>
      <Rasgado borde={1036} tapa="abajo" color={CELESTE} semilla="mismos" />
      <Letras><Cursiva x={60} y={1116} t={62} color={TINTA}>{`casi los mismos que en ${INI.anio}`}</Cursiva></Letras>
      <Lienzo><Bloque n={a} porFila={20} x={62} base={1140} ancho={36} alto={50} color={NARANJA} semilla={2} arriba /></Lienzo>
      <Rotulo x={798} y={1064} t={46}>{millones(INI.privado)}</Rotulo>
      <Pie nota={`Asalariados privados en blanco. Cada figura: ${UNA} mil`} fuente={D.fuentes.sipa} color={TINTA} />
    </Fondo>
  );
};

export const A5Otros: React.FC = () => (
  <Fondo color={BORDO}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={350} t={66} color={CREMA}>{`Desde ${INI.anio}, el empleo público`}</Cursiva>
      <Cursiva x={60} y={432} t={66} color={CREMA}>creció casi un</Cursiva>
      <Afiche x={56} y={660} t={235} color={CELESTE}>{`${CASI29}%`}</Afiche>
    </Letras>
    <Lienzo><Bloque n={cuantas(FIN.publico)} antes={cuantas(INI.publico)} porFila={10} x={470} base={885} ancho={38} alto={59} color={CELESTE} semilla={7} /></Lienzo>
    <Rasgado borde={950} tapa="abajo" color={VERDE} semilla="otros" />
    <Letras>
      <Cursiva x={60} y={1055} t={66} color={CREMA}>Y el trabajo independiente, un</Cursiva>
      <Afiche x={56} y={1285} t={235} color={SOL}>{`${CREC46}%`}</Afiche>
    </Letras>
    <Lienzo><Bloque n={cuantas(FIN.independiente)} antes={cuantas(INI.independiente)} porFila={10} x={470} base={1420} ancho={38} alto={57} color={SOL} semilla={9} /></Lienzo>
    <Chica x={62} y={1325} w={370} t={30}>sobre todo por el monotributo</Chica>
    <Pie nota={`Cada figura: ${UNA} mil personas. Con borde, las que se sumaron`} fuente={D.fuentes.sipa} />
  </Fondo>
);

const Parte: React.FC<{ y: number; n: number; color: string; letra: string; dice: string; semilla: number }> = ({ y, n, color, letra, dice, semilla }) => (
  <>
    <Letras><Afiche x={56} y={y + 170} t={220} color={letra}>{String(n)}</Afiche></Letras>
    <Chica x={62} y={y + 188} w={300} t={29} color={TINTA}>{dice}</Chica>
    <Lienzo><Bloque n={n} porFila={12} x={372} base={y - 6} ancho={40} alto={64} color={color} semilla={semilla} arriba /></Lienzo>
  </>
);
export const A6Cien: React.FC = () => (
  <Fondo color="#4b9bd3">
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={350} t={76} color={CREMA}>Hoy, de cada</Cursiva>
      <Afiche x={56} y={540} t={200} ancho={852} color={TINTA}>100 PUESTOS DE TRABAJO</Afiche>
    </Letras>
    <Parte y={620} n={CIEN.blanco} color={CREMA} letra={CREMA} dice="en blanco, entre empresas y Estado" semilla={11} />
    <Parte y={925} n={CIEN.negro} color={TINTA} letra={TINTA} dice="en negro" semilla={12} />
    <Parte y={1190} n={CIEN.cuenta} color="#8f4f16" letra="#7a4210" dice="gente que trabaja por su cuenta" semilla={13} />
    <Pie nota="Cada figura: un puesto. Una persona puede tener más de uno" fuente={D.fuentes.puestos} color={TINTA} />
  </Fondo>
);

export const A7Catorce: React.FC = () => {
  const base = 1440, alto = 540;
  return (
    <Fondo color={VERDE}>
      <Firma color={CREMA} />
      <Letras>
        <Cursiva x={60} y={350} t={72} color={CREMA}>Sigue casi donde estaba</Cursiva>
        <Cursiva x={60} y={432} t={72} color={CREMA}>hace</Cursiva>
        <Afiche x={56} y={660} t={235} ancho={856} color={SOL}>CATORCE AÑOS</Afiche>
      </Letras>
      <Hoja base={base} alto={alto} />
      <Lienzo>{ANIOS.slice(1, -1).map((a) => <line key={a} x1={X(t(a, INI.mes))} x2={X(t(a, INI.mes))} y1={base - alto + 90} y2={base} stroke={CREMA} strokeWidth={3} strokeDasharray="10 10" opacity={0.8} />)}</Lienzo>
      <Rotulo x={86} y={1240} t={54} fondo={TINTA} color={CREMA}>{millones(INI.privado)}</Rotulo>
      <Rotulo x={752} y={1240} t={54} fondo={TINTA} color={CREMA}>{millones(FIN.privado)}</Rotulo>
      {ANIOS.filter((_, k) => k % 2 === 0).map((a) => <Chica key={a} x={Math.min(846, Math.max(62, X(t(a, INI.mes)) - 31))} y={base + 12} w={70} t={26}>{String(a)}</Chica>)}
      <Pie nota="Millones de asalariados privados en blanco" fuente={D.fuentes.sipa} />
    </Fondo>
  );
};

export const A8Pregunta: React.FC = () => (
  <Fondo color={BORDO}>
    <Firma color={CREMA} />
    <Letras>
      <Cursiva x={60} y={420} t={110} color={CREMA}>¿Qué creés</Cursiva>
      <Cursiva x={60} y={540} t={110} color={CREMA}>que lo</Cursiva>
      <Afiche x={56} y={850} t={340} ancho={856} color={SOL}>FRENÓ?</Afiche>
    </Letras>
    <Lienzo><LuzGente />{[0, 1, 2, 3, 4].map((f) => Array.from({ length: 7 }, (_, i) => <Gente key={`${f}${i}`} x={i * 178 + (f % 2) * 89 - 20} y={1420 + f * 150} ancho={184} semilla={f * 9 + i + 60} filo={0.055} />))}</Lienzo>
    <Cartel x={485} y={1210} w={520} h={190} palo={260} giro={-3}><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><svg width={520} height={190}><Afiche x={260} y={136} t={130} ancla="middle" color={TINTA}>TE LEEMOS</Afiche></svg></AbsoluteFill></Cartel>
  </Fondo>
);
