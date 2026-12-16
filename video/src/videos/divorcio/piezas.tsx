// Las piezas de los dos reels sobre separaciones: la torta que es un gráfico, las mochilas y las puertas. Con `Reloj` (los
// reels) se mueven, y sin él quedan quietas (Cuadros.tsx). Recortes: scripts/preparar-recortes-divorcio.py. Fotos: IMAGENES.md
import React, { useId } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile } from "remotion";
import { DATINA } from "../../estilo/datina";
import { Capa, CREMA, Firma, Fuente, Lienzo, mono, posado, textura, TINTA, tope, tramo, useF } from "../comercio-afiches/materiales";

export const pieza = (n: string) => staticFile(`comercio-fotos/divorcio/${n}.png`);
export const COLOR = { frambuesa: "#a3203a", celeste: "#4fa9de", azul: "#2467a6", arena: "#e9dabb", teja: "#b04a2c" } as const;
export const SOMBRA = { filter: "drop-shadow(0 10px 12px rgba(0,0,0,.42))" };
export const SUAVE = { filter: "drop-shadow(0 8px 8px rgba(0,0,0,.28))" };

export const Fondo: React.FC<{ color: string; oscuro?: boolean; pisoOscuro?: boolean; fuente?: string; sinFirma?: boolean; children: React.ReactNode }> = ({ color, oscuro, pisoOscuro, fuente, sinFirma, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>
    <Capa src={textura("papel.png")} modo="multiply" />
    {children}
    <Capa src={textura("plastico.png")} opacidad={0.2} />
    {sinFirma ? null : <Firma color={oscuro ? CREMA : TINTA} sinSol={color === DATINA.sol} />}
    {fuente ? <Fuente texto={fuente} color={oscuro || pisoOscuro ? CREMA : TINTA} /> : null}
  </AbsoluteFill>
);
export const Nota: React.FC<{ y: number; color: string; children: React.ReactNode }> = ({ y, color, children }) => (
  <div style={{ position: "absolute", left: 64, width: 846, top: y, fontFamily: mono, fontWeight: 700, fontSize: 25, lineHeight: 1.3, color }}>{children}</div>
);

// ─── La torta: un gráfico de porciones con espesor ──────────────────────────────────────────────────────────────
// Cada porción mide su valor sobre el total. `corre` la separa del centro, y `oculta` no la dibuja pero le guarda el lugar
export type Porcion = { valor: number; color?: string; corre?: number; oculta?: boolean };
const DOS_PI = 2 * Math.PI;
export const Torta: React.FC<{ cx: number; cy: number; r: number; porciones: Porcion[]; desde?: number; alto?: number }> = ({ cx, cy, r, porciones, desde = 0, alto = 74 }) => {
  const id = useId().replace(/:/g, "");
  const total = porciones.reduce((s, p) => s + p.valor, 0);
  const P = (t: number, baja = 0) => `${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t) + baja).toFixed(2)}`;
  // en dos mitades: con la torta entera las puntas casi coinciden y un solo arco sale corrido
  const arco = (a: number, b: number, baja = 0, sentido = 1) => [(a + b) / 2, b].map((t) => `A${r} ${r} 0 0 ${sentido} ${P(t, baja)}`).join("");
  // dos porciones pegadas del mismo color se dibujan como una sola, sin raya en el medio
  const juntas = porciones.reduce<Porcion[]>((l, p) => {
    const u = l.at(-1);
    if (u && u.color === p.color && !u.corre && !p.corre && !u.oculta && !p.oculta) l[l.length - 1] = { ...u, valor: u.valor + p.valor };
    else l.push(p);
    return l;
  }, []);
  const suelta = (i: number) => Boolean(juntas[(i + juntas.length) % juntas.length].corre || juntas[(i + juntas.length) % juntas.length].oculta);
  let a = desde;
  const lista = juntas.map((p, i) => {
    const a0 = a;
    a += (p.valor / total) * DOS_PI * 0.99999;
    const [a1, medio, corre] = [a, (a0 + a) / 2, p.corre ?? 0];
    // el costado que se ve es el que mira hacia abajo: entre las 3 y las 9
    const costados = [0, 1].map((v) => [Math.max(a0, Math.PI / 2 + v * DOS_PI), Math.min(a1, 1.5 * Math.PI + v * DOS_PI)]).filter(([x, y]) => y - x > 0.001);
    const caras = [...(Math.sin(a0) < -0.02 && (suelta(i) || suelta(i - 1)) ? [a0] : []), ...(Math.sin(a1) > 0.02 && (suelta(i) || suelta(i + 1)) ? [a1] : [])];
    return { ...p, i, costados, caras, dx: corre * Math.sin(medio), dy: -corre * Math.cos(medio), medio, d: `M${cx} ${cy}L${P(a0)}${arco(a0, a1)}Z` };
  }).filter((p) => !p.oculta && p.valor > 0);
  const orden = [...lista].sort((p, q) => p.dy - r * 0.5 * Math.cos(p.medio) - (q.dy - r * 0.5 * Math.cos(q.medio)));
  return (
    <Lienzo style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`l${id}`} gradientUnits="userSpaceOnUse" x1={cx - r} x2={cx + r} y1={0} y2={0}>
          <stop offset={0} stopColor="#2b120a" stopOpacity={0.34} /><stop offset={0.3} stopColor="#2b120a" stopOpacity={0.06} /><stop offset={0.62} stopColor="#2b120a" stopOpacity={0.16} /><stop offset={1} stopColor="#2b120a" stopOpacity={0.5} />
        </linearGradient>
        <filter id={`s${id}`} filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><feGaussianBlur stdDeviation={15} /></filter>
        {lista.map((p) => <clipPath key={p.i} id={`c${id}${p.i}`}><path d={p.d} /></clipPath>)}
      </defs>
      <g filter={`url(#s${id})`} fill="#1a0a05" fillOpacity={0.5}>{lista.map((p) => <path key={p.i} d={p.d} transform={`translate(${p.dx + 10} ${p.dy + alto + 16})`} />)}</g>
      {orden.map((p) => {
        const glase = p.color ?? "#f6eee1";
        return (
          <g key={p.i} transform={`translate(${p.dx} ${p.dy})`}>
            {p.costados.map(([x, y], j) => {
              const d = `M${P(x)}${arco(x, y)}L${P(y, alto)}${arco(y, x, alto, 0)}Z`;
              return (
                <g key={j}>
                  <path d={d} fill={glase} /><path d={d} fill={`url(#l${id})`} />
                  {[0.3, 0.58, 0.82].map((h) => <path key={h} d={`M${P(x, alto * h)}${arco(x, y, alto * h)}`} fill="none" stroke="#2b120a" strokeOpacity={0.09} strokeWidth={2.5} />)}
                </g>
              );
            })}
            {p.caras.map((t) => {
              const [ux, uy] = [r * Math.sin(t), -r * Math.cos(t)];
              const cara = `M${cx} ${cy}l${ux} ${uy}v${alto}l${-ux} ${-uy}Z`;
              return (
                <g key={t}>
                  <image href={pieza("corte")} width={900} height={240} preserveAspectRatio="none" transform={`matrix(${ux / 900} ${uy / 900} 0 ${alto / 240} ${cx} ${cy})`} />
                  <path d={cara} fill="#3a1c08" fillOpacity={0.1 + 0.22 * Math.max(0, Math.sin(t))} />
                  <path d={`M${cx} ${cy + alto * 0.05}l${ux} ${uy}`} stroke={glase} strokeWidth={alto * 0.11} fill="none" />
                </g>
              );
            })}
            <g clipPath={`url(#c${id}${p.i})`} style={{ isolation: "isolate" }}>
              <image href={pieza("torta-arriba")} x={cx - (r * 700) / 636} y={cy - (r * 700) / 636} width={(r * 1400) / 636} height={(r * 1400) / 636} />
              {p.color ? <path d={p.d} fill={p.color} style={{ mixBlendMode: "multiply" }} /> : null}
            </g>
          </g>
        );
      })}
    </Lienzo>
  );
};
export const GLASEADO = { separados: "#7a4a2c", conviven: "#ffc62e", solteros: "#8fcdf0", viudos: "#b9b4ae", resto: "#d9c4a0" };
// Los muñequitos de la torta, sentados: `w` es el ancho del novio
export const Pareja: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <>
    <Img src={pieza("novia")} style={{ position: "absolute", left: x, top: y, width: w * 0.92, filter: "drop-shadow(8px 12px 7px rgba(0,0,0,.45))" }} />
    <Img src={pieza("novio")} style={{ position: "absolute", left: x + w * 0.76, top: y, width: w, filter: "drop-shadow(8px 12px 7px rgba(0,0,0,.45))" }} />
  </>
);

