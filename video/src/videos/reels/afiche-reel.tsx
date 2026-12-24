// Piezas de los reels de afiche de PISA y del sueldo docente (pedido del autor del 23 de diciembre de 2026: "tiene que
// adaptarse a los formatos que estamos trabajando, como el de Neuquén"). Repite el lenguaje del reel de Neuquén, que está
// en la computadora del autor: un corte por frase, cada uno en la primera palabra menos 5 cuadros y con un golpe de
// escala de 1,045 a 1 en 5 cuadros, un color por escena, la palabra que importa en la letra angosta gastada y el resto
// en cursiva (las mismas palabras que la voz), las cifras que caen en la palabra que las dice, nunca un contador, y
// cada cifra al lado de su montón. Todo a 12 poses por segundo. Cierre: "Te leemos." en la etiqueta y CierreSitio.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame } from "remotion";
import { CierreSol, DATINA, FirmaDatina } from "../../estilo/datina";
import { crearVoz, type FrasesVoz } from "../collage/piezas";
import { Afiche, CREMA, Cursiva, Fondo, mono, saira } from "../salarios-collage/afiche";

export { Afiche, CREMA, Cursiva, mono, saira };
export const FPS = 30;
export const TINTA = "#15171b";
export const CELESTE = "#4fa9de";
export const ARENA = "#e9dabb";
export const AZUL = "#2467a6";
export const LADRILLO = "#b5532f";
export const SOL = DATINA.sol;
export const NARANJA = "#f0861a";
export const OCDE = "#7a4fa0"; // --ocde de scripts/datina.css: el violeta es solo para la OCDE
export const posado = (f: number) => Math.floor(f / 2.5) * 2.5; // 12 poses por segundo
const tope = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rebote = Easing.out(Easing.back(1.5));

// ---------- los tiempos: cada frase detrás de la anterior, con su pausa del guion
export type Frase = { id: string; texto: string; pausa: number };
// "Te leemos." lleva 0,9 s más de silencio: la etiqueta tiene que quedar a la vista 1,2 s antes del cierre
export const armarVoz = (voz: FrasesVoz, frases: Frase[], inicio = 0.25, pausas = 0.6, extra: Record<string, number> = { leemos: 0.9 }) => {
  const V = crearVoz(voz, frases);
  let t = inicio;
  for (const f of frases) t = V.v(f.id, t) + (f.pausa / 1000) * pausas + (extra[f.id] ?? 0);
  // cuándo suena una palabra, en segundos desde el comienzo del video
  const w = (id: string, palabra: string, n = 1) => V.en[id] + V.pal(id, palabra, n);
  const texto = (id: string) => {
    const f = frases.find((x) => x.id === id);
    if (!f) throw new Error(`El guion no tiene la frase ${id}`);
    return f.texto;
  };
  // una cifra tal como la dice la frase (la n-ésima), para que la pantalla escriba lo mismo que se oye
  const cifra = (id: string, n = 1) => {
    const m = texto(id).match(/\d+(?:\.\d{3})*(?:,\d+)?%?/g);
    if (!m || !m[n - 1]) throw new Error(`La frase ${id} ya no tiene su cifra ${n}`);
    return m[n - 1];
  };
  return { ...V, w, texto, cifra, finVoz: V.en[frases[frases.length - 1].id] + V.dura(frases[frases.length - 1].id) };
};

// Las escenas: una por frase, salvo las que siguen en la misma ("Te leemos." cae sobre la pregunta)
export type Corte = { id: string; desde: number; color: string };
export const cortes = (V: ReturnType<typeof armarVoz>, escenas: { frase: string; color: string }[]): Corte[] =>
  escenas.map((e, i) => ({ id: e.frase, color: e.color, desde: i === 0 ? 0 : V.en[e.frase] - 5 / FPS }));
