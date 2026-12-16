// La escena del video del petróleo (pedido del autor del 13 de diciembre de 2026: videos de otros datos, entre ellos
// petróleo, y después "empezá preguntándote si Argentina es un país petrolero y cuánto a nivel global y la evolución de
// los últimos 6 años con Vaca Muerta"), sin la voz: recibe los momentos de afuera. La usan la maqueta (Maqueta.tsx, con
// momentos fijos) y el video (Petroleo.tsx, con los de la voz). Tres partes sobre el mismo papel:
// 1. El mundo: "¿Es la Argentina un país petrolero?". El puesto en el mundo (EIA) y cien cuadrados, cada uno el 1% del
//    petróleo del mundo: el de la Argentina se llena menos que entero. Después (corte suave), una barra por año de los
//    últimos seis, con Vaca Muerta (el shale) arriba y el resto abajo, y el mes más alto de la serie.
// 2. El mapa (corte): "¿De qué provincias sale el petróleo?". El mapa gris con degradé (MapaGrisAnimado) con lo que
//    produjo cada provincia en los últimos doce meses (en gris, las que no producen) y el rótulo de la primera con su
//    parte del país. Después, el foco en ella y su puesto si fuera un país, en el lugar de la referencia.
// 3. Diez años (corte): "¿Qué provincias producen más que hace diez años?". Una fila por provincia, en el orden de
//    hace diez años, con la barra de entonces (gris) y la del último año (el marrón del degradé): la primera de hoy era
//    la tercera. Es la pieza de las edades de NatalidadCompleto, con la cifra al final de cada barra.
// Ninguna cifra a mano: todo sale de src/datos/petroleo.json (preparar-petroleo.mjs) con src/estilo/textos.ts. Del
// mundo se muestran solo el puesto y la parte que estima la EIA: las cantidades son de la Secretaría de Energía.
import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "../../datos/petroleo.json";
import { Cuadricula, Papel } from "../../estilo/papel";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { enPoses } from "../../estilo/reloj";
import { mayus, n0, pct, tasa, veces } from "../../estilo/textos";
import { zona } from "../lugares/Bocetos";
import { Dato, enDegrade, GRIS_MAPA } from "../lugares/mapas";
import { Bajada, barraQueCrece, DURACION_ROTULO, EncabezadoAnimado, entradaRotulo, type Fila, MapaGrisAnimado, tramo, useMapaGris } from "../lugares/piezas";
import { ANTON, COURIER, GRIS, TINTA } from "../natalidad40/piezas";

export const VELOCIDAD_CIERRE = 1.5; // como en los videos de 40 segundos
export const PREGUNTAS = {
  mundo: "¿Es la Argentina un país petrolero?",
  mapa: "¿De qué provincias sale el petróleo?",
  diez: "¿Qué provincias producen más que hace diez años?", // en tres renglones
};
const ANTES = GRIS_MAPA;
const AHORA = enDegrade(1);

// Las provincias que producen, de la que más a la que menos (preparar-petroleo.mjs). Las demás quedan en gris.
const PROVINCIAS = datos.provincias;
export const PRIMERA = PROVINCIAS[0];
const FILAS: Fila[] = PROVINCIAS.map((p) => ({ codigo: p.codigo, nombre: p.nombre, valor: p.kbd }));
// Las cinco que más producen hoy, en el orden de hace diez años
const CINCO = [...PROVINCIAS.slice(0, 5)].sort((a, b) => b.antes - a.antes);
const VECES = veces(PRIMERA.kbd, PRIMERA.antes);
// el puesto de hace diez años, contando todas las que producen (no solo las cinco)
const PUESTO = [...PROVINCIAS].sort((a, b) => b.antes - a.antes).indexOf(PRIMERA) + 1;
const PUESTOS: Record<number, string> = { 2: "segunda", 3: "tercera", 4: "cuarta" };
// "1" → "1"; "0,2" para las que producen menos de 10 mil barriles por día
const miles = (v: number) => (v < 10 ? tasa(v) : n0(v));
// "y" pasa a "e" delante del sonido de la i
const yE = (a: string, b: string) => `${a} ${/^(i|hi)(?![aeiouáéíóú])/i.test(b) ? "e" : "y"} ${b}`;

