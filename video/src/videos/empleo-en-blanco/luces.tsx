// El reel del empleo en blanco sobre la ruta de noche (elegida por el autor el 26 de diciembre de 2026). Cada serie es la estela de luz de un
// auto. Sin reloj (useF null) cada escena es su cuadro fijo, con todo en su lugar. Con reloj, cada cosa entra con su palabra (tiempos.ts).
// Foto: "ruta-victoria-entre-rios" de src/estilo/licencias.ts (Victoria, Entre Ríos, Diego Vitali, CC0). Nada de objetos dibujados por código
// (el autor, 22 de diciembre de 2026): solo la foto y luces
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { n1 } from "../../estilo/textos";
import { Afiche, CREMA, Cursiva, Firma, Lienzo, posado, tope, useF } from "../comercio-afiches/materiales";
import { CASI29, Chica, CIEN, CREC46, D, FIN, INI, Letras, ANIOS, PICO90, PISO, QUIEBRE, TECHO, MESES, millones, MILLONES, UNA_DE, Pie, OEDE, t, T0, T1 } from "./comun";
import { C, E, LLEGA, M } from "./tiempos";

export const ROJO = "#ff4a26", AMARILLO = "#ffc43a", CELESTE = "#63c6ff";
export const APAGADA = "#8b93b8", TIBIA = "#fff3cf";