// Lo mínimo para leer: cada rótulo entero a la vista 36 cuadros (1,2 s) antes de que la escena se vaya
export const controlarLectura = (cs: Corte[], fin: number, rotulos: { escena: string; en: number; que: string }[]) => {
  const mal: string[] = [];
  for (const r of rotulos) {
    const i = cs.findIndex((c) => c.id === r.escena);
    const hasta = i + 1 < cs.length ? cs[i + 1].desde : fin;
    if (hasta - (r.en + 0.4) < 36 / FPS) mal.push(`"${r.que}" se ve ${((hasta - r.en - 0.4) * FPS).toFixed(0)} cuadros`);
  }
  if (mal.length) throw new Error(`Menos de 36 cuadros para leer: ${mal.join(", ")}`);
};

// ---------- movimiento
// Entra cayendo con rebote en `en` (segundos): más grande que su lugar, desde abajo o desde un costado. Nunca desde cero.
// Con `en` en 0 o antes ya está en su lugar desde el primer cuadro (la portada).
export const Cae: React.FC<{ t: number; en: number; desde?: "cerca" | "abajo" | "izquierda" | "derecha"; giro?: number; origen?: string; children: React.ReactNode }> = ({
  t,
  en,
  desde = "cerca",
  giro = 0,
  origen = "50% 45%",
  children,
}) => {
  if (en <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (t < en) return null;
  const q = 1 - rebote(Math.min(1, (t - en) / 0.4));
  const tr = { cerca: `scale(${1 + q * 0.5})`, abajo: `translateY(${q * 1100}px)`, izquierda: `translateX(${-q * 1100}px)`, derecha: `translateX(${q * 1100}px)` }[desde];
  return <AbsoluteFill style={{ transform: `${tr} rotate(${q * giro}deg)`, transformOrigin: origen }}>{children}</AbsoluteFill>;
};
// Un latido en la palabra (la portada: cada palabra del título late cuando suena)
export const Late: React.FC<{ t: number; en: number; origen: string; children: React.ReactNode }> = ({ t, en, origen, children }) => {
  const p = t < en ? 0 : Math.min(1, (t - en) / 0.35);
  const s = 1 + 0.07 * Math.sin(Math.PI * p);
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: origen }}>{children}</AbsoluteFill>;
};
// La cámara se sacude en las palabras que pegan
export const sacude = (f: number, golpes: { en: number; fuerza: number }[]) => {
  let x = 0, y = 0;
  for (const g of golpes) {
    const d = posado(f) - Math.round(g.en * FPS);
    if (d < 0 || d > 12) continue;
    const a = g.fuerza * 22 * Math.exp(-d / 3.4);
    x += (random(`sx${g.en}-${d}`) - 0.5) * 2 * a;
    y += (random(`sy${g.en}-${d}`) - 0.5) * 2 * a;
  }
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
};

// ---------- las escenas
export const Escenas: React.FC<{ cortes: Corte[]; fin: number; golpes: { en: number; fuerza: number }[]; children: (id: string, t: number) => React.ReactNode }> = ({ cortes: cs, fin, golpes, children }) => {
  const f = useCurrentFrame();
  const t = posado(f) / FPS;
  const i = cs.reduce((k, c, j) => (f / FPS >= c.desde ? j : k), 0);
  const c = cs[i];
  if (f / FPS >= fin) return null;
  const dentro = f - Math.round(c.desde * FPS);
  const golpe = i === 0 ? 1 : interpolate(dentro, [0, 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${sacude(f, golpes)} scale(${golpe * 1.03})` }}>
        <Fondo color={c.color} />
        {children(c.id, t)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Firma: React.FC<{ color: string }> = ({ color }) => <FirmaDatina color={color} zonaSegura />;
// La fuente: chica, abajo, el organismo y el año entre paréntesis
export const Fuente: React.FC<{ texto: string; color?: string }> = ({ texto, color = TINTA }) => (
  <div style={{ position: "absolute", left: 64, width: 846, bottom: 326, fontFamily: mono, fontWeight: 500, fontSize: 24, color, opacity: 0.85 }}>Fuente: {texto}</div>
);
// Una nota a máquina: unidad, aclaración
export const Nota: React.FC<{ x: number; y: number; color?: string; ancla?: "start" | "middle" | "end"; tam?: number; children: React.ReactNode }> = ({ x, y, color = TINTA, ancla = "start", tam = 27, children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <text x={x} y={y} fontFamily={mono} fontWeight={500} fontSize={tam} fill={color} textAnchor={ancla}>
      {children}
    </text>
  </svg>
);
// Un rótulo de papel crema con su sombra
export const Chapa: React.FC<{ x: number; y: number; giro?: number; tam?: number; fondo?: string; color?: string; children: React.ReactNode }> = ({ x, y, giro = -2, tam = 46, fondo = CREMA, color = TINTA, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translateX(-50%) rotate(${giro}deg)`,
      backgroundColor: fondo,
      color,
      fontFamily: saira,
      fontWeight: 900,
      fontSize: tam,
      lineHeight: 1,
      padding: "10px 20px 12px",
      whiteSpace: "nowrap",
      boxShadow: "0 10px 18px rgba(0,0,0,.35), 0 2px 3px rgba(0,0,0,.3)",
      letterSpacing: 0.5,
    }}
  >
    {children}
  </div>
);