const MUNDO = datos.mundo;
const ANIOS = datos.evolucion;

// Cortas: con la pregunta en tres renglones, una fuente de más de tres renglones (dos, en la parte con nota) se pisa
// con lo de abajo. La unidad va en la referencia de cada parte y los meses exactos, en la descripción de la publicación.
const FUENTES = {
  mundo: `Fuentes: EIA (puesto y parte del mundo, ${MUNDO.anio}) y ${datos.fuenteCorta} (cada año y ${datos.mes})`,
  mapa: `Promedio de los doce meses hasta ${datos.hasta}. Fuente: ${datos.fuenteCorta}`,
  diez: `Promedio de los doce meses hasta ${datos.hasta} y de los mismos meses diez años antes. Fuente: ${datos.fuenteCorta}`,
};

export type Momentos = {
  palabrasMundo: number[]; // el cuadro de cada palabra de la primera pregunta
  numero: number; // "el productor número 21 del mundo"
  cuadros: number; // los cien cuadrados
  argentina: number; // "menos del 1%": se llena el suyo
  anios: number; // se va el mundo y crecen las barras de cada año
  vacaMuerta: number; // "todo el aumento vino de Vaca Muerta"
  record: number; // el mes más alto
  corteMapa: number; // la segunda parte
  palabrasMapa: number[];
  color: number; // el mapa se pinta
  leyenda: number;
  rotulo: number; // la primera, con su parte del país
  foco: number; // "si fuera un país"
  corteDiez: number; // la tercera parte
  palabrasDiez: number[];
  filas: number; // entran las filas, una cada 16 cuadros, con la barra de hace diez años
  puesto: number; // "era la tercera": el borde en su barra de entonces
  ahora: number; // la barra del último año de la primera
  veces: number; // su caja
  demas: number; // las barras del último año de las demás
  datina: number;
};

// Las barras del último año de las demás: una cada 6 cuadros, y cada una tarda 28 en crecer (barraQueCrece, 11 poses)
const ESCALON_DEMAS = 6;
const DURACION_BARRA = 28;

// Lo que tarda en quedar entera la barra de cada año, desde que empieza la primera (una cada 8 cuadros)
const ESCALON_ANIOS = 8;
const DURACION_ANIOS = ESCALON_ANIOS * (ANIOS.length - 1) + 12;

// Que nada se pise y cada cosa se vea entera a tiempo: lo usan la maqueta y el video
export const controlarMomentos = (m: Momentos) => {
  const orden = [m.cuadros, m.numero, m.argentina, m.anios, m.vacaMuerta, m.record, m.corteMapa, m.color, m.leyenda, m.rotulo, m.foco, m.corteDiez, m.filas, m.puesto, m.ahora, m.veces, m.demas, m.datina];
  if (orden.some((t, i) => i > 0 && t <= orden[i - 1])) throw new Error("Los momentos no están en el orden del texto");
  // cada rótulo, entero al menos 1,2 s (36 cuadros) antes de irse
  if (m.anios - m.argentina < DURACION_ROTULO + 36) throw new Error("El cuadrado de la Argentina no llega a verse entero 1,2 s antes de las barras");
  if (m.corteMapa - m.record < 10 + 36) throw new Error("El mes más alto no llega a verse 1,2 s antes del corte");
  if (m.corteMapa - (m.anios + DURACION_ANIOS) < 36) throw new Error("Las barras de cada año no quedan enteras 1,2 s antes del corte");
  if (m.corteDiez - m.foco < DURACION_ROTULO + 36) throw new Error("El puesto de la primera como país no llega a verse entero 1,2 s antes del corte");
  if (m.foco - m.rotulo < DURACION_ROTULO + 36) throw new Error("El rótulo de la primera no llega a verse entero 1,2 s antes del foco");
  // las barras de las demás, enteras al menos 1,2 s antes del cierre
  if (m.datina - (m.demas + ESCALON_DEMAS * (CINCO.length - 2) + DURACION_BARRA) < 36) throw new Error("Las barras de las demás no llegan a verse enteras 1,2 s antes del cierre");
  // las filas, todas adentro antes de marcar el puesto
  if (m.filas + 16 * (CINCO.length - 1) + 15 > m.puesto) throw new Error("Las filas no terminan de entrar antes del puesto");
};

