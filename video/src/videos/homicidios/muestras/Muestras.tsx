// Cuadros fijos para que el autor elija el aspecto del reel de homicidios (21 de diciembre de 2026). Tres estilos, las mismas
// cuatro escenas. Nada está aprobado. Todas las cifras salen de src/datos/homicidios.json.
import React from "react";
import { AbsoluteFill } from "remotion";
import datos from "../../../datos/homicidios.json";
import provincias from "../../../datos/provincias.json";
import { DATINA, FirmaDatina, robotoFlex, robotoMono } from "../../../estilo/datina";
import { PAPEL, Papel } from "../../../estilo/papel";
import { n0, tasa } from "../../../estilo/textos";
import { GuiaZonasSeguras } from "../../../estilo/zonas";
import { CREMA, mono, piazzolla, saira, TINTA } from "../../comercio-afiches/materiales";

export type Estilo = "laminas" | "papel" | "letras";
export type Cuadro = "pregunta" | "pais" | "provincias" | "nueve";

// ─── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────
type Anio = { tasa: number; victimas: number };
type Prov = { codigo: string; nombre: string; anios: Record<string, Anio> };
const PROV = datos.provincias as unknown as Prov[];
const A0 = datos.inicio;
const A1 = datos.anio;
const tasaDe = (c: string, anio: number) => PROV.find((p) => p.codigo === c)!.anios[String(anio)].tasa;
const SERIE = datos.serie as { anio: number; tasa: number }[];
const PAIS0 = SERIE.find((s) => s.anio === A0)!.tasa;
const PAIS1 = SERIE.find((s) => s.anio === A1)!.tasa;
const SUBIERON = PROV.filter((p) => tasaDe(p.codigo, A1) > tasaDe(p.codigo, A0));
const BAJARON = PROV.length - SUBIERON.length;
const DECIMOS = Math.round((datos.santaFe as { parte: number }).parte * 10);
const { menos: MENOS_SF, menosPais: MENOS_PAIS, salto: SALTO } = { ...(datos.santaFe as { menos: number; menosPais: number }), salto: datos.salto };
if (PROV.length !== 24 || SUBIERON.length !== 1 || DECIMOS !== 9) throw new Error("Cambiaron los datos: revisar los textos de las muestras");
const EXC = SUBIERON[0];
const FUENTE = `Fuente: SNIC, Ministerio de Seguridad Nacional (${A1})`;
const MEDIDA = "Víctimas de homicidios dolosos cada 100.000 habitantes";
const PIE_NUEVE = `${n0(MENOS_SF)} de las ${n0(MENOS_PAIS)} víctimas menos entre ${SALTO - 1} y ${SALTO}`;

// ─── El mapa ────────────────────────────────────────────────────────────────────────────────────────────────────
type Pt = [number, number];
const merc = ([lon, lat]: number[]): Pt => [(lon * Math.PI) / 180, -Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))];
const FORMAS = (provincias as unknown as { features: { properties: { codigo_indec: string }; geometry: { coordinates: number[][][][] } }[] }).features.map((f) => ({
  codigo: f.properties.codigo_indec,
  anillos: f.geometry.coordinates.map((p) => p[0]).filter((r) => r.every(([lon, lat]) => lat > -56 && lon < -50)).map((r) => r.map(merc)),
}));
const TODOS = FORMAS.flatMap((f) => f.anillos.flat());
const [X0, X1, Y0, Y1] = [Math.min(...TODOS.map((p) => p[0])), Math.max(...TODOS.map((p) => p[0])), Math.min(...TODOS.map((p) => p[1])), Math.max(...TODOS.map((p) => p[1]))];
// De 0 a 1000 de alto
const U = 1000 / (Y1 - Y0);
export const ANCHO_MAPA = (X1 - X0) * U;
const caminoDe = (rs: Pt[][], minimo = 0.8) =>
  rs
    .map((r) => {
      const q = r.map(([x, y]) => [(x - X0) * U, (y - Y0) * U] as Pt).reduce<Pt[]>((o, p) => (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) >= minimo ? [...o, p] : o), []);
      return q.length > 2 ? `M${q.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z` : "";
    })
    .join("");
