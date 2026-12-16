// El reel de la vida como un árbol, animado (mock up aprobado por el autor el 27 de diciembre de 2026), en dos versiones con la misma voz: con la copa que se
//   llena (reel-vida) y con los cien arbolitos (reel-cien, pedido del 28). Sin música.
//   Cada escena termina en su cuadro aprobado: la animación solo destapa la misma pintura (scripts/vida-arbol/animar.py). La cámara va continua, como los
//   paneos de estilo/01-base.md, y todo lo demás a 12 poses por segundo. Con `quieta`, la cámara no se mueve, para comparar con los cuadros aprobados.
import { Audio } from "@remotion/media";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CierreSol, LogoDatina } from "../../estilo/datina";
import { Afiche, Cursiva } from "../../estilo/letras";
import { enPoses } from "../../estilo/reloj";
import { SolDeMayo } from "../../estilo/sol";
import { conGuias } from "../../estilo/zonas";
import { Lienzo, mono, piazzolla, saira } from "../comercio-afiches/materiales";
import { Campos } from "./cien";
import copaCaba from "./copa-caba.json";
import copaChaco from "./copa-chaco.json";
import copaCordoba from "./copa-cordoba.json";
import { ACENTO, altura, AMPLIADA, BRECHA, CAMPOS, COPA, CRECE, LUGARES, PERIODO, PLANES, ve, type Version } from "./voces";

const TINTA = "#1d2a40", CREMA = "#fff8e8";
const VIDA = `INDEC, tablas de mortalidad (${PERIODO})`, CENSO = "INDEC (Censo 2022)";
const topes = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FRENA = Easing.out(Easing.cubic), CAMARA = Easing.bezier(0.6, 0, 0.3, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const Quieta = createContext(false);

// La cámara mueve la pintura y no las letras: las pinturas (y las hojas) se dibujan en un plano, y las letras en otro, quieto
const Plano = createContext<"pintura" | "letras" | null>(null);
const Camara: React.FC<{ esc: number; o: [number, number]; corre: [number, number]; children: React.ReactNode }> = ({ esc, o, corre, children }) => (
  <>
    <Plano.Provider value="pintura"><AbsoluteFill style={{ transform: `translate(${corre[0]}px, ${corre[1]}px) scale(${esc})`, transformOrigin: `${o[0]}px ${o[1]}px` }}>{children}</AbsoluteFill></Plano.Provider>
    <Plano.Provider value="letras"><AbsoluteFill>{children}</AbsoluteFill></Plano.Provider>
  </>
);

// ---------- Letras: cada renglón entra subiendo, y todos se van juntos antes del corte
const Escena = createContext({ dura: 0, g: 0 });
const Entra: React.FC<{ en: number; hasta?: number; claro?: boolean; golpe?: boolean; children: React.ReactNode }> = ({ en, hasta, claro, golpe, children }) => {
  const { dura: toda, g } = useContext(Escena), plano = useContext(Plano), dura = hasta ?? toda; // hasta: las letras que se van antes de que termine la escena
  const a = en < 0 ? 1 : interpolate(g, [en, en + 9], [0, 1], { ...topes, easing: FRENA }), sale = interpolate(g, [dura - 2, dura + 4], [1, 0], topes);
  if (plano !== "letras" || a <= 0 || sale <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, a * 1.4) * sale, transform: golpe ? `scale(${lerp(1.14, 1, a)})` : `translateY(${(1 - a) * 44}px)`, transformOrigin: "40% 26%" }}>
      <Lienzo style={{ filter: claro ? "drop-shadow(0 2px 10px rgba(28,34,66,.45))" : "drop-shadow(0 0 12px rgba(255,250,235,.75))" }}>{children}</Lienzo>
    </AbsoluteFill>
  );
};
const Fuente: React.FC<{ texto: React.ReactNode; en: number; ancho?: number }> = ({ texto, en, ancho = 900 }) => {
  const { dura, g } = useContext(Escena), a = interpolate(g, [en, en + 8, dura - 2, dura + 4], [0, 1, 1, 0], topes);
  if (useContext(Plano) !== "letras") return null;
  return <div style={{ position: "absolute", left: 64, width: ancho, bottom: 320, fontFamily: mono, fontWeight: 500, fontSize: 24, color: CREMA, textShadow: "0 1px 8px rgba(20,30,30,.85), 0 0 3px rgba(20,30,30,.8)", opacity: a }}>Fuente: {texto}</div>;
};
// La cifra que cuenta: centrada mientras corre, y al llegar, exactamente como en el cuadro aprobado
const Cuenta: React.FC<{ valor: number; meta: number; y: number; t: number; ancho: number; color: string }> = ({ valor, meta, y, t, ancho, color }) =>
  valor >= meta ? <Afiche x={64} y={y} t={t} ancho={ancho} color={color}>{meta}</Afiche> : <Afiche x={64 + ancho / 2} y={y} t={t} ancla="middle" color={color}>{valor}</Afiche>;

