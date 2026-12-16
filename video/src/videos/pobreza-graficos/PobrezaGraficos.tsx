// "La Argentina triplicó la cantidad de personas pobres en medio siglo" (guion y gráficos aprobados por el autor el 27 de diciembre de
// 2026, después de descartar las figuras de papel, el ascensor y los gráficos en 3D). Cuatro gráficos planos, un color por escena, la
// palabra que importa en la letra de molde gastada. Desde el 28 de diciembre de 2026 (pedido del autor), la portada es "TRIPLICÓ" tres
// veces, cada gráfico tiene su cámara y cada corte su transición de cine en lugar del papel rasgado. Van a 30 cuadros por segundo y no a 12 poses: un
// gráfico que se transforma a los saltos no se puede seguir.
// La voz manda: el texto lo escribe scripts/guion-voz-pobreza-graficos.mjs y cada movimiento cae en su palabra. Ninguna cifra a mano.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import vozFrases from "../../datos/pobreza-graficos-frases.json"; // node scripts/usar-voz.mjs pobreza-graficos grave
import guion from "../../datos/pobreza-graficos-voz.json";
import series from "../../datos/pobreza-region-series.json";
import { CierreSol, DATINA } from "../../estilo/datina";
import { cuadro, efectos, Filtros, Grano, Sonido } from "../collage/piezas";
import { armarVoz } from "../reels/afiche-reel";
import { Firma, Materiales, Pie, Rayones, TeLeemos, Titulo } from "../reels/escuela";
import { CREMA, Fondo } from "../salarios-collage/afiche";
import { ARGENTINA_X, Camara, camara, CERO_BARRAS, CLARO, Curvas, DENTRO_ARGENTINA, MapaBarras, Millones, type Paso, Portada, PUNTO_ARGENTINA, Sigue, va } from "./graficos";

const SOL = DATINA.sol;
const AZUL = "#1c558f";
const BORDO = "#7f1429";
const VERDE = "#12463a";
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- los datos, y que la pantalla diga lo mismo que la voz
const G = guion.pantalla;
const V = armarVoz(vozFrases, guion.frases, 0.15, 0.7, { portada: 0.45, entonces: 0.95, hoy: 0.85, poblacion: 0.9, reves: 0.5, region: 0.3, argentina: 0.45, cruce: 1.5, ocho: 1.1, uno: 1.35, comentarios: 0.4, leemos: 1.2 });
const { w, texto } = V;
const NUM: Record<number, string> = { 1: "uno", 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 8: "ocho", 9: "nueve", 10: "diez", 15: "quince" };
// la palabra de la voz para un número: si la frase deja de decirla, el video no se arma
const dicho = (id: string, n: number) => {
  const p = NUM[Math.round(n)];
  if (!p || !texto(id).includes(p)) throw new Error(`La frase "${id}" ya no dice ${Math.round(n)}: revisar la pantalla`);
  return p.toUpperCase();
};
const ENTONCES = dicho("entonces", G.pobres_1974_max);
const HOY = dicho("hoy", G.hoy);
const REGION_10 = Math.round(G.region_1980 / 10);
const ARG_10 = Math.round(G.argentina_1980 / 10);
dicho("region", REGION_10);
dicho("argentina", ARG_10);
const BAJAN = dicho("ocho", series.paises.filter((p) => p.hoy < p.antes).length);
const CRUCE = V.cifra("cruce", 1);
if (Number(CRUCE) !== series.cruce) throw new Error("El año del cruce no es el de la voz");

