// "¿Cuánto cobra un maestro de primaria en la Argentina?" en el formato de los últimos reels del autor: exportaciones, el
// voto, Neuquén y separados (pedido del 24 de diciembre de 2026: "con otra interfaz, otros colores. Ya estamos pasando a
// otra etapa creativa"). La misma voz y el mismo texto. Un color por escena, la palabra que importa en la letra de
// molde gastada y un solo objeto que mide: el lápiz. Su largo es el sueldo, contra una regla en millones de pesos, y
// cuando el sueldo pierde contra la inflación, el lápiz se gasta. Lo que rinde se cuenta en bolsas: una por canasta.
// La voz manda: el texto lo escribe scripts/guion-voz-docentes.mjs con los datos del sitio y cada renglón entra con su
// palabra. Ninguna cifra escrita a mano: salen de src/datos/docentes-voz.json. Vertical 1080x1920, 30 cuadros por
// segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import vozFrases from "../../datos/docentes-frases.json"; // la voz elegida: node scripts/usar-voz.mjs docentes grave-femenina
import guion from "../../datos/docentes-voz.json";
import { CierreSol, DATINA, pesos } from "../../estilo/datina";
import { pct } from "../../estilo/textos";
import { cuadro, efectos, Filtros, Grano, MAPA, mesTexto, piezaMapa, Sonido } from "../collage/piezas";
import { armarVoz, posado, sacude } from "../reels/afiche-reel";
import { type ColorLapiz, Cortes, Cosa, Desliza, type Escena, Etiqueta, Firma, Foto, Lapiz, Materiales, Mesa, Perdido, Pie, Pizarron, Rasgado, Regla, TeLeemos, Titulo, Virutas, X } from "../reels/escuela";
import { CREMA, Fondo, saira } from "../salarios-collage/afiche";

const TINTA = "#15171b";
const SOL = DATINA.sol;
const CELESTE = "#459cd3";
const AZUL = "#1f5f9f";
const ARENA = "#cdbf9f";
const LADRILLO = "#a8482a";
const BORDO = "#93172f";
const AMARILLO = "#e8a90f";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- los datos, y que la pantalla diga lo mismo que la voz
const G = guion.pantalla;
const MES = G.mes;
const V = armarVoz(vozFrases, guion.frases, 0.2, 0.55, { depende: 0.5, costo: 0.55, rinde: 0.2, anio: 0.12, leemos: 1.1 });
const { w, cifra, texto } = V;
const ORDEN = G.provincias.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.valor - p.extra, extra: p.extra, varReal: p.varReal })).sort((a, b) => b.valor - a.valor);
const ALTA = ORDEN[0];
const BAJA = ORDEN[ORDEN.length - 1];
const GANAN = ORDEN.filter((p) => p.varReal > 0);
const HOY = G.pais;
const CANASTAS = { alta: ALTA.valor / G.canasta.top.cbt, baja: BAJA.valor / G.canasta.bajo.cbt };
if (!texto("primera").includes(ALTA.nombre) || !texto("ultima").includes(BAJA.nombre)) throw new Error("La que más paga o la que menos ya no son las de la voz: node scripts/guion-voz-docentes.mjs");
if (Math.round(ALTA.valor) !== Math.round(G.base) || !(ALTA.extra > 0)) throw new Error("El sueldo de la que más paga, sin su pago extraordinario, no es el de la voz");
if (GANAN.length !== G.suben) throw new Error("Las provincias que le ganaron a la inflación no son las que cuenta la voz");
if (Math.round((CANASTAS.alta / CANASTAS.baja - 1) * 100) !== Math.round(G.canasta.rinde)) throw new Error("Las bolsas no dan lo que dice la voz");
for (const [antes, dice] of [[G.hace.valor, G.vsHace], [G.mejor.valor, G.vsMejor]]) if (Math.abs((HOY / antes - 1) * 100 - dice) > 0.05) throw new Error("La serie no da lo que dice la voz");
const mayus = (s: string) => s.toLocaleUpperCase("es-AR");
const anio = (p: string) => p.slice(0, 4);
const M = 1e6;

