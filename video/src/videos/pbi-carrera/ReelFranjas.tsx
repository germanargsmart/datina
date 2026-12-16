// "Años a escala": la hoja naranja es la Argentina en todo el video, y el alto de cada hoja son los años que tarda cada país en llegar al
// doble de lo que producía en 1975. En la carrera, la hoja de la Argentina crece año a año mientras los otros llegan.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { n0 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Fuente, Lienzo, posado, TINTA, tope, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rasgado, Rotulo } from "../voto-reel/papeles";
import { Aclaracion, ARG, BM, C, CHL, COL, entre, type Escena, FIN, FINAL, INI, LARGO, M, Montaje, NOCHE, Nota, Papel, PORANIO, Pregunta0, Rayas, Titulo, URY, useCuadro } from "./comun";

const NARANJA = "#e8642c"; // el de la portada de "¿Quién es el mayor socio comercial?" (comercio-afiches/ReelQuien.tsx)
const PAISES = [
  { n: "CHILE", c: "#8f2235", ...CHL, nombra: M.chile, dice: M.chl },
  { n: "URUGUAY", c: "#4ba3db", ...URY, nombra: M.uruguay, dice: M.ury },
  { n: "COLOMBIA", c: "#1f4f8f", ...COL, nombra: M.colombia, dice: M.col },
];
const fuerte = Easing.inOut(Easing.cubic);

// ─── 1. La portada, quieta desde el cuadro 0. Al final las hojas se van para abajo ──────────────────────────────
const Portada: React.FC = () => {
  const baja = 1150 * entre(useCuadro(), C.largada - 13, C.largada, Easing.in(Easing.cubic));
  const px = 2.9; // las tres franjas, a escala entre ellas
  const bordes = [0, 1, 2, 3].map((i) => 1000 + baja + PAISES.slice(0, i).reduce((s, p) => s + p.anios! * px, 0));
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      {PAISES.map((p, i) => <Rasgado key={p.n} borde={bordes[i]} tapa="abajo" color={p.c} semilla={`p${p.n}`} />)}
      <Rasgado borde={bordes[3]} tapa="abajo" color={NARANJA} semilla="parg" />
      <Titulo><Pregunta0 cursiva={TINTA} letra={CREMA} /><Afiche x={505} y={bordes[3] + 298} t={320} color={TINTA} ancla="middle">? AÑOS</Afiche></Titulo>
      <Rayas o={0.3} />
    </AbsoluteFill>
  );
};

// ─── 2. La largada: 1975, y qué se mide ─────────────────────────────────────────────────────────────────────────
const Largada: React.FC = () => (
  <AbsoluteFill>
    <Papel color={NOCHE} />
    <Rasgado borde={1080} tapa="abajo" color={NARANJA} semilla="larga" />
    <Titulo><Cursiva x={62} y={365} t={86} color={CREMA}>Empecemos a contar en</Cursiva></Titulo>
    <Cae en={M.desde - 3} centro="45% 38%"><Titulo><Afiche x={60} y={960} t={640} ancho={888} color={CREMA}>{String(INI)}</Afiche></Titulo></Cae>
    <Titulo><Afiche x={62} y={1330} t={250} color={TINTA}>PBI</Afiche><Cursiva x={352} y={1322} t={112} color={CREMA}>por persona</Cursiva></Titulo>
    <Rotulo x={66} y={1400} t={49}>Lo que produce el país, repartido entre todos</Rotulo>
    <Rayas />
    <Fuente texto={BM} color={TINTA} />
  </AbsoluteFill>
);