// ---------- Pinturas
const Lamina: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => useContext(Plano) !== "pintura" ? null : <Img src={staticFile(src)} style={{ position: "absolute", width: 1080, height: 1920, ...style }} />;
const dos = (n: number) => String(n).padStart(2, "0");
const paso = (p: number, n: number) => Math.min(n - 1, Math.floor(p * n));

const Hojas: React.FC<{ id: string; en: number; alto: number }> = ({ id, en, alto }) => {
  const { g } = useContext(Escena), quieta = useContext(Quieta);
  if (useContext(Plano) !== "pintura" || quieta || g < en) return null;
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const s = `${id}${i}`, nace = en + i * 13 + random(s) * 8, u = (g - nace) / (62 + random(`${s}v`) * 30);
        if (u <= 0 || u >= 1) return null;
        const x = 210 + random(`${s}x`) * 660 + Math.sin(u * 7 + i) * 34 + u * 60, y = 1660 - alto * 0.52 + u * alto * 0.5;
        return <Img key={i} src={staticFile(`anim-hoja-${id}-${i % 5}.webp`)} style={{ position: "absolute", left: x - 24, top: y - 24, width: 48, height: 48, transform: `rotate(${u * 300 + i * 70}deg) scaleY(${0.55 + 0.45 * Math.abs(Math.cos(u * 9 + i))})`, opacity: interpolate(u, [0, 0.08, 0.9, 1], [0, 1, 1, 0]) }} />;
      })}
    </>
  );
};
const Crece: React.FC<{ i: number; en: number; hasta: number; brote?: number }> = ({ i, en, hasta, brote = 0 }) => {
  const { g } = useContext(Escena), quieta = useContext(Quieta), l = LUGARES[i], alto = 1130 * altura(i);
  const p = g < en ? brote * interpolate(g, [8, 26], [0, 1], { ...topes, easing: FRENA }) : lerp(brote, 1, interpolate(g, [en, hasta], [0, 1], { ...topes, easing: Easing.bezier(0.35, 0.1, 0.5, 1) }));
  const viento = !quieta && g < en ? Math.sin((g / 30) * 2.6) * 1.6 : quieta || p < 1 ? 0 : Math.sin(((g - hasta) / 30) * 1.7) * 0.32 * Math.min(1, (g - hasta) / 20);
  return (
    <>
      <Lamina src={`anim-fondo-${l.id}.jpg`} />
      {p > 0 ? <Lamina src={`anim-crece-${l.id}-${dos(paso(p, 24))}.webp`} style={{ transformOrigin: "540px 1660px", transform: `skewX(${viento}deg) scale(${Math.max(0.03, p) * altura(i)})` }} /> : null}
      <Hojas id={l.id} en={hasta - 6} alto={alto} />
      {i === 0 ? <>
        <Entra en={ve(2, "Una")} hasta={ve(2, "Ciudad") - 5}><Cursiva x={62} y={298} t={66} color={TINTA}>Una persona nacida en la</Cursiva></Entra>
      </> : null}
      <Entra en={ve(i + 2, l.nombre.split(" ")[0])}><Cursiva x={62} y={298} t={66} color={TINTA}>{l.nombre}</Cursiva></Entra>
      <Entra en={i === 0 ? en - 4 : ve(i + 2, l.nombre) + 2}><Cuenta valor={Math.floor(l.anios * p + 1e-6)} meta={l.anios} y={532} t={276} ancho={254} color={TINTA} /><Cursiva x={338} y={530} t={112} color={TINTA}>{Math.floor(l.anios * p + 1e-6) === 1 ? "año" : "años"}</Cursiva></Entra>
      <Fuente texto={VIDA} ancho={360} en={8} />
    </>
  );
};
const NIVELES = [copaCaba, copaCordoba, copaChaco];
const Copa: React.FC<{ i: number; en: number; hasta: number }> = ({ i, en, hasta }) => {
  const { g } = useContext(Escena), l = LUGARES[i], p = interpolate(g, [en, hasta], [0, 1], topes), k = paso(p, 24);
  return (
    <>
      <Lamina src={`anim-copa-${l.id}-vacia.jpg`} />
      {g >= en ? <Lamina src={`anim-copa-${l.id}-${dos(k)}.webp`} /> : null}
      <Entra en={0}><Cursiva x={62} y={298} t={66} color={TINTA}>{l.nombre}</Cursiva></Entra>
      <Entra en={4}><Cuenta valor={g >= en ? NIVELES[i][k] : 0} meta={l.con} y={524} t={264} ancho={244} color={l.tono} /><Afiche x={332} y={524} t={150} ancho={420} color={TINTA}>DE CADA 100</Afiche></Entra>
      <Entra en={8}><Cursiva x={62} y={594} t={42} color={TINTA}>tienen obra social, prepaga o un plan estatal</Cursiva></Entra>
      <Entra en={hasta + 3}><Afiche x={64} y={1276} t={92} color={TINTA} gastada={false}>{100 - l.con}</Afiche><Cursiva x={144} y={1274} t={56} color={TINTA}>no tienen</Cursiva></Entra>
      <Fuente texto={CENSO} ancho={260} en={8} />
    </>
  );
};
// El paisaje con los tres lugares: cada árbol llega al suyo, con su nombre y sus años, y se queda. Los rótulos van con la pintura, así la cámara los lleva con sus árboles
const PISO = 1450, ALTO = 730, XS = [172, 492, 806], TOPE_CHACO = PISO - ALTO * altura(2);
const Rotulos: React.FC<{ n: number; sale?: boolean }> = ({ n, sale }) => {
  const { g, dura } = useContext(Escena), plano = useContext(Plano);
  if (plano !== "pintura") return null;
  return (
    <>
      {LUGARES.slice(0, n).map((l, i) => {
        const a = Math.min(i < n - 1 ? 1 : interpolate(g, [14, 22], [0, 1], { ...topes, easing: FRENA }), sale ? interpolate(g, [dura - 2, dura + 4], [1, 0], topes) : 1);
        return (
          <div key={l.id} style={{ position: "absolute", left: XS[i] - 170, width: 340, bottom: 1920 - PISO + ALTO * altura(i) + 12, textAlign: "center", color: TINTA, textShadow: "0 0 26px rgba(255,250,235,.75), 0 0 6px rgba(255,250,235,.5)", lineHeight: 0.95, opacity: a, transform: g < dura - 2 ? `translateY(${(1 - a) * 34}px)` : undefined }}>
            <div style={{ fontFamily: piazzolla, fontStyle: "italic", fontWeight: 800, fontSize: 38, textWrap: "balance" }}>{l.nombre}</div>
            <div style={{ fontFamily: saira, fontWeight: 900, fontSize: 126, lineHeight: 0.84, marginTop: 6 }}>{l.anios}<span style={{ fontFamily: piazzolla, fontStyle: "italic", fontWeight: 800, fontSize: 44 }}> años</span></div>
          </div>
        );
      })}
    </>
  );
};
// El lugar está vacío hasta que su árbol llega: así se ve un solo árbol, que se achica y queda plantado
const Llega: React.FC<{ n: number }> = ({ n }) => {
  const { g } = useContext(Escena);
  return <>{g < 24 ? <Lamina src={n === 1 ? "anim-fondo-tres.jpg" : `rec_tres_${n - 1}.jpg`} /> : null}<Lamina src={n === 3 ? "rec_tres.jpg" : `rec_tres_${n}.jpg`} style={{ opacity: interpolate(g, [12, 17], [0, 1], topes) }} /></>;
};
const NOTA = <>{VIDA}<br />Diferencia de altura ampliada {AMPLIADA} veces</>;
const Puesto: React.FC<{ i: number }> = ({ i }) => <><Llega n={i + 1} /><Rotulos n={i + 1} /><Fuente texto={NOTA} en={10} /></>;
const Juntos: React.FC = () => (
  <>
    <Llega n={3} /><Rotulos n={3} sale />
    <Entra en={ve(5, "Por")}><Cursiva x={62} y={314} t={82} color={TINTA}>¿Por qué</Cursiva></Entra>
    <Entra en={ve(5, "tanta")}><Afiche x={64} y={476} t={166} ancho={846} color={ACENTO}>TANTA DIFERENCIA?</Afiche></Entra>
    <Fuente texto={NOTA} en={10} />
  </>
);
const Vacia: React.FC = () => (
    <>
      <Lamina src="anim-copa-caba-vacia.jpg" />
      <Entra en={0}><Cursiva x={62} y={344} t={118} color={TINTA}>La cobertura</Cursiva></Entra>
      <Entra en={7} golpe><Afiche x={64} y={604} t={312} ancho={846} color={ACENTO}>DE SALUD</Afiche></Entra>
      <Entra en={32}><Cursiva x={62} y={1296} t={44} color={TINTA}>La copa entera</Cursiva><Cursiva x={62} y={1344} t={44} color={TINTA}>son 100 personas</Cursiva></Entra>
    </>
);

