// Reel del peso del voto, cuarta versión (20 de diciembre de 2026): el mismo guion y la misma voz de ReelVoto.tsx, con la visual
// de los afiches de comercio exterior. El autor pidió "que mejoremos un poco todo [...] con la calidad y profesionalismo" de los
// últimos reels: cartón, papel rasgado, sobres y letra gastada en lugar de dibujos planos. Dirección visual: DIRECCION.md.
//
// Lo que se conserva de las versiones que ya vio: la urna, las siluetas que se llenan de gente naranja (una figura cada mil
// habitantes por diputado) y los colores (celeste, Buenos Aires, y amarillo, Tierra del Fuego).
// Lo que cambia, además del material: en pantalla van solo las palabras que dice la voz (regla del 20/12/2026), salvo el rótulo
// de la población y una aclaración chica, y Tierra del Fuego ya no espera con un "?": la cuenta arranca y se frena.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { IdMusica } from "../../estilo/musicas";
import datos from "../../datos/voto-incognita.json";
import guion from "../../datos/voto-incognita-voz.json";
import tiempos from "../../datos/voto-incognita-40s-grave-palabras-final.json";
import type { Marcas } from "../natalidad40/Natalidad40";
import type { VozEditada } from "../natalidad40/tiempos";
import { camara, dato, tic } from "../comercio/piezas";
import { Afiche, Cae, Capa, CREMA, Cursiva, Escena, Etiqueta, Firma, Fuente, Lienzo, mono, Recorte, Reloj, saira, textura, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";
import { type Efecto, enOrden, tiemposDeVoz } from "../otros-datos/voz";
import { CierreReel, duracionReel, entre, REEL, SonidoReel } from "../pbi-reels/sistema";
import { Asoma, Cartel, CRUZA, Gente, LuzGente, PorLaRanura, posado, Rasgado, RasgadoDerecha, Rotulo, SALE, Sobre, Textura, Urna, URNA } from "./papeles";
import { PAIS, poblar, SILUETA } from "./siluetas";

const VOZ: { archivo: string | null; palabras: VozEditada } = { archivo: "voz/voto-incognita-40s-grave-final.wav", palabras: tiempos as VozEditada };

// ─── Las cifras ─────────────────────────────────────────────────────────────────────────────────────────────────
const { mayor: MAYOR, menor: MENOR, piso: PISO } = datos;
const mil = (v: number) => Math.round(v / 1000);
const N_MAYOR = mil(MAYOR.hab);
const N_MENOR = mil(MENOR.hab);
const N_TOTAL = mil(MENOR.poblacion);
const VOTOS = Math.floor(Math.min(datos.veces, datos.vecesElectores)); // los que pesan menos que uno fueguino
const fraseDe = (id: string) => {
  const fr = guion.frases.find((x) => x.id === id);
  if (!fr) throw new Error(`No está la frase ${id} en el guion`);
  return fr.texto;
};
if (
  !fraseDe("mayor").includes(`a ${N_MAYOR} mil`) ||
  !fraseDe("respuesta").includes(`${N_MENOR} mil`) ||
  VOTOS !== 6 ||
  !fraseDe("significa").includes("más que seis bonaerenses") ||
  !fraseDe("causa").startsWith(`Pero tiene ${PISO},`) ||
  !fraseDe("tocaria").includes("un solo diputado") ||
  datos.menorPorPoblacion !== 1 ||
  MENOR.bancas !== PISO ||
  guion.titulo !== "¿Un voto vale lo mismo en toda la Argentina?"
)
  throw new Error("La voz del reel del voto dice otra cosa que los datos: node scripts/guion-voz-voto-incognita.mjs");

// ─── Los momentos ───────────────────────────────────────────────────────────────────────────────────────────────
const { cue } = tiemposDeVoz(guion.frases, VOZ.palabras, "guiones/voto-incognita-voz.md");
const M = {
  fijate: cue("medida", "Fijate"),
  habitantes: cue("medida", "habitantes"),
  representa: cue("medida", "representa"),
  diputado: cue("medida", "un"),
  nacional: cue("medida", "nacional"),
  el: cue("mayor", "El"),
  buenos: cue("mayor", "Buenos"),
  cifraMayor: cue("mayor", String(N_MAYOR)),
  y: cue("falta", "Y"),
  tierra: cue("falta", "Tierra"),
  cifraMenor: cue("respuesta", String(N_MENOR)),
  entonces: cue("significa", "Entonces"),
  para: cue("significa", "para"),
  voto: cue("significa", "un"),
  pesa: cue("significa", "pesa"),
  seis: cue("significa", "seis"),
  porque: cue("porque", "Por"),
  poblacion: cue("tocaria", "Por"),
  tocaria: cue("tocaria", "le"),
  solo: cue("tocaria", "solo"),
  pero: cue("causa", "Pero"),
  piso: cue("causa", String(PISO)),
  minimo: cue("causa", "mínimo"),
  todas: cue("causa", "todas"),
  vos: cue("comentarios", "Vos"),
  regla: cue("comentarios", "regla"),
  cambiarias: cue("comentarios", "cambiarías"),
  leemos: cue("leemos", "Te"),
  datina: cue("datina", "Datina"),
};
enOrden(Object.values(M));
const C = { medida: M.fijate - 9, mayor: M.el - 6, junta: M.y - 5, peso: M.entonces - 6, ley: M.porque - 6, cierre: M.vos - 8 };
const CAE_VOTO = 4; // cuadros entre un sobre y el siguiente
const ULTIMO_VOTO = M.seis + (VOTOS - 1) * CAE_VOTO + 8;
// Cada rótulo, desde que terminó de entrar hasta que se va
const SE_VE: [string, number, number][] = [
  ["El cartel del diputado", M.diputado + 8, C.mayor],
  ["Buenos Aires llena", M.cifraMayor + 12, C.junta],
  ["Tierra del Fuego llena", M.cifraMenor + 6, C.peso],
  ["Los seis bonaerenses", ULTIMO_VOTO, C.ley],
  ["Un solo diputado", M.solo + 8, M.pero - 2],
  ["El mínimo de la ley", M.todas + 10, C.cierre],
];
for (const [nombre, desde, hasta] of SE_VE) if (hasta - desde < 36) throw new Error(`${nombre}: no se ve entero 1,2 s antes de irse (${hasta - desde} cuadros)`);
export const DURACION_REEL_VOTO_AFICHES = duracionReel(VOZ.palabras, M.datina);
export const marcasReelVotoAfiches: Marcas = {
  escenas: [0, C.medida, M.diputado, C.mayor, M.cifraMayor, C.junta, M.tierra, M.cifraMenor, C.peso, M.seis, C.ley, M.solo, M.piso, C.cierre],
  cierre: M.datina,
};

// ─── El fondo ───────────────────────────────────────────────────────────────────────────────────────────────────
const AZUL = REEL.azul;
const CELESTE = "#4fa9de"; // el de los afiches: el del sitio se lava con la textura encima
const SOL = REEL.sol;
const Fondo: React.FC<{ color: string; firma: string; fuente?: boolean; sinSol?: boolean; children: React.ReactNode }> = ({ color, firma, fuente, sinSol, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.22} />
    {fuente ? <Fuente texto={datos.fuente} color={TINTA} /> : null}
    <Firma color={firma} sinSol={sinSol} />
  </AbsoluteFill>
);
const Nota: React.FC<{ x: number; y: number; t?: number; color?: string; children: React.ReactNode }> = ({ x, y, t = 30, color = TINTA, children }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: mono, fontWeight: 700, fontSize: t, lineHeight: 1.15, letterSpacing: "-0.03em", color, whiteSpace: "nowrap" }}>{children}</div>
);

