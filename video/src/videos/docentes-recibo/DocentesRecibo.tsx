// "¿Cuánto cobra un maestro de primaria en la Argentina?", con el recibo de sueldo (elección del autor del 24 de diciembre
// de 2026: "me gusta mucho el D"). El formato es el de los últimos reels: un color por escena, la palabra que importa en
// la letra de molde gastada y papel rasgado. Lo que mide es el papel: el largo de cada recibo es el sueldo, en la misma
// escala en todo el video. Cuando el sueldo pierde contra la inflación, al recibo se le corta un pedazo. Lo que rinde se
// cuenta en cupones, uno por canasta básica, y las 24 son una fila de biromes. Los números van impresos, no a mano.
// La voz manda: el texto lo escribe scripts/guion-voz-docentes.mjs con los datos del sitio y cada renglón entra con su
// palabra. Ninguna cifra escrita a mano: salen de src/datos/docentes-voz.json. Vertical 1080x1920, 30 cuadros por
// segundo, todo a 12 poses por segundo.
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import vozFrases from "../../datos/docentes-frases.json"; // la voz elegida: node scripts/usar-voz.mjs docentes grave-femenina
import guion from "../../datos/docentes-voz.json";
import { CierreSol, DATINA, pesos } from "../../estilo/datina";
import { pct } from "../../estilo/textos";
import { cuadro, efectos, Filtros, Grano, MAPA, mesTexto, piezaMapa, Sonido } from "../collage/piezas";
import { armarVoz, posado, sacude } from "../reels/afiche-reel";
import { Clava, Cortes, Desliza, type Escena, Etiqueta, Firma, Foto, Materiales, Mesa, Pie, Pizarron, Rasgado, TeLeemos, Titulo, X } from "../reels/escuela";
import { Bic, type ColorBic, Imprime, Papel, Punteado, Renglon, TituloPapel } from "../reels/papeles";
import { CREMA, Fondo, saira } from "../salarios-collage/afiche";

const TINTA = "#15171b";
const SOL = DATINA.sol;
const CELESTE = "#459cd3";
const AZUL = "#1f5f9f";
const ARENA = "#cdbf9f";
const LADRILLO = "#a8482a";
const BORDO = "#93172f";
const VERDE = "#1d6a4e";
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
if (Math.round((CANASTAS.alta / CANASTAS.baja - 1) * 100) !== Math.round(G.canasta.rinde)) throw new Error("Los cupones no dan lo que dice la voz");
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

// ---------- la medida: píxeles de papel por millón de pesos, igual en todo el video (la fila de biromes tiene la suya)
const U = 300;
const largo = (v: number) => (v / M) * U;
const CGECSE = "CGECSE, Secretaría de Educación (2026)";