// "Asentamiento después de un corte (C)": lo nuevo sube 0,03 H y aparece en 15 cuadros, ease-out (como en NatalidadCompleto)
const Asienta: React.FC<{ f: number; desde: number; children: React.ReactNode }> = ({ f, desde, children }) => {
  const { height: H } = useVideoConfig();
  const k = tramo(f, desde, 15, Easing.out(Easing.cubic));
  return <AbsoluteFill style={k < 1 ? { opacity: k, translate: `0px ${(1 - k) * 0.03 * H}px` } : undefined}>{children}</AbsoluteFill>;
};

// 1a. El puesto en el mundo y cien cuadrados, cada uno el 1% del petróleo del mundo. El de la Argentina (el último de
// la primera fila, para que su rótulo vaya al costado sin cruzar los demás) se llena hasta su parte.
const EscenaMundo: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const lado = 0.044 * W;
  const hueco = 0.009 * W;
  const arriba = 0.5 * H;
  const derecha = izq + 10 * lado + 9 * hueco;
  if (arriba + 10 * lado + 9 * hueco > H - z.bottom) throw new Error("Los cuadrados no entran sobre la zona de abajo");
  const llena = barraQueCrece(f, m.argentina, fps) * Math.min(1, MUNDO.pct);
  const marca = tramo(f, m.argentina, 10, Easing.out(Easing.cubic));
  const eNumero = entradaRotulo(f, m.numero);
  const eArg = entradaRotulo(f, m.argentina + 6);
  const rotulo = tramo(f, m.cuadros, 10, Easing.out(Easing.quad));
  const xArg = izq + 9 * (lado + hueco);
  return (
    <AbsoluteFill>
      <Dato L={L} x={izq} y={0.37 * H} nombre={`Argentina, ${MUNDO.anio}`} // "Puesto", no "N.º": en la Anton la º se lee como una o
        cifra={`Puesto ${MUNDO.puesto}`} entrada={eNumero}>
        <div style={{ width: W - z.right - izq, whiteSpace: "normal", fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, lineHeight: 1.25, color: GRIS, marginTop: 0.006 * L, opacity: tramo(f, m.numero + 24, 8, Easing.out(Easing.cubic)) }}>
          entre los productores de petróleo del mundo, según la EIA
        </div>
      </Dato>
      <div style={{ position: "absolute", left: izq, top: arriba - 0.035 * H, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, color: TINTA, opacity: rotulo }}>
        Cada cuadrado, el 1% del petróleo del mundo
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 100 }, (_, i) => {
          const fila = Math.floor(i / 10);
          const col = i % 10;
          // de a una fila, cada 2 cuadros: "Escalonado" en un grupo grande
          const entra = tramo(f, m.cuadros + 2 * fila, 6, Easing.out(Easing.quad));
          return <rect key={i} x={izq + col * (lado + hueco)} y={arriba + fila * (lado + hueco)} width={lado} height={lado} fill={GRIS_MAPA} opacity={0.45 * entra} />;
        })}
        {f >= m.argentina ? (
          <>
            <rect x={xArg} y={arriba + lado * (1 - llena)} width={lado} height={lado * llena} fill={AHORA} />
            <rect x={xArg} y={arriba} width={lado} height={lado} fill="none" stroke={TINTA} strokeWidth={0.0022 * L} opacity={marca} />
          </>
        ) : null}
      </svg>
      {f >= m.argentina + 6 ? (
        <Dato L={L} x={derecha + 0.03 * W} y={arriba + lado / 2} nombre="Argentina" cifra={pct(MUNDO.pct)} entrada={eArg}>
          <div style={{ fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, color: GRIS, marginTop: 0.006 * L, opacity: tramo(f, m.argentina + 30, 8, Easing.out(Easing.cubic)) }}>
            del mundo
          </div>
        </Dato>
      ) : null}
    </AbsoluteFill>
  );
};