// ─── 1. La portada: los sobres entran en la urna, y la cámara con ellos ─────────────────────────────────────────
const RITMO = 19; // un sobre cada tantos cuadros
const CAEN = ["14", "94", "50", "06", "66", "82", "62", "18", "90"];
const BOCA = { x: 488, y: 1192 }; // el centro de la ranura, en el cuadro
const ANCHO_URNA = 600;
const SOBRE = { w: 214, h: 140 };
// Las puntas de la ranura desde su centro. La escena que sigue asoma por ahí y crece con la cámara
const RANURA = URNA.ranura(ANCHO_URNA);
const Portada: React.FC = () => {
  const f = useF() ?? 0;
  const entra = interpolate(f, [C.medida, C.medida + 13], [0, 1], { ...tope, easing: Easing.bezier(0.5, 0, 0.75, 0) }); // la cámara cae en la ranura: es caída, no interfaz
  const p = posado(f);
  const acusa = CAEN.reduce((t, _, i) => {
    const d = p - i * RITMO;
    return d >= 0 && d < 8 ? t + Math.sin((d / 8) * Math.PI) * 9 : t;
  }, 0);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + entra * 9})`, transformOrigin: `${BOCA.x}px ${BOCA.y}px` }}>
      <Fondo color={AZUL} firma={CREMA}>
        <Lienzo>
          <Cursiva x={60} y={398} t={128} color={CREMA}>¿Un voto</Cursiva>
          <Afiche x={62} y={634} t={292} ancho={846} color={SOL}>VALE LO MISMO</Afiche>
          <Cursiva x={60} y={736} t={100} color={CREMA}>en toda la</Cursiva>
          <Afiche x={62} y={958} t={272} ancho={846} color={CREMA}>ARGENTINA?</Afiche>
        </Lienzo>
        <Urna x={BOCA.x} y={BOCA.y} ancho={ANCHO_URNA} baja={acusa} impresa={PAIS}>
          {CAEN.map((codigo, i) => {
            const llega = i * RITMO; // el cuadro en que terminó de entrar
            if (p < llega - 34 || p > llega + 3 || llega > C.medida) return null; // cuando la cámara entra, no queda ninguno en el aire
            const vuela = interpolate(p, [llega - 34, llega - 11], [0, 1], { ...tope, easing: SALE });
            const cae = interpolate(p, [llega - 11, llega], [0, 1], { ...tope, easing: Easing.in(Easing.quad) });
            const lado = i % 2 ? -1 : 1;
            return (
              <PorLaRanura key={codigo} ancho={ANCHO_URNA} corta={cae > 0}>
                <div style={{ position: "absolute", left: 700 - SOBRE.w / 2, top: 700 - 16 - SOBRE.h, width: SOBRE.w, height: SOBRE.h, transform: `translate(${lado * 860 * (1 - vuela)}px, ${-60 * (1 - vuela) + cae * (SOBRE.h + 44)}px) rotate(${lado * 24 * (1 - vuela)}deg) skewY(${URNA.giro * vuela}deg)` }}>
                  <Sobre w={SOBRE.w} h={SOBRE.h} sello={SILUETA[codigo]} medida={80} tinta={AZUL} />
                </div>
              </PorLaRanura>
            );
          })}
        </Urna>
      </Fondo>
    </AbsoluteFill>
  );
};

// ─── 2. Qué se cuenta: una multitud levanta un cartel ───────────────────────────────────────────────────────────
const FILAS = [
  { n: 11, y: 1300, ancho: 112 },
  { n: 10, y: 1385, ancho: 126 },
  { n: 9, y: 1482, ancho: 142 },
  { n: 8, y: 1594, ancho: 162 },
  { n: 7, y: 1726, ancho: 186 },
  { n: 6, y: 1880, ancho: 214 },
  { n: 6, y: 2020, ancho: 226 },
];
const Medida: React.FC = () => {
  const f = useF() ?? 0;
  const llega = (desde: number, dura = 12) => tramo(f, desde, dura, SALE);
  return (
    <Fondo color={CELESTE} firma={TINTA}>
      <Asoma en={M.fijate - 2}><Lienzo><Cursiva x={60} y={362} t={98} color={TINTA}>Fijate a cuántos</Cursiva></Lienzo></Asoma>
      <Cae en={M.habitantes - 5} centro="45% 27%"><Lienzo><Afiche x={62} y={590} t={272} ancho={846} color={CREMA}>HABITANTES</Afiche></Lienzo></Cae>
      <Asoma en={M.representa - 3}><Lienzo><Cursiva x={60} y={694} t={98} color={TINTA}>representa</Cursiva></Lienzo></Asoma>
      <AbsoluteFill style={{ transform: `translateY(${(1 - llega(M.diputado - 5, 13)) * 1250}px) rotate(${1.1 * Math.sin(posado(f) * 0.12)}deg)`, transformOrigin: "45% 80%" }}>
        <Cartel x={487} y={1080} w={720} h={330} palo={420} giro={-2.4}>
          <svg viewBox="0 0 720 330" width={720} height={330}>
            <text x={360} y={212} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={228} textLength={640} lengthAdjust="spacingAndGlyphs" fill={TINTA}>UN DIPUTADO</text>
          </svg>
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 48, letterSpacing: "0.22em", color: AZUL, opacity: tramo(f, M.nacional - 3, 6) }}>NACIONAL</div>
        </Cartel>
      </AbsoluteFill>
      <Lienzo>
        <LuzGente />
        {FILAS.flatMap((fila, r) =>
          Array.from({ length: fila.n }, (_, i) => {
            const k = llega(C.medida + 5 + (FILAS.length - 1 - r) * 2.5 + ((i * 5) % 4) * 1.2, 15); // primero la de adelante: las otras asoman por atrás
            const x = ((i + 0.5 + (r % 2 ? 0.22 : -0.18)) * 1080) / fila.n;
            const salta = 7 * Math.sin(posado(f) * 0.16 + i * 1.7 + r);
            return <Gente key={`${r}-${i}`} x={x} y={fila.y + (1 - k) * (560 + r * 60) + salta} ancho={fila.ancho} semilla={r * 20 + i} filo={0.075} />;
          }),
        )}
      </Lienzo>
    </Fondo>
  );
};

// ─── 3. Las dos provincias: la gente de cada diputado ───────────────────────────────────────────────────────────
const PROV = { mayor: poblar(MAYOR.codigo, N_MAYOR), menor: poblar(MENOR.codigo, N_MENOR) };
const SOLA = { celda: 22.5, x: 487 - (PROV.mayor.w * 22.5) / 2, y: 880 };
const JUNTAS = { celda: 20, x: 72, y: 330, xMenor: 78, yMenor: 1012 };
const LINEA = 965; // donde empieza el amarillo
if (SOLA.y + PROV.mayor.h * SOLA.celda > 1545) throw new Error("La silueta de Buenos Aires no entra en el cuadro");
if (JUNTAS.y + PROV.mayor.h * JUNTAS.celda > LINEA - 15) throw new Error("La silueta de Buenos Aires pisa el amarillo");
if (JUNTAS.yMenor + PROV.menor.h * JUNTAS.celda > 1545) throw new Error("La silueta de Tierra del Fuego no entra en el cuadro");
const Provincia: React.FC<{ de: keyof typeof PROV; x: number; y: number; celda: number; cuantas: number }> = ({ de, x, y, celda, cuantas }) => (
  <>
    <Recorte d={PROV[de].d} relleno={TINTA} x={x} y={y} escala={celda} borde={15} />
    <g transform={`translate(${x} ${y})`}>
      {PROV[de].lugares.map(([px, py], i) => (
        <Gente key={i} x={px * celda} y={py * celda} ancho={0.87 * celda} semilla={i} k={SALE(Math.min(1, Math.max(0, (cuantas - i) / 7)))} />
      ))}
    </g>
  </>
);
const cuenta = (llenas: number, total: number) => Math.min(total, Math.max(1, Math.round(llenas - 3.5)));
const Provincias: React.FC = () => {
  const f = useF() ?? 0;
  const j = tramo(f, C.junta, 16, CRUZA); // Buenos Aires se corre y el amarillo sube
  const suave = Easing.inOut(Easing.quad);
  const llenaMayor = interpolate(f, [M.el, M.cifraMayor + 10], [0, N_MAYOR + 7], { ...tope, easing: suave });
  // La cuenta de Tierra del Fuego arranca con su nombre, durante el silencio de la voz, y se frena con la cifra
  const llenaMenor = interpolate(f, [M.tierra + 12, M.cifraMenor + 3], [0, N_MENOR + 7], { ...tope, easing: suave });
  const sube = (1 - tramo(f, C.junta + 1, 16, SALE)) * 1000;
  const frena = interpolate(posado(f), [M.cifraMenor, M.cifraMenor + 10], [1, 0], { ...tope, easing: SALE }); // el golpe en la cifra
  const golpeMayor = interpolate(posado(f), [M.cifraMayor + 8, M.cifraMayor + 18], [1, 0], { ...tope, easing: SALE });
  return (
    <Fondo color={CELESTE} firma={TINTA} fuente>
      {/* el nombre y la cifra de Buenos Aires: los mismos, primero en grande y después al lado de su silueta */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${entre(0, 466, j)}px, ${entre(0, 290, j)}px) scale(${entre(1, 0.485, j)})` }}>
        <Asoma en={M.el - 3}><Lienzo><Cursiva x={60} y={360} t={96} color={TINTA}>Provincia de</Cursiva></Lienzo></Asoma>
        <Cae en={M.buenos - 5} centro="45% 25%"><Lienzo><Afiche x={62} y={532} t={204} ancho={846} color={TINTA}>BUENOS AIRES</Afiche></Lienzo></Cae>
        {f >= M.el + 6 ? (
          <AbsoluteFill style={{ transform: `scale(${1 + 0.09 * (f >= M.cifraMayor + 8 ? golpeMayor : 0)})`, transformOrigin: "40% 40%" }}>
            <Lienzo><Afiche x={62} y={782} t={300} ancho={586} color={CREMA}>{cuenta(llenaMayor, N_MAYOR)} MIL</Afiche></Lienzo>
          </AbsoluteFill>
        ) : null}
        <AbsoluteFill style={{ opacity: 1 - tramo(f, C.junta, 5) }}><Asoma en={M.el + 4}><Nota x={664} y={672} t={33}>habitantes<br />por diputado<br />nacional</Nota></Asoma></AbsoluteFill>
      </div>
      <Asoma en={C.junta + 9}><Nota x={496} y={690} t={31}>habitantes por diputado</Nota></Asoma>
      <Asoma en={M.el + 12}>
        <Rotulo x={entre(622, 498, j)} y={entre(1432, 792, j)} t={42} fondo={TINTA} color={CREMA}>
          <svg width={34} height={44} viewBox="-0.55 -1.28 1.1 1.32"><Gente x={0} y={0} ancho={0.95} semilla={3} /></svg>
          mil personas
        </Rotulo>
      </Asoma>
      <Cae en={C.mayor + 3} desde="abajo" giro={4}>
        <Lienzo><Provincia de="mayor" x={entre(SOLA.x, JUNTAS.x, j)} y={entre(SOLA.y, JUNTAS.y, j)} celda={entre(SOLA.celda, JUNTAS.celda, j)} cuantas={llenaMayor} /></Lienzo>
      </Cae>
      {f >= C.junta ? (
        <AbsoluteFill style={{ transform: `translateY(${sube}px)` }}>
          <Rasgado borde={LINEA} tapa="abajo" color={SOL} semilla="linea" />
          <Lienzo><Provincia de="menor" x={JUNTAS.xMenor} y={JUNTAS.yMenor} celda={JUNTAS.celda} cuantas={llenaMenor} /></Lienzo>
          {/* el nombre viene impreso en la hoja: si cae aparte, pisa las Malvinas mientras la hoja sube */}
          <Lienzo><Afiche x={450} y={1322} t={104} ancho={458} color={TINTA} gastada={false}>TIERRA DEL FUEGO</Afiche></Lienzo>
          {PROV.menor.malvinas ? <div style={{ position: "absolute", left: JUNTAS.xMenor + PROV.menor.malvinas[0] * JUNTAS.celda - 150, top: JUNTAS.yMenor + PROV.menor.malvinas[1] * JUNTAS.celda + 14, width: 300, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 24, letterSpacing: "-0.03em", color: TINTA }}>Islas Malvinas</div> : null}
        </AbsoluteFill>
      ) : null}
      {f >= M.tierra + 14 ? (
        <>
          <AbsoluteFill style={{ transform: `scale(${1 + 0.14 * (f >= M.cifraMenor ? frena : 0)})`, transformOrigin: "62% 74%" }}>
            <Lienzo><Afiche x={450} y={1496} t={214} ancho={cuenta(llenaMenor, N_MENOR) < 10 ? 380 : 458} color={AZUL}>{cuenta(llenaMenor, N_MENOR)} MIL</Afiche></Lienzo>
          </AbsoluteFill>
          <Asoma en={M.tierra + 14}><Nota x={452} y={1510} t={31}>habitantes por diputado</Nota></Asoma>
        </>
      ) : null}
      {/* la fuente va encima del amarillo cuando sube */}
      {j > 0.5 ? <Fuente texto={datos.fuente} color={TINTA} /> : null}
    </Fondo>
  );
};