// el recibo de la portada: el mismo papel, en el mismo lugar, se completa en la escena siguiente
const RECIBO = { x: 92, y: 1030, ancho: 830 };
const ReciboPais: React.FC<{ valor: string; marca?: number; salto?: number }> = ({ valor, marca = 0, salto = 0 }) => (
  <Papel ancho={RECIBO.ancho} alto={largo(HOY)}>
    <div style={{ position: "relative", padding: "18px 38px" }}>
      <TituloPapel izq="RECIBO DE SUELDO" der={MES} tam={60} />
      <div style={{ height: 8 }} />
      <Renglon a="Cargo" b="Maestro de grado" tam={30} />
      <Renglon a="Jornada" b="Simple" tam={30} />
      <Renglon a="Antigüedad" b={`${cifra("promedio", 2)} años`} tam={30} marca={marca} />
      <div style={{ marginTop: 10, border: "5px solid #25262b", padding: "0 22px", height: 108, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: saira, fontWeight: 800, fontSize: 46 }}>SUELDO BRUTO</span>
        <span style={{ fontFamily: saira, fontWeight: 900, fontSize: 92, lineHeight: 1, transform: `scale(${1 + 0.22 * salto})`, transformOrigin: "100% 50%" }}>{valor}</span>
      </div>
    </div>
  </Papel>
);
const salto = (t: number, en: number) => (t < en ? 0 : Math.sin(Math.PI * Math.min(1, (t - en) / 0.42)));
// ---------- 1. la portada: el recibo con la cifra en blanco
const Pregunta = (t: number) => (
  <>
    <Fondo color={VERDE} />
    <div style={{ position: "absolute", left: RECIBO.x, top: RECIBO.y - 26 * salto(t, T.maestro), width: RECIBO.ancho, height: 500, transform: `rotate(${-3 - 2.2 * salto(t, T.maestro)}deg)`, transformOrigin: "50% 210px", filter: "drop-shadow(0 16px 15px rgba(0,0,0,.42))" }}>
      <ReciboPais valor="$ ?" salto={salto(t, T.cobra) + salto(t, T.argentina)} />
    </div>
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
// ---------- 2. el promedio: el recibo sale impreso, con la cifra
const Promedio = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Imprime t={t} en={T.cifraPais - 0.1} dur={0.9} x={RECIBO.x} y={920} ancho={RECIBO.ancho} alto={largo(HOY)}>
      <ReciboPais valor={pesos(HOY)} marca={interpolate(t, [T.diez, T.diez + 0.35], [0, 1], tope)} />
    </Imprime>
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.promedio, txt: "En promedio,", tam: 128, color: TINTA },
        { en: T.cifraPais, txt: cifra("promedio"), tam: 370, color: CREMA, molde: true },
        { en: T.brutos, txt: "pesos brutos por mes", tam: 92, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota="En este video, el largo del papel es el sueldo" fuente={CGECSE} />
  </>
);
// ---------- 3. las 24: una fila de biromes, de mayor a menor
const PASO = 35.4;
const Depende = (t: number) => (
  <>
    <Fondo color={ARENA} />
    {ORDEN.map((p, i) => (
      <Desliza key={p.codigo} t={t} en={V.en.depende + 0.25 + i * 0.055} dy={900} dur={0.4}>
        <Bic x={X + 17 + i * PASO} y={1452} largo={(p.valor / M) * 236} grosor={35} color={i === 0 ? "verde" : i === ORDEN.length - 1 ? "roja" : "azul"} giro={-90} />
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
    <Pie nota="Cada birome mide el sueldo de una provincia o de CABA" fuente={CGECSE} arriba={1492} />
  </>
);
// ---------- 4 y 5. la que más paga y la que menos: el recibo de la primera queda para comparar
const ReciboProvincia: React.FC<{ nombre: string; cifra: string; valor: number }> = ({ nombre, cifra: c, valor }) => (
  <Papel ancho={400} alto={largo(valor)}>
    <Punteado ancho={400} desde={274} hasta={largo(valor)} />
    <div style={{ position: "relative", padding: "20px 24px" }}>
      <TituloPapel izq={mayus(nombre)} tam={64} />
      <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 82, lineHeight: 1.2, whiteSpace: "nowrap" }}>{`$${c}`}</div>
      <Renglon a="Cargo" b="Maestro" tam={25} />
      <Renglon a="Antigüedad" b={`${cifra("promedio", 2)} años`} tam={25} />
    </div>
  </Papel>
);
const YR = 728; // la ranura de los dos recibos
const Primera = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <Rasgado y={1010} semilla="neuquen">
      <Foto archivo="araucarias-neuquen" arriba={960} alto={1020} foco="60% 90%" />
    </Rasgado>
    <Imprime t={t} en={T.alta + 0.2} dur={1.15} x={82} y={YR} ancho={400} alto={largo(ALTA.valor)}>
      <ReciboProvincia nombre={ALTA.nombre} cifra={cifra("primera")} valor={ALTA.valor} />
    </Imprime>
    <Etiqueta t={t} en={T.sin} x={516} y={1090} tam={52} giro={-2} fondo={SOL}>sin contar un</Etiqueta>
    <Etiqueta t={t} en={T.sin + 0.12} x={516} y={1165} tam={52} giro={-2} fondo={SOL}>pago extraordinario</Etiqueta>
    <Titulo
      t={t}
      y={300}
      renglones={[
        { en: V.en.primera, txt: "Arriba de todo está", tam: 98, color: CREMA },
        { en: T.alta, txt: mayus(ALTA.nombre), tam: 270, color: SOL, molde: true },
      ]}
    />
    <Pie chapa nota={`El pago extraordinario de ${MES}: ${pesos(ALTA.extra)}`} fuente={CGECSE} />
  </>
);
const Ultima = (t: number) => (
  <>
    <Fondo color={LADRILLO} />
    <Rasgado y={1180} semilla="misiones">
      <Foto archivo="cataratas-del-iguazu" arriba={1130} alto={860} foco="70% 62%" />
    </Rasgado>
    <Imprime t={t} en={0} x={82} y={YR} ancho={400} alto={largo(ALTA.valor)}>
      <ReciboProvincia nombre={ALTA.nombre} cifra={cifra("primera")} valor={ALTA.valor} />
    </Imprime>
    <Imprime t={t} en={T.baja + 0.15} dur={0.6} x={532} y={YR} ancho={400} alto={largo(BAJA.valor)}>
      <ReciboProvincia nombre={BAJA.nombre} cifra={cifra("ultima")} valor={BAJA.valor} />
    </Imprime>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.ultima, txt: "En el otro extremo está", tam: 88, color: CREMA },
        { en: T.baja, txt: mayus(BAJA.nombre), tam: 285, color: SOL, molde: true },
      ]}
    />
    <Pie chapa nota={`Pesos brutos por mes, ${MES}`} fuente={CGECSE} />
  </>
);
// ---------- 6. lo que cuesta vivir: dos tickets, y el largo es el precio de la misma canasta
const UC = 800;
const Costo = (t: number) => (
  <>
    <Fondo color={AMARILLO} />
    {[
      { r: G.canasta.top, x: 82, en: T.patagonica },
      { r: G.canasta.bajo, x: 532, en: T.caro + 0.35 },
    ].map((b) => {
      const alto = (b.r.cbt / M) * UC;
      return (
        <Imprime key={b.r.region} t={t} en={b.en - 0.15} dur={0.55} x={b.x} y={985} ancho={400} alto={alto}>
          <Papel ancho={400} alto={alto}>
            <Punteado ancho={400} desde={266} hasta={alto} />
            <div style={{ position: "relative", padding: "20px 24px" }}>
              <TituloPapel izq={mayus(b.r.region)} tam={60} />
              <div style={{ height: 8 }} />
              <Renglon a="1 canasta básica" b="" tam={28} />
              <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 98, lineHeight: 1.1, textAlign: "right" }}>{pesos(b.r.cbt)}</div>
            </div>
          </Papel>
        </Imprime>
      );
    })}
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
    <Pie color={TINTA} nota={`Canasta básica total por adulto, la línea de pobreza, ${mesTexto(G.canasta.periodo)}. El largo es el precio`} fuente="INDEC (2026)" />
  </>
);
// ---------- 7. lo que rinde: una tira de cupones por sueldo, un cupón por canasta
const CUPON = 138;
const Cupones: React.FC<{ t: number; en: number; x: number; nombre: string; n: number }> = ({ t, en, x, nombre, n }) => (
  <>
    <Imprime t={t} en={en} dur={0.9} x={x} y={858} ancho={400} alto={n * CUPON}>
      <Papel ancho={400} alto={n * CUPON}>
        {Array.from({ length: Math.ceil(n) }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: i * CUPON, width: 400, height: CUPON, borderTop: i ? "5px dashed #25262b" : undefined, padding: "15px 24px", boxSizing: "border-box", fontFamily: saira, fontWeight: 900, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontSize: 108, lineHeight: 1 }}>1</span>
            <span style={{ fontSize: 50, lineHeight: 0.98 }}>
              CANASTA
              <br />
              BÁSICA
            </span>
          </div>
        ))}
      </Papel>
    </Imprime>
    <Etiqueta t={t} en={en + 0.1} x={x} y={772} tam={46} giro={0} fondo={TINTA} color={CREMA}>{`SUELDO DE ${mayus(nombre)}`}</Etiqueta>
  </>
);
const Rinde = (t: number) => (
  <>
    <Fondo color={CELESTE} />
    <Cupones t={t} en={T.sueldo - 0.1} x={82} nombre={ALTA.nombre} n={CANASTAS.alta} />
    <Cupones t={t} en={T.queEl - 0.45} x={532} nombre={BAJA.nombre} n={CANASTAS.baja} />
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: V.en.rinde, txt: `Aun así, el sueldo de ${ALTA.nombre}`, tam: 67, color: TINTA },
        { en: T.compra, txt: `COMPRA ${pct(G.canasta.rinde)} MÁS`, tam: 285, color: CREMA, molde: true },
        { en: T.queEl, txt: `que el de ${BAJA.nombre}`, tam: 86, color: TINTA },
      ]}
    />
    <Pie color={TINTA} nota="Cuántas canastas básicas totales por adulto, de su región, compra cada sueldo" fuente="INDEC y CGECSE (2026)" />
  </>
);
// ---------- 8. la pregunta del tiempo, y el No
const Antes = (t: number) => (
  <>
    <Fondo color={TINTA} />
    {(["azul", "roja", "verde"] as ColorBic[]).map((c, i) => (
      <Desliza key={c} t={t} en={V.en.antes + 0.1 + i * 0.12} dx={i % 2 ? 1100 : -1100}>
        <Bic x={X} y={1190 + i * 128} largo={850} grosor={84} color={c} />
      </Desliza>
    ))}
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
// ---------- 9 y 10. el recibo de antes, en pesos de hoy: se le corta lo que se perdió, y queda el largo del de hoy
const Corta: React.FC<{ t: number; antes: { periodo: string; valor: number }; en: number; y: number }> = ({ t, antes, en, y }) => {
  const alto = largo(antes.valor);
  const corte = largo(HOY);
  const d = Math.max(0, t - en);
  const cae = Math.min(1, d / 0.45);
  const contenido = (
    <>
      <Punteado ancho={830} desde={212} hasta={alto} margen={38} />
      <div style={{ position: "relative", padding: "20px 38px" }}>
        <TituloPapel izq={`SUELDO DE ${anio(antes.periodo)}`} der={pesos(antes.valor)} tam={58} tamDer={82} />
        <div style={{ height: 8 }} />
        <Renglon a={`En pesos de ${MES}`} b="Bruto" tam={28} />
      </div>
    </>
  );
  const hoja = { position: "absolute", left: 0, top: 0, width: 830, height: alto, filter: "drop-shadow(0 12px 11px rgba(0,0,0,.38))" } as const;
  return (
    <div style={{ position: "absolute", left: 82, top: y, width: 830, height: alto }}>
      {d === 0 ? (
        <div style={hoja}>
          <Papel ancho={830} alto={alto}>{contenido}</Papel>
        </div>
      ) : (
        <>
          {/* lo perdido: el pedazo de abajo se corta, se tiñe y cae un poco */}
          <div style={{ ...hoja, transform: `translateY(${26 * cae * cae}px) rotate(${1.8 * cae}deg)`, transformOrigin: `0 ${alto}px` }}>
            <Papel ancho={830} alto={alto} desde={corte} tono="rgba(214,40,50,.55)">{contenido}</Papel>
          </div>
          <div style={hoja}>
            <Papel ancho={830} alto={corte}>{contenido}</Papel>
          </div>
          <Clava t={t} en={en + 0.2} origen="600px 300px" desde={1.5}>
            <div style={{ position: "absolute", right: 38, top: corte - 148, backgroundColor: SOL, color: TINTA, fontFamily: saira, fontWeight: 900, fontSize: 92, lineHeight: 1, padding: "8px 24px 16px", whiteSpace: "nowrap" }}>{`HOY ${pesos(HOY)}`}</div>
          </Clava>
        </>
      )}
    </div>
  );
};
const IPC = "Inflación: INDEC, y de 2007 a 2016, IPC de San Luis y CABA";
const NOTA_SERIE = "Sueldo bruto promedio del país";
const Tiempo = (t: number) => (
  <>
    <Fondo color={BORDO} />
    <Desliza t={t} en={T.descontada} dy={900}>
      <Corta t={t} antes={G.hace} en={T.menos} y={905} />
    </Desliza>
    <Titulo
      t={t}
      y={290}
      renglones={[
        { en: T.descontada, txt: "Descontada la inflación,", tam: 81, color: CREMA },
        { en: T.ganan, txt: "ganan", tam: 81, color: CREMA },
        { en: T.menos, txt: `${pct(Math.abs(G.vsHace))} MENOS`, tam: 330, color: SOL, molde: true },
        { en: T.hace, txt: `que hace ${G.anios} años`, tam: 92, color: CREMA },
      ]}
    />
    <Pie nota={NOTA_SERIE} fuente={`${CGECSE}. ${IPC}`} />
  </>
);
const Mejor = (t: number) => (
  <>
    <Fondo color={AZUL} />
    <Corta t={t} antes={G.mejor} en={T.vsMejor} y={812} />
    <Titulo
      t={t}
      y={285}
      renglones={[
        { en: V.en.mejor, txt: `Y frente a ${anio(G.mejor.periodo)},`, tam: 78, color: CREMA },
        { en: T.suMejor, txt: "su mejor momento,", tam: 78, color: CREMA },
        { en: T.caida - 0.15, txt: "la caída es de", tam: 78, color: CREMA },
        { en: T.vsMejor, txt: pct(Math.abs(G.vsMejor)), tam: 290, color: SOL, molde: true, ancho: 760 },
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
const Par: React.FC<{ y: number; filas: { nombre: string; valor: number }[] }> = ({ y, filas }) => (
  <>
    {filas.map((r, i) => (
      // la tira de papel, acostada: el mismo largo que su recibo
      <div key={r.nombre} style={{ position: "absolute", left: 82, top: y + i * 112, width: 94, height: largo(r.valor), transformOrigin: "0 0", transform: "translateY(94px) rotate(-90deg)", filter: "drop-shadow(-10px 0 8px rgba(0,0,0,.36))" }}>
        <Papel ancho={94} alto={largo(r.valor)}>
          <div style={{ position: "absolute", left: 94, top: 0, transformOrigin: "0 0", transform: "rotate(90deg)", height: 94, display: "flex", alignItems: "center", paddingLeft: 24, fontFamily: saira, fontWeight: 900, fontSize: 62, whiteSpace: "nowrap" }}>{r.nombre}</div>
        </Papel>
      </div>
    ))}
  </>
);
const Entonces = (t: number) => (
  <>
    <Fondo color={ARENA} />
    <Desliza t={t} en={V.en.entonces + 0.2} dx={-1000}>
      <Par y={700} filas={[{ nombre: mayus(ALTA.nombre), valor: ALTA.valor }, { nombre: mayus(BAJA.nombre), valor: BAJA.valor }]} />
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
        <Par y={1384} filas={[{ nombre: anio(G.mejor.periodo), valor: G.mejor.valor }, { nombre: "HOY", valor: HOY }]} />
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
const CAJA: [number, ColorBic][] = [[760, "azul"], [900, "roja"], [800, "verde"], [960, "negra"], [830, "azul"], [930, "roja"], [780, "verde"], [880, "azul"]];
const Comentarios = (t: number) => (
  <>
    <Fondo color={AMARILLO} />
    {CAJA.map(([l, c], i) => (
      <Desliza key={i} t={t} en={V.en.comentarios + 0.1 + i * 0.05} dy={700}>
        <Bic x={70 + i * 134} y={2150} largo={l} grosor={112} color={c} giro={-90} />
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
  ["ultima", T.baja + 0.5, "la cifra de la que menos paga"],
  ["costo", Math.max(T.noreste, T.caro + 0.65), "la canasta del Noreste"],
  ["rinde", T.queEl + 0.2, "los cupones"],
  ["tiempo", T.menos + 0.2, "el sueldo de hoy"],
  ["mejor", T.vsMejor + 0.2, "el sueldo de hoy"],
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
  for (const s of [T.diez, T.sin, T.menos + 0.2, T.vsMejor + 0.2, T.leemos]) pon("tick-dato", s, 0.6);
  // la impresora: un golpecito por renglón mientras sale cada papel
  for (const [en, dur] of [[T.cifraPais - 0.1, 0.9], [T.alta + 0.2, 1.15], [T.baja + 0.15, 0.6], [T.patagonica - 0.15, 0.55], [T.caro + 0.2, 0.55], [T.sueldo - 0.1, 0.9], [T.queEl - 0.45, 0.9]]) for (let s = en; s < en + dur; s += 1 / 12) pon("tecla", s, 0.22);
  papel(T.menos - 0.15, 0.7);
  papel(T.vsMejor - 0.15, 0.7);
  NS.forEach((_, i) => pon("tecla", PINTA(i), 0.4));
  return e;
})();
const GOLPES = [{ en: T.cifraPais, fuerza: 0.5 }, { en: T.alta, fuerza: 0.6 }, { en: T.caro, fuerza: 0.4 }, { en: T.no, fuerza: 1.2 }, { en: T.menos, fuerza: 0.6 }, { en: T.vsMejor, fuerza: 0.6 }, { en: T.noSe, fuerza: 0.4 }];
export const DURACION_DOCENTES_RECIBO = cuadro(FIN);
export const marcasDocentesRecibo = { escenas: ESCENAS.map((e) => cuadro(e.desde)), cierre: cuadro(CIERRE) };

export const DocentesRecibo: React.FC = () => {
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