// ---------- la plata: un fajo son 100 billetes de $10.000, un millón, y mide lo mismo en todo el video
export const U = 200; // píxeles por millón
export const ANCHO = 250;
export const PISO = 1430;
const CANTO = "#4f7f8c";
const CARA = "#9dc4c9";
const FAJA = "#c9a46a";
const Bloque: React.FC<{ x: number; abajo: number; alto: number; cae: number; sale: number; apagada?: boolean }> = ({ x, abajo, alto, cae, sale, apagada }) => {
  const dy = -1700 * (1 - Easing.in(Easing.quad)(cae));
  return (
    <div
      style={{
        position: "absolute",
        left: x - ANCHO / 2 + sale * 700,
        top: abajo - alto + dy,
        width: ANCHO,
        height: Math.max(2, alto - 4),
        borderRadius: 4,
        opacity: (apagada ? 0.42 : 1) * (1 - sale),
        transform: `rotate(${sale * 16}deg)`,
        background: `repeating-linear-gradient(180deg, ${CANTO} 0 3px, #78a4ae 3px 4px, #e6efe9 4px 5px)`,
        boxShadow: "0 8px 12px rgba(0,0,0,.35)",
      }}
    >
      {alto > 34 ? <div style={{ position: "absolute", left: ANCHO / 2 - 24, width: 48, top: 0, bottom: 0, backgroundColor: FAJA, boxShadow: "inset 0 0 0 2px rgba(0,0,0,.12)" }} /> : null}
    </div>
  );
};
// La cara del billete de arriba, vista un poco desde arriba
const Cara: React.FC<{ x: number; arriba: number; apagada?: boolean }> = ({ x, arriba, apagada }) => (
  <div style={{ position: "absolute", left: x - ANCHO / 2, top: arriba - 42, width: ANCHO, height: 44, opacity: apagada ? 0.42 : 1, clipPath: "polygon(5% 0, 95% 0, 100% 100%, 0 100%)", backgroundColor: CARA }}>
    <div style={{ position: "absolute", left: 30, top: 8, width: 54, height: 28, borderRadius: "50%", border: `3px solid ${CANTO}` }} />
    <div style={{ position: "absolute", right: 30, top: 6, fontFamily: mono, fontWeight: 700, fontSize: 24, color: CANTO }}>10000</div>
  </div>
);
// Un montón de fajos que caen de a uno desde `en`, cada `paso` segundos. La parte que no llega a un fajo es un fajo más
// finito arriba (menos billetes): ningún billete se corta. Con `queda`, en `queda.en` se van fajos hasta dejar ese valor.
export const Pila: React.FC<{ t: number; en: number; x: number; valor: number; paso?: number; queda?: { en: number; valor: number }; apagada?: boolean; piso?: number }> = ({
  t,
  en,
  x,
  valor,
  paso = 0.16,
  queda,
  apagada,
  piso = PISO,
}) => {
  const partes: number[] = [];
  for (let r = valor; r > 0.015; r -= 1) partes.push(Math.min(1, r));
  const fin = queda ? Math.max(0, Math.ceil(queda.valor - 1e-9) - 1) : -1; // el último fajo que queda (se afina)
  const resto = queda ? queda.valor - Math.floor(queda.valor - 1e-9) : 0;
  const pq = queda ? interpolate(t, [queda.en, queda.en + 0.5], [0, 1], { ...tope, easing: Easing.inOut(Easing.cubic) }) : 0;
  let abajo = piso;
  let arriba = piso;
  const bloques = partes.map((h, i) => {
    const llega = en + i * paso;
    if (t < llega) return null;
    const cae = Math.min(1, (t - llega) / 0.27);
    let alto = h * U;
    let sale = 0;
    if (queda && i > fin) sale = interpolate(t, [queda.en + (partes.length - 1 - i) * 0.07, queda.en + (partes.length - 1 - i) * 0.07 + 0.35], [0, 1], tope);
    if (queda && i === fin) alto = interpolate(pq, [0, 1], [h * U, resto * U]);
    const b = <Bloque key={i} x={x} abajo={abajo} alto={alto} cae={cae} sale={sale} apagada={apagada} />;
    if (sale < 1) arriba = abajo - alto;
    abajo -= sale > 0 ? 0 : alto;
    return b;
  });
  const vistos = partes.filter((_, i) => t >= en + i * paso).length;
  return (
    <>
      {bloques}
      {vistos ? <Cara x={x} arriba={arriba + 2} apagada={apagada} /> : null}
    </>
  );
};
export const altoPila = (valor: number) => valor * U + 42;