// ─── 4. Cuánto pesa: un sobre contra seis ───────────────────────────────────────────────────────────────────────
// Los sobres tienen el mismo ancho, así que el alto es el peso: los bonaerenses miden uno y el fueguino, la división de las dos
// cifras anteriores. Con los electores de 2025 también da más de seis
const PESO = { alto: 97, ancho: 284, piso: 1424, xMenor: 268, xMayor: 704, banda: 700 };
if (PESO.piso - datos.veces * PESO.alto < PESO.banda + 30) throw new Error("El sobre fueguino pisa el título");
const Peso: React.FC = () => {
  const f = useF() ?? 0;
  const altoMenor = datos.veces * PESO.alto;
  const cae = (desde: number, dura = 10) => interpolate(posado(f), [desde, desde + dura], [0, 1], { ...tope, easing: SALE });
  const uno = cae(M.entonces + 1, 12);
  const raya = tramo(f, ULTIMO_VOTO - 2, 10, CRUZA);
  const nivel = PESO.piso - VOTOS * PESO.alto;
  const tiembla = Array.from({ length: VOTOS }, (_, i) => posado(f) - (M.seis + i * CAE_VOTO + 6)).reduce((t, d) => (d >= 0 && d < 6 ? t + Math.sin((d / 6) * Math.PI) * 4 : t), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: SOL }}>
      <Capa src={textura("papel.png")} modo="multiply" />
      <RasgadoDerecha borde={490} color={CELESTE} semilla="medio" />
      {/* el estante de cartón */}
      <div style={{ position: "absolute", left: 0, right: 0, top: PESO.piso + tiembla, height: 116, boxShadow: "0 16px 22px rgba(0,0,0,.4)", overflow: "hidden" }}>
        <Textura de="kraft.jpg" y={300} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 5px 0 #e9c58f, inset 0 -8px 18px rgba(70,38,8,.45)" }} />
      </div>
      {uno > 0 ? (
        <div style={{ position: "absolute", left: PESO.xMenor - PESO.ancho / 2, top: PESO.piso - altoMenor + tiembla * 0.4, width: PESO.ancho, height: altoMenor, transform: `translateY(${-(1 - uno) * 900}px)`, opacity: Math.min(1, uno * 5), filter: "drop-shadow(0 8px 9px rgba(0,0,0,.42))" }}>
          <Sobre w={PESO.ancho} h={altoMenor} sello={SILUETA[MENOR.codigo]} medida={206} selloY={0.5} tinta={AZUL} />
        </div>
      ) : null}
      {Array.from({ length: VOTOS }, (_, i) => {
        const k = cae(M.seis + i * CAE_VOTO);
        return k > 0 ? (
          <div key={i} style={{ position: "absolute", left: PESO.xMayor - PESO.ancho / 2, top: PESO.piso - (i + 1) * PESO.alto + tiembla, width: PESO.ancho, height: PESO.alto, transform: `translate(${[0, 5, -4, 3, -6, 2][i]}px, ${-(1 - k) * 700}px) rotate(${(1 - k) * (i % 2 ? 9 : -9)}deg)`, opacity: Math.min(1, k * 5), filter: "drop-shadow(0 6px 5px rgba(0,0,0,.42))" }}>
            <Sobre w={PESO.ancho} h={PESO.alto - 3} sello={SILUETA[MAYOR.codigo]} medida={50} selloY={0.68} tinta={AZUL} />
          </div>
        ) : null;
      })}
      {/* el papel azul va encima: los sobres salen de abajo de él */}
      <Rasgado borde={PESO.banda} tapa="arriba" color={AZUL} semilla="peso" />
      {/* hasta dónde llegan los seis: lo que sobra es lo que pesa de más */}
      <Lienzo><line x1={PESO.xMayor - 150} x2={entre(PESO.xMayor - 150, PESO.xMenor - 160, raya)} y1={nivel} y2={nivel} stroke={TINTA} strokeWidth={6} strokeDasharray="16 13" opacity={raya > 0 ? 1 : 0} /></Lienzo>
      <Cae en={M.voto + 6} centro="25% 77%"><Rotulo x={PESO.xMenor} y={PESO.piso + 24} t={50} centrado giro={-1.5}>1 voto fueguino</Rotulo></Cae>
      <Cae en={M.seis + 6} centro="65% 77%"><Rotulo x={PESO.xMayor} y={PESO.piso + 24} t={50} centrado giro={1.2}>{VOTOS} votos bonaerenses</Rotulo></Cae>
      <Asoma en={M.para - 3}><Lienzo><Cursiva x={60} y={342} t={84} color={CREMA}>Para elegir diputados,</Cursiva></Lienzo></Asoma>
      <Asoma en={M.voto - 2}><Lienzo><Cursiva x={60} y={426} t={84} color={SOL}>un voto fueguino</Cursiva></Lienzo></Asoma>
      <Cae en={M.pesa - 4} centro="45% 28%"><Lienzo><Afiche x={62} y={598} t={180} ancho={846} color={CREMA}>PESA MÁS</Afiche></Lienzo></Cae>
      <Asoma en={M.seis - 5}><Lienzo><Cursiva x={60} y={672} t={74} color={CREMA}>que seis bonaerenses</Cursiva></Lienzo></Asoma>
      <Capa src={textura("plastico.png")} opacidad={0.22} />
      <Fuente texto={datos.fuente} caja />
      <Firma color={CREMA} />
    </AbsoluteFill>
  );
};