const MAPA = FORMAS.map((f) => {
  const pts = [...f.anillos].sort((a, b) => b.length - a.length)[f.codigo === "94" ? 1 : 0].map(([x, y]) => [(x - X0) * U, (y - Y0) * U]);
  const tf = f.codigo === "94" ? f.anillos.find((r) => r[0][0] < (-67 * Math.PI) / 180)!.map(([x, y]) => [(x - X0) * U, (y - Y0) * U]) : pts;
  return { codigo: f.codigo, d: caminoDe(f.anillos), cx: tf.reduce((s, p) => s + p[0], 0) / tf.length, cy: tf.reduce((s, p) => s + p[1], 0) / tf.length, abajo: Math.max(...tf.map((p) => p[1])) };
});
if (!FORMAS.find((f) => f.codigo === "94")!.anillos.some((r) => r[0][0] > (-60 * Math.PI) / 180)) throw new Error("Faltan las Malvinas");
export const CONTORNO = MAPA.map((m) => m.d).join("");
const lugar = (c: string) => MAPA.find((m) => m.codigo === c)!;

// ─── Letras ─────────────────────────────────────────────────────────────────────────────────────────────────────
type T = { x: number; y: number; t: number; color?: string; ancla?: "start" | "middle" | "end"; ancho?: number; opacidad?: number; peso?: number; wdth?: number; estira?: number; children: React.ReactNode };
const base = (p: T) => ({ x: p.x, y: p.y, fontSize: p.t, fill: p.color ?? TINTA, textAnchor: p.ancla ?? "start", textLength: p.ancho, lengthAdjust: "spacingAndGlyphs" as const, opacity: p.opacidad });
const Grita: React.FC<T> = (p) => <text {...base(p)} fontFamily={saira} fontWeight={900}>{p.children}</text>;
const Cursiva: React.FC<T> = (p) => <text {...base(p)} fontFamily={piazzolla} fontStyle="italic" fontWeight={800} letterSpacing="-0.02em">{p.children}</text>;
const Maquina: React.FC<T> = (p) => <text {...base(p)} fontFamily={mono} fontWeight={700}>{p.children}</text>;
const Flex: React.FC<T> = (p) => <text {...base(p)} fontFamily={robotoFlex} fontWeight={p.peso ?? 700} style={{ fontVariationSettings: `"wdth" ${p.wdth ?? 100}, "opsz" 144` }}>{p.children}</text>;
const FlexMono: React.FC<T> = (p) => <text {...base(p)} fontFamily={robotoMono} fontWeight={p.peso ?? 500}>{p.children}</text>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>;