// Un par de muñecos por su alto, parado en (x, pie). Cae sobre la torta con un rebote y, con `sale`, se va para arriba
export type Quien = "par-casados" | "par-conviven" | "par-separados" | "par-solteros";
export const Muneco: React.FC<{ quien: Quien; x: number; pie: number; h: number; en: number; sale?: number }> = ({ quien, x, pie, h, en, sale = 0 }) => {
  const f = useF() ?? 0;
  const cae = tramo(f, en, 9, Easing.out(Easing.back(1.9)));
  if (f < en || sale >= 1) return null;
  return <Img src={pieza(quien)} style={{ position: "absolute", left: x, top: pie - h, height: h, transform: `translate(-50%, ${-90 * (1 - cae) - 130 * sale}px) rotate(${14 * sale}deg) scale(${(0.5 + 0.5 * cae) * (1 - sale)})`, transformOrigin: "50% 100%", filter: "drop-shadow(6px 8px 5px rgba(0,0,0,.45))" }} />;
};

// ─── Las mochilas y las puertas ─────────────────────────────────────────────────────────────────────────────────
export const TONOS = ["roja", "azul", "amarilla", "verde"] as const;
export type Tono = (typeof TONOS)[number];
export const Mochila: React.FC<{ x: number; piso: number; w: number; tono: Tono; giro?: number; sombra?: string; apagada?: boolean }> = ({ x, piso, w, tono, giro = 0, sombra = "drop-shadow(3px 4px 3px rgba(0,0,0,.4))", apagada }) => (
  <Img src={pieza(`mochila-${tono}${w < 100 ? "-chica" : ""}`)} style={{ position: "absolute", left: x, top: piso - w * 1.184, width: w, transform: `rotate(${giro}deg)`, transformOrigin: "50% 95%", filter: apagada ? "grayscale(1) brightness(.5) opacity(.55)" : sombra }} />
);
// La hoja que gira, medida sobre cada foto. `abre`, de 0 (cerrada) a 1: detrás queda la casa a oscuras
const HOJA = { turquesa: { x: 0.03, y: 0.262, w: 0.93, h: 0.733 }, madera: { x: 0.27, y: 0.285, w: 0.235, h: 0.712 } } as const;
export const Puerta: React.FC<{ de: keyof typeof HOJA; x: number; piso: number; w: number; h: number; abre?: number }> = ({ de, x, piso, w, h, abre = 0 }) => {
  const m = HOJA[de];
  const [hx, hy, hw, hh] = [m.x * w, m.y * h, m.w * w, m.h * h];
  return (
    <div style={{ position: "absolute", left: x, top: piso - h, width: w, height: h, filter: "drop-shadow(10px 12px 10px rgba(0,0,0,.45))" }}>
      <Img src={pieza(`puerta-${de}`)} style={{ position: "absolute", width: w, height: h }} />
      {abre > 0 ? (
        <>
          <div style={{ position: "absolute", left: hx, top: hy, width: hw, height: hh, background: "linear-gradient(90deg,#120b08,#3a2416 70%,#24150d)" }} />
          <div style={{ position: "absolute", left: hx, top: hy, width: hw, height: hh, overflow: "hidden", transform: `perspective(1500px) rotateY(${-72 * abre}deg)`, transformOrigin: "0% 50%", filter: `brightness(${1 - 0.25 * abre})` }}>
            <Img src={pieza(`puerta-${de}`)} style={{ position: "absolute", left: -hx, top: -hy, width: w, height: h }} />
          </div>
        </>
      ) : null}
    </div>
  );
};
export const Piso: React.FC<{ y: number; color: string }> = ({ y, color }) => <div style={{ position: "absolute", left: 0, right: 0, top: y, bottom: 0, background: color }} />;
// Cada mochila, un chico de cada cien: del mismo tamaño y con la misma cantidad por fila en los dos lados. Caen de abajo
// hacia arriba entre `en` y `en + dura`
export const lugarEnPila = (i: number, x: number, piso: number, semilla: string) => ({ x: x + (i % 8) * 47, piso: piso - Math.floor(i / 8) * 56, giro: (random(`g${semilla}${i}`) - 0.5) * 10, tono: TONOS[Math.floor(random(`${semilla}${i}`) * 4)] });
export const Pila: React.FC<{ n: number; x: number; piso: number; semilla: string; en?: number; dura?: number }> = ({ n, x, piso, semilla, en, dura = 30 }) => {
  const f = useF();
  return <>{Array.from({ length: n }, (_, i) => n - 1 - i).map((i) => {
    const l = lugarEnPila(i, x, piso, semilla);
    const k = f === null || en === undefined ? 1 : tramo(f, en + (i / Math.max(1, n - 1)) * dura, 8, Easing.in(Easing.quad));
    return k <= 0 ? null : <Mochila key={i} x={l.x} piso={l.piso - (1 - k) * 1500} w={50} tono={l.tono} giro={l.giro + (1 - k) * 60 * (i % 2 ? 1 : -1)} />;
  })}</>;
};