// ─── 5. La razón: la misma gente, con un cartel y después con cinco ─────────────────────────────────────────────
const GRUPOS = Array.from({ length: PISO }, (_, g) => Math.floor(N_TOTAL / PISO) + (g < N_TOTAL % PISO ? 1 : 0));
if (Math.max(...GRUPOS) !== N_MENOR) throw new Error("Los grupos de la ley no dan la gente por diputado de la escena anterior");
const COL = { junto: 135, paso: 172, ancho: 158, arriba: 948, porFila: 5, dx: 27, dy: 37 };
// Las tarjetas, cortadas a mano: cada una con sus puntas un poco corridas y apenas girada cuando se separan
const PUNTAS = [[-3, 4, 2, -3], [4, -2, -3, 3], [-2, -4, 3, 2], [3, 3, -4, -2], [-4, 2, 4, -3]];
const GIROS = [-1.3, 0.9, -0.6, 1.2, -1];
const Ley: React.FC = () => {
  const f = useF() ?? 0;
  const alto = Math.ceil(N_MENOR / COL.porFila) * COL.dy + 34;
  const separa = tramo(f, M.piso - 5, 14, CRUZA);
  const paso = entre(COL.junto, COL.paso, separa);
  const medio = (PISO - 1) / 2;
  const centro = (g: number) => 487 + (g - medio) * paso;
  const sello = SILUETA[MENOR.codigo];
  const porque = f < M.poblacion - 3;
  const primero = !porque && f < M.pero - 2;
  return (
    <Fondo color={SOL} firma={CREMA} fuente>
      {/* los carteles, atrás de la gente: el palo se hunde en su grupo */}
      {GRUPOS.map((_, g) => {
        const desde = g === medio ? M.solo - 6 : M.piso + [0, 2, 0, 4, 6][g] - 1;
        const k = tramo(f, desde, 12, SALE);
        if (k <= 0) return null;
        const w = g === medio ? entre(330, 150, separa) : 150;
        return (
          <AbsoluteFill key={g} style={{ transform: `translateY(${(1 - k) * 330}px)`, clipPath: `inset(0 0 ${1920 - COL.arriba - 20}px 0)` }}>
            <Cartel x={centro(g)} y={COL.arriba - entre(20, 34, separa)} w={w} h={w * 0.52} palo={130} giro={[-2, 1.6, -1.2, 2, -1.6][g]}>
              <svg viewBox="0 0 150 78" width="100%" height="100%"><text x={75} y={57} textAnchor="middle" fontFamily={saira} fontWeight={900} fontSize={53} textLength={130} lengthAdjust="spacingAndGlyphs" fill={TINTA}>DIPUTADO</text></svg>
            </Cartel>
          </AbsoluteFill>
        );
      })}
      <Rasgado borde={724} tapa="arriba" color={AZUL} semilla="ley" />
      {porque ? <Cae en={M.porque - 4} centro="45% 28%"><Lienzo><Afiche x={62} y={596} t={380} ancho={846} color={CREMA}>¿POR QUÉ?</Afiche></Lienzo></Cae> : null}
      {primero ? (
        <>
          <Asoma en={M.poblacion - 3}><Lienzo><Cursiva x={60} y={356} t={96} color={CREMA}>Por su población,</Cursiva></Lienzo></Asoma>
          <Asoma en={M.tocaria - 3}><Lienzo><Cursiva x={60} y={458} t={96} color={CREMA}>le tocaría</Cursiva></Lienzo></Asoma>
          <Cae en={M.solo - 6} centro="45% 30%"><Lienzo><Afiche x={62} y={656} t={228} ancho={846} color={SOL}>UN SOLO DIPUTADO</Afiche></Lienzo></Cae>
        </>
      ) : null}
      {f >= M.pero - 2 ? (
        <>
          <Asoma en={M.pero - 2}><Lienzo><Cursiva x={60} y={372} t={122} color={CREMA}>Pero tiene</Cursiva></Lienzo></Asoma>
          <Cae en={M.piso - 5} centro="72% 22%"><Lienzo><Afiche x={690} y={534} t={400} ancho={214} color={SOL}>{PISO}</Afiche></Lienzo></Cae>
          <Asoma en={M.minimo - 5}><Lienzo><Cursiva x={60} y={468} t={74} color={CREMA}>el mínimo que la ley</Cursiva><Cursiva x={60} y={546} t={74} color={CREMA}>les da a</Cursiva></Lienzo></Asoma>
          <Cae en={M.todas - 4} centro="45% 33%"><Lienzo><Afiche x={62} y={682} t={148} ancho={846} color={CREMA}>TODAS LAS PROVINCIAS</Afiche></Lienzo></Cae>
        </>
      ) : null}
      <Lienzo>
        {GRUPOS.map((n, g) => {
          const w = entre(COL.junto + 2, COL.ancho, separa);
          const [a, b, c, d] = PUNTAS[g].map((v) => v * separa);
          return (
            <g key={g} transform={`rotate(${GIROS[g] * separa} ${centro(g)} ${COL.arriba + alto / 2})`}>
              <Recorte d={`M0 ${a}L${w} ${b}L${w + c * 0.5} ${alto + d}L${d * 0.5} ${alto + c}Z`} relleno={TINTA} x={centro(g) - w / 2} y={COL.arriba} escala={1} borde={entre(2, 11, separa)} colorBorde={separa > 0.05 ? CREMA : TINTA} />
              {Array.from({ length: n }, (_, i) => {
                // de abajo hacia arriba, como se llenan las provincias, y al tresbolillo
                const fila = Math.floor(i / COL.porFila);
                const enFila = Math.min(COL.porFila, n - fila * COL.porFila);
                const x = ((i % COL.porFila) - (enFila - 1) / 2) * COL.dx + (enFila === COL.porFila ? (fila % 2 ? 6.5 : -6.5) : 0);
                return <Gente key={i} x={centro(g) + x} y={COL.arriba + alto - 11 - fila * COL.dy} ancho={26} semilla={g * 50 + i} k={tramo(f, C.ley + 5 + fila + ((g * 2) % 3), 8, SALE)} />;
              })}
            </g>
          );
        })}
      </Lienzo>
      <Asoma en={C.ley + 12}>
        <Lienzo><Recorte d={sello.d} relleno={TINTA} x={70} y={1352} escala={0.21} borde={11} /></Lienzo>
        <Lienzo><Afiche x={318} y={1424} t={98} color={TINTA} ancho={470} gastada={false}>TIERRA DEL FUEGO</Afiche></Lienzo>
        <Nota x={320} y={1440} t={34}>{N_TOTAL} mil habitantes</Nota>
      </Asoma>
      <Asoma en={M.minimo}><Nota x={64} y={1530} t={24}>Para presidente, cada voto cuenta igual.</Nota></Asoma>
    </Fondo>
  );
};