// ═══ A. LÁMINAS ═════════════════════════════════════════════════════════════════════════════════════════════════
// Una lámina = 1 víctima cada 100.000 habitantes. La última lámina de cada pila es más fina si la tasa no es entera: el alto es exacto
const CIELO = "#79b4e3";
const SOL = "#f8b91b";
const AZUL = "#1f64a8";
const CORRE = -0.2;
type Vista = { x: number; y: number; e: number; caida: number; alto: number };
const mat = (v: Vista, sube: number) => `matrix(${v.e} 0 ${CORRE * v.e} ${v.caida * v.e} ${v.x} ${v.y - sube})`;
const FIJO = { vectorEffect: "non-scaling-stroke" } as const;
const Pila: React.FC<{ d: string; v: Vista; altura: number; color: string }> = ({ d, v, altura, color }) => (
  <g strokeLinejoin="round">
    {Array.from({ length: Math.ceil(altura) }, (_, i) => {
      const h = Math.min(1, altura - i) * v.alto;
      const s = i * v.alto;
      return (
        <React.Fragment key={i}>
          <path d={d} transform={mat(v, s)} fill={TINTA} stroke={TINTA} strokeWidth={2.4} {...FIJO} />
          {Array.from({ length: Math.ceil((h * 0.65) / 2.5) }, (_, k) => <path key={k} d={d} transform={mat(v, s + h * 0.35 + k * 2.5)} fill={color} />)}
          <path d={d} transform={mat(v, s + h)} fill={color} stroke={TINTA} strokeWidth={2.4} {...FIJO} />
        </React.Fragment>
      );
    })}
  </g>
);
const PilasProvincias: React.FC<{ v: Vista; anio: number; color: (c: string) => string }> = ({ v, anio, color }) => (
  <>
    {[...MAPA].sort((a, b) => a.cy - b.cy).map((m) => <Pila key={m.codigo} d={m.d} v={v} altura={tasaDe(m.codigo, anio)} color={color(m.codigo)} />)}
  </>
);
const Laminas: React.FC<{ cuadro: Cuadro }> = ({ cuadro }) => {
  if (cuadro === "pregunta")
    return (
      <AbsoluteFill style={{ background: CIELO }}>
        <Svg>
          <Cursiva x={60} y={330} t={76}>¿Somos un país</Cursiva>
          <Grita x={56} y={540} t={196}>MÁS SEGURO</Grita>
          <Cursiva x={60} y={625} t={76}>que hace {A1 - A0} años?</Cursiva>
          <PilasProvincias v={{ x: 395, y: 800, e: 0.98, caida: 0.72, alto: 11 }} anio={A0} color={() => CREMA} />
        </Svg>
      </AbsoluteFill>
    );
  if (cuadro === "pais") {
    const v = (x: number): Vista => ({ x, y: 960, e: 0.72, caida: 0.66, alto: 34 });
    return (
      <AbsoluteFill style={{ background: AZUL }}>
        <Svg>
          <Cursiva x={60} y={345} t={76} color={CREMA}>En homicidios, sí:</Cursiva>
          <Grita x={57} y={470} t={132} color={CREMA}>MENOS DE LA MITAD</Grita>
          <Maquina x={60} y={530} t={27} color={CREMA}>{MEDIDA}</Maquina>
          <Pila d={CONTORNO} v={v(200)} altura={PAIS0} color={CREMA} />
          <Pila d={CONTORNO} v={v(640)} altura={PAIS1} color={SOL} />
          <Grita x={70} y={775} t={140} color={CREMA}>{tasa(PAIS0)}</Grita>
          <Grita x={535} y={915} t={140} color={SOL}>{tasa(PAIS1)}</Grita>
          <Maquina x={72} y={640} t={40} color={CREMA}>{A0}</Maquina>
          <Maquina x={537} y={780} t={40} color={SOL}>{A1}</Maquina>
          <Maquina x={60} y={1520} t={27} color={CREMA}>1 lámina = 1 víctima cada 100.000 habitantes</Maquina>
          <Grita x={60} y={1590} t={34} color={CREMA}>{FUENTE}</Grita>
        </Svg>
      </AbsoluteFill>
    );
  }
  if (cuadro === "provincias") {
    const v: Vista = { x: 385, y: 672, e: 1.0, caida: 0.74, alto: 13 };
    const m = lugar(EXC.codigo);
    const px = v.x + v.e * (m.cx + CORRE * m.cy);
    const py = v.y + v.e * v.caida * m.cy - tasaDe(EXC.codigo, A1) * v.alto;
    return (
      <AbsoluteFill style={{ background: CIELO }}>
        <Svg>
          <Cursiva x={60} y={345} t={76}>Bajaron en</Cursiva>
          <Grita x={56} y={500} t={170}>{BAJARON} DE LAS 24</Grita>
          <Maquina x={60} y={556} t={27}>{MEDIDA}</Maquina>
          <PilasProvincias v={v} anio={A1} color={(c) => (c === EXC.codigo ? SOL : CREMA)} />
          <path d={`M${px - 16} ${py + 4}L372 692`} stroke={TINTA} strokeWidth={5} />
          <Grita x={60} y={712} t={56}>{EXC.nombre}, la excepción</Grita>
          <Maquina x={62} y={758} t={30}>{EXC.anios[A0].victimas} víctimas en {A0}</Maquina>
          <Maquina x={62} y={798} t={30}>{EXC.anios[A1].victimas} en {A1}</Maquina>
          <Grita x={950} y={1500} t={150} ancla="end">{A1}</Grita>
          {/* CABA no se ve a esta escala: va ampliada, con su misma altura */}
          <Pila d={lugar("02").d} v={{ x: 865 - 11 * (lugar("02").cx + CORRE * lugar("02").cy), y: 1130 - 11 * 0.74 * lugar("02").cy, e: 11, caida: 0.74, alto: 13 }} altura={tasaDe("02", A1)} color={CREMA} />
          <Maquina x={865} y={1235} t={27} ancla="middle">CABA,</Maquina>
          <Maquina x={865} y={1267} t={27} ancla="middle">ampliada</Maquina>
          <Grita x={60} y={1590} t={34}>{FUENTE}</Grita>
        </Svg>
      </AbsoluteFill>
    );
  }
  const sf = lugar("82");
  return (
    <AbsoluteFill style={{ background: SOL }}>
      <Svg>
        <Grita x={56} y={480} t={236} ancho={890}>9 DE CADA 10</Grita>
        <Cursiva x={60} y={575} t={68}>víctimas menos en el país</Cursiva>
        <Cursiva x={60} y={650} t={68}>fueron de Santa Fe</Cursiva>
        {Array.from({ length: 10 }, (_, i) => {
          const v: Vista = { x: 60 + (i % 5) * 178 + 95 - 1.45 * (sf.cx + CORRE * sf.cy), y: 860 + Math.floor(i / 5) * 330 - 1.45 * 0.72 * (sf.cy - 60), e: 1.45, caida: 0.72, alto: 26 };
          return i < DECIMOS ? <Pila key={i} d={sf.d} v={v} altura={1} color={CREMA} /> : <path key={i} d={sf.d} transform={mat(v, 0)} fill="none" stroke={TINTA} strokeWidth={4} strokeDasharray="10 9" {...FIJO} />;
        })}
        <Maquina x={60} y={1520} t={29}>{PIE_NUEVE}</Maquina>
        <Grita x={60} y={1590} t={34}>{FUENTE}</Grita>
      </Svg>
    </AbsoluteFill>
  );
};