// ─── 3 y 5. La carrera: cada hoja mide los años de su país. Las cuatro juntas, con los 119, entran justo en la pantalla ──
const TOPE = 372, PX = (1920 - TOPE) / (ARG.exacto + PAISES.reduce((s, p) => s + p.anios!, 0));
const Hojas: React.FC<{ titulo: string; van: number; llego?: boolean }> = ({ titulo, van, llego }) => {
  const f = useCuadro();
  let y = TOPE;
  const filas = PAISES.map((p) => {
    const k = llego ? 1 : tramo(f, p.nombra - 6, 11, fuerte);
    const fila = { ...p, k, y, h: p.anios! * PX };
    y += k * fila.h;
    return fila;
  });
  const h = van * PX, fin = y + h;
  const grande = interpolate(van, [LARGO, ARG.exacto], [0, 1], tope); // la letra crece con la hoja
  return (
    <AbsoluteFill>
      <Papel color={CREMA} />
      {filas.map((p) => (p.k > 0 ? <Rasgado key={p.n} borde={p.y} tapa="abajo" color={p.c} semilla={`h${p.n}`} /> : null))}
      <Rasgado borde={y} tapa="abajo" color={NARANJA} semilla="harg" />
      {fin < 1910 ? <Rasgado borde={fin} tapa="abajo" color={CREMA} semilla="hfin" /> : null}
      <Titulo><Cursiva x={62} y={312} t={72} color={TINTA}>{titulo}</Cursiva></Titulo>
      <Titulo>
        {!llego && h > 95 ? <><Afiche x={62} y={y + h / 2 + Math.min(h * 0.17, 45)} t={Math.min(h * 0.5, 137)} color={TINTA}>ARGENTINA</Afiche><Afiche x={850} y={y + h / 2 + Math.min(h * 0.26, 83)} t={Math.min(h * 0.8, 250)} color={TINTA} ancla="middle">{n0(Math.round(van))}</Afiche></> : null}
        {llego ? <><Afiche x={62} y={y + 145} t={118 + 14 * grande} color={TINTA}>ARGENTINA</Afiche><Afiche x={58} y={y + 330 + 118 * grande} t={200 + 190 * grande} color={TINTA}>{n0(Math.round(van))}</Afiche><Afiche x={58 + (200 + 190 * grande) * (van > 99.5 ? 1.03 : 0.85)} y={y + 330 + 118 * grande} t={90 + 75 * grande} color={CREMA}>AÑOS</Afiche></> : null}
        {filas.map((p) => {
          const t = p.h * 0.8, base = p.y + p.h / 2 + t * 0.33;
          return p.k > 0.9 ? <React.Fragment key={p.n}><Afiche x={62} y={base} t={t * 0.62} color={CREMA}>{p.n}</Afiche>{llego || f >= p.dice - 2 ? <Afiche x={850} y={base} t={t} color={CREMA} ancla="middle">{n0(p.anios!)}</Afiche> : null}</React.Fragment> : null;
        })}
      </Titulo>
      {filas.map((p) => (llego || f >= p.dice + 2 ? <Rotulo key={p.n} centrado x={630} y={p.y + p.h / 2 - 30} t={46}>{`en ${p.duplico}`}</Rotulo> : null))}
      {llego ? <Cae en={M.son + 3} centro="65% 55%"><Rotulo x={590} y={y + 52} t={76} giro={-1.5}>en total</Rotulo></Cae> : null}
      {!llego && h > 95 ? <Rotulo centrado x={640} y={y + h / 2 - Math.min(h * 0.2, 30)} t={Math.min(h * 0.3, 46)}>ya lleva</Rotulo> : null}
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};
const Carrera: React.FC = () => <Hojas titulo="Años hasta duplicar" van={interpolate(posado(useCuadro()), [C.carrera + 2, M.chl, M.ury, M.col, M.la], [0, CHL.anios!, URY.anios!, COL.anios!, LARGO], tope)} />;
const Entonces: React.FC = () => <Hojas titulo="Entonces: tardaría" llego van={LARGO + (ARG.exacto - LARGO) * entre(useCuadro(), C.entonces + 6, M.son + 5)} />;

// ─── 4. Todavía le falta: la hoja de la Argentina contra la línea del doble ─────────────────────────────────────
const Falta: React.FC = () => {
  const f = useCuadro();
  const Y = (v: number) => 1920 - v * 555;
  const v = 1 + (ARG.veces - 1) * tramo(f, M.crecio - 6, 20, fuerte);
  return (
    <AbsoluteFill>
      <Papel color={NOCHE} />
      <Rasgado borde={Y(v)} tapa="abajo" color={NARANJA} semilla="nivel" />
      <Lienzo>
        <line x1={0} x2={1080} y1={Y(2)} y2={Y(2)} stroke={CREMA} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
        <line x1={0} x2={1080} y1={Y(1)} y2={Y(1)} stroke={TINTA} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" />
      </Lienzo>
      <Rotulo x={64} y={Y(2) + 26} t={60}>{`El doble de ${INI}`}</Rotulo>
      <Rotulo x={64} y={Y(1) + 22} t={52} fondo={TINTA} color={CREMA}>{`Lo de ${INI}`}</Rotulo>
      <Rotulo x={740} y={Y(v) + 34} t={76}>{FIN}</Rotulo>
      <Titulo><Cursiva x={62} y={345} t={92} color={CREMA}>Todavía le falta:</Cursiva>{f >= M.crecio - 3 ? <Cursiva x={62} y={452} t={92} color={CREMA}>creció</Cursiva> : null}</Titulo>
      <Cae en={M.tercio - 3} centro="45% 32%"><Titulo><Afiche x={60} y={735} t={300} ancho={840} color={NARANJA}>UN TERCIO</Afiche></Titulo></Cae>
      <Nota y={1520} color={TINTA}>PBI por persona</Nota>
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 4 bis. 2094: la hoja se rompe al medio y aparece el año ────────────────────────────────────────────────────────
const Llegada: React.FC = () => {
  const f = useCuadro();
  const abre = tramo(f, C.llegada + 2, 12, fuerte);
  const k = entre(f, M.llegaria - 2, M.llega + 3);
  const x = 80 + 850 * k;
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      <Rasgado borde={820 - 360 * abre} tapa="abajo" color={NOCHE} semilla="ano" />
      <Titulo><Afiche x={60} y={1035} t={640} ancho={888} color={CREMA}>{String(Math.round(FIN + ARG.faltan * k))}</Afiche></Titulo>
      <Rasgado borde={822 + 330 * abre} tapa="abajo" color={NARANJA} semilla="ano2" />
      <Titulo><Cursiva x={62} y={385} t={98} color={TINTA}>Llegaría al doble en</Cursiva></Titulo>
      <Lienzo>
        <line x1={80} x2={930} y1={1350} y2={1350} stroke={TINTA} strokeWidth={8} strokeDasharray="2 20" strokeLinecap="round" />
        <line x1={80} x2={x} y1={1350} y2={1350} stroke={CREMA} strokeWidth={16} strokeLinecap="round" />
        <circle cx={x} cy={1350} r={28} fill={CREMA} stroke={TINTA} strokeWidth={9} />
      </Lienzo>
      <Nota y={1395} color={TINTA}>{FIN}</Nota><Nota x={864} y={1395} color={TINTA}>{ARG.anio}</Nota>
      <Rotulo x={64} y={1215} t={50}>{PORANIO}</Rotulo>
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 6. Los 50 que ya pasaron y 69 más: la hoja de los 119, partida a escala ────────────────────────────────────
const Resto: React.FC = () => {
  const f = useCuadro();
  const corte = (LARGO / ARG.anios) * 1920; // toda la pantalla son los 119
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      <Rasgado borde={interpolate(tramo(f, M.faltan - 6, 11, fuerte), [0, 1], [1980, corte], tope)} tapa="abajo" color={NOCHE} semilla="resto" />
      <Titulo><Cursiva x={62} y={345} t={92} color={TINTA}>Los</Cursiva><Afiche x={60} y={705} t={430} color={TINTA}>{n0(LARGO)}</Afiche><Cursiva x={400} y={695} t={84} color={CREMA}>que ya pasaron</Cursiva></Titulo>
      <Cae en={M.faltan - 2} centro="45% 60%"><Titulo><Cursiva x={62} y={1080} t={92} color={CREMA}>y</Cursiva><Afiche x={150} y={1120} t={330} color={NARANJA}>{n0(ARG.faltan)}</Afiche><Afiche x={425} y={1120} t={200} color={CREMA}>MÁS</Afiche></Titulo></Cae>
      <Aclaracion y={1185} />
      <Rayas />
    </AbsoluteFill>
  );
};

// ─── 7. La pregunta: la hoja de los años se achica ─────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useCuadro();
  const q = tramo(f, M.llegar - 2, 14, fuerte);
  return (
    <AbsoluteFill>
      <Papel color={CREMA} />
      <Rasgado borde={870} tapa="abajo" color={NARANJA} semilla="preg" />
      <Rasgado borde={interpolate(q, [0, 1], [1980, 1245], tope)} tapa="abajo" color={CREMA} semilla="preg2" />
      <Titulo>
        <Cursiva x={62} y={345} t={96} color={TINTA}>¿Vos pensás que</Cursiva>
        {f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={TINTA}>podemos</Cursiva> : null}
        <Afiche x={505} y={1175} t={310} color={TINTA} ancla="middle">? AÑOS</Afiche>
      </Titulo>
      <Cae en={M.llegar - 3} centro="45% 32%"><Titulo><Afiche x={60} y={768} t={300} ancho={888} color={NARANJA}>LLEGAR ANTES?</Afiche></Titulo></Cae>
      <Cae en={M.llegar + 3} desde="abajo" giro={6}><Rotulo centrado x={505} y={1360} t={76} fondo={TINTA} color={CREMA} giro={-2}>Te leemos en los comentarios</Rotulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

const ESCENAS: Escena[] = [
  { desde: 0, Esc: Portada, firma: TINTA, sinSol: true }, { desde: C.largada, Esc: Largada, firma: CREMA }, { desde: C.carrera, Esc: Carrera, firma: TINTA }, { desde: C.falta, Esc: Falta, firma: CREMA },
  { desde: C.llegada, Esc: Llegada, firma: TINTA, sinSol: true }, { desde: C.entonces, Esc: Entonces, firma: TINTA }, { desde: C.resto, Esc: Resto, firma: TINTA, sinSol: true }, { desde: C.pregunta, Esc: Pregunta, firma: TINTA },
];
const hoja = (desde: number, volumen = 0.26): Efecto => ({ archivo: "papel", desde, volumen });
const EFECTOS: Efecto[] = [
  hoja(C.largada - 13, 0.3), dato(M.desde, 0.32), hoja(M.chile - 6), tic(M.chl, 0.24), hoja(M.uruguay - 6), tic(M.ury, 0.24), hoja(M.colombia - 6), tic(M.col, 0.24),
  camara(C.falta, 0.2), hoja(M.crecio - 6), dato(M.tercio, 0.3), hoja(C.llegada), dato(M.llega + 3, 0.34), hoja(C.entonces + 6), dato(M.son, 0.34), hoja(M.faltan - 6), hoja(C.pregunta), hoja(M.llegar - 2, 0.3), camara(FINAL.desde - 10, 0.22),
];
export const ReelFranjas: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