// ─── 6. El cierre: dos sobres para elegir ───────────────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Fondo color={CELESTE} firma={TINTA}>
    <Asoma en={C.cierre + 5}><Lienzo><Cursiva x={60} y={380} t={130} color={TINTA}>¿Vos dejarías</Cursiva></Lienzo></Asoma>
    <Cae en={M.regla - 6} centro="45% 28%"><Lienzo><Afiche x={62} y={622} t={286} ancho={846} color={CREMA}>ESA REGLA</Afiche></Lienzo></Cae>
    <Asoma en={M.cambiarias - 8}><Lienzo><Cursiva x={60} y={740} t={118} color={TINTA}>o la</Cursiva></Lienzo></Asoma>
    <Cae en={M.cambiarias - 4} centro="45% 47%"><Lienzo><Afiche x={62} y={968} t={286} ancho={846} color={CREMA}>CAMBIARÍAS?</Afiche></Lienzo></Cae>
    {["LA DEJO", "LA CAMBIO"].map((texto, i) => (
      <Cae key={texto} en={i ? M.cambiarias + 4 : M.regla + 3} desde={i ? "derecha" : "izquierda"} giro={i ? 14 : -14} centro="45% 60%">
        <div style={{ position: "absolute", left: 66 + i * 432, top: 1034, width: 408, height: 262, transform: `rotate(${i ? 2.2 : -2.6}deg)`, filter: "drop-shadow(0 14px 14px rgba(0,0,0,.42))" }}>
          <Sobre w={408} h={262} tinta={AZUL} texto={texto} />
        </div>
      </Cae>
    ))}
    <Cae en={M.leemos - 3} desde="abajo" giro={8}><Etiqueta x={84} y={1342} w={800} giro={-1.6} semilla={33} filas={[{ rotulo: "Te leemos", valor: <span style={{ fontSize: 96, lineHeight: 0.95 }}>En los comentarios</span> }]} /></Cae>
  </Fondo>
);