// ═══ B. PAPEL Y LÍNEA ═══════════════════════════════════════════════════════════════════════════════════════════
const { celeste, celesteFuerte, celesteSuave, sol: SOL_D, tinta } = DATINA;
const GRIS = "#5f646b";
const gx = (a: number) => 130 + ((a - A0) / (A1 - A0)) * 690;
const gy = (y0: number, v: number, alto = 620, tope = 10) => y0 - (v / tope) * alto;
const linea = (y0: number, s: { anio: number; tasa: number }[]) => `M${s.map((p) => `${gx(p.anio).toFixed(1)} ${gy(y0, p.tasa).toFixed(1)}`).join("L")}`;
// De la tasa al color: cinco tramos, en la escala celeste del sitio
const TRAMOS: [number, string, string][] = [[2, "#e6f0f9", "0 a 2"], [4, "#c0d9f0", "2 a 4"], [6, "#93bfe6", "4 a 6"], [8, "#5b97cc", "6 a 8"], [99, celesteFuerte, "más de 8"]];
const tono = (v: number) => TRAMOS.find(([h]) => v < h)![1];
const MapaPlano: React.FC<{ x: number; y: number; e: number; anio: number }> = ({ x, y, e, anio }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    {MAPA.map((m) => <path key={m.codigo} d={m.d} fill={tono(tasaDe(m.codigo, anio))} stroke={PAPEL} strokeWidth={1.6} {...FIJO} />)}
    {/* CABA no se ve a esta escala: va ampliada, unida a su lugar */}
    <path d={`M${lugar("02").cx} ${lugar("02").cy}L${lugar("02").cx + 62} ${lugar("02").cy - 30}`} stroke={tinta} strokeWidth={2} {...FIJO} />
    <circle cx={lugar("02").cx + 78} cy={lugar("02").cy - 38} r={21} fill={tono(tasaDe("02", anio))} stroke={tinta} strokeWidth={2} {...FIJO} />
  </g>
);
const PapelLinea: React.FC<{ cuadro: Cuadro }> = ({ cuadro }) => {
  let dentro: React.ReactNode;
  if (cuadro === "pregunta")
    dentro = (
      <>
        <Flex x={60} y={420} t={122} peso={800} wdth={75} color={tinta}>¿Somos un país</Flex>
        <rect x={52} y={462} width={606} height={118} fill={SOL_D} />
        <Flex x={60} y={562} t={122} peso={800} wdth={75} color={tinta}>más seguro</Flex>
        <Flex x={60} y={700} t={112} peso={800} wdth={75} color={tinta}>que hace {A1 - A0} años?</Flex>
        <line x1={130} x2={820} y1={1440} y2={1440} stroke={tinta} strokeWidth={3} />
        <circle cx={130} cy={gy(1440, PAIS0)} r={20} fill={celesteFuerte} />
        <path d={linea(1440, SERIE.slice(0, 4))} stroke={celesteFuerte} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <FlexMono x={130} y={1495} t={38} ancla="middle" color={GRIS}>{A0}</FlexMono>
        <FlexMono x={820} y={1495} t={38} ancla="middle" color={GRIS}>{A1}</FlexMono>
        <Flex x={820} y={1400} t={150} ancla="middle" color={celesteFuerte} peso={800}>?</Flex>
      </>
    );
  else if (cuadro === "pais")
    dentro = (
      <>
        <Flex x={60} y={400} t={96} peso={800} wdth={75} color={tinta}>En homicidios, sí:</Flex>
        <Flex x={60} y={510} t={96} peso={800} wdth={75} color={tinta}>menos de la mitad</Flex>
        <Flex x={60} y={580} t={35} peso={450} color={GRIS}>{MEDIDA}</Flex>
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={130} x2={820} y1={gy(1420, v)} y2={gy(1420, v)} stroke={v ? "#d8d3bd" : tinta} strokeWidth={v ? 2 : 3} />
            <FlexMono x={108} y={gy(1420, v) + 12} t={34} ancla="end" color={GRIS}>{v}</FlexMono>
          </g>
        ))}
        <path d={linea(1420, SERIE)} stroke={celesteFuerte} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={gx(A0)} cy={gy(1420, PAIS0)} r={19} fill={celesteFuerte} />
        <circle cx={gx(A1)} cy={gy(1420, PAIS1)} r={24} fill={SOL_D} stroke={tinta} strokeWidth={5} />
        <Flex x={136} y={gy(1420, 3.6)} t={120} peso={800} wdth={75} color={celesteFuerte}>{tasa(PAIS0)}</Flex>
        <Flex x={800} y={gy(1420, 0) - 34} t={190} peso={900} wdth={75} ancla="end" color={tinta}>{tasa(PAIS1)}</Flex>
        {[A0, A1].map((a) => <FlexMono key={a} x={gx(a)} y={1475} t={38} ancla="middle" color={GRIS}>{a}</FlexMono>)}
      </>
    );
  else if (cuadro === "provincias")
    dentro = (
      <>
        <Flex x={60} y={400} t={96} peso={800} wdth={75} color={tinta}>Bajaron en {BAJARON}</Flex>
        <Flex x={60} y={510} t={88} peso={800} wdth={75} color={tinta}>de las 24 jurisdicciones</Flex>
        <Flex x={60} y={580} t={35} peso={450} color={GRIS}>{MEDIDA}</Flex>
        {[A0, A1].map((a, i) => (
          <g key={a}>
            <Flex x={70 + i * 455} y={690} t={76} peso={800} wdth={75} color={tinta}>{a}</Flex>
            <MapaPlano x={60 + i * 455} y={715} e={0.67} anio={a} />
          </g>
        ))}
        <path d={`M${515 + 0.67 * lugar(EXC.codigo).cx} ${715 + 0.67 * lugar(EXC.codigo).cy}L690 690`} stroke={tinta} strokeWidth={3} />
        <Flex x={700} y={650} t={42} peso={800} color={tinta}>{EXC.nombre}, no:</Flex>
        <Flex x={700} y={690} t={33} peso={500} color={tinta}>de {EXC.anios[A0].victimas} a {EXC.anios[A1].victimas} víctimas</Flex>
        {TRAMOS.map(([, c, r], i) => (
          <g key={r}>
            <rect x={60 + i * 172} y={1440} width={172} height={30} fill={c} />
            <FlexMono x={60 + i * 172 + 86} y={1505} t={28} ancla="middle" color={GRIS}>{r}</FlexMono>
          </g>
        ))}
      </>
    );
  else
    dentro = (
      <>
        <Flex x={58} y={480} t={205} ancho={888} peso={900} wdth={25} color={tinta}>9 de cada 10</Flex>
        <Flex x={60} y={575} t={64} peso={600} color={tinta}>víctimas menos en el país</Flex>
        <Flex x={60} y={655} t={64} peso={600} color={tinta}>fueron de Santa Fe</Flex>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={64 + (i % 5) * 178} y={770 + Math.floor(i / 5) * 320} width={154} height={290} rx={4} fill={i < DECIMOS ? celeste : "none"} stroke={i < DECIMOS ? celesteFuerte : GRIS} strokeWidth={4} strokeDasharray={i < DECIMOS ? undefined : "12 10"} />
        ))}
        <Flex x={60} y={1500} t={36} peso={500} color={GRIS}>{PIE_NUEVE}</Flex>
      </>
    );
  return (
    <AbsoluteFill style={{ background: PAPEL }}>
      <Papel />
      <Svg>
        {dentro}
        {cuadro === "pregunta" ? null : <Flex x={60} y={1580} t={30} peso={450} color={GRIS}>{FUENTE}</Flex>}
      </Svg>
    </AbsoluteFill>
  );
};