// ---------- los tiempos: cada palabra, en segundos
const T = {
  cobra: w("pregunta", "cobra"),
  maestro: w("pregunta", "maestro"),
  argentina: w("pregunta", "Argentina"),
  cifraPais: w("promedio", cifra("promedio")),
  brutos: w("promedio", "pesos"),
  diez: w("promedio", "con"),
  paga: w("depende", "paga"),
  diferencias: w("depende", "y"),
  grandes: w("depende", "grandes"),
  alta: w("primera", ALTA.nombre),
  cifraAlta: w("primera", cifra("primera")),
  sin: w("primera", "sin"),
  baja: w("ultima", BAJA.nombre),
  cifraBaja: w("ultima", cifra("ultima")),
  canasta: w("costo", "canasta"),
  patagonica: w("costo", "patagónica"),
  caro: w("costo", pct(G.canasta.caro)),
  noreste: w("costo", G.canasta.bajo.region),
  sueldo: w("rinde", "sueldo"),
  compra: w("rinde", "compra"),
  queEl: w("rinde", "que"),
  mejorQue: w("antes", "mejor"),
  no: w("tiempo", "No"),
  descontada: w("tiempo", "Descontada"),
  ganan: w("tiempo", "ganan"),
  menos: w("tiempo", pct(Math.abs(G.vsHace))),
  hace: w("tiempo", "hace"),
  suMejor: w("mejor", "su"),
  caida: w("mejor", "caída"),
  vsMejor: w("mejor", pct(Math.abs(G.vsMejor))),
  supero: w("anio", "superó"),
  diezDe: w("anio", `${G.suben}`),
  provincias: w("anio", "provincias"),
  pesa: w("entonces", "pesa"),
  promedio: w("entonces", "y"),
  noSe: w("entonces", "no"),
  provincia: w("comentarios", "provincia"),
  cuanto: w("comentarios", "cuánto"),
  un: w("comentarios", "un"),
  leemos: w("leemos", "Te"),
};
const FIN = V.finVoz + 1.9;
const A = 5 / 30; // cada escena corta un poco antes de su primera palabra

// ---------- las medidas de los lápices
const U = 340; // píxeles por millón de pesos. La fila de las 24 y los lápices que se gastan tienen su propia escala
const X0 = 82; // el cero de la regla
const largo = (v: number) => (v / M) * U;
const CGECSE = "CGECSE, Secretaría de Educación (2026)";