// ─── El movimiento ──────────────────────────────────────────────────────────────────────────────────────────────
// Una luz que se prende entre dos cuadros: 0 a 1. Sin reloj, prendida
export const usePrende = (desde: number, hasta: number, easing: (x: number) => number = Easing.inOut(Easing.quad)) => { const f = useF(); return f === null ? 1 : interpolate(f, [desde, hasta], [0, 1], { ...tope, easing }); };
// Llega como un auto: de costado, inclinado y con resplandor, y frena en su lugar
export const Llega: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const f = useF();
  if (f === null) return <>{children}</>;
  if (f < en) return null;
  const q = 1 - interpolate(posado(f - en), [0, LLEGA - 1], [0.25, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={q ? { transform: `translateX(${q * 170}px) skewX(${-q * 10}deg)`, filter: `drop-shadow(0 0 ${q * 34}px rgba(255,240,205,.9))` } : undefined}>{children}</AbsoluteFill>;
};
export const Linea: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => <Llega en={en}><Letras>{children}</Letras></Llega>;

// ─── La ruta ────────────────────────────────────────────────────────────────────────────────────────────────────
// `ruta`: a qué altura del cuadro queda la estela de la foto. `entera` en 0, el cielo va liso: las otras estelas de la foto parecían datos
export type Camara = { ruta: number; alto: number; x: number; oscuro: number; entera: number };
export const lejos = (x: number, oscuro = 0.04): Camara => ({ ruta: 1390, alto: 1960, x, oscuro, entera: 1 });
export const cerca = (ruta: number, oscuro = 0.3): Camara => ({ ruta, alto: 1700, x: -30, oscuro, entera: 0 });
export const CAMARA = {
  crisis: lejos(-900), silencio: lejos(-740, 0.5), portada: lejos(-560), lleva: lejos(-40), todo: cerca(1430), freno: cerca(1430), mismos: cerca(1500), poblacion: lejos(-180), donde: lejos(-180),
  otros: cerca(1500, 0.45), cien: cerca(1660, 0.45), desempleo: cerca(1500, 0.35), catorce: cerca(1430), pregunta: lejos(-560),
} satisfies Record<keyof typeof C, Camara>;
// Las estelas de la propia foto (scripts/preparar-luces-ruta.py) que se vuelven a encender al pasar: una franja (`de` y `a`, en la altura de la
// foto) por la que la luz corre a lo largo de la ruta
const Pasa: React.FC<{ f: number; de: number; a: number; alto: number; cada: number; desfase: number; vuelve?: boolean; fuerza: number }> = ({ f, de, a, alto, cada, desfase, vuelve, fuerza }) => {
  const k = (((f + desfase) % cada) + cada) % cada / cada, centro = (vuelve ? 1 - k : k) * 160 - 30;
  return (
    <div style={{ position: "absolute", left: 0, width: "100%", top: de * alto, height: (a - de) * alto, overflow: "hidden", mixBlendMode: "screen", opacity: fuerza, maskImage: `linear-gradient(90deg, transparent ${centro - 24}%, #000 ${centro}%, transparent ${centro + 24}%)` }}>
      <Img src={staticFile("texturas/ruta-luces.jpg")} style={{ position: "absolute", left: 0, top: -de * alto, height: alto, maxWidth: "none", filter: "brightness(1.9)" }} />
    </div>
  );
};
export const Ruta: React.FC<{ c: Camara; f?: number }> = ({ c: { ruta, alto, x, oscuro, entera }, f }) => (
  <AbsoluteFill style={{ backgroundColor: "#070b2c", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: x, top: ruta - alto * 0.715, height: alto, width: alto * 1.025 }}>
      <Img src={staticFile(f === undefined ? "imagenes/ruta-victoria-entre-rios.jpg" : "texturas/ruta-apagada.jpg")} style={{ position: "absolute", left: 0, top: 0, height: alto, maxWidth: "none", filter: "saturate(1.15)" }} />
      {f === undefined ? null : (
        <>
          <Pasa f={f} de={0.69} a={0.738} alto={alto} cada={46} desfase={0} fuerza={1} />
          <Pasa f={f} de={0.69} a={0.738} alto={alto} cada={71} desfase={30} fuerza={1} />
          <Pasa f={f} de={0.738} a={0.86} alto={alto} cada={58} desfase={12} vuelve fuerza={1} />
          {entera > 0 ? <Pasa f={f} de={0.28} a={0.66} alto={alto} cada={83} desfase={20} fuerza={entera} /> : null}
        </>
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#070b2c 55%, rgba(7,11,44,0) 67%)", opacity: 1 - entera }} />
    </div>
    <AbsoluteFill style={{ background: `rgba(5,8,34,${oscuro})` }} />
  </AbsoluteFill>
);
// En el reel la ruta es una sola para todas las escenas (Reel.tsx) y la cámara viaja de una a otra. En el cuadro fijo, cada una lleva la suya
export const Tramo: React.FC<{ c: Camara; children: React.ReactNode }> = ({ c, children }) => {
  const f = useF();
  return <AbsoluteFill>{f === null ? <Ruta c={c} /> : null}{children}{f === null ? <Firma color={CREMA} /> : null}</AbsoluteFill>;
};
// Para los cuadros de la mezcla
export const Noche: React.FC<{ ruta?: number; alto?: number; x?: number; oscuro?: number; entera?: boolean; children: React.ReactNode }> = ({ ruta = 1480, alto = 1700, x = -30, oscuro = 0.3, entera, children }) => (
  <AbsoluteFill><Ruta c={{ ruta, alto, x, oscuro, entera: entera ? 1 : 0 }} />{children}</AbsoluteFill>
);

// ─── Las estelas de los datos ───────────────────────────────────────────────────────────────────────────────────
export type P = [number, number];
const une = (p: P[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
// Hasta dónde llegó el auto: los puntos ya pasados y el lugar exacto entre los dos que siguen
const corta = (p: P[], hasta: number): P[] => {
  const i = p.findIndex(([x]) => x > hasta);
  if (i < 0) return p;
  if (i === 0) return [p[0]];
  const [a, b] = [p[i - 1], p[i]], k = (hasta - a[0]) / (b[0] - a[0]);
  return [...p.slice(0, i), [hasta, a[1] + (b[1] - a[1]) * k]];
};
export const Estela: React.FC<{ p: P[]; color: string; gorda?: number; k?: number }> = ({ p, color, gorda = 1, k = 1 }) => {
  if (k <= 0) return null;
  const x0 = p[0][0], x1 = p[p.length - 1][0], v = corta(p, x0 + (x1 - x0) * k), d = une(v), [cx, cy] = v[v.length - 1];
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} stroke={color} strokeWidth={60 * gorda} opacity={0.35} filter="url(#brillo)" />
      <path d={d} stroke={color} strokeWidth={20 * gorda} opacity={0.9} filter="url(#brillito)" />
      <path d={d} stroke={color} strokeWidth={11 * gorda} />
      <path d={d} stroke="#fff6df" strokeWidth={4 * gorda} />
      <path d={d} stroke={color} strokeWidth={3} opacity={0.75} transform={`translate(0 ${20 * gorda})`} />
      <path d={d} stroke={color} strokeWidth={2} opacity={0.5} transform={`translate(0 ${31 * gorda})`} />
      {k < 1 ? <><circle cx={cx} cy={cy} r={30 * gorda} fill="#fff6df" filter="url(#brillito)" /><circle cx={cx} cy={cy} r={13 * gorda} fill="#fff" /></> : null}
    </g>
  );
};
export const Brillos: React.FC = () => <defs><filter id="brillo" filterUnits="userSpaceOnUse" x={-100} y={0} width={1300} height={1920}><feGaussianBlur stdDeviation="26" /></filter><filter id="brillito" filterUnits="userSpaceOnUse" x={-100} y={0} width={1300} height={1920}><feGaussianBlur stdDeviation="7" /></filter></defs>;
export const X = (v: number) => 62 + ((v - T0) / (T1 - T0)) * 790;
export const Cifra: React.FC<{ x: number; y: number; color?: string; t?: number; ancla?: "start" | "middle"; children: React.ReactNode }> = ({ x, y, color = CREMA, t: cuerpo = 84, ancla, children }) => <Letras><Afiche x={x} y={y} t={cuerpo} color={color} ancla={ancla} gastada={false}>{children}</Afiche></Letras>;

// ─── Las escenas, en el orden de la voz ─────────────────────────────────────────────────────────────────────────
// Desde el primer cuadro está todo escrito, y cada renglón se enciende cuando la voz lo dice
export const Dicho: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const f = useF(), b = f === null ? 0 : interpolate(f, [en, en + 4, en + 16], [0, 1, 0], tope);
  return <AbsoluteFill style={b ? { filter: `drop-shadow(0 0 ${b * 30}px rgba(255,225,150,.95))` } : undefined}><Letras>{children}</Letras></AbsoluteFill>;
};
export const Crisis: React.FC = () => (
  <Tramo c={CAMARA.crisis}>
    <Dicho en={0}><Cursiva x={60} y={350} t={84} color={CREMA}>La Argentina</Cursiva></Dicho>
    <Dicho en={M.noVolvio}><Afiche x={56} y={575} t={250} ancho={780} color={CREMA}>NO VOLVIÓ</Afiche></Dicho>
    <Dicho en={M.aTener}><Cursiva x={60} y={672} t={84} color={CREMA}>a tener una</Cursiva></Dicho>
    <Dicho en={M.crisis}><Afiche x={56} y={870} t={225} ancho={690} color={AMARILLO}>CRISIS DE</Afiche></Dicho>
    <Dicho en={M.desempleo2002}><Afiche x={56} y={1065} t={235} ancho={852} color={AMARILLO}>DESEMPLEO</Afiche></Dicho>
    <Dicho en={M.como}><Cursiva x={60} y={1160} t={84} color={CREMA}>como la de 2002</Cursiva></Dicho>
  </Tramo>
);
export const Silencio: React.FC = () => (
  <Tramo c={CAMARA.silencio}>
    <Linea en={E.silencio.pero}><Cursiva x={60} y={520} t={112} color={CREMA}>Pero le pasó</Cursiva></Linea>
    <Linea en={E.silencio.algo}><Cursiva x={60} y={650} t={112} color={CREMA}>algo más</Cursiva></Linea>
    <Linea en={E.silencio.silencioso}><Afiche x={56} y={900} t={270} ancho={852} color={AMARILLO}>SILENCIOSO</Afiche></Linea>
  </Tramo>
);
export const Portada: React.FC = () => (
  <Tramo c={CAMARA.portada}>
    <Linea en={E.portada.desde}><Cursiva x={60} y={355} t={84} color={CREMA}>{`Desde ${INI.anio},`}</Cursiva></Linea>
    <Linea en={E.portada.privado}><Afiche x={58} y={545} t={196} ancho={852} color={CREMA}>EL EMPLEO PRIVADO</Afiche></Linea>
    <Linea en={E.portada.blanco}><Afiche x={58} y={735} t={196} ancho={560} color={CREMA}>EN BLANCO</Afiche></Linea>
    <Linea en={E.portada.casi}><Cursiva x={650} y={715} t={96} color={CREMA}>casi</Cursiva></Linea>
    <Linea en={E.portada.noCrece}><Afiche x={56} y={985} t={290} ancho={856} color={AMARILLO}>NO CRECE</Afiche></Linea>
  </Tramo>
);
// Un punto de luz por septiembre, sobre la estela de la foto
export const Lleva: React.FC = () => {
  const f = useF(), x = (a: number) => 84 + ((a - INI.anio) / (FIN.anio - INI.anio)) * 800;
  const van = ANIOS.filter((_, i) => f === null || f >= interpolate(i, [0, ANIOS.length - 1], [E.lleva.a2012 + 2, E.lleva.a2026]));
  return (
    <Tramo c={CAMARA.lleva}>
      <Linea en={E.lleva.ya}><Cursiva x={60} y={400} t={120} color={CREMA}>Ya lleva</Cursiva></Linea>
      <Linea en={E.lleva.catorce}><Afiche x={56} y={680} t={320} ancho={856} color={AMARILLO}>CATORCE</Afiche></Linea>
      <Linea en={E.lleva.anios}><Afiche x={56} y={1010} t={310} ancho={640} color={AMARILLO}>AÑOS</Afiche></Linea>
      <Lienzo><Brillos /><g filter="url(#brillito)" opacity={0.75}>{van.map((a) => <circle key={a} cx={x(a)} cy={1410} r={26} fill={TIBIA} />)}</g>{van.map((a) => <circle key={a} cx={x(a)} cy={1410} r={12} fill="#fff" />)}</Lienzo>
      <Llega en={E.lleva.a2012}><Cifra x={62} y={1345} t={76}>{String(INI.anio)}</Cifra></Llega>
      <Llega en={E.lleva.a2026}><Cifra x={850} y={1345} t={76} ancla="middle">{String(FIN.anio)}</Cifra></Llega>
    </Tramo>
  );
};
// La serie larga (OEDE), en dos escenas con la misma escala y la misma cámara: la primera mitad se dibuja, y en la segunda sigue desde ahí
const BASE = 1430, u = OEDE[OEDE.length - 1];
const XA = (a: number) => 70 + ((a - OEDE[0].anio) / (u.anio - OEDE[0].anio)) * 800, YA = (v: number) => BASE - (v / 7000) * 590;
const largo = (de: number, hasta: number) => OEDE.filter((d) => d.anio >= de && d.anio <= hasta).map((d): P => [XA(d.anio), YA(d.v)]);
// El año por el que va el auto, con las paradas atadas a la voz
const useAnio = (paradas: [number, number][], quieto: number) => { const f = useF(); return f === null ? quieto : interpolate(f, paradas.map((p) => p[0]), paradas.map((p) => p[1]), tope); };
const Marca: React.FC<{ d: { anio: number; v: number }; abajo?: boolean; dice?: string }> = ({ d, abajo, dice }) => (
  <><Lienzo><circle cx={XA(d.anio)} cy={YA(d.v)} r={12} fill="#fff" /></Lienzo><Cifra x={Math.min(dice ? 768 : 890, Math.max(100, XA(d.anio)))} y={YA(d.v) + (abajo ? 104 : -40)} t={64} ancla="middle">{dice ?? String(d.anio)}</Cifra></>
);
const PieLargo: React.FC = () => <><Chica x={66} y={BASE - 62}>{String(OEDE[0].anio)}</Chica><Chica x={890} y={BASE - 62} derecha>{String(u.anio)}</Chica><Pie caja nota="Empleos privados en blanco, promedio de cada año" fuente={D.fuentes.oede} /></>;
const PRIMERA = largo(OEDE[0].anio, QUIEBRE.anio), SEGUNDA = largo(QUIEBRE.anio, u.anio);
export const Todo: React.FC = () => {
  const va = useAnio([[M.crecio, OEDE[0].anio], [M.cayo, PICO90.anio], [M.volvio, PISO.anio], [M.hasta + 12, QUIEBRE.anio]], QUIEBRE.anio);
  return (
    <Tramo c={CAMARA.todo}>
      <Linea en={E.todo.desde}><Cursiva x={60} y={350} t={76} color={CREMA}>{`Desde ${OEDE[0].anio}`}</Cursiva></Linea>
      <Linea en={E.todo.hubo}><Afiche x={56} y={560} t={230} ancho={820} color={AMARILLO}>HUBO DE TODO</Afiche></Linea>
      <Linea en={E.todo.crecio}><Cursiva x={60} y={655} t={68} color={CREMA}>creció, cayó con la crisis</Cursiva></Linea>
      <Linea en={E.todo.volvio}><Cursiva x={60} y={735} t={68} color={CREMA}>{`y volvió a crecer hasta ${QUIEBRE.anio}`}</Cursiva></Linea>
      <Lienzo><Brillos /><Estela p={PRIMERA} k={(va - OEDE[0].anio) / (QUIEBRE.anio - OEDE[0].anio)} color={ROJO} />{va === OEDE[0].anio ? <circle cx={PRIMERA[0][0]} cy={PRIMERA[0][1]} r={13} fill="#fff" /> : null}</Lienzo>
      {va >= PICO90.anio ? <Marca d={PICO90} /> : null}{va >= PISO.anio ? <Marca d={PISO} abajo /> : null}{va >= QUIEBRE.anio ? <Marca d={QUIEBRE} abajo /> : null}
      <PieLargo />
    </Tramo>
  );
};
export const Freno: React.FC = () => {
  const va = useAnio([[M.subio, QUIEBRE.anio], [M.bajo, 2018], [E.freno.techo, TECHO.anio], [E.freno.techo + 10, u.anio]], u.anio), baja = usePrende(C.freno, C.freno + 14);
  return (
    <Tramo c={CAMARA.freno}>
      <Linea en={E.freno.despues}><Cursiva x={60} y={355} t={84} color={CREMA}>Después, ese motor</Cursiva></Linea>
      <Linea en={E.freno.freno}><Afiche x={56} y={615} t={245} ancho={800} color={AMARILLO}>SE FRENÓ</Afiche></Linea>
      <Linea en={E.freno.subio}><Cursiva x={60} y={700} t={76} color={CREMA}>subió, bajó y no despegó</Cursiva></Linea>
      <Lienzo><Brillos /><g opacity={1 - 0.55 * baja}><Estela p={PRIMERA} color={ROJO} gorda={1 - 0.4 * baja} /></g><Estela p={SEGUNDA} k={(va - QUIEBRE.anio) / (u.anio - QUIEBRE.anio)} color={ROJO} /></Lienzo>
      <Marca d={QUIEBRE} abajo />{va >= TECHO.anio ? <Marca d={TECHO} dice={`Máximo: ${TECHO.anio}`} /> : null}
      <PieLargo />
    </Tramo>
  );
};
// Dos estelas a escala, desde el borde: el largo es la cantidad
export const Mismos: React.FC = () => {
  const recta = (y: number, v: number): P[] => [[0, y], [(v / 6500) * 900, y]];
  const hoy = usePrende(E.mismos.a2026, E.mismos.a2026 + 34, Easing.out(Easing.cubic)), antes = usePrende(E.mismos.mismos, E.mismos.mismos + 34, Easing.out(Easing.cubic));
  return (
    <Tramo c={CAMARA.mismos}>
      <Linea en={E.mismos.fecha}><Cursiva x={60} y={350} t={72} color={CREMA}>{`En septiembre de ${FIN.anio}`}</Cursiva></Linea>
      <Linea en={E.mismos.habia}><Cursiva x={60} y={432} t={72} color={CREMA}>había algo más de</Cursiva></Linea>
      <Linea en={E.mismos.millones}><Afiche x={56} y={650} t={250} ancho={800} color={AMARILLO}>{`${MILLONES} MILLONES`}</Afiche></Linea>
      <Linea en={E.mismos.mismos}><Cursiva x={60} y={750} t={72} color={CREMA}>{`casi los mismos que en ${INI.anio}`}</Cursiva></Linea>
      <Lienzo><Brillos /><Estela p={recta(1010, INI.privado)} k={antes} color={ROJO} gorda={1.5} /><Estela p={recta(1270, FIN.privado)} k={hoy} color={ROJO} gorda={1.5} /></Lienzo>
      <Llega en={E.mismos.a2012}><Cifra x={62} y={960} t={92}>{`${INI.anio}: ${millones(INI.privado)} millones`}</Cifra></Llega>
      <Llega en={E.mismos.a2026}><Cifra x={62} y={1220} t={92}>{`${FIN.anio}: ${millones(FIN.privado)} millones`}</Cifra></Llega>
      <Pie caja nota="Asalariados privados en blanco, septiembre de cada año" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
// Las luces de un pueblo sobre el campo oscuro, que se prenden de a una. No es un gráfico: la voz no da ninguna cifra de población
const CASAS = Array.from({ length: 420 }, (_, i) => {
  const fondo = Math.pow(random(`pl${i}`), 0.8), c = random(`pc${i}`), x = random(`px${i}`) * 1080;
  return { x, y: 1262 + fondo * 104, r: 2.5 + fondo * 5 + random(`pr${i}`) * 2, c: c > 0.75 ? "#ffffff" : c > 0.3 ? "#ffd98a" : "#ffb14e", turno: x / 1080 + random(`pt${i}`) * 0.9 };
}).sort((a, b) => a.turno - b.turno);
export const Pueblo: React.FC<{ quietas?: number; cuando?: number[]; cuantas?: number[] }> = ({ quietas = CASAS.length, cuando = [C.poblacion, C.donde, E.donde.gente + 14], cuantas = [14, 150, CASAS.length] }) => {
  const f = useF(), casas = CASAS.slice(0, f === null ? quietas : Math.round(interpolate(f, cuando, cuantas, tope)));
  return <Lienzo><Brillos /><g filter="url(#brillito)" opacity={0.42}>{casas.map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r * 2.2} fill={k.c} />)}</g>{casas.map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={k.c} />)}</Lienzo>;
};
export const LetrasPoblacion: React.FC = () => (
  <>
    <Linea en={E.poblacion.pero}><Cursiva x={60} y={345} t={90} color={CREMA}>Pero la población</Cursiva></Linea>
    <Linea en={E.poblacion.siguio}><Afiche x={56} y={665} t={300} ancho={640} color={AMARILLO}>SIGUIÓ</Afiche></Linea>
    <Linea en={E.poblacion.creciendo}><Afiche x={56} y={925} t={300} ancho={856} color={AMARILLO}>CRECIENDO</Afiche></Linea>
  </>
);
export const LetrasDonde: React.FC = () => (
  <>
    <Linea en={E.donde.donde}><Afiche x={56} y={540} t={300} ancho={760} color={AMARILLO}>¿DÓNDE</Afiche></Linea>
    <Linea en={E.donde.trabaja}><Afiche x={56} y={855} t={300} ancho={800} color={AMARILLO}>TRABAJA</Afiche></Linea>
    <Linea en={E.donde.gente}><Cursiva x={60} y={975} t={110} color={CREMA}>toda esa gente?</Cursiva></Linea>
  </>
);
export const Poblacion: React.FC = () => <Tramo c={CAMARA.poblacion}><LetrasPoblacion /><Pueblo quietas={150} /></Tramo>;
export const Donde: React.FC = () => <Tramo c={CAMARA.donde}><LetrasDonde /><Pueblo quietas={CASAS.length} /></Tramo>;
// Cuánto cambió cada uno desde septiembre de 2012: las tres estelas salen del mismo punto
const CERO = 1330, YP = (p: number) => CERO - p * 7.6;
const crece = (k: "privado" | "publico" | "independiente") => MESES.map((d): P => [X(t(d.anio, d.mes)) * 0.78 + 13, YP((d[k] / INI[k] - 1) * 100)]);
const S = { privado: crece("privado"), publico: crece("publico"), independiente: crece("independiente") };
export const Otros: React.FC = () => {
  const x = X(T1) * 0.78 + 33;
  const pri = usePrende(C.otros + 4, C.otros + 34), pub = usePrende(M.publico, M.n29 + 8), ind = usePrende(M.yEl + 4, M.n46 + 8);
  return (
    <Tramo c={CAMARA.otros}>
      <Linea en={E.otros.desde}><Cursiva x={60} y={350} t={65} color={CREMA}>{`Desde ${INI.anio}, el empleo público`}</Cursiva></Linea>
      <Linea en={E.otros.crecio}><Cursiva x={60} y={432} t={65} color={CREMA}>{`creció casi un ${CASI29}%.`}</Cursiva></Linea>
      <Linea en={E.otros.yEl}><Cursiva x={595} y={432} t={65} color={CREMA}>Y el trabajo</Cursiva></Linea>
      <Linea en={E.otros.indep}><Cursiva x={60} y={514} t={65} color={CREMA}>independiente, un</Cursiva></Linea>
      <Linea en={E.otros.p46}><Afiche x={56} y={715} t={225} color={AMARILLO}>{`${CREC46}%`}</Afiche></Linea>
      <Linea en={E.otros.sobre}><Cursiva x={410} y={632} t={60} color={CREMA}>sobre todo</Cursiva></Linea>
      <Linea en={E.otros.mono}><Cursiva x={410} y={704} t={60} color={CREMA}>por el monotributo</Cursiva></Linea>
      <Lienzo><Brillos /><line x1={62} x2={700} y1={CERO} y2={CERO} stroke={CREMA} strokeWidth={3} strokeDasharray="10 12" opacity={0.7} /><Estela p={S.independiente} k={ind} color={AMARILLO} gorda={0.75} /><Estela p={S.publico} k={pub} color={CELESTE} gorda={0.75} /><Estela p={S.privado} k={pri} color={ROJO} gorda={0.75} /></Lienzo>
      <Llega en={E.otros.p46}><Cifra x={x} y={YP(D.crece.independiente) + 12} color={AMARILLO}>{`${CREC46}%`}</Cifra><Chica x={x} y={YP(D.crece.independiente) + 24} w={220} t={25}>independiente</Chica></Llega>
      <Llega en={E.otros.p29}><Cifra x={x} y={YP(D.crece.publico) + 22} color={CELESTE}>{`${CASI29}%`}</Cifra><Chica x={x} y={YP(D.crece.publico) + 34} w={220} t={25}>público</Chica></Llega>
      <Llega en={E.otros.privado}><Cifra x={x} y={YP(D.crece.privado) + 22} color="#ff8a70">{`${Math.round(D.crece.privado)}%`}</Cifra><Chica x={x} y={YP(D.crece.privado) + 34} w={190} t={25}>privado en blanco</Chica></Llega>
      {/* La baja es administrativa: informe del SIPA de diciembre de 2024 de la Secretaría de Trabajo */}
      <Llega en={E.otros.nota}><Chica x={606} y={782} w={304} t={24}>Fines de 2024: reempadronamiento del monotributo social</Chica></Llega>
      <Chica x={62} y={CERO + 76}>{String(INI.anio)}</Chica><Chica x={696} y={CERO + 76} derecha>{String(FIN.anio)}</Chica>
      <Pie caja nota="Variación de la cantidad de trabajadores registrados" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
// Cien luces apagadas. Cada grupo toma su forma cuando la voz lo nombra
export const LUCES = Array.from({ length: 100 }, (_, i) => ({ cx: 92 + (i % 6) * 82, cy: 650 + Math.floor(i / 6) * 47, r: 21 + random(`r${i}`) * 3 }));
export const Cien: React.FC = () => {
  const f = useF(), grupos = [{ de: 0, n: CIEN.blanco, en: E.cien.n48 }, { de: CIEN.blanco, n: CIEN.negro, en: E.cien.n25 }, { de: CIEN.blanco + CIEN.negro, n: CIEN.cuenta, en: E.cien.n27 }];
  const hechas = grupos.map((g) => LUCES.slice(g.de, g.de + g.n).filter((_, i) => f === null || f >= g.en + (i / g.n) * 24));
  const apagadas = grupos.flatMap((g, k) => LUCES.slice(g.de + hechas[k].length, g.de + g.n)).filter((l) => f !== null && f >= E.cien.cien + ((l.cy - 650) / 752) * 16);
  const linea = (en: number, y: number, n: number, color: string, dice: string) => <Llega en={en}><Cifra x={600} y={y} t={150} color={color}>{String(n)}</Cifra><Chica x={604} y={y + 16} w={310} t={29}>{dice}</Chica></Llega>;
  return (
    <Tramo c={CAMARA.cien}>
      <Linea en={E.cien.hoy}><Cursiva x={60} y={350} t={76} color={CREMA}>Hoy, de cada</Cursiva></Linea>
      <Linea en={E.cien.cien}><Afiche x={56} y={540} t={200} ancho={852} color={AMARILLO}>100 PUESTOS DE TRABAJO</Afiche></Linea>
      <Lienzo>
        <Brillos />
        <g filter="url(#brillito)" opacity={0.3}>{[0, 2].flatMap((k) => hechas[k].map((l) => <circle key={`${k}-${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r + 10} fill={k ? AMARILLO : TIBIA} />))}</g>
        {apagadas.map((l) => <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={7} fill={APAGADA} opacity={0.6} />)}
        {hechas.flatMap((h, k) => h.map((l) => (k === 1 ? <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r - 2} fill="#05081f" stroke={APAGADA} strokeWidth={3} /> : <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r} fill={k ? AMARILLO : TIBIA} opacity={0.93} />)))}
      </Lienzo>
      {linea(E.cien.n48, 790, CIEN.blanco, TIBIA, "en blanco, entre empresas y Estado")}
      {linea(E.cien.n25, 1130, CIEN.negro, "#aab2d6", "en negro")}
      {linea(E.cien.n27, 1335, CIEN.cuenta, AMARILLO, "gente que trabaja por su cuenta")}
      <Pie caja nota="Cada luz: un puesto. Una persona puede tener más de uno" fuente={D.fuentes.puestos} />
    </Tramo>
  );
};
export const LetrasDesempleo: React.FC = () => (
  <>
    <Linea en={E.desempleo.es}><Cursiva x={60} y={350} t={84} color={CREMA}>El desempleo es del</Cursiva></Linea>
    <Linea en={E.desempleo.p83}><Afiche x={56} y={660} t={350} color={AMARILLO}>{`${n1(D.desempleo)}%`}</Afiche></Linea>
    <Linea en={E.desempleo.lejos}><Cursiva x={60} y={815} t={84} color={CREMA}>lejos del de 2002</Cursiva></Linea>
  </>
);
export const NOTA_DESEMPLEO = `Una de cada ${UNA_DE} personas que trabajan o buscan trabajo no lo encuentra`;
// Todas prendidas, y una que titila y se apaga
export const Desempleo: React.FC = () => {
  const f = useF(), apaga = E.desempleo.p83 + 8, luz = f === null || f >= apaga + 14 ? 0 : f < apaga ? 1 : Math.floor((f - apaga) / 3) % 2 ? 0.75 : 0.2;
  const van = Array.from({ length: UNA_DE }, (_, i) => ({ i, cx: 118 + (i % 6) * 146, cy: 1015 + Math.floor(i / 6) * 190, l: i === UNA_DE - 1 ? luz : 1 })).filter(({ i }) => f === null || f >= C.desempleo + 6 + i);
  return (
    <Tramo c={CAMARA.desempleo}>
      <LetrasDesempleo />
      <Lienzo>
        <Brillos />
        <g filter="url(#brillo)" opacity={0.4}>{van.map(({ i, cx, cy, l }) => <circle key={i} cx={cx} cy={cy} r={72} fill="#ffd98a" opacity={l} />)}</g>
        {van.map(({ i, cx, cy, l }) => <g key={i}>{l < 1 ? <circle cx={cx} cy={cy} r={50} fill="#05081f" stroke={APAGADA} strokeWidth={5} /> : null}{l > 0 ? <circle cx={cx} cy={cy} r={52} fill={TIBIA} opacity={l} /> : null}</g>)}
      </Lienzo>
      <Pie caja nota={NOTA_DESEMPLEO} fuente={D.fuentes.desempleo} />
    </Tramo>
  );
};
const PRIVADO = MESES.map((d): P => [X(t(d.anio, d.mes)), 1430 - (d.privado / 7000) * 560]);
export const Catorce: React.FC = () => {
  const f = useF(), base = 1430, va = usePrende(C.catorce + 6, E.catorce.fin + 4), xa = (a: number) => X(t(a, INI.mes));
  const pasados = ANIOS.filter((a) => f === null || xa(a) <= 62 + 790 * va + 1);
  return (
    <Tramo c={CAMARA.catorce}>
      <Linea en={E.catorce.pero}><Cursiva x={60} y={350} t={66} color={CREMA}>Pero el empleo privado</Cursiva></Linea>
      <Linea en={E.catorce.enBlanco}><Cursiva x={60} y={428} t={66} color={CREMA}>en blanco sigue</Cursiva></Linea>
      <Linea en={E.catorce.casi}><Afiche x={56} y={620} t={205} ancho={856} color={AMARILLO}>CASI DONDE ESTABA</Afiche></Linea>
      <Linea en={E.catorce.hace}><Cursiva x={60} y={712} t={76} color={CREMA}>hace catorce años</Cursiva></Linea>
      <Lienzo>{pasados.map((a) => <line key={a} x1={xa(a)} x2={xa(a)} y1={820} y2={base - 8} stroke={CREMA} strokeWidth={2} opacity={0.4} />)}</Lienzo>
      <Lienzo><Brillos /><Estela p={PRIVADO} k={va} color={ROJO} /></Lienzo>
      <Llega en={E.catorce.ini}><Cifra x={62} y={1120}>{millones(INI.privado)}</Cifra></Llega><Llega en={E.catorce.fin}><Cifra x={752} y={1120}>{millones(FIN.privado)}</Cifra></Llega>
      {ANIOS.filter((_, k) => k % 2 === 0).map((a) => <Chica key={a} x={Math.max(62, xa(a) - 31)} y={base - 62} w={70} t={25}>{String(a)}</Chica>)}
      <Pie caja nota="Millones de asalariados privados en blanco" fuente={D.fuentes.sipa} />
    </Tramo>
  );
};
export const Pregunta: React.FC = () => (
  <Tramo c={CAMARA.pregunta}>
    <Linea en={E.pregunta.que}><Cursiva x={60} y={420} t={110} color={CREMA}>¿Qué creés</Cursiva></Linea>
    <Linea en={E.pregunta.queLo}><Cursiva x={60} y={540} t={110} color={CREMA}>que lo</Cursiva></Linea>
    <Linea en={E.pregunta.freno}><Afiche x={56} y={850} t={340} ancho={856} color={AMARILLO}>FRENÓ?</Afiche></Linea>
    <Linea en={E.pregunta.leemos}><Cursiva x={60} y={980} t={90} color={CREMA}>Te leemos</Cursiva></Linea>
  </Tramo>
);