// ---------- cada escena: su fondo, su gráfico, su pie y sus títulos. Un título dura hasta que empieza el siguiente
type Renglon = React.ComponentProps<typeof Titulo>["renglones"][number];
// Cómo se entra a cada escena (video/estilo/03-transiciones.md): "atraviesa", la cámara se tira hacia adelante y sale del otro lado (T3).
// "arriba" y "lado", un barrido rápido con desenfoque de movimiento (T11). "color", el punto amarillo de la Argentina llena la pantalla y,
// al alejarse, es la Argentina en el mapa (T9)
type Cambio = "atraviesa" | "arriba" | "lado" | "color";
type EscenaG = { id: string; entra?: Cambio; camara?: Paso[]; desde: number; fondo: string; ver: (t: number) => React.ReactNode; titulos: Renglon[][]; pie?: { nota: string; fuente: string } };
const it = (en: number, txt: string, tam: number, color = CREMA): Renglon => ({ en, txt, tam, color });
const mol = (en: number, txt: string, tam: number, color = SOL): Renglon => ({ en, txt, tam, color, molde: true });
const A = 0.3; // la transición empieza antes de la primera palabra
const ZAMBULLE = 0.75; // y la del color, que es más larga, bastante antes
const CORTA = { atraviesa: 0.27, color: 0.55 };
const DURA_BARRIDO = 0.55;