// ─── El sonido ──────────────────────────────────────────────────────────────────────────────────────────────────
const EFECTOS: Efecto[] = [
  ...CAEN.map((_, i) => tic(i * RITMO, 0.26)).filter((e) => e.desde > 0 && e.desde < C.medida),
  ...[C.medida, C.junta, C.peso, C.ley, C.cierre].map((t) => camara(t)),
  dato(M.habitantes, 0.26),
  dato(M.diputado, 0.3),
  ...Array.from({ length: 8 }, (_, i) => tic(M.el + Math.round((i * (M.cifraMayor + 8 - M.el)) / 8), 0.12)),
  dato(M.cifraMayor + 8, 0.34),
  ...Array.from({ length: 5 }, (_, i) => tic(M.tierra + 16 + i * 9, 0.13)),
  dato(M.cifraMenor + 2, 0.4),
  dato(M.entonces + 8, 0.32),
  dato(M.pesa, 0.26),
  ...Array.from({ length: VOTOS }, (_, i) => tic(M.seis + i * CAE_VOTO + 6, 0.24)),
  dato(M.porque, 0.26),
  dato(M.solo + 2, 0.36),
  ...Array.from({ length: PISO - 1 }, (_, i) => tic(M.piso + i * 2 + 5, 0.24)),
  dato(M.piso + 2, 0.34),
  dato(M.regla, 0.26),
  dato(M.cambiarias, 0.28),
  tic(M.leemos, 0.26),
];