// ─── El movimiento ──────────────────────────────────────────────────────────────────────────────────────────────
// Entre dos momentos, en 12 poses por segundo
export const va = (f: number, desde: number, dura: number, a: number, b: number, easing = Easing.inOut(Easing.cubic)) => a + (b - a) * tramo(f, desde, dura, easing);
// Un temblor corto en cada golpe: [momento, fuerza en píxeles]
export const temblor = (f: number, golpes: [number, number][]) => {
  const g = golpes.filter(([en]) => f >= en && f < en + 8).at(-1);
  if (!g) return "";
  const k = g[1] * (1 - (posado(f) - g[0]) / 8);
  return `translate(${((random(`tx${posado(f)}`) - 0.5) * 2 * k).toFixed(1)}px, ${((random(`ty${posado(f)}`) - 0.5) * 2 * k).toFixed(1)}px)`;
};
// Lo que se ve solo entre dos momentos
export const Entre: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useF() ?? 0;
  return f >= a && f < b ? <>{children}</> : null;
};
// Cada escena entra un pelo más grande y se asienta, como en el reel de Neuquén
export const asienta = (f: number, desde: number) => (desde === 0 ? 1 : interpolate(posado(f), [desde, desde + 5], [1.045, 1], { ...tope, easing: Easing.out(Easing.cubic) }));