const quince = w("hoy", "quince");
const hileras = [quince - 1.25, quince - 0.8, quince - 0.35];
const corre = w("cruce", "Después") - 0.15;
const acerca = w("cruce", CRUCE) + 0.05;
const viaja = w("ocho", "bajó") - 0.15;
const sube = w("uno", "la") - 0.1;
const vuelve = V.en.uno + V.dura("uno") + 0.35;
const mapa = V.en.ocho - ZAMBULLE;
const quieta = { k: 1, p: [0, 0], s: [0, 0] } as { k: number; p: [number, number]; s: [number, number] };
const ESCENAS: EscenaG[] = [
  {
    id: "portada",
    desde: 0,
    fondo: BORDO,
    ver: (t) => <Portada t={t} triplico={w("portada", "triplicó")} />,
    titulos: [],
  },
  {
    id: "millones",
    entra: "atraviesa",
    // de cerca la columna de 1974, retrocede para que entre la de hoy, se acerca a los quince y vuelve a mostrar todo
    camara: [
      { en: 0, dura: 0, k: 1.85, p: [76, 1462], s: [76, 1462] },
      { en: V.en.hoy - 0.75, dura: 0.95, ...quieta },
      { en: quince + 0.1, dura: 0.9, k: 1.24, p: [922, 1462], s: [922, 1462] },
      { en: V.en.poblacion - 0.2, dura: 0.9, ...quieta },
    ],
    desde: V.en.entonces - A,
    fondo: AZUL,
    ver: (t) => <Millones t={t} m={{ antes: V.en.entonces - 0.1, pobres: w("entonces", "cinco"), hoy: V.en.hoy - 0.55, hileras, habitantes: w("poblacion", "población"), doble: w("poblacion", "duplicarse") - 0.2 }} />,
    titulos: [
      [it(V.en.entonces, "En 1974 había, como mucho,", 68), mol(w("entonces", "cinco"), `${ENTONCES} MILLONES`, 190), it(w("entonces", "millones") + 0.1, "de personas pobres", 72)],
      [it(V.en.hoy, "Hoy son alrededor de", 78), mol(quince, `${HOY} MILLONES`, 190)],
      [it(V.en.poblacion, "Y en ese tiempo, la población", 66), mol(w("poblacion", "ni"), "NO SE DUPLICÓ", 170, CREMA)],
    ],
    pie: { nota: "Cada cuadrado, un millón de habitantes. 1974, estimado con la tasa del CEDLAS para el Gran Buenos Aires", fuente: "Datina, con datos del CEDLAS, el INDEC y la CEPAL" },
  },
  {
    id: "region",
    entra: "arriba",
    // pegada al punto de la región, y al nombrar a la Argentina retrocede: ahí se ve cuánto más abajo estaba
    camara: [
      { en: 0, dura: 0, k: 1.45, p: [138, 829], s: [270, 1000] },
      { en: V.en.argentina - 0.15, dura: 1.15, ...quieta },
    ],
    desde: V.en.reves - A,
    fondo: VERDE,
    ver: (t) => (
      <Curvas
        t={t}
        m={{
          ejes: V.en.reves - A,
          region: [w("reves", "resto"), w("region", NUM[REGION_10]), w("cruce", "estamos")],
          argentina: [w("argentina", "la"), w("argentina", NUM[ARG_10]), w("cruce", "por")],
          corre,
          dura: acerca - corre - 0.1,
          acerca,
        }}
      />
    ),
    titulos: [
      [it(V.en.reves, "El resto de América Latina", 72), mol(w("reves", "hizo"), "HIZO EL CAMINO AL REVÉS", 160, CLARO)],
      [it(V.en.region, "En 1980 eran pobres", 78), mol(w("region", NUM[REGION_10]), `${REGION_10} DE CADA 10`, 190, CLARO)],
      [it(V.en.argentina, "En la Argentina, apenas", 78), mol(w("argentina", NUM[ARG_10]), `${ARG_10} DE CADA 10`, 190)],
      [it(V.en.cruce, "Después las curvas", 78), mol(w("cruce", "cruzaron"), "SE CRUZARON", 190, CREMA), it(w("cruce", CRUCE), `y desde ${CRUCE} estamos por encima`, 57)],
    ],
    pie: { nota: "Personas pobres de cada 100. De 1980 a 2000, dos momentos y otra línea de pobreza (con puntos). Argentina, desde 2000: población urbana", fuente: "CEPAL" },
  },
  {
    id: "paises",
    entra: "color",
    // sale de adentro de la Argentina, se aleja hasta ver Sudamérica, se acerca a la única que subió y vuelve a mostrar a las nueve
    camara: [
      { en: 0, dura: 0, k: 30, p: DENTRO_ARGENTINA, s: [540, 960] },
      { en: mapa + CORTA.color, dura: 1.35, ...quieta, e: Easing.bezier(0.3, 0, 0.1, 1) },
      { en: V.en.uno + 0.1, dura: 1.1, k: 1.4, p: [ARGENTINA_X, CERO_BARRAS], s: [858, 928] },
      { en: vuelve, dura: 1, ...quieta },
    ],
    desde: mapa,
    fondo: AZUL,
    ver: (t) => <MapaBarras t={t} fondo={AZUL} m={{ aparece: mapa - 2, viaja, caen: viaja + 1.6, sube, vuelve }} />,
    titulos: [
      [it(V.en.ocho + 0.6, "Desde 2011, la pobreza", 72), mol(w("ocho", "bajó"), `BAJÓ EN ${BAJAN} PAÍSES`, 175, CLARO)],
      [it(V.en.uno, "Subió en uno solo:", 78), mol(w("uno", "Argentina"), "LA ARGENTINA", 190)],
    ],
    pie: { nota: "Personas pobres de cada 100, cuántas más o menos que en 2011. Chile, 2024. Argentina, urbana. Venezuela, sin datos recientes", fuente: "CEPAL" },
  },
  {
    id: "pregunta",
    entra: "lado",
    camara: [
      { en: 0, dura: 0, k: 1.4, p: [82, 1290], s: [82, 1330] },
      { en: V.en.comentarios + 0.1, dura: w("comentarios", "bajarla") - V.en.comentarios - 0.1, ...quieta },
    ],
    desde: V.en.comentarios - A,
    fondo: BORDO,
    ver: (t) => (
      <>
        <Sigue t={t} desde={V.en.comentarios} dura={w("comentarios", "bajarla") - V.en.comentarios} />
        <TeLeemos t={t} en={V.en.leemos + 0.1} y={1310} />
      </>
    ),
    titulos: [[it(V.en.comentarios, "¿Qué creés que hace falta", 72), mol(w("comentarios", "volver"), "PARA VOLVER", 190, CREMA), mol(w("comentarios", "bajarla"), "A BAJARLA?", 190)]],
  },
];
const CIERRE = V.en.datina - 0.1;
const hastaDe = (i: number) => (i + 1 < ESCENAS.length ? ESCENAS[i + 1].desde : CIERRE + 0.4);
// cada rótulo, entero a la vista 1,2 s antes de que se vaya (0,25 s tarda en clavarse)
const cortos = ESCENAS.flatMap((e, i) =>
  e.titulos.flatMap((r, j) => {
    const hasta = j + 1 < e.titulos.length ? e.titulos[j + 1][0].en : hastaDe(i);
    return r.filter((x) => hasta - Math.max(0, x.en) - 0.25 < 1.2 - 1e-6).map((x) => `"${x.txt}" se ve ${(hasta - x.en - 0.25).toFixed(2)} s`);
  }),
);
if (cortos.length) throw new Error(cortos.join(". "));