// ═══ C. LA LETRA ES EL GRÁFICO ══════════════════════════════════════════════════════════════════════════════════
// La angosta del logo de Datina, estirada: todas las cifras miden lo mismo de ancho y su alto es proporcional a la tasa.
// 0,711 es el alto de las cifras de Roboto Flex sobre el cuerpo de la letra
const CAP = 0.711;
const Estirada: React.FC<{ x: number; y: number; ancho: number; alto: number; color: string; children: string }> = ({ x, y, ancho, alto, color, children }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${alto / (200 * CAP)})`}>
    <text fontFamily={robotoFlex} fontWeight={900} fontSize={200} fill={color} textLength={ancho} lengthAdjust="spacingAndGlyphs" style={{ fontVariationSettings: '"wdth" 25, "opsz" 144' }}>{children}</text>
  </g>
);
// Las 24 donde caen en el mapa, en una grilla de casilleros
const GRILLA: [string, string, number, number][] = [
  ["38", "Jujuy", 1, 0], ["34", "Formosa", 3, 0], ["66", "Salta", 1, 1], ["22", "Chaco", 3, 1], ["54", "Misiones", 5, 1], ["10", "Catam.", 0, 2], ["90", "Tucumán", 1, 2], ["86", "S. del E.", 2, 2], ["82", "Santa Fe", 3, 2], ["18", "Corrient.", 4, 2],
  ["46", "La Rioja", 0, 3], ["70", "San Juan", 1, 3], ["14", "Córdoba", 2, 3], ["30", "E. Ríos", 4, 3], ["50", "Mendoza", 0, 4], ["74", "San Luis", 1, 4], ["42", "La Pampa", 2, 4], ["06", "Bs. As.", 3, 4], ["02", "CABA", 4, 4],
  ["58", "Neuquén", 0, 5], ["62", "R. Negro", 1, 5], ["26", "Chubut", 2, 5], ["78", "S. Cruz", 3, 5], ["94", "T. del F.", 4, 5],
];
if (new Set(GRILLA.map((g) => g[0])).size !== 24) throw new Error("La grilla no tiene las 24");
const Letras: React.FC<{ cuadro: Cuadro }> = ({ cuadro }) => {
  const FONDO = { pregunta: celesteFuerte, pais: PAPEL, provincias: celesteSuave, nueve: SOL_D }[cuadro];
  let dentro: React.ReactNode;
  if (cuadro === "pregunta")
    dentro = (
      <>
        <Flex x={60} y={395} t={84} peso={600} color="#fff">¿Somos un país</Flex>
        <Estirada x={56} y={960} ancho={890} alto={370} color="#fff">MÁS</Estirada>
        <Estirada x={56} y={1385} ancho={890} alto={385} color={SOL_D}>SEGURO</Estirada>
        <Flex x={60} y={1500} t={84} peso={600} color="#fff">que hace {A1 - A0} años?</Flex>
      </>
    );
  else if (cuadro === "pais")
    dentro = (
      <>
        <Flex x={60} y={400} t={84} peso={700} color={tinta}>En homicidios, sí:</Flex>
        <Flex x={60} y={495} t={84} peso={700} color={tinta}>menos de la mitad</Flex>
        <Flex x={60} y={560} t={35} peso={450} color={GRIS}>{MEDIDA}</Flex>
        <Estirada x={60} y={1365} ancho={425} alto={PAIS0 * 96} color={celeste}>{tasa(PAIS0)}</Estirada>
        <Estirada x={525} y={1365} ancho={425} alto={PAIS1 * 96} color={celesteFuerte}>{tasa(PAIS1)}</Estirada>
        <line x1={60} x2={950} y1={1380} y2={1380} stroke={tinta} strokeWidth={5} />
        <FlexMono x={62} y={1440} t={46} color={tinta}>{A0}</FlexMono>
        <FlexMono x={527} y={1440} t={46} color={tinta}>{A1}</FlexMono>
      </>
    );
  else if (cuadro === "provincias")
    dentro = (
      <>
        <Flex x={60} y={400} t={84} peso={700} color={tinta}>Bajaron en {BAJARON}</Flex>
        <Flex x={60} y={495} t={84} peso={700} color={tinta}>de las 24 jurisdicciones</Flex>
        <rect x={62} y={530} width={30} height={30} fill="none" stroke={tinta} strokeWidth={3} />
        <Flex x={104} y={558} t={34} color={tinta} peso={500}>{A0}</Flex>
        <rect x={210} y={530} width={30} height={30} fill={celesteFuerte} />
        <Flex x={252} y={558} t={34} color={tinta} peso={500}>{A1}, víctimas cada 100.000 habitantes</Flex>
        {GRILLA.map(([c, n, i, j]) => {
          const x = 60 + i * 150;
          const y = 715 + j * 153;
          const h = (v: number) => (v / 10) * 104;
          const sube = c === EXC.codigo;
          return (
            <g key={c}>
              <rect x={x} y={y - h(tasaDe(c, A1))} width={136} height={h(tasaDe(c, A1))} fill={sube ? SOL_D : celesteFuerte} />
              <rect x={x} y={y - h(tasaDe(c, A0))} width={136} height={h(tasaDe(c, A0))} fill="none" stroke={tinta} strokeWidth={3} />
              <Flex x={x} y={y + 31} t={30} peso={sube ? 900 : 600} wdth={75} color={tinta}>{n}</Flex>
            </g>
          );
        })}
      </>
    );
  else
    dentro = (
      <>
        <Estirada x={50} y={1010} ancho={430} alto={720} color={tinta}>9</Estirada>
        <Flex x={530} y={620} t={92} peso={800} wdth={75} color={tinta}>de cada 10</Flex>
        <Flex x={530} y={730} t={92} peso={800} wdth={75} color={tinta}>víctimas</Flex>
        <Flex x={530} y={840} t={92} peso={800} wdth={75} color={tinta}>menos en</Flex>
        <Flex x={530} y={950} t={92} peso={800} wdth={75} color={tinta}>el país</Flex>
        <Flex x={60} y={1130} t={76} peso={600} color={tinta}>fueron de</Flex>
        <Estirada x={56} y={1410} ancho={890} alto={230} color={celesteFuerte}>SANTA FE</Estirada>
        <Flex x={60} y={1500} t={36} peso={500} color={tinta}>{PIE_NUEVE}</Flex>
      </>
    );
  return (
    <AbsoluteFill style={{ background: FONDO }}>
      <Svg>
        {dentro}
        {cuadro === "pregunta" ? null : <Flex x={60} y={1580} t={30} peso={500} color={cuadro === "nueve" ? tinta : GRIS}>{FUENTE}</Flex>}
      </Svg>
    </AbsoluteFill>
  );
};

const ESTILOS = { laminas: Laminas, papel: PapelLinea, letras: Letras };
export const Muestra: React.FC<{ estilo: Estilo; cuadro: Cuadro; guias?: boolean }> = ({ estilo, cuadro, guias = false }) => {
  const Dibujo = ESTILOS[estilo];
  const claro = (estilo === "laminas" && cuadro === "pais") || (estilo === "letras" && cuadro === "pregunta");
  return (
    <AbsoluteFill>
      <Dibujo cuadro={cuadro} />
      <FirmaDatina zonaSegura color={claro ? "#ffffff" : estilo === "papel" ? undefined : TINTA} />
      <GuiaZonasSeguras visible={guias} />
    </AbsoluteFill>
  );
};