// ---------- la gente: una figura de papel por chico, encendida o apagada
const FIG = "M30 4a15 15 0 1 1 0 30a15 15 0 1 1 0-30ZM8 112L10 58Q12 40 30 40Q48 40 50 58L52 112Z";
export const Gente: React.FC<{ t: number; en: number; n: number; prendidos: number; cols: number; x: number; y: number; ancho: number; paso?: number; apagado?: string; prende?: number }> = ({
  t,
  en,
  n,
  prendidos,
  cols,
  x,
  y,
  ancho,
  paso = 0.03,
  apagado = "#b8ad99",
  prende,
}) => {
  const celda = ancho / cols;
  const esc = (celda * 0.86) / 60;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const llega = en + i * paso;
        if (t < llega) return null;
        const k = rebote(Math.min(1, (t - llega) / 0.3));
        const prendido = i < prendidos && (prende === undefined || t >= prende + i * 0.05);
        const cx = x + (i % cols) * celda + celda * 0.07;
        const cy = y + Math.floor(i / cols) * (celda * 2.05) + (1 - k) * 60;
        return (
          <path
            key={i}
            d={FIG}
            transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${esc.toFixed(3)})`}
            fill={prendido ? NARANJA : apagado}
            stroke={CREMA}
            strokeWidth={6 / esc}
            strokeLinejoin="round"
            style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.3))" }}
          />
        );
      })}
    </svg>
  );
};

// ---------- el ticket de la canasta: se desenrolla hasta su largo
export const Ticket: React.FC<{ t: number; en: number; x: number; y: number; largo: number; filas: string[]; cifra: string; giro?: number }> = ({ t, en, x, y, largo, filas, cifra, giro = 0 }) => {
  if (t < en) return null;
  const p = Easing.out(Easing.cubic)(Math.min(1, (t - en) / 0.6));
  const dientes = Array.from({ length: 17 }, (_, i) => `${100 - (i / 16) * 100}% ${i % 2 ? "100%" : "calc(100% - 14px)"}`).join(", "); // de derecha a izquierda
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 330, height: Math.max(40, largo * p), transform: `rotate(${giro}deg)`, transformOrigin: "50% 0", filter: "drop-shadow(0 14px 14px rgba(0,0,0,.35))" }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#fbf8f0", clipPath: `polygon(0 0, 100% 0, ${dientes})`, padding: "22px 24px", fontFamily: mono, fontWeight: 700, fontSize: 25, color: TINTA, lineHeight: 1.45, overflow: "hidden" }}>
        {filas.map((f, i) => (
          <div key={i} style={{ whiteSpace: "nowrap" }}>{f}</div>
        ))}
        <div style={{ borderTop: `3px dashed ${TINTA}`, margin: "14px 0 10px" }} />
        <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 62 }}>{cifra}</div>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={`r${i}`} style={{ borderTop: "2px dotted rgba(21,23,27,.22)", height: 26 }} />
        ))}
      </div>
    </div>
  );
};

// ---------- la etiqueta "Te leemos": cae desde abajo sobre la pregunta para los comentarios
export const Leemos: React.FC<{ t: number; en: number }> = ({ t, en }) => (
  <Cae t={t} en={en} desde="abajo" giro={8}>
    <div style={{ position: "absolute", left: 90, top: 1200, width: 790, transform: "rotate(-3deg)", backgroundColor: CREMA, borderRadius: 10, boxShadow: "0 22px 34px rgba(0,0,0,.42), 0 3px 5px rgba(0,0,0,.35)", color: TINTA }}>
      <div style={{ padding: "16px 26px 18px" }}>
        <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 24, letterSpacing: "0.04em", textTransform: "uppercase" }}>Te leemos</div>
        <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 100, lineHeight: 0.95, marginTop: 6 }}>En los comentarios</div>
      </div>
      <div style={{ borderTop: `3px solid ${TINTA}`, padding: "10px 26px", fontFamily: mono, fontWeight: 700, fontSize: 22, textAlign: "right" }}>DATINA.COM.AR</div>
    </div>
  </Cae>
);

// ---------- el cierre de todos los videos nuevos (decisión del autor del 22 de diciembre de 2026): el sol sobre celeste y
// "Estos y otros datos, / encontralos en la página de / datina.com.ar", cada renglón con su palabra. La dirección tiene
// que quedar a la vista por lo menos 36 cuadros: si no, frena.
export const CierreSitio: React.FC<{ t: number; desde: number; renglones: [number, number, number]; fin: number; color?: string }> = ({ t, desde, renglones, fin, color = "#ffffff" }) => {
  if (fin - Math.max(renglones[2], desde + 1.1) < 36 / FPS + 0.3) throw new Error("La dirección del cierre se ve menos de 36 cuadros");
  // el sol se cierra sobre la última escena como un iris: los renglones esperan a que el fondo ya sea celeste
  const r = (en: number) => interpolate(t, [Math.max(en, desde + 1.1), Math.max(en, desde + 1.1) + 0.3], [0, 1], { ...tope, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <SequenceDesde desde={desde}>
        <CierreSol sinDireccion />
      </SequenceDesde>
      {[
        { y: 330, tam: 84, txt: "Estos y otros datos," },
        { y: 424, tam: 72, txt: "encontralos en la página de" },
      ].map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: l.y - l.tam, textAlign: "center", fontFamily: saira, fontWeight: 800, fontSize: l.tam, color, opacity: r(renglones[i]), transform: `translateY(${(1 - r(renglones[i])) * 24}px)` }}>
          {l.txt}
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: saira, fontWeight: 900, fontSize: 130, color, opacity: r(renglones[2]), transform: `scale(${1 + (1 - r(renglones[2])) * 0.2})` }}>
        datina.com.ar
      </div>
    </AbsoluteFill>
  );
};
// CierreSol corre con su propio reloj desde que entra
const SequenceDesde: React.FC<{ desde: number; children: React.ReactNode }> = ({ desde, children }) => (
  <Sequence from={Math.round(desde * FPS)} layout="none">
    {children}
  </Sequence>
);