// ─── El video ───────────────────────────────────────────────────────────────────────────────────────────────────
export const ReelVotoAfiches: React.FC<{ musica?: IdMusica | null; marcas?: Marcas }> = ({ musica = null }) => {
  const f = useCurrentFrame();
  // La ranura se agranda hasta ser el cuadro: adentro está la escena que sigue
  const cayo = interpolate(f, [C.medida, C.medida + 13], [0, 1], { ...tope, easing: Easing.bezier(0.5, 0, 0.75, 0) });
  const abre = interpolate(f, [C.medida + 8, C.medida + 13], [0, 1], { ...tope, easing: Easing.bezier(0.5, 0, 0.75, 0) }) * 2000;
  const boca = RANURA.map(([dx, dy], i) => `${(BOCA.x + dx * (1 + cayo * 9)).toFixed(1)}px ${(BOCA.y + dy * (1 + cayo * 9) + (i < 2 ? -abre : abre)).toFixed(1)}px`).join(", ");
  return (
    <AbsoluteFill style={{ backgroundColor: TINTA }}>
      <Reloj.Provider value={f}>
        {f < C.medida + 15 ? <Portada /> : null}
        {f >= C.medida + 3 && f < C.mayor + 12 ? (
          <AbsoluteFill style={{ clipPath: f < C.medida + 13 ? `polygon(${boca})` : undefined }}><Medida /></AbsoluteFill>
        ) : null}
        <Escena desde={C.mayor} hasta={C.peso} lado="abajo"><Provincias /></Escena>
        <Escena desde={C.peso} hasta={C.ley}><Peso /></Escena>
        <Escena desde={C.ley} hasta={C.cierre} lado="abajo"><Ley /></Escena>
        <Escena desde={C.cierre} hasta={Infinity} lado="izquierda"><Cierre /></Escena>
      </Reloj.Provider>
      <CierreReel desde={M.datina} />
      <SonidoReel voz={VOZ.archivo} tiempos={VOZ.palabras} musica={musica} efectos={EFECTOS} />
    </AbsoluteFill>
  );
};