// ---------- 1. la portada: el pizarrón y, sobre el escritorio, el fajo y el lápiz
// el fajo salta con "cobra" y el lápiz con "maestro"
const salto = (t: number, en: number) => (t < en ? 0 : Math.sin(Math.PI * Math.min(1, (t - en) / 0.42)));
const Pregunta = (t: number) => (
  <>
    <Pizarron />
    <Mesa y={1400} />
    <Cosa archivo="fajo.png" x={262} y={1040 - 46 * salto(t, T.cobra)} ancho={680} giro={-3 - 5 * salto(t, T.cobra)} />
    <Lapiz x={74 + 60 * salto(t, T.maestro)} y={1482 - 30 * salto(t, T.maestro)} largo={835} grosor={138} color="amarillo" />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: 0, txt: "¿Cuánto cobra", tam: 128, color: CREMA },
        { en: 0, txt: "UN MAESTRO", tam: 285, color: SOL, molde: true, late: T.maestro },
        { en: 0, txt: "de primaria en", tam: 108, color: CREMA },
        { en: 0, txt: "LA ARGENTINA?", tam: 232, color: CREMA, molde: true, late: T.argentina },
      ]}
    />
  </>
);
// ---------- 2. el promedio, y cómo se lee el lápiz
const Promedio = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Desliza t={t} en={V.en.promedio + 0.15} dy={700}>
      <Regla x={X0} y={1300} u={U} hasta={2.4} />
    </Desliza>
    <Desliza t={t} en={T.cifraPais + 0.1} dx={-900} dur={0.5}>
      <Lapiz x={X0} y={1205} largo={largo(HOY)} grosor={160} color="amarillo" />
    </Desliza>
    <Etiqueta t={t} en={T.brutos} x={X0 + largo(HOY) + 40} y={1165} tam={60} fondo={TINTA} color={CREMA}>TODO EL PAÍS</Etiqueta>
    <Etiqueta t={t} en={T.diez} x={X} y={985} tam={62} fondo={SOL}>{`con ${cifra("promedio", 2)} años de antigüedad`}</Etiqueta>
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.promedio, txt: "En promedio,", tam: 128, color: TINTA },
        { en: T.cifraPais, txt: cifra("promedio"), tam: 370, color: CREMA, molde: true },
        { en: T.brutos, txt: "pesos brutos por mes", tam: 92, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota={`El largo del lápiz es el sueldo: ${pesos(HOY)} en ${MES}, jornada simple`} fuente={CGECSE} />
  </>
);
// ---------- 3. las 24: una fila de lápices, de mayor a menor
const PASO = 35.4;
const Depende = (t: number) => (
  <>
    <Fondo color={ARENA} />
    {ORDEN.map((p, i) => (
      <Desliza key={p.codigo} t={t} en={V.en.depende + 0.25 + i * 0.055} dy={900} dur={0.4}>
        <Lapiz x={X + 17 + i * PASO} y={1452} largo={(p.valor / M) * 236} grosor={41} color={i === 0 ? "amarillo" : i === ORDEN.length - 1 ? "rojo" : "celeste"} parado />
      </Desliza>
    ))}
    <Mesa y={1450} />
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.depende, txt: "Pero cada provincia", tam: 98, color: TINTA },
        { en: T.paga, txt: "PAGA A SUS MAESTROS,", tam: 215, color: AZUL, molde: true },
        { en: T.diferencias, txt: "y las diferencias son", tam: 88, color: TINTA },
        { en: T.grandes, txt: "GRANDES", tam: 215, color: LADRILLO, molde: true, ancho: 560 },
      ]}
    />
    <Pie nota="Un lápiz por provincia y uno por CABA" fuente={CGECSE} arriba={1492} />
  </>
);
// ---------- 4 y 5. la que más paga y la que menos: el lápiz de la primera queda para comparar
const Primera = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <Rasgado y={1130} semilla="neuquen">
      <Foto archivo="araucarias-neuquen" arriba={1080} alto={900} foco="60% 90%" />
    </Rasgado>
    <Desliza t={t} en={V.en.primera + 0.1} dx={-1000}>
      <Regla x={X0} y={975} u={U} hasta={2.5} />
    </Desliza>
    <Desliza t={t} en={T.alta + 0.15} dx={-1000} dur={0.55}>
      <Lapiz x={X0} y={880} largo={largo(ALTA.valor)} grosor={160} color="amarillo" />
    </Desliza>
    <Etiqueta t={t} en={T.cifraAlta} x={X} y={1105} tam={112} giro={-2.5}>{`$${cifra("primera")}`}</Etiqueta>
    <Etiqueta t={t} en={T.sin} x={X + 14} y={1262} tam={52} giro={1.2} fondo={TINTA} color={CREMA}>sin contar un pago extraordinario</Etiqueta>
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.primera, txt: "Arriba de todo está", tam: 98, color: CREMA },
        { en: T.alta, txt: mayus(ALTA.nombre), tam: 345, color: SOL, molde: true },
      ]}
    />
    <Pie chapa nota={`El pago extraordinario de ${MES}: ${pesos(ALTA.extra)}`} fuente={CGECSE} />
  </>
);
const Ultima = (t: number) => (
  <>
    <Fondo color={LADRILLO} />
    <Rasgado y={1250} semilla="misiones">
      <Foto archivo="cataratas-del-iguazu" arriba={1200} alto={800} foco="70% 62%" />
    </Rasgado>
    <Regla x={X0} y={1118} u={U} hasta={2.5} />
    <Lapiz x={X0} y={868} largo={largo(ALTA.valor)} grosor={128} color="amarillo" />
    <Etiqueta t={t} en={0} x={X0 + 150} y={840} tam={44} giro={0}>{mayus(ALTA.nombre)}</Etiqueta>
    <Desliza t={t} en={T.baja + 0.1} dx={-700} dur={0.45}>
      <Lapiz x={X0} y={1030} largo={largo(BAJA.valor)} grosor={128} color="verde" />
    </Desliza>
    <Etiqueta t={t} en={T.cifraBaja} x={X0 + largo(BAJA.valor) + 34} y={968} tam={88}>{`$${cifra("ultima")}`}</Etiqueta>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.ultima, txt: "En el otro extremo está", tam: 88, color: CREMA },
        { en: T.baja, txt: mayus(BAJA.nombre), tam: 320, color: CREMA, molde: true },
      ]}
    />
    <Pie chapa nota={`Pesos brutos por mes, ${MES}`} fuente={CGECSE} />
  </>
);
// ---------- 6. lo que cuesta vivir: la misma bolsa, con otro precio
const Costo = (t: number) => (
  <>
    <Fondo color={AMARILLO} />
    {[
      { r: G.canasta.top, x: 86, en: T.patagonica, giro: -2 },
      { r: G.canasta.bajo, x: 520, en: T.caro + 0.35, giro: 2 },
    ].map((b) => (
      <React.Fragment key={b.r.region}>
        <Desliza t={t} en={b.en - 0.15} dy={900} giro={b.giro * 4} origen={`${b.x + 170}px 1450px`}>
          <Cosa archivo="bolsa.png" x={b.x} y={970} ancho={360} giro={b.giro} />
        </Desliza>
        <Etiqueta t={t} en={b.en + 0.15} x={b.x + 180} y={1236} tam={54} ancla="medio" fondo={TINTA} color={CREMA}>{mayus(b.r.region)}</Etiqueta>
        <Etiqueta t={t} en={b.en + 0.3} x={b.x + 180} y={1322} tam={88} giro={2} ancla="medio">{pesos(b.r.cbt)}</Etiqueta>
      </React.Fragment>
    ))}
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.costo, txt: "Claro que", tam: 92, color: TINTA },
        { en: T.canasta - 0.15, txt: "LA CANASTA BÁSICA", tam: 205, color: TINTA, molde: true },
        { en: T.patagonica, txt: "patagónica supera en", tam: 88, color: TINTA },
        { en: T.caro, txt: pct(G.canasta.caro), tam: 285, color: BORDO, molde: true, ancho: 400 },
        { en: T.noreste - 0.35, txt: `a la del ${G.canasta.bajo.region}`, tam: 66, color: TINTA, x: 490, junto: true },
      ]}
    />
    <Pie color={TINTA} nota={`Canasta básica total por adulto, la línea de pobreza, ${mesTexto(G.canasta.periodo)}`} fuente="INDEC (2026)" />
  </>
);
// ---------- 7. lo que rinde: cuántas bolsas compra cada sueldo
const BOLSA = 164;
const Bolsas: React.FC<{ t: number; en: number; y: number; n: number }> = ({ t, en, y, n }) => (
  <>
    {Array.from({ length: Math.ceil(n) }, (_, i) => (
      <Desliza key={i} t={t} en={en + i * 0.09} dy={-700} dur={0.35}>
        {n - i < 1 ? (
          <div style={{ opacity: 0.28 }}>
            <Cosa archivo="bolsa.png" x={X + 4 + i * (BOLSA + 6)} y={y} ancho={BOLSA} />
          </div>
        ) : null}
        <Cosa archivo="bolsa.png" x={X + 4 + i * (BOLSA + 6)} y={y} ancho={BOLSA} corte={Math.min(1, n - i)} />
      </Desliza>
    ))}
  </>
);
const Rinde = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Bolsas t={t} en={T.sueldo - 0.2} y={808} n={CANASTAS.alta} />
    <Etiqueta t={t} en={T.sueldo + 0.3} x={X} y={1046} tam={54} fondo={SOL}>{`EL SUELDO DE ${mayus(ALTA.nombre)}`}</Etiqueta>
    <Bolsas t={t} en={T.queEl - 0.1} y={1148} n={CANASTAS.baja} />
    <Etiqueta t={t} en={T.queEl + 0.25} x={X} y={1386} tam={54}>{`EL DE ${mayus(BAJA.nombre)}`}</Etiqueta>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.rinde, txt: `Aun así, el sueldo de ${ALTA.nombre}`, tam: 67, color: TINTA },
        { en: T.compra, txt: `COMPRA ${pct(G.canasta.rinde)} MÁS`, tam: 300, color: CREMA, molde: true },
        { en: T.queEl, txt: `que el de ${BAJA.nombre}`, tam: 92, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota="Cada bolsa, una canasta básica total por adulto de su región" fuente="INDEC y CGECSE (2026)" />
  </>
);
// ---------- 8. la pregunta del tiempo, y el No
const Antes = (t: number) => (
  <>
    <Fondo color={TINTA} />
    <Desliza t={t} en={V.en.antes + 0.1} dx={-1000}>
      <Lapiz x={X0} y={1230} largo={840} grosor={190} color="amarillo" />
    </Desliza>
    <Titulo
      t={t}
      y={330}
      renglones={[
        { en: V.en.antes, txt: "¿Y cobran", tam: 150, color: CREMA },
        { en: T.mejorQue, txt: "MEJOR", tam: 380, color: SOL, molde: true },
        { en: T.mejorQue + 0.22, txt: "QUE ANTES?", tam: 260, color: CREMA, molde: true },
      ]}
    />
  </>
);
const No = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Titulo t={t} y={560} renglones={[{ en: T.no - 0.03, txt: "NO.", tam: 900, color: CREMA, molde: true, ancho: 840 }]} />
  </>
);
// ---------- 9 y 10. el lápiz de antes, entero, y el de hoy, que se gasta desde ese largo hasta el suyo
const UG = 300; // los dos lápices y sus cifras tienen que entrar en el ancho: acá la regla es un poco más chica
const Gasta: React.FC<{ t: number; antes: { periodo: string; valor: number }; en: number; hasta: number; color: ColorLapiz; y: number }> = ({ t, antes, en, hasta, color, y }) => {
  const largo = (v: number) => (v / M) * UG;
  const mide = (s: number) => largo(interpolate(s, [en, hasta], [antes.valor, HOY], { ...tope, easing: Easing.inOut(Easing.quad) }));
  const l = mide(t);
  const G1 = 134;
  return (
    <>
      <Regla x={X0} y={y + 262} u={UG} hasta={2.4} />
      <Lapiz x={X0} y={y} largo={largo(antes.valor)} grosor={G1} color={color} />
      <Etiqueta t={t} en={0} x={X0 + 145} y={y - 30} tam={48} giro={0}>{anio(antes.periodo)}</Etiqueta>
      <Etiqueta t={t} en={0} x={X0 + largo(antes.valor) + 22} y={y - 38} tam={50} giro={0} fondo={TINTA} color={CREMA}>{pesos(antes.valor)}</Etiqueta>
      {t >= en ? <Perdido x1={X0 + l} x2={X0 + largo(antes.valor)} y={y + 172} grosor={G1} /> : null}
      <Lapiz x={X0} y={y + 172} largo={l} grosor={G1} color="amarillo" />
      <Virutas t={t} desde={en} hasta={hasta} x={(s) => X0 + mide(s)} y={y + 172} piso={y + 262} />
      <Etiqueta t={t} en={0} x={X0 + 145} y={y + 142} tam={48} giro={0} fondo={SOL}>HOY</Etiqueta>
      <Etiqueta t={t} en={hasta} x={X0 + largo(antes.valor) + 22} y={y + 134} tam={50} giro={0}>{pesos(HOY)}</Etiqueta>
    </>
  );
};
const IPC = "Inflación: INDEC, y de 2007 a 2016, IPC de San Luis y CABA";
const NOTA_SERIE = `Sueldo bruto promedio del país, en pesos de ${MES}`;
const Tiempo = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Desliza t={t} en={T.descontada} dy={800}>
      <Gasta t={t} antes={G.hace} en={T.ganan} hasta={T.menos + 0.5} color="celeste" y={1010} />
    </Desliza>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: T.descontada, txt: "Descontada la inflación,", tam: 81, color: CREMA },
        { en: T.ganan, txt: "ganan", tam: 81, color: CREMA },
        { en: T.menos, txt: `${pct(Math.abs(G.vsHace))} MENOS`, tam: 330, color: SOL, molde: true },
        { en: T.hace, txt: `que hace ${G.anios} años`, tam: 100, color: CREMA },
      ]}
    />
    <Pie nota={NOTA_SERIE} fuente={`${CGECSE}. ${IPC}`} />
  </>
);
const Mejor = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <Gasta t={t} antes={G.mejor} en={T.caida - 0.3} hasta={T.vsMejor + 0.5} color="rojo" y={1010} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.mejor, txt: `Y frente a ${anio(G.mejor.periodo)},`, tam: 90, color: CREMA },
        { en: T.suMejor, txt: "su mejor momento,", tam: 90, color: CREMA },
        { en: T.caida - 0.15, txt: "la caída es de", tam: 90, color: CREMA },
        { en: T.vsMejor, txt: pct(Math.abs(G.vsMejor)), tam: 330, color: SOL, molde: true, ancho: 760 },
      ]}
    />
    <Pie nota={NOTA_SERIE} fuente={`${CGECSE}. ${IPC}`} />
  </>
);
// ---------- 11. el último año: el mapa en el pizarrón, y las que le ganaron a la inflación se pintan de norte a sur
const NS = [...GANAN].sort((a, b) => piezaMapa(a.codigo).c[1] - piezaMapa(b.codigo).c[1]);
const PINTA = (i: number) => T.supero + 0.15 + (i * (T.diezDe + 0.35 - T.supero)) / NS.length;
const Anio = (t: number) => {
  const esc = 0.7;
  return (
    <>
      <Pizarron />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(${900 - MAPA.ancho * esc} 868) scale(${esc})`}>
          {ORDEN.map((p) => {
            const i = NS.findIndex((g) => g.codigo === p.codigo);
            const si = i >= 0 && t >= PINTA(i);
            return <path key={p.codigo} d={piezaMapa(p.codigo).d} fill={si ? SOL : "rgba(246,238,219,.13)"} stroke={CREMA} strokeWidth={(si ? 4 : 2.6) / esc} strokeLinejoin="round" opacity={0.95} />;
          })}
        </g>
      </svg>
      {NS.map((p, i) => (
        <Desliza key={p.codigo} t={t} en={PINTA(i)} dx={-120} dur={0.25}>
          <div style={{ position: "absolute", left: X, top: 884 + i * 58, fontFamily: saira, fontWeight: 800, fontSize: 50, lineHeight: 1, color: SOL }}>{p.nombre}</div>
        </Desliza>
      ))}
      <Titulo
        t={t}
        y={290}
        renglones={[
          { en: V.en.anio, txt: "En el último año, el sueldo", tam: 78, color: CREMA },
          { en: T.supero, txt: "SUPERÓ LA INFLACIÓN", tam: 235, color: CREMA, molde: true },
          { en: T.diezDe, txt: "en", tam: 92, color: CREMA },
          { en: T.diezDe, txt: `${G.suben} DE 24`, tam: 225, color: SOL, molde: true, ancho: 400, x: 170, junto: true },
          { en: T.provincias, txt: "provincias", tam: 72, color: CREMA, x: 596, junto: true },
        ]}
      />
      <Pie nota={`${MES.charAt(0).toUpperCase()}${MES.slice(1)} contra ${G.anterior}`} fuente="CGECSE e INDEC (2026)" />
    </>
  );
};
// ---------- 12. la conclusión, en dos mitades: el lugar y el tiempo
const Par: React.FC<{ y: number; filas: { nombre: string; valor: number; color: ColorLapiz }[] }> = ({ y, filas }) => (
  <>
    {filas.map((r, i) => (
      <React.Fragment key={r.nombre}>
        <Lapiz x={X0} y={y + i * 112} largo={largo(r.valor)} grosor={94} color={r.color} />
        <Etiqueta t={1} en={0} x={X0 + 104} y={y + i * 112 - 23} tam={36} giro={0}>{r.nombre}</Etiqueta>
      </React.Fragment>
    ))}
  </>
);
const Entonces = (t: number) => (
  <>
    <Fondo color={ARENA} />
    <Desliza t={t} en={V.en.entonces + 0.2} dx={-1000}>
      <Par y={735} filas={[{ nombre: mayus(ALTA.nombre), valor: ALTA.valor, color: "amarillo" }, { nombre: mayus(BAJA.nombre), valor: BAJA.valor, color: "verde" }]} />
    </Desliza>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.entonces, txt: "Entonces: el lugar", tam: 98, color: TINTA },
        { en: T.pesa, txt: "PESA MUCHO,", tam: 300, color: AZUL, molde: true },
      ]}
    />
    <Desliza t={t} en={T.promedio - 0.1} dy={1000} dur={0.35}>
      <Rasgado y={945} semilla="entonces">
        <Fondo color={BORDO} />
        <div style={{ position: "absolute", left: 0, top: 1915, width: 1080, height: 260, backgroundColor: BORDO }} />
        <Par y={1402} filas={[{ nombre: anio(G.mejor.periodo), valor: G.mejor.valor, color: "rojo" }, { nombre: "HOY", valor: HOY, color: "amarillo" }]} />
        <Titulo
          t={t}
          y={1000}
          renglones={[
            { en: T.promedio, txt: "y el promedio todavía", tam: 90, color: CREMA },
            { en: T.noSe, txt: "NO SE RECUPERÓ", tam: 262, color: SOL, molde: true },
          ]}
        />
      </Rasgado>
    </Desliza>
  </>
);
// ---------- 13. la pregunta para los comentarios
const CAJA: [number, ColorLapiz][] = [[430, "celeste"], [560, "rojo"], [470, "verde"], [620, "celeste"], [500, "rojo"], [590, "verde"], [450, "celeste"], [540, "rojo"]];
const Comentarios = (t: number) => (
  <>
    <Fondo color={AMARILLO} />
    {CAJA.map(([l, c], i) => (
      <Desliza key={i} t={t} en={V.en.comentarios + 0.1 + i * 0.05} dy={700}>
        <Lapiz x={70 + i * 134} y={2110} largo={l + 230} grosor={138} color={c} parado />
      </Desliza>
    ))}
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.comentarios, txt: "¿Y en tu", tam: 140, color: TINTA },
        { en: T.provincia, txt: "PROVINCIA,", tam: 330, color: TINTA, molde: true },
        { en: T.cuanto, txt: "cuánto cobra", tam: 120, color: TINTA },
        { en: T.un, txt: "UN MAESTRO?", tam: 275, color: AZUL, molde: true },
      ]}
    />
    <TeLeemos t={t} en={T.leemos} y={1085} />
  </>
);

const ESCENAS: Escena[] = [
  { id: "pregunta", desde: 0, entra: "golpe", ver: Pregunta },
  { id: "promedio", desde: V.en.promedio - A, entra: "hoja", ver: Promedio },
  { id: "depende", desde: V.en.depende - A, entra: "golpe", ver: Depende },
  { id: "primera", desde: V.en.primera - A, entra: "hoja", ver: Primera },
  { id: "ultima", desde: V.en.ultima - A, entra: "golpe", ver: Ultima },
  { id: "costo", desde: V.en.costo - A, entra: "hoja", ver: Costo },
  { id: "rinde", desde: V.en.rinde - A, entra: "golpe", ver: Rinde },
  { id: "antes", desde: V.en.antes - A, entra: "hoja", ver: Antes },
  { id: "no", desde: T.no - 0.1, entra: "golpe", ver: No },
  { id: "tiempo", desde: T.descontada - 0.1, entra: "golpe", ver: Tiempo },
  { id: "mejor", desde: V.en.mejor - A, entra: "golpe", ver: Mejor },
  { id: "anio", desde: V.en.anio - A, entra: "hoja", ver: Anio },
  { id: "entonces", desde: V.en.entonces - A, entra: "golpe", ver: Entonces },
  { id: "comentarios", desde: V.en.comentarios - A, entra: "hoja", ver: Comentarios },
];
const CIERRE = V.en.datina - 0.1;
const OSCURA = new Set(["promedio", "depende", "costo", "rinde", "entonces", "comentarios"]); // firma en tinta
const cortos: string[] = [];
// cada rótulo, entero a la vista 1,2 s antes de su corte (0,25 s tarda en clavarse)
for (const [id, en, que] of [
  ["promedio", T.diez, "la antigüedad"],
  ["depende", T.grandes, "las diferencias"],
  ["primera", T.sin, "sin el pago extraordinario"],
  ["ultima", T.cifraBaja, "la cifra de la que menos paga"],
  ["costo", Math.max(T.noreste, T.caro + 0.65), "la canasta del Noreste"],
  ["rinde", T.queEl + 0.25, "las bolsas"],
  ["tiempo", T.menos + 0.5, "el sueldo de hoy"],
  ["mejor", T.vsMejor + 0.5, "el sueldo de hoy"],
  ["anio", T.provincias, "las provincias"],
  ["entonces", T.noSe, "no se recuperó"],
  ["comentarios", T.leemos + 0.17, "Te leemos"],
] as [string, number, string][]) {
  const i = ESCENAS.findIndex((e) => e.id === id);
  const hasta = i + 1 < ESCENAS.length ? ESCENAS[i + 1].desde : CIERRE + 0.4;
  if (hasta - en - 0.25 < 1.2 - 1e-6) cortos.push(`"${que}" se ve ${(hasta - en - 0.25).toFixed(2)} s antes del corte de ${id}`);
}
if (cortos.length) throw new Error(cortos.join(". "));

// ---------- el sonido
const MOLDES = [T.cifraPais, T.paga, T.grandes, T.alta, T.baja, T.canasta, T.caro, T.compra, T.mejorQue, T.menos, T.vsMejor, T.supero, T.diezDe, T.pesa, T.noSe, T.provincia, T.un];
const EFECTOS = (() => {
  const { e, pon, papel } = efectos();
  ESCENAS.slice(1).forEach((s) => (s.entra === "hoja" ? papel(s.desde - 0.2, 0.6) : pon("whoosh-camara", s.desde - 0.1, 0.16)));
  MOLDES.forEach((s) => pon("caja-golpe", s, 0.42));
  pon("sello", T.no, 0.8);
  for (const s of [T.diez, T.cifraAlta, T.sin, T.cifraBaja, T.patagonica + 0.3, T.caro + 0.65, T.leemos]) pon("tick-dato", s, 0.6);
  for (const [a, b] of [[T.ganan, T.menos], [T.caida - 0.3, T.vsMejor]]) for (let s = a; s < b + 0.3; s += 0.42) pon("lapiz", s, 0.45);
  NS.forEach((_, i) => pon("tecla", PINTA(i), 0.4));
  return e;
})();
const GOLPES = [{ en: T.cifraPais, fuerza: 0.5 }, { en: T.alta, fuerza: 0.6 }, { en: T.caro, fuerza: 0.4 }, { en: T.no, fuerza: 1.2 }, { en: T.menos, fuerza: 0.6 }, { en: T.vsMejor, fuerza: 0.6 }, { en: T.noSe, fuerza: 0.4 }];
export const DURACION_DOCENTES_LAPIZ = cuadro(FIN);
export const marcasDocentesLapiz = { escenas: ESCENAS.map((e) => cuadro(e.desde)), cierre: cuadro(CIERRE) };

export const DocentesLapiz: React.FC = () => {
  const f = useCurrentFrame();
  const t = posado(f) / 30;
  const id = ESCENAS.reduce((k, e) => (f / 30 >= e.desde + 0.15 ? e.id : k), ESCENAS[0].id);
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Filtros />
      <Materiales />
      <Cortes f={f} escenas={ESCENAS} fin={CIERRE + 1.6} sacudida={sacude(f, GOLPES)} />
      {t < CIERRE ? <Firma t={t} color={OSCURA.has(id) ? TINTA : CREMA} /> : null}
      {/* el cierre, sin letras: solo el sol y DATINA (pedido del autor del 24 de diciembre de 2026) */}
      <Sequence from={cuadro(CIERRE)} layout="none">
        <CierreSol sinDireccion />
      </Sequence>
      <Grano />
      <Sonido voz={vozFrases} en={V.en} efectos={EFECTOS} musica={{ archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 }} himno={V.en.datina - 1.5} cierre={V.en.datina + 0.5} />
    </AbsoluteFill>
  );
};
