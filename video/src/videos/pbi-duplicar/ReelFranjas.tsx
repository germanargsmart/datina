// "Años a escala" (24 de diciembre de 2026: "arma la a y la d, pero la a con el naranja que usamos en el video de exportaciones y
// socios comerciales"). La hoja naranja es la Argentina en todo el video, y el alto de cada hoja son los años que tarda cada país.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random } from "remotion";
import { n0 } from "../../estilo/textos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, CREMA, Cursiva, Fuente, Lienzo, textura, TINTA, tope, tramo } from "../comercio-afiches/materiales";
import type { Efecto } from "../otros-datos/voz";
import { Rasgado, Rotulo } from "../voto-reel/papeles";
import { ARG, BM, C, CHL, COL, entre, type Escena, FIN, FINAL, GRAFITO, INI, LARGO, M, Montaje, NOCHE, Nota, Papel, Pregunta0, Rayas, TextoLimite, Titulo, URY, useCuadro } from "./comun";

const NARANJA = "#e8642c"; // el de la portada de "¿Quién es el mayor socio comercial?" (comercio-afiches/ReelQuien.tsx)
const PAISES = [
  { n: "CHILE", c: "#8f2235", ...CHL, nombra: M.chile, dice: M.chl, anioEn: M.anioChl },
  { n: "URUGUAY", c: "#4ba3db", ...URY, nombra: M.uruguay, dice: M.ury, anioEn: M.anioUry },
  { n: "COLOMBIA", c: "#1f4f8f", ...COL, nombra: M.colombia, dice: M.col, anioEn: M.anioCol },
];
const fuerte = Easing.inOut(Easing.cubic);

// ─── 1. La portada, quieta desde el cuadro 0. Al final las hojas se van para abajo ──────────────────────────────
const Portada: React.FC = () => {
  const baja = 1150 * entre(useCuadro(), C.ritmo - 13, C.ritmo, Easing.in(Easing.cubic));
  const px = 3.3; // las tres franjas, a escala entre ellas
  const bordes = [0, 1, 2, 3].map((i) => 945 + baja + PAISES.slice(0, i).reduce((s, p) => s + p.exacto * px, 0));
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      {PAISES.map((p, i) => <Rasgado key={p.n} borde={bordes[i]} tapa="abajo" color={p.c} semilla={`p${p.n}`} />)}
      <Rasgado borde={bordes[3]} tapa="abajo" color={NARANJA} semilla="parg" />
      <Titulo><Pregunta0 cursiva={TINTA} letra={CREMA} /><Afiche x={505} y={bordes[3] + 325} t={340} color={TINTA} ancla="middle">? AÑOS</Afiche></Titulo>
      <Rayas o={0.3} />
    </AbsoluteFill>
  );
};

// ─── 2. 119 años: la hoja sube contra una regla ─────────────────────────────────────────────────────────────────
const Ritmo: React.FC = () => {
  const n = ARG.exacto * entre(useCuadro(), C.ritmo + 4, M.anios + 3);
  const alto = (1920 - 440) / ARG.exacto; // píxeles por año
  const borde = 1920 - n * alto;
  const entero = Math.round(n);
  const y = Math.min(1500, borde + 640);
  return (
    <AbsoluteFill>
      <Papel color={NOCHE} />
      <Rasgado borde={borde} tapa="abajo" color={NARANJA} semilla="ritmo" />
      <Lienzo>{Array.from({ length: 11 }, (_, i) => (i + 1) * 10).map((a) => <line key={a} x1={a % 50 ? 890 : 850} x2={946} y1={1920 - a * alto} y2={1920 - a * alto} stroke={CREMA} strokeWidth={a % 50 ? 5 : 9} />)}</Lienzo>
      {[50, 100].map((a) => <Nota key={a} x={782} y={1920 - a * alto - 18}>{a}</Nota>)}
      <Titulo>
        <Cursiva x={62} y={350} t={69} color={CREMA}>{`Al ritmo de los últimos ${LARGO} años`}</Cursiva>
        <Afiche x={60} y={y} t={640} ancho={entero > 99 ? 660 : undefined} color={CREMA}>{n0(entero)}</Afiche>
      </Titulo>
      <Cae en={M.anios + 3}><Titulo><Afiche x={60} y={y + 225} t={230} color={TINTA}>AÑOS</Afiche></Titulo></Cae>
      <Rayas />
      <Fuente texto={BM} />
    </AbsoluteFill>
  );
};