// El título de la cobertura, sobre los mismos tres árboles, con qué es: cada una entra cuando la voz la dice
const Titulo: React.FC = () => {
  const { g } = useContext(Escena), ya = (p: string) => interpolate(g, [ve(6, p), ve(6, p) + 5], [0, 1], topes);
  return (
    <>
      <Lamina src="rec_tres.jpg" />
      <Entra en={ve(6, "Una")}><Cursiva x={62} y={290} t={66} color={TINTA}>Una explicación posible:</Cursiva></Entra>
      <Entra en={ve(6, "la")}><Cursiva x={62} y={376} t={92} color={TINTA}>la cobertura</Cursiva></Entra>
      <Entra en={ve(6, "de")} golpe><Afiche x={64} y={572} t={250} ancho={846} color={ACENTO}>DE SALUD</Afiche></Entra>
      <Entra en={ve(6, "obra")}><Cursiva x={62} y={650} t={54} color={TINTA}>obra social, <tspan fillOpacity={ya("prepaga")}>prepaga</tspan> <tspan fillOpacity={ya("o")}>o plan estatal</tspan></Cursiva></Entra>
    </>
  );
};
const Cien: React.FC = () => useContext(Plano) === "pintura" ? <Campos tiempos={CAMPOS} desde={PLANES.cien.find((e) => e.id === "cien")!.desde} /> : null;