// 1b. Una barra por año, con Vaca Muerta arriba (el marrón del degradé) y el resto abajo (gris), la cifra del primero
// y del último año, y debajo lo que dice la voz: cuánto pasó cada parte y el mes más alto de la serie.
const EscenaAnios: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const ancho = W - z.right - izq;
  const base = 0.7 * H;
  const alto = 0.29 * H;
  const mayor = Math.max(...ANIOS.map((a) => a.total));
  const casilla = ancho / ANIOS.length;
  const barra = 0.62 * casilla;
  const [a0, a1] = [ANIOS[0], ANIOS.at(-1)!];
  const leyenda = tramo(f, m.anios, 10, Easing.out(Easing.quad));
  const muestra = (color: string, texto: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.008 * L, marginRight: 0.04 * L }}>
      <span style={{ display: "inline-block", width: 0.03 * W, height: 0.012 * H, background: color }} />
      {texto}
    </span>
  );
  const texto: React.CSSProperties = { position: "absolute", left: izq, width: ancho, fontFamily: COURIER, fontSize: 0.021 * L, lineHeight: 1.3, color: TINTA };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: 0.32 * H, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, lineHeight: 1.5, color: TINTA, opacity: leyenda }}>
        <div>Miles de barriles por día, cada año</div>
        <div>
          {muestra(AHORA, "Vaca Muerta")}
          {muestra(ANTES, "El resto")}
        </div>
      </div>
      {ANIOS.map((a, i) => {
        const crece = barraQueCrece(f, m.anios + 6 + ESCALON_ANIOS * i, fps);
        const x = izq + i * casilla + (casilla - barra) / 2;
        const hResto = (alto * a.resto) / mayor;
        const hVm = (alto * a.vacaMuerta) / mayor;
        const extremo = i === 0 || i === ANIOS.length - 1;
        const cifra = tramo(f, m.anios + 6 + ESCALON_ANIOS * i + 10, 5, Easing.out(Easing.cubic));
        return (
          <React.Fragment key={a.anio}>
            <div style={{ position: "absolute", left: x, top: base - (hResto + hVm) * crece, width: barra, height: hVm * crece, background: AHORA }} />
            <div style={{ position: "absolute", left: x, top: base - hResto * crece, width: barra, height: hResto * crece, background: ANTES }} />
            <div style={{ position: "absolute", left: x - 0.2 * casilla, width: barra + 0.4 * casilla, top: base + 0.008 * H, textAlign: "center", fontFamily: COURIER, fontWeight: 700, fontSize: 0.02 * L, color: TINTA, opacity: leyenda }}>
              {a.anio}
            </div>
            {extremo ? (
              <div style={{ position: "absolute", left: x - 0.2 * casilla, width: barra + 0.4 * casilla, top: base - hResto - hVm - 0.03 * H, textAlign: "center", fontFamily: ANTON, fontSize: 0.034 * L, color: TINTA, opacity: f < m.anios ? 0 : cifra }}>
                {n0(a.total)}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      <Bajada f={f} desde={m.vacaMuerta} L={L} H={H} style={{ ...texto, top: base + 0.045 * H }}>
        Vaca Muerta, de {n0(a0.vacaMuerta)} mil a {n0(a1.vacaMuerta)} mil. El resto, de {n0(a0.resto)} mil a {n0(a1.resto)} mil
      </Bajada>
      <Bajada f={f} desde={m.record} L={L} H={H} style={{ ...texto, top: base + 0.1 * H, fontWeight: 700 }}>
        {mayus(datos.mes)}: {n0(datos.kbd)} mil, el mes más alto desde {datos.anioIni}
      </Bajada>
    </AbsoluteFill>
  );
};

// 2. Neuquén si fuera un país, en el lugar de la referencia del mapa (que el foco saca)
const DatoPais: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { L, z, W, referencia } = useMapaGris([PRIMERA.codigo], true);
  if (f < m.foco + 6) return null;
  const q = MUNDO.neuquen;
  return (
    <Dato L={L} x={referencia.x} y={referencia.y + 0.04 * L} nombre="Si fuera un país" cifra={`Puesto ${q.puesto}`} entrada={entradaRotulo(f, m.foco + 6)}>
      <div style={{ width: W - z.right - referencia.x, whiteSpace: "normal", fontFamily: COURIER, fontStyle: "italic", fontSize: 0.019 * L, lineHeight: 1.25, color: GRIS, marginTop: 0.006 * L, opacity: tramo(f, m.foco + 30, 8, Easing.out(Easing.cubic)) }}>
        del mundo en {q.anio}, {yE(`entre ${q.arriba}`, q.abajo)}
      </div>
    </Dato>
  );
};

// 3. Una fila por provincia: su nombre, la barra de hace diez años y la del último año, cada una con su cifra
const EscenaDiez: React.FC<{ f: number; m: Momentos }> = ({ f, m }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const z = zona(W, H);
  const L = Math.min(W, H);
  const izq = z.left;
  const ancho = W - z.right - izq;
  const barraMax = 0.6 * ancho;
  const leyendaY = 0.31 * H;
  const arriba = 0.385 * H;
  const paso = 0.08 * H;
  const etiqueta = 0.024 * H; // el renglón del nombre
  const alto = 0.018 * H; // cada barra
  const entre = 0.006 * H;
  const topDe = (i: number) => arriba + i * paso;
  if (topDe(CINCO.length - 1) + etiqueta + 2 * alto + entre > H - z.bottom) throw new Error("Las filas no entran sobre la zona de abajo");
  const mayor = Math.max(...CINCO.flatMap((p) => [p.antes, p.kbd]));
  const leyenda = tramo(f, m.filas - 10, 10, Easing.out(Easing.quad));
  const muestra = (color: string, texto: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.008 * L, marginRight: 0.04 * L }}>
      <span style={{ display: "inline-block", width: 0.03 * W, height: 0.012 * H, background: color }} />
      {texto}
    </span>
  );
  const otras = CINCO.filter((p) => p !== PRIMERA);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: izq, top: leyendaY, width: ancho, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, lineHeight: 1.5, color: TINTA, opacity: leyenda }}>
        <div>Miles de barriles por día</div>
        <div>
          {muestra(ANTES, "Hace diez años")}
          {muestra(AHORA, "Último año")}
        </div>
      </div>
      {CINCO.map((p, i) => {
        const top = topDe(i);
        const desde = m.filas + 16 * i;
        const esPrimera = p === PRIMERA;
        const ahoraDesde = esPrimera ? m.ahora - 8 : m.demas + ESCALON_DEMAS * otras.indexOf(p);
        const barras = [
          { clave: "antes", valor: p.antes, color: ANTES, desde, y: top + etiqueta },
          { clave: "ahora", valor: p.kbd, color: AHORA, desde: ahoraDesde, y: top + etiqueta + alto + entre },
        ];
        // "Subrayado a mano (E)": 22 cuadros, lineal como se midió
        const marcada = esPrimera ? tramo(f, m.puesto, 22, (t) => t) : 0;
        const borde = 0.0022 * L;
        return (
          <React.Fragment key={p.codigo}>
            <Bajada f={f} desde={desde} L={L} H={H} style={{ position: "absolute", left: izq, top, fontFamily: COURIER, fontWeight: 700, fontSize: 0.022 * L, lineHeight: 1, color: TINTA, whiteSpace: "nowrap" }}>
              {p.nombre}
              {esPrimera ? (
                <span style={{ fontWeight: 400, fontStyle: "italic", color: GRIS, opacity: tramo(f, m.puesto + 6, 8, Easing.out(Easing.cubic)) }}>
                  {" "}
                  · {PUESTOS[PUESTO]} hace diez años
                </span>
              ) : null}
            </Bajada>
            {barras.map((b) => {
              const largo = (barraMax * b.valor) / mayor;
              const crece = barraQueCrece(f, b.desde, fps);
              const cifra = tramo(f, b.desde + 10, 5, Easing.out(Easing.cubic));
              const caja = esPrimera && b.clave === "ahora" ? entradaRotulo(f, m.veces) : null;
              return (
                <React.Fragment key={b.clave}>
                  <div style={{ position: "absolute", left: izq, top: b.y, height: alto, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    <div style={{ width: largo * crece, height: alto, background: b.color }} />
                    <span style={{ marginLeft: 0.01 * L, fontFamily: COURIER, fontWeight: 700, fontSize: 0.02 * L, color: TINTA, opacity: f < b.desde ? 0 : cifra }}>{miles(b.valor)}</span>
                    {caja && f >= m.veces ? (
                      <span
                        style={{
                          marginLeft: 0.016 * L,
                          fontFamily: ANTON,
                          fontSize: 0.036 * L,
                          lineHeight: 1.05,
                          color: TINTA,
                          background: DATINA.sol,
                          padding: `0 ${0.008 * L}px`,
                          clipPath: caja.caja < 1 ? `inset(0 ${(1 - Math.max(0, caja.caja)) * 100}% 0 0)` : undefined,
                        }}
                      >
                        <span style={{ opacity: caja.texto }}>{VECES} veces</span>
                      </span>
                    ) : null}
                  </div>
                  {marcada > 0 && b.clave === "antes" ? (
                    // el borde de tinta se dibuja alrededor de la barra de hace diez años
                    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
                      <rect
                        x={izq - borde * 1.5}
                        y={b.y - borde * 1.5}
                        width={largo + borde * 3}
                        height={alto + borde * 3}
                        fill="none"
                        stroke={TINTA}
                        strokeWidth={borde}
                        pathLength={1}
                        strokeDasharray={marcada < 1 ? "1 1" : undefined}
                        strokeDashoffset={marcada < 1 ? 1 - marcada : undefined}
                      />
                    </svg>
                  ) : null}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export const EscenaPetroleo: React.FC<{ m: Momentos }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames } = useVideoConfig();
  const f = enPoses(frame, fps);
  // del mundo a las barras de cada año, sin cambiar el título: el mundo se va en 12 cuadros
  const sale = tramo(f, m.anios, 12, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Papel />
      <Cuadricula W={W} H={H} />
      {frame < m.corteMapa ? (
        <>
          {sale < 1 ? (
            <AbsoluteFill style={{ opacity: 1 - sale }}>
              <EscenaMundo f={f} m={m} />
            </AbsoluteFill>
          ) : null}
          {f >= m.anios ? <EscenaAnios f={f} m={m} /> : null}
          <EncabezadoAnimado f={f} desde={m.palabrasMundo[0]} pregunta={PREGUNTAS.mundo} fuente={FUENTES.mundo} papel={false} tiempos={m.palabrasMundo} />
        </>
      ) : frame < m.corteDiez ? (
        <>
          <MapaGrisAnimado
            marco={false}
            // el rótulo al costado y la referencia debajo: con la referencia a la altura de Neuquén, se pisaban
            alCostado
            filas={FILAS}
            rotulos={[PRIMERA.codigo]}
            // en el rótulo, su parte del petróleo del país (con el mar)
            cifra={(v) => pct((v / datos.totalPais) * 100)}
            intensidad={(v) => v}
            leyenda={{ titulo: "Miles de barriles por día", formato: miles }}
            nota={[
              { texto: "En gris, las que no producen petróleo", desde: m.color + 4 },
              { texto: "Con su cifra, su parte del país", desde: m.rotulo },
            ]}
            pregunta={PREGUNTAS.mapa}
            fuente={FUENTES.mapa}
            momentos={{ mapa: m.corteMapa, titulo: m.palabrasMapa[0], palabras: m.palabrasMapa, color: m.color, leyenda: m.leyenda, rotulos: [m.rotulo] }}
            foco={{ codigo: PRIMERA.codigo, desde: m.foco, referencia: 0 }}
          />
          <DatoPais f={f} m={m} />
          <EncabezadoAnimado f={f} desde={m.corteMapa} pregunta={PREGUNTAS.mapa} fuente={FUENTES.mapa} papel={false} tiempos={m.palabrasMapa} />
        </>
      ) : (
        <>
          <Asienta f={f} desde={m.corteDiez}>
            <EscenaDiez f={f} m={m} />
          </Asienta>
          <EncabezadoAnimado f={f} desde={m.corteDiez} pregunta={PREGUNTAS.diez} fuente={FUENTES.diez} papel={false} tiempos={m.palabrasDiez} />
        </>
      )}
      <FirmaDatina zonaSegura />
      <Sequence from={m.datina} durationInFrames={Math.max(1, durationInFrames - m.datina)} layout="none">
        <CierreSol velocidad={VELOCIDAD_CIERRE} />
      </Sequence>
    </AbsoluteFill>
  );
};