const Escena: React.FC<{ e: EscenaG; t: number }> = ({ e, t }) => {
  const j = e.titulos.reduce((k, r, n) => (t >= r[0].en ? n : k), 0);
  return (
    <>
      <Fondo color={e.fondo} />
      <Camara.Provider value={e.camara ? camara(t, e.camara) : { k: 1, x: 0, y: 0 }}>
        {/* el gráfico se desvanece antes del pie: con la cámara cerca, lo que sobra no lo pisa */}
        <AbsoluteFill style={e.pie && !(e.entra === "color" && t < e.desde + 1.75) ? { maskImage: "linear-gradient(180deg, #000 1476px, transparent 1488px)" } : undefined}>{e.ver(t)}</AbsoluteFill>
      </Camara.Provider>
      {e.titulos.length ? <Titulo key={j} t={t} y={290} renglones={e.titulos[j]} /> : null}
      {e.pie ? (
        <AbsoluteFill style={{ opacity: e.entra === "color" ? va(t, e.desde + 1.6, 0.35) : 1 }}>
          <Pie {...e.pie} />
        </AbsoluteFill>
      ) : null}
      {/* la firma viaja con su escena: fija, se pisaba con los títulos en los barridos */}
      <AbsoluteFill style={{ opacity: e.entra === "color" ? va(t, e.desde + 1.1, 0.35) : 1 }}>
        <Firma t={t} color={CREMA} />
      </AbsoluteFill>
    </>
  );
};

// ---------- el sonido: cada golpe suena cuando se ve
const EFECTOS = (() => {
  const { e, pon } = efectos();
  ESCENAS.slice(1).forEach((s) => pon("whoosh-camara", s.desde, 0.5));
  [0, 1, 2].forEach((i) => pon("caja-golpe", w("portada", "triplicó") + i * 0.17, 0.3 + i * 0.1));
  pon("caja-golpe", mapa + 0.45, 0.35);
  ESCENAS.slice(1).forEach((s) => s.titulos.flat().forEach((r) => r.molde && pon("caja-golpe", r.en, 0.36)));
  hileras.forEach((h, i) => pon("caja-golpe", h + 0.62, 0.4 + i * 0.12));
  pon("whoosh-camara", V.en.hoy - 0.7, 0.25);
  for (const s of [w("region", NUM[REGION_10]), w("argentina", NUM[ARG_10]), w("cruce", "estamos"), w("cruce", "por")]) pon("caja-dato", s, 0.35);
  for (const s of [V.en.argentina - 0.1, corre, acerca, viaja, V.en.uno + 0.1, vuelve]) pon("whoosh-camara", s, 0.28);
  pon("caja-dato", acerca + 1.15, 0.35);
  for (let i = 0; i < 8; i++) pon("tick-dato", viaja + 1.6 + i * 0.07 + 0.35, 0.35);
  pon("caja-campana", sube + 0.15, 0.4);
  pon("tick-dato", V.en.leemos + 0.2, 0.6);
  return e;
})();
export const DURACION_POBREZA_GRAFICOS = cuadro(V.finVoz + 1.9);
export const marcasPobrezaGraficos = { escenas: ESCENAS.map((e) => cuadro(e.desde)), cierre: cuadro(CIERRE) };