// ---------- Las escenas
const ESCENAS: Record<string, React.ReactElement> = {
  portada: <><Lamina src="rec_portada.jpg" />
    <Entra en={-1} hasta={999}><Cursiva x={62} y={322} t={96} color={TINTA}>El lugar donde</Cursiva><Afiche x={64} y={558} t={236} ancho={846} color={TINTA}>NACÉS</Afiche>
      <Cursiva x={62} y={644} t={80} color={TINTA}>puede definir cuántos</Cursiva><Afiche x={64} y={904} t={232} ancho={846} color={ACENTO}>AÑOS VIVÍS</Afiche></Entra></>,
  lugares: <><Lamina src="rec_lugares.jpg" />
    <Entra en={ve(1, "No")} hasta={ve(1, "la")}><Cursiva x={62} y={322} t={88} color={TINTA}>No es una exageración</Cursiva></Entra>
    <Entra en={ve(1, "diferencia")}><Cursiva x={62} y={322} t={88} color={TINTA}>La diferencia llega a</Cursiva></Entra><Entra en={ve(1, "más")} golpe><Afiche x={64} y={618} t={264} ancho={846} color={ACENTO}>MÁS DE {String(BRECHA)} AÑOS</Afiche></Entra>
    <Entra en={ve(1, "esperanza")}><Cursiva x={62} y={700} t={60} color={TINTA}>de esperanza de vida al nacer</Cursiva></Entra><Fuente texto={VIDA} en={ve(1, "INDEC")} /></>,
  "anios-0": <Crece i={0} {...CRECE[0]} />, "anios-1": <Crece i={1} {...CRECE[1]} />, "anios-2": <Crece i={2} {...CRECE[2]} />, "puesto-0": <Puesto i={0} />, "puesto-1": <Puesto i={1} />, juntos: <Juntos />, vacia: <Vacia />, titulo: <Titulo />,
  "copa-0": <Copa i={0} {...COPA[0]} />, "copa-1": <Copa i={1} {...COPA[1]} />, "copa-2": <Copa i={2} {...COPA[2]} />, cien: <Cien />,
  final: <><Lamina src="rec_final.jpg" />
    <Entra en={ve(10, "Tres")} claro golpe><Afiche x={64} y={410} t={208} ancho={846} color={CREMA}>TRES REALIDADES</Afiche></Entra><Entra en={ve(10, "muy")} claro><Cursiva x={62} y={486} t={72} color={CREMA}>muy distintas dentro del</Cursiva></Entra><Entra en={ve(10, "mismo")} claro golpe><Afiche x={64} y={680} t={176} ancho={600} color={CREMA}>MISMO PAÍS</Afiche></Entra></>,
  pregunta: <><Lamina src="rec_final.jpg" />
    <Entra en={ve(11, "Contame")} claro><Cursiva x={62} y={314} t={92} color={CREMA}>Contame de qué</Cursiva></Entra><Entra en={ve(11, "otra")} claro golpe><Afiche x={64} y={492} t={180} ancho={846} color={CREMA}>OTRA PROVINCIA</Afiche></Entra>
    <Entra en={ve(11, "querés")} claro><Cursiva x={62} y={594} t={92} color={CREMA}>querés saber</Cursiva></Entra></>,
};
// Cómo entra cada escena. "entra": la cámara se mete en un punto de la anterior. "paneo": corre hacia la derecha y un paisaje se vuelve el otro.
// "lleva": el árbol de la anterior va hasta su lugar en la nueva (de un pie de tronco al otro, y a su tamaño). "sigue": el mismo cuadro, con otras letras
type Punto = [number, number];
type Paso = { tipo: "corte" | "paneo" | "sigue" } | { tipo: "entra"; o: Punto; zoom: number } | { tipo: "lleva"; de: Punto; a: Punto; zoom: number };
const PASOS: Record<string, Paso> = {
  portada: { tipo: "corte" }, lugares: { tipo: "corte" }, // la portada, entera desde el primer cuadro y sin transición (el autor, 28 de diciembre)
  "anios-0": { tipo: "entra", o: [150, 1270], zoom: 2.6 }, "anios-1": { tipo: "entra", o: [XS[1], 1330], zoom: 2.4 }, "anios-2": { tipo: "entra", o: [XS[2], 1330], zoom: 2.4 },
  "puesto-0": { tipo: "lleva", de: [540, 1660], a: [XS[0], PISO], zoom: ALTO / 1130 }, "puesto-1": { tipo: "lleva", de: [540, 1660], a: [XS[1], PISO], zoom: ALTO / 1130 },
  juntos: { tipo: "lleva", de: [540, 1660], a: [XS[2], PISO], zoom: ALTO / 1130 }, vacia: { tipo: "lleva", de: [XS[0], PISO], a: [540, 1550], zoom: 890 / ALTO }, "copa-0": { tipo: "sigue" }, "copa-1": { tipo: "paneo" }, "copa-2": { tipo: "paneo" },
  titulo: { tipo: "sigue" }, cien: { tipo: "lleva", de: [XS[0], PISO], a: [487, 1560], zoom: 843 / ALTO },
  pregunta: { tipo: "sigue" },
};
// Al final se llega desde la copa de Chaco, que va a su lugar, o desde los tres renglones, corriendo la cámara
const FINAL: Record<Version, Paso> = { copa: { tipo: "lleva", de: [540, 1550], a: [XS[2], PISO], zoom: (PISO - TOPE_CHACO) / 890 }, cien: { tipo: "paneo" } };
const CORRE = 22, UNION = 300;