// ─── 3. 2144: la hoja se rompe al medio y aparece el año ────────────────────────────────────────────────────────
const Llegada: React.FC = () => {
  const f = useCuadro();
  const abre = tramo(f, C.llega + 2, 12, fuerte);
  const k = entre(f, C.llega + 4, M.llega + 3);
  const x = 80 + 850 * k;
  return (
    <AbsoluteFill>
      <Papel color={NARANJA} />
      <Rasgado borde={820 - 360 * abre} tapa="abajo" color={NOCHE} semilla="ano" />
      <Titulo><Afiche x={60} y={1035} t={640} ancho={888} color={CREMA}>{String(Math.round(FIN + ARG.anios * k))}</Afiche></Titulo>
      <Rasgado borde={822 + 330 * abre} tapa="abajo" color={NARANJA} semilla="ano2" />
      <Titulo><Cursiva x={62} y={385} t={104} color={TINTA}>Llegaría recién en</Cursiva></Titulo>
      <Lienzo>
        <line x1={80} x2={930} y1={1350} y2={1350} stroke={TINTA} strokeWidth={8} strokeDasharray="2 20" strokeLinecap="round" />
        <line x1={80} x2={x} y1={1350} y2={1350} stroke={CREMA} strokeWidth={16} strokeLinecap="round" />
        <circle cx={x} cy={1350} r={28} fill={CREMA} stroke={TINTA} strokeWidth={9} />
      </Lienzo>
      <Nota y={1395} color={TINTA}>{FIN}</Nota><Nota x={864} y={1395} color={TINTA}>{ARG.anio}</Nota>
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 4. PBI por persona: una hoja entera que se corta en partes iguales ─────────────────────────────────────────
const COLS = 6, FILAS = 5, X0 = 64, Y0 = 850, ANCHO = 882, ALTO = 690;
const Medida: React.FC = () => {
  const f = useCuadro();
  return (
    <AbsoluteFill>
      <Papel color={NOCHE} />
      <Cae en={M.pbi - 3} centro="45% 60%" desde="abajo">
        {Array.from({ length: COLS * FILAS }, (_, i) => {
          const [c, r] = [i % COLS, Math.floor(i / COLS)];
          const q = tramo(f, M.repartido - 3 + (c + r) * 0.8, 10, fuerte);
          const [w, h] = [ANCHO / COLS, ALTO / FILAS];
          return (
            <div key={i} style={{ position: "absolute", left: Math.round(X0 + c * w), top: Y0 + r * h, width: w + 1.5 * (1 - q), height: h + 1.5 * (1 - q), overflow: "hidden", backgroundColor: NARANJA, transform: q > 0 ? `scale(${1 - 0.13 * q}) rotate(${(random(`g${i}`) - 0.5) * 7 * q}deg)` : undefined, boxShadow: q > 0 ? "0 8px 10px rgba(0,0,0,.45)" : undefined }}>
              <Img src={textura("papel.png")} style={{ position: "absolute", left: -c * w, top: -r * h, width: 1080, height: 1920, maxWidth: "none", mixBlendMode: "multiply" }} />
            </div>
          );
        })}
      </Cae>
      <Titulo><Cursiva x={62} y={345} t={96} color={CREMA}>Se mide con el</Cursiva></Titulo>
      <Cae en={M.pbi - 3} centro="45% 30%"><Titulo><Afiche x={60} y={620} t={340} ancho={500} color={NARANJA}>PBI</Afiche><Cursiva x={62} y={750} t={120} color={CREMA}>por persona</Cursiva></Titulo></Cae>
      <Cae en={M.total - 6}><Rotulo centrado x={504} y={1030} t={80} giro={-2}>El total del país</Rotulo></Cae>
      <Cae en={M.repartido - 2}><Rotulo centrado x={504} y={1220} t={80} fondo={TINTA} color={CREMA} giro={1.5}>Repartido entre todos</Rotulo></Cae>
      <Rayas />
      <Fuente texto={BM} />
    </AbsoluteFill>
  );
};

// ─── 5 y 6. Los países: cada hoja mide los años que tarda, y todas juntas entran justo en la pantalla ───────────
const TOPE = 372, PX = (1920 - TOPE) / (ARG.exacto + PAISES.reduce((s, p) => s + p.exacto, 0));
const Hojas: React.FC<{ titulo: string; logro?: boolean }> = ({ titulo, logro }) => {
  const f = useCuadro();
  let y = TOPE;
  const filas = PAISES.map((p) => {
    const k = logro ? 1 : tramo(f, p.nombra - 6, 11, fuerte);
    const fila = { ...p, k, y, h: p.exacto * PX };
    y += k * fila.h;
    return fila;
  });
  const fin = y + ARG.exacto * PX;
  return (
    <AbsoluteFill>
      <Papel color={CREMA} />
      {filas.map((p) => (p.k > 0 ? <Rasgado key={p.n} borde={p.y} tapa="abajo" color={p.c} semilla={`h${p.n}`} /> : null))}
      <Rasgado borde={y} tapa="abajo" color={NARANJA} semilla="harg" />
      {fin < 1910 ? <Rasgado borde={fin} tapa="abajo" color={CREMA} semilla="hfin" /> : null}
      <Titulo><Cursiva x={62} y={312} t={66} color={TINTA}>{titulo}</Cursiva></Titulo>
      <Titulo>
        <Afiche x={62} y={y + 150} t={132} color={TINTA}>ARGENTINA</Afiche>
        <Afiche x={56} y={y + 448} t={390} ancho={500} color={TINTA}>{n0(ARG.anios)}</Afiche>
        <Afiche x={590} y={y + 448} t={165} color={CREMA}>AÑOS</Afiche>
        {filas.map((p) => {
          const t = p.h * 0.8, base = p.y + p.h / 2 + t * 0.33;
          return p.k > 0.9 ? <React.Fragment key={p.n}><Afiche x={62} y={base} t={t * 0.62} color={CREMA}>{p.n}</Afiche>{!logro && f >= p.dice - 2 || logro && f < p.anioEn - 3 ? <Afiche x={850} y={base} t={t} color={CREMA} ancla="middle">{n0(p.anios)}</Afiche> : null}</React.Fragment> : null;
        })}
      </Titulo>
      {logro ? filas.map((p, i) => <Cae key={p.n} en={p.anioEn - 3} centro={`55% ${((p.y + p.h / 2) / 1920) * 100}%`}><Rotulo centrado x={760} y={p.y + p.h / 2 - 30} t={66} giro={i % 2 ? 1.5 : -1.5}>{`En ${p.duplico}`}</Rotulo></Cae>) : null}
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};
const Vecinos: React.FC = () => <Hojas titulo="Años para duplicar, a su ritmo" />;
const Lograron: React.FC = () => <Hojas titulo="Los tres ya lo lograron" logro />;

// ─── 7. Todavía no: la hoja de la Argentina, de 1975 a hoy, contra la línea del doble ───────────────────────────
const Todavia: React.FC = () => {
  const f = useCuadro();
  const Y = (v: number) => 1920 - v * 590;
  const v = 1 + (ARG.veces - 1) * tramo(f, C.todavia + 3, 22, fuerte);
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
      <Titulo><Cursiva x={62} y={350} t={100} color={CREMA}>La Argentina,</Cursiva></Titulo>
      <Cae en={M.todavia - 3} centro="45% 25%"><Titulo><Afiche x={60} y={648} t={300} ancho={840} color={NARANJA}>TODAVÍA NO</Afiche></Titulo></Cae>
      <Nota y={1520} color={TINTA}>Producción por habitante</Nota>
      <Rayas />
      <Fuente texto={BM} color={TINTA} />
    </AbsoluteFill>
  );
};

// ─── 8. Entonces: 119 ───────────────────────────────────────────────────────────────────────────────────────────
const Entonces: React.FC = () => (
  <AbsoluteFill>
    <Papel color={NARANJA} />
    <Titulo><Cursiva x={62} y={365} t={120} color={TINTA}>Entonces:</Cursiva></Titulo>
    <Cae en={M.son - 3} centro="45% 42%"><Titulo><Afiche x={50} y={1120} t={900} ancho={890} color={TINTA}>{n0(ARG.anios)}</Afiche><Afiche x={60} y={1345} t={240} color={CREMA}>AÑOS</Afiche></Titulo></Cae>
    <Cae en={M.si - 3} desde="abajo"><Titulo><Cursiva x={62} y={1490} t={108} color={CREMA}>si todo sigue igual</Cursiva></Titulo></Cae>
    <Rayas o={0.3} />
    <Fuente texto={BM} color={TINTA} />
  </AbsoluteFill>
);

// ─── 9. El límite ───────────────────────────────────────────────────────────────────────────────────────────────
const Limite: React.FC = () => <AbsoluteFill><Papel color={GRAFITO} /><Rayas o={0.3} /><TextoLimite fuerte={NARANJA} /><Fuente texto={BM} /></AbsoluteFill>;

// ─── 10. La pregunta: la hoja de los años se achica ─────────────────────────────────────────────────────────────
const Pregunta: React.FC = () => {
  const f = useCuadro();
  const q = tramo(f, M.mas - 2, 14, fuerte);
  return (
    <AbsoluteFill>
      <Papel color={CREMA} />
      <Rasgado borde={870} tapa="abajo" color={NARANJA} semilla="preg" />
      <Rasgado borde={interpolate(q, [0, 1], [1980, 1245], tope)} tapa="abajo" color={CREMA} semilla="preg2" />
      <Titulo>
        <Cursiva x={62} y={345} t={96} color={TINTA}>¿Vos pensás que</Cursiva>
        {f >= M.podemos - 3 ? <Cursiva x={62} y={450} t={96} color={TINTA}>podemos ir</Cursiva> : null}
        <Afiche x={505} y={1175} t={310} color={TINTA} ancla="middle">? AÑOS</Afiche>
      </Titulo>
      <Cae en={M.mas - 3} centro="45% 32%"><Titulo><Afiche x={60} y={768} t={300} ancho={888} color={NARANJA}>MÁS RÁPIDO?</Afiche></Titulo></Cae>
      <Cae en={M.mas + 3} desde="abajo" giro={6}><Rotulo centrado x={505} y={1360} t={76} fondo={TINTA} color={CREMA} giro={-2}>Te leemos en los comentarios</Rotulo></Cae>
      <Rayas />
    </AbsoluteFill>
  );
};

const ESCENAS: Escena[] = [
  { desde: 0, Esc: Portada, firma: TINTA, sinSol: true }, { desde: C.ritmo, Esc: Ritmo, firma: CREMA }, { desde: C.llega, Esc: Llegada, firma: TINTA, sinSol: true },
  { desde: C.vecinos, Esc: Vecinos, firma: TINTA }, { desde: C.filas, Esc: Lograron, firma: TINTA }, { desde: C.todavia, Esc: Todavia, firma: CREMA }, { desde: C.mide, Esc: Medida, firma: CREMA }, { desde: C.entonces, Esc: Entonces, firma: TINTA, sinSol: true },
  { desde: C.limite, Esc: Limite, firma: CREMA }, { desde: C.pregunta, Esc: Pregunta, firma: TINTA },
];
const hoja = (desde: number, volumen = 0.26): Efecto => ({ archivo: "papel", desde, volumen });
const EFECTOS: Efecto[] = [
  hoja(C.ritmo - 13, 0.3), dato(M.anios + 3, 0.34), hoja(C.llega), dato(M.llega + 3, 0.34), camara(C.mide, 0.2), hoja(M.repartido - 2, 0.24),
  hoja(M.chile - 6), tic(M.chl, 0.24), hoja(M.uruguay - 6), tic(M.ury, 0.24), hoja(M.colombia - 6), tic(M.col, 0.24), tic(M.anioChl, 0.24), tic(M.anioUry, 0.24), tic(M.anioCol, 0.24),
  hoja(C.todavia + 3), dato(M.todavia, 0.32), hoja(C.entonces), dato(M.son, 0.34), camara(C.limite, 0.2), hoja(C.pregunta), hoja(M.mas - 2, 0.3), camara(FINAL.desde - 10, 0.22),
];
export const ReelFranjas: React.FC<{ guias?: boolean }> = ({ guias }) => <Montaje escenas={ESCENAS} efectos={EFECTOS} guias={guias} />;