export const PobrezaGraficos: React.FC = () => {
  const s = useCurrentFrame() / 30;
  const i = ESCENAS.reduce((k, e, j) => (s >= e.desde ? j : k), 0);
  const d = s - ESCENAS[i].desde;
  // la cámara se acerca despacio durante toda la escena. En el cambio, `extra` la empuja o la barre
  const plano = (j: number, extra: { mueve?: string; borra?: string } = {}) => (
    <AbsoluteFill style={{ transform: extra.mueve, transformOrigin: "540px 1050px", filter: extra.borra }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(s, [ESCENAS[j].desde, hastaDe(j)], [1, 1.018], tope)})`, transformOrigin: "50% 45%" }}>
        <Escena e={ESCENAS[j]} t={s} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
  const cambio = () => {
    const { entra } = ESCENAS[i];
    if (entra === "atraviesa" && d < CORTA.atraviesa) {
      const q = va(d, 0, CORTA.atraviesa, Easing.in(Easing.cubic));
      return plano(i - 1, { mueve: `scale(${2.6 ** q})`, borra: q > 0.05 ? `blur(${9 * q}px)` : undefined });
    }
    if (entra === "atraviesa" && d < CORTA.atraviesa + 0.7) {
      const q = 1 - va(d, CORTA.atraviesa, 0.7, Easing.out(Easing.exp));
      return plano(i, { mueve: `scale(${1.6 ** q})`, borra: q > 0.05 ? `blur(${8 * q}px)` : undefined });
    }
    if (entra === "color" && d < CORTA.color) {
      const q = va(d, 0, CORTA.color, Easing.in(Easing.cubic));
      const [x, y] = PUNTO_ARGENTINA;
      return (
        <>
          <AbsoluteFill style={{ transform: `translate(${(540 - x) * q}px, ${(960 - y) * q}px) scale(${5 ** q})`, transformOrigin: `${x}px ${y}px` }}>{plano(i - 1)}</AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <circle cx={x + (540 - x) * q} cy={y + (960 - y) * q} r={20 * (1160 / 20) ** q} fill={SOL} opacity={va(d, 0, 0.1)} />
          </svg>
        </>
      );
    }
    if ((entra === "arriba" || entra === "lado") && d < DURA_BARRIDO) {
      const curva = Easing.bezier(0.6, 0, 0.12, 1);
      const p = (x: number) => va(x, 0, DURA_BARRIDO, curva);
      const largo = entra === "arriba" ? 1920 : 1080;
      const corre = (n: number) => (entra === "arriba" ? `translate(0px, ${n}px)` : `translate(${n}px, 0px)`);
      // el desenfoque sale de lo que se corre en un cuadro, como el de una cámara
      const estela = ((p(d + 1 / 60) - p(d - 1 / 60)) * largo) / 7;
      return (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id="barrido" x="0" y="0" width="100%" height="100%">
              <feGaussianBlur stdDeviation={entra === "arriba" ? `0 ${estela.toFixed(2)}` : `${estela.toFixed(2)} 0`} />
            </filter>
          </svg>
          <AbsoluteFill style={{ filter: estela > 0.5 ? "url(#barrido)" : undefined }}>
            {plano(i - 1, { mueve: corre(-p(d) * largo) })}
            {plano(i, { mueve: corre((1 - p(d)) * largo) })}
          </AbsoluteFill>
        </>
      );
    }
    return plano(i);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#15171b", overflow: "hidden" }}>
      <Filtros />
      <Materiales />
      {s < CIERRE + 1.6 ? (
        <>
          {cambio()}
          <AbsoluteFill style={{ opacity: 0.5 }}>
            <Rayones />
          </AbsoluteFill>
        </>
      ) : null}
      <Sequence from={cuadro(CIERRE)} layout="none">
        <CierreSol sinDireccion />
      </Sequence>
      <Grano />
      <Sonido voz={vozFrases} en={V.en} efectos={EFECTOS} musica={{ archivo: "sonidos/musica-tango-de-manzana.wav", desde: 0.4 }} himno={V.en.datina - 1.5} cierre={V.en.datina + 0.5} />
    </AbsoluteFill>
  );
};