const Una: React.FC<{ v: Version; i: number }> = ({ v: version, i }) => {
  const f0 = useCurrentFrame(), { fps } = useVideoConfig(), quieta = useContext(Quieta), plan = PLANES[version], { id, desde, dura } = plan[i], f = f0 - desde;
  const paso = (k: number): Paso | undefined => plan[k].id === "final" ? FINAL[version] : PASOS[plan[k].id], yo = paso(i)!, sig = paso(i + 1), cola = !sig ? 60 : sig.tipo === "corte" ? 0 : sig.tipo === "sigue" ? 6 : CORRE;
  if (f < 0 || f >= dura + cola) return null;
  const a = yo.tipo === "corte" || yo.tipo === "sigue" ? 1 : interpolate(f, [0, CORRE], [0, 1], { ...topes, easing: CAMARA });
  const b = !sig || sig.tipo === "sigue" ? 0 : interpolate(f, [dura, dura + CORRE], [0, 1], { ...topes, easing: CAMARA });
  // El acercamiento lento de la espera, que no se corta entre dos escenas con el mismo cuadro
  const ini = yo.tipo === "sigue" ? plan[i - 1].desde : desde, fin = sig?.tipo === "sigue" ? plan[i + 1].desde + plan[i + 1].dura : desde + dura;
  const v = quieta || id === "cien" ? 0 : interpolate(f0, [ini, fin + CORRE], [0, 1], topes);
  let x = 0, corre: Punto = [0, 0], esc = 1 + 0.028 * v, o: Punto = i === 0 || i === 1 ? [540, 1500] : [540, 760], op = 1, mask: string | undefined;
  if (i === 1 && !quieta) {
    // Recorre el país de la Ciudad al palmar y después se aleja hasta ver los tres lugares
    const c = interpolate(f, [0, dura * 0.52], [0, 1], { ...topes, easing: Easing.inOut(Easing.sin) }), z = interpolate(f, [dura * 0.5, dura * 0.8], [1, 0], { ...topes, easing: CAMARA });
    esc = 1 + 0.55 * z; o = [lerp(0, 1080, c), 1500];
  }
  if (id === "anios-0" && !quieta) {
    // De cerca, sobre el brote, y se aleja mientras crece el árbol
    const z = interpolate(f, [CRECE[0].en - 4, CRECE[0].hasta + 6], [1, 0], { ...topes, easing: CAMARA });
    esc = lerp(esc, 1.75, z); o = [540, lerp(760, 1920, z)];
  }
  if (yo.tipo === "paneo" && a < 1) { x = 1080 * (1 - a); mask = `linear-gradient(to right, transparent 0, #000 ${Math.max(1, UNION * Math.sin(Math.PI * a))}px)`; }
  if (sig?.tipo === "paneo" && b > 0) x = -1080 * b + UNION * Math.sin(Math.PI * b);
  if (yo.tipo === "entra" && a < 1) { esc *= lerp(1.12, 1, a); op = interpolate(a, [0.25, 0.8], [0, 1], topes); }
  if (yo.tipo === "lleva" && a < 1) esc *= lerp(1.05, 1, a);
  if (sig?.tipo === "entra" && b > 0) { o = sig.o; esc *= Math.pow(sig.zoom, b); }
  if (sig?.tipo === "lleva" && b > 0) {
    // El pie del árbol con el acercamiento que ya traía la escena, y de ahí hasta su lugar
    const pie: Punto = [o[0] + (sig.de[0] - o[0]) * esc, o[1] + (sig.de[1] - o[1]) * esc], s = lerp(esc, sig.zoom, b), va: Punto = [lerp(pie[0], sig.a[0], b), lerp(pie[1], sig.a[1], b)];
    corre = [va[0] - sig.de[0], va[1] - sig.de[1]]; o = sig.de; esc = s; op = interpolate(b, [/^(puesto|juntos)/.test(plan[i + 1].id) ? 0.74 : 0.45, 1], [1, 0], topes); // el árbol va entero hasta su lugar
    const c: Punto = [va[0], va[1] - 560 * s], borde = interpolate(b, [0, 0.35], [2400, 640 * s], topes);
    mask = `radial-gradient(ellipse ${borde}px ${borde * 1.35}px at ${c[0]}px ${c[1]}px, #000 45%, transparent 92%)`;
    // y que nunca se vea el borde de la pintura cuando se achica o se corre
    const pluma = 260 * Math.min(1, b * 5), lado = (en: number, largo: number) => `transparent ${en}px, #000 ${en + pluma}px, #000 ${en + largo - pluma}px, transparent ${en + largo}px`;
    mask += `, linear-gradient(to right, ${lado(va[0] - sig.de[0] * s, 1080 * s)}), linear-gradient(to bottom, ${lado(va[1] - sig.de[1] * s, 1920 * s)})`;
  }
  const g = enPoses(f, fps), espera = yo.tipo === "lleva" && version === "copa" ? 12 : 0; // en los arbolitos, las letras van con su palabra
  return (
    <Escena.Provider value={{ dura: dura - espera, g: g - espera }}>
      <AbsoluteFill style={{ opacity: op, maskImage: mask, maskComposite: "intersect", transform: x ? `translateX(${x}px)` : undefined }}>
        <Camara esc={esc} o={o} corre={corre}>{ESCENAS[id]}</Camara>
      </AbsoluteFill>
    </Escena.Provider>
  );
};
const Reel: React.FC<{ v: Version; quieta?: boolean }> = ({ v, quieta = false }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), g = enPoses(f, fps), plan = PLANES[v], n = plan.length - 1;
  // La que lleva su árbol va encima de la siguiente. "anios-2" va también encima de "juntos" cuando a "juntos" le toca llevar el suyo
  const SOBRE: Record<string, number> = { "anios-0": 1.5, "anios-1": 1.5, "anios-2": 2.6, "copa-2": 1.5, titulo: 1.5, juntos: v === "copa" ? 1.5 : 0 }, capa = (i: number) => i + (SOBRE[plan[i].id] ?? 0);
  const orden = plan.slice(0, n).map((_, i) => i).sort((a, b) => capa(a) - capa(b));
  const claro = f >= plan[n - 2].desde + 8, fin = plan[n].desde;
  return (
    <Quieta.Provider value={quieta}>
      <AbsoluteFill style={{ background: "#cfe3e6" }}>
        {orden.map((i) => <Una key={i} v={v} i={i} />)}
        <div style={{ position: "absolute", right: 132, top: 184, display: "flex", alignItems: "center", gap: 8 }}><SolDeMayo t={quieta ? 0 : g / 30} tamano={70} /><LogoDatina alto={44} color={claro ? CREMA : TINTA} /></div>
        <Sequence from={fin} layout="none"><CierreSol velocidad={1.5} /></Sequence>
        {plan.flatMap((e) => e.voz.map((t) => <Sequence key={t.archivo} from={e.desde + t.en} durationInFrames={t.dura + 3} layout="none"><Audio src={staticFile(t.archivo)} volume={0.7} /></Sequence>))}
      </AbsoluteFill>
    </Quieta.Provider>
  );
};
export const ReelVida = conGuias((p: { quieta?: boolean }) => <Reel v="copa" {...p} />);
export const ReelCien = conGuias((p: { quieta?: boolean }) => <Reel v="cien" {...p} />);
