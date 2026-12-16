// El mundo del reel de Neuquén: el país en columnas de roca y, debajo, el subsuelo de Neuquén. Un solo sombreador (WebGL2, sin
// bibliotecas) que sigue cada rayo de luz: sol bajo, sombras largas, aire y grano. El alto de cada columna es un dato.
import { geoMercator, geoPath } from "d3-geo";
import provincias from "../../../datos/provincias.json";

type V3 = [number, number, number];
export type Camara = { pos: V3; mira: V3; foco: number };
export type Estado = {
  camara: Camara;
  altos: number[]; // 24 columnas (el orden de FORMAS), en unidades del mundo
  caba: number;
  plano: [number, number]; // alto y opacidad del plano del promedio
  petroleo: number; // cuántos de los diez bloques del subsuelo están llenos
  corte: [number, number, number]; // parte de la superficie de Neuquén que se separa, alto de esa parte, separación
  luz: number; // de 0 a 1: se prenden las demás provincias
  cuadro: number;
};

const [TW, TH] = [512, 1126];
const FORMAS = [...provincias.features].map((f) => ({
  codigo: f.properties.codigo_indec as string,
  // sin la Antártida: el mapa llega hasta Tierra del Fuego y las Malvinas
  forma: { type: "MultiPolygon", coordinates: (f.geometry.coordinates as number[][][][]).filter((p) => p[0][0][1] > -57) },
}));
export const CODIGOS = FORMAS.map((f) => f.codigo);
const NQN = CODIGOS.indexOf("58");
const proy = geoMercator().fitExtent([[14, 14], [TW - 14, TH - 14]], { type: "GeometryCollection", geometries: FORMAS.map((f) => f.forma) } as never);
// De longitud y latitud al mundo: el ancho del mapa mide 1, el sur queda hacia quien mira
export const lugar = (lon: number, lat: number): [number, number] => {
  const [x, y] = proy([lon, lat])!;
  return [x / TW, y / TW];
};
export const CABA = lugar(-58.44, -34.61);
export const NEUQUEN = lugar(-70.0, -38.6);
export const SANTA_CRUZ = lugar(-69.9, -48.8);

const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uDist; uniform sampler2D uId;
uniform vec2 uRes; uniform vec3 uPos, uR, uU, uF; uniform float uFoco, uAltos[24], uCaba, uPetroleo, uCuadro, uTope, uCorteX;
uniform vec2 uPlano, uCabaXZ, uNqnXZ; uniform vec2 uCorte; uniform int uNqn; uniform float uLuz;
out vec4 sale;
const float ASP = ${(TH / TW).toFixed(5)};
const float SURCO = .0032;
const float RCABA = .021;
const vec3 SOL = normalize(vec3(.72, .46, .50));
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*ruido(p); p = p*2.03+17.; a *= .5; } return s; }
// Dónde cae un punto del mapa. x: distancia a la pared de la columna (negativa adentro). y: qué columna (-1: agua, 24: CABA)
vec2 celda(vec2 q){
  vec2 uv = vec2(q.x, q.y / ASP);
  vec2 b = max(abs(uv - .5) - .5, 0.);
  if (b.x + b.y > 0.) return vec2(length(b * vec2(1., ASP)) + .02, -1.);
  float d = textureLod(uDist, uv, 0.).r;
  int id = int(textureLod(uId, uv, 0.).r * 255. + .5) - 1;
  float s = id < 0 ? d + SURCO : SURCO - d;
  float c = length(q - uCabaXZ) - RCABA;
  if (c < 0.) return vec2(c, 24.);
  s = max(s, .008 - c);
  if (s > 0.) s = min(s, c + .0005);
  float quien = id < 0 ? -1. : float(id);
  if (id == uNqn && uCorte.y > 0.) { float k = uCorte.y - abs(q.x - uCorteX); s = max(s, k); if (q.x > uCorteX) quien = 25.; }
  return vec2(s, quien);
}
float alto(vec2 c){ if (c.x > 0. || c.y < 0.) return 0.; if (c.y > 24.5) return uCorte.x; if (c.y > 23.5) return uCaba; return uAltos[int(c.y + .5)]; }
struct Golpe { float t; vec2 c; bool pared; };
Golpe marcha(vec3 ro, vec3 rd, int pasos, float eps){
  Golpe g = Golpe(-1., vec2(0.), false);
  float t = 0., antes = 0., hl = max(length(rd.xz), 1e-4);
  if (ro.y > uTope) { if (rd.y >= 0.) return g; t = (ro.y - uTope) / -rd.y; }
  for (int i = 0; i < pasos; i++) {
    vec3 p = ro + rd * t; vec2 c = celda(p.xz); float h = alto(c);
    if (p.y < h - 1e-5) { // se pasó de la pared: vuelve por mitades hasta tocarla
      float a = max(t - antes, 0.), b = t;
      for (int k = 0; k < 6; k++) { float m = .5 * (a + b); vec3 q = ro + rd * m; if (q.y < alto(celda(q.xz)) - 1e-5) b = m; else a = m; }
      g.t = a; g.c = c; g.pared = true; return g;
    }
    float tv = rd.y < 0. ? (p.y - h) / -rd.y : 1e5;
    float th = max(abs(c.x) * .96, eps + .0011 * t) / hl;
    if (tv <= th) { g.t = t + tv; g.c = c; return g; }
    t += th; antes = th;
    if (rd.y > 0. && ro.y + rd.y * t > uTope) return g;
    if (t > 14.) return g;
  }
  return g;
}
vec3 cielo(vec3 rd){
  vec3 c = mix(vec3(.17,.42,.70), vec3(.05,.20,.43), smoothstep(0., .55, rd.y));
  c = mix(c, vec3(.40,.66,.88), .55 * exp(-abs(rd.y) * 13.));
  return c + vec3(1.,.72,.35) * .5 * pow(max(dot(rd, SOL), 0.), 14.);
}
// Capas de roca: claras y oscuras, con ondas, granos y alguna veta
vec3 roca(float y, vec2 q, vec3 base, float esc){
  float w = y * esc + .10 * fbm(q * 9.) ;
  float n = floor(w * 1.0); float f = fract(w);
  float tono = .74 + .34 * h1(vec2(n, 3.));
  float junta = smoothstep(0., .07, f) * smoothstep(1., .93, f);
  float grano = .86 + .28 * fbm(vec2(q.x + q.y, y) * 150.);
  return base * mix(vec3(tono), vec3(tono) * vec3(1.05,.95,.82), h1(vec2(n, 9.))) * mix(.62, 1., junta) * grano;
}
vec3 arriba(vec3 ro, vec3 rd, float azar){
  Golpe g = marcha(ro, rd, 170, .0007);
  vec3 col; float t = g.t;
  if (t < 0. && rd.y < 0.) { t = ro.y / -rd.y; g.c = celda((ro + rd * t).xz); }
  if (t < 0.) { col = cielo(rd); t = 14.; }
  else {
    vec3 p = ro + rd * t; vec3 n = vec3(0.,1.,0.); vec3 base; float brillo = 0.;
    vec2 e = vec2(.0024, 0.);
    vec2 dir = vec2(celda(p.xz + e.xy).x - celda(p.xz - e.xy).x, celda(p.xz + e.yx).x - celda(p.xz - e.yx).x);
    dir = length(dir) > 1e-5 ? normalize(dir) : vec2(0.);
    bool agua = g.c.y < 0. ; bool nq = int(g.c.y + .5) == uNqn && !agua; bool pet = g.c.y > 24.5; bool cb = g.c.y > 23.5 && !pet;
    base = nq ? vec3(1.,.55,.025) : pet ? vec3(.028,.024,.03) : cb ? vec3(.40,.66,.90) : vec3(.93,.85,.70);
    if (!agua && !nq && !pet && uLuz > 0.) base = mix(base, vec3(1.,.60,.06), smoothstep(0., .3, uLuz * 1.3 - h1(vec2(g.c.y, 4.))));
    if (agua) {
      float o = fbm(p.xz * vec2(38., 60.) + uCuadro * .012);
      base = mix(vec3(.05,.17,.31), vec3(.10,.29,.47), o);
      n = normalize(vec3((o - .5) * .20, 1., (ruido(p.xz * 90. - uCuadro * .02) - .5) * .20)); brillo = .55;
    } else if (g.pared) {
      n = vec3(dir.x, 0., dir.y);
      base = roca(p.y, p.xz, base, pet ? 26. : 30.);
      if (pet) brillo = .35;
    } else {
      base *= .88 + .24 * fbm(p.xz * 60.);
      if (g.c.x > -.0045 && g.c.x < 0.) { n = normalize(vec3(dir.x, 1.1, dir.y)); base *= 1.18; }
      if (g.c.x > 0.) base = vec3(.16,.13,.10);
      if (pet) brillo = .35;
    }
    float ndl = max(dot(n, SOL), 0.), luz = 0.;
    if (ndl > 0.) {
      vec3 j = vec3(h1(gl_FragCoord.xy + azar * 7.), h1(gl_FragCoord.yx + azar * 13. + 5.), 0.) - .5;
      vec3 s = normalize(SOL + vec3(j.x, 0., j.y) * .022);
      Golpe k = marcha(p + n * (.0035 + .0012 * t), s, 70, .0022);
      luz = k.t < 0. ? 1. : 0.;
    }
    float hueco = agua || g.c.x > 0. ? mix(.50, 1., smoothstep(0., .05, abs(g.c.x))) : g.pared ? mix(.55, 1., smoothstep(0., .12, p.y)) : 1.;
    vec3 ambiente = mix(vec3(.40,.31,.25), vec3(.34,.47,.64), n.y * .5 + .5);
    col = base * (vec3(1.95,1.50,1.00) * ndl * luz + ambiente * hueco * .95 + vec3(.34,.20,.09) * max(-n.x, 0.) * .5);
    vec3 r = reflect(rd, n);
    col += brillo * (cielo(r) * (.04 + .55 * pow(1. - max(dot(-rd, n), 0.), 4.)) + luz * vec3(1.6,1.2,.7) * pow(max(dot(r, SOL), 0.), 60.));
    float aire = 1. - exp(-pow(max(t - 1.1, 0.) * .20, 1.6));
    col = mix(col, mix(vec3(.13,.36,.62), cielo(vec3(rd.x, rd.y, rd.z)), smoothstep(-.12, 0., rd.y)), aire * (g.c.y > 24.5 ? .35 : .85));
  }
  if (uPlano.y > 0.) {
    float tp = (uPlano.x - ro.y) / rd.y;
    if (tp > 0. && tp < t) {
      vec2 q = (ro + rd * tp).xz;
      float m = smoothstep(0., .05, q.x + .04) * smoothstep(0., .05, 1.04 - q.x) * smoothstep(0., .05, q.y + .02) * smoothstep(0., .05, ASP + .02 - q.y);
      vec2 gr = abs(fract(q * 12.) - .5); float linea = smoothstep(.47, .5, max(gr.x, gr.y));
      col = mix(col, vec3(.80,.91,1.), uPlano.y * m * (.20 + .45 * linea));
    }
  }
  return col;
}
// El subsuelo: una caverna alrededor de la misma forma de Neuquén, que sigue hacia abajo en diez bloques
const float TAPA = .16; const float BLOQUE = .062; const float RCAV = .95;
vec3 abajo(vec3 ro, vec3 rd, float azar){
  float t = 0., hl = max(length(rd.xz), 1e-4); bool toco = false; vec2 c;
  vec2 cen = uNqnXZ + vec2(.02, .38);
  float fondo = -TAPA - BLOQUE * 10.;
  for (int i = 0; i < 150; i++) {
    vec3 p = ro + rd * t; vec2 uv = vec2(p.x, p.z / ASP);
    float d = textureLod(uDist, uv, 0.).r; int id = int(textureLod(uId, uv, 0.).r * 255. + .5) - 1;
    float s = id == uNqn ? SURCO - d : d + SURCO;
    if (s < 0.) { toco = true; break; }
    t += max(s * .96, .0006) / hl;
    if (length((ro + rd * t).xz - cen) > RCAV) break;
  }
  vec3 lampara = vec3(uNqnXZ.x + .30, ro.y + .16, uNqnXZ.y + .50);
  float tf = rd.y < 0. ? (ro.y - fondo) / -rd.y : 1e5, tt = rd.y > 0. ? (-TAPA + .0 - ro.y) / rd.y : 1e5;
  vec2 oc = ro.xz - cen; float a = dot(rd.xz, rd.xz), b = dot(oc, rd.xz), cc = dot(oc, oc) - RCAV * RCAV;
  float tm = (-b + sqrt(max(b*b - a*cc, 0.))) / a;
  vec3 p, n, base; float brillo = 0.; float tz;
  float nivel = fondo + uPetroleo * BLOQUE;
  if (toco && t < tf && t < tt) {
    tz = t; p = ro + rd * tz;
    vec2 e = vec2(.004, 0.); 
    vec2 g = -vec2(textureLod(uDist, vec2(p.x + e.x, p.z / ASP), 0.).r - textureLod(uDist, vec2(p.x - e.x, p.z / ASP), 0.).r, textureLod(uDist, vec2(p.x, (p.z + e.x) / ASP), 0.).r - textureLod(uDist, vec2(p.x, (p.z - e.x) / ASP), 0.).r);
    n = length(g) > 1e-6 ? normalize(vec3(g.x, 0., g.y)) : vec3(0.,0.,1.);
    float k = (-TAPA - p.y) / BLOQUE; float f = fract(k);
    float ola = .004 * sin(p.x * 60. + uCuadro * .22) + .003 * sin(p.z * 85. - uCuadro * .17);
    bool pet = uPetroleo > 0. && p.y < nivel + ola;
    base = mix(vec3(.86,.56,.17), roca(p.y, p.xz, vec3(1.,.66,.20), 62.), .45);
    if (pet) { base = vec3(.014,.011,.012); brillo = 1.; n = normalize(n + .22 * vec3(ruido(p.xy * 26. + uCuadro * .03) - .5, ruido(p.zy * 30. - uCuadro * .04) - .5, 0.)); }
    else if (uPetroleo > 0.) base *= mix(.45, 1., smoothstep(0., .02, p.y - nivel - ola));
    float junta = smoothstep(0., .05, f) * smoothstep(1., .95, f);
    n = normalize(n + vec3(0., (smoothstep(.10, 0., f) - smoothstep(.90, 1., f)) * .9, 0.));
    base *= mix(.05, 1., junta); brillo *= junta;
  } else {
    tz = min(tm, min(tf, tt)); p = ro + rd * tz;
    if (tz == tm) { n = vec3(-(p.xz - cen) / RCAV, 0.).xzy; base = roca(p.y, p.xz * .6, vec3(.50,.33,.21), 19.); n = normalize(n + .5 * vec3(0., fbm(vec2(atan(p.x - cen.x, p.z - cen.y) * 5., p.y * 24.)) - .5, 0.)); }
    else { n = vec3(0., tz == tf ? 1. : -1., 0.); base = vec3(.20,.13,.09) * (.6 + .8 * fbm(p.xz * 30.)); }
  }
  vec3 l = lampara - p; float dl = length(l); l /= dl;
  float difusa = max(dot(n, l), 0.) / (1. + 3.2 * dl * dl);
  vec3 borde = normalize(vec3(-.9, .25, .15));
  vec3 col = base * (vec3(2.9,2.05,1.25) * difusa + vec3(.20,.42,.70) * .55 * max(dot(n, borde), 0.) + vec3(.09,.08,.09));
  vec3 r = reflect(rd, n);
  float fr = .05 + .7 * pow(1. - max(dot(-rd, n), 0.), 3.);
  col += brillo * (vec3(2.6,1.7,.8) * pow(max(dot(r, l), 0.), 22.) + vec3(.35,.62,.95) * .9 * pow(max(dot(r, borde), 0.), 5.) + vec3(.30,.18,.09) * fr + vec3(.95,.66,.36) * .30 * smoothstep(.55, 1., sin(atan(r.x, r.z) * 2.2 + p.y * 2. + 1.)));
  float polvo = 1. - exp(-tz * .55);
  col = mix(col, vec3(.13,.075,.05), polvo * .55);
  return col;
}
vec3 tierra(vec3 ro, vec2 px){
  vec3 b = roca(ro.y + px.y * .05, vec2(px.x * .16, ro.x), vec3(.42,.27,.16), 34.);
  return b * (.35 + .5 * exp(-2.2 * dot(px, px)));
}
void main(){
  vec3 total = vec3(0.);
  for (int m = 0; m < MUESTRAS; m++) {
    vec2 j = MUESTRAS == 1 ? vec2(0.) : vec2(float(m) - .5, .5 - float(m)) * .5;
    vec2 px = (gl_FragCoord.xy + j - uRes * vec2(.5, .44)) / uRes.y;
    vec3 rd = normalize(uF + (uR * px.x + uU * px.y) / uFoco);
    float z = float(m) + mod(uCuadro, 97.);
    vec3 c = uPos.y > .012 ? arriba(uPos, rd, z) : uPos.y < -TAPA - .006 ? abajo(uPos, rd, z) : tierra(uPos, px);
    total += min(c, vec3(6.));
  }
  vec3 c = total / float(MUESTRAS);
  c = c * (2.51 * c * .62 + .03) / (c * .62 * (2.43 * c * .62 + .59) + .14) * .62 * 1.10;
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  vec2 v = gl_FragCoord.xy / uRes - .5;
  c *= 1. - .42 * dot(v, v) * 1.5;
  c += (h1(gl_FragCoord.xy + mod(uCuadro, 53.) * 19.7) - .5) * .032;
  sale = vec4(c, 1.);
}`;

// ─── Las texturas del mapa: qué provincia hay en cada punto y a qué distancia está su borde ─────────────────────
const distancias = (id: Uint8Array, w: number, h: number) => {
  const INF = 1e9;
  const d = new Float32Array(w * h).fill(INF);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if ((x + 1 < w && id[i] !== id[i + 1]) || (y + 1 < h && id[i] !== id[i + w]) || (x && id[i] !== id[i - 1]) || (y && id[i] !== id[i - w])) d[i] = 0;
    }
  // Distancia exacta en dos pasadas (Felzenszwalb): primero por columnas y después por filas
  const pasada = (n: number, leer: (k: number) => number, poner: (k: number, v: number) => void) => {
    const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let q = 0; q < n; q++) f[q] = leer(q);
    let k = 0;
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; poner(q, (q - v[k]) ** 2 + f[v[k]]); }
  };
  for (let x = 0; x < w; x++) pasada(h, (y) => d[y * w + x], (y, a) => { d[y * w + x] = a; });
  for (let y = 0; y < h; y++) pasada(w, (x) => d[y * w + x], (x, a) => { d[y * w + x] = a; });
  return d;
};
const mapa = () => {
  const E = 2; // se dibuja al doble y se promedia, para que los bordes salgan parejos
  const lienzo = document.createElement("canvas");
  [lienzo.width, lienzo.height] = [TW * E, TH * E];
  const x = lienzo.getContext("2d", { willReadFrequently: true })!;
  const grande = new Uint8Array(TW * E * TH * E);
  const dibuja = geoPath(proy, x);
  x.scale(E, E);
  FORMAS.forEach((f, i) => {
    x.clearRect(0, 0, TW, TH);
    x.beginPath(); dibuja(f.forma as never); x.fill();
    const a = x.getImageData(0, 0, TW * E, TH * E).data;
    for (let k = 0; k < grande.length; k++) if (a[k * 4 + 3] > 127) grande[k] = i + 1;
  });
  const dg = distancias(grande, TW * E, TH * E);
  const dist = new Float32Array(TW * TH), id = new Uint8Array(TW * TH);
  for (let y = 0; y < TH; y++)
    for (let c = 0; c < TW; c++) {
      let s = 0;
      for (let b = 0; b < E; b++) for (let a = 0; a < E; a++) s += Math.sqrt(dg[(y * E + b) * TW * E + c * E + a]);
      dist[y * TW + c] = s / (E * E) / (TW * E);
      id[y * TW + c] = grande[y * E * TW * E + c * E];
    }
  return { dist, id };
};
// Dónde cortar Neuquén, de oeste a este, para que la parte del este tenga exactamente esa parte de la superficie
const dondeCortar = (id: Uint8Array, parte: number) => {
  const porColumna = new Array(TW).fill(0);
  id.forEach((v, i) => { if (v === NQN + 1) porColumna[i % TW]++; });
  const total = porColumna.reduce((a, b) => a + b, 0);
  let s = 0;
  for (let c = TW - 1; c >= 0; c--) { s += porColumna[c]; if (s >= total * parte) return c / TW; }
  return 0;
};

const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const base = (c: Camara) => { const f = uni(resta(c.mira, c.pos)); const r = uni(cruz(f, [0, 1, 0])); return { f, r, u: cruz(r, f) }; };
// Un punto del mundo en la pantalla de 1080 × 1920, para que los rótulos queden pegados a su columna
export const enPantalla = (c: Camara, p: V3) => {
  const { f, r, u } = base(c);
  const v = resta(p, c.pos);
  const z = punto(v, f);
  return { x: 540 + (punto(v, r) / z) * c.foco * 1920, y: 1920 * 0.56 - (punto(v, u) / z) * c.foco * 1920, z };
};

// Un encuadre se declara, no se tantea: desde dónde se mira (grados) y en qué lugar de la pantalla cae cada punto. Son tres
// condiciones para tres incógnitas (dónde está la cámara), que se resuelven por Newton.
export const encuadre = (giro: number, picado: number, foco: number, puntos: [V3, number | null, number | null][]): Camara => {
  const [a, e] = [(giro * Math.PI) / 180, (picado * Math.PI) / 180];
  const f: V3 = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)];
  const camara = (q: V3): Camara => ({ pos: q, mira: [q[0] + f[0] * 1.5, q[1] + f[1] * 1.5, q[2] + f[2] * 1.5], foco });
  const faltas = (q: V3) => puntos.flatMap(([p, x, y]) => { const s = enPantalla(camara(q), p); return [...(x === null ? [] : [s.x - x]), ...(y === null ? [] : [s.y - y])]; });
  const p0 = puntos[0][0];
  let q: V3 = [p0[0] - f[0] * 1.6, p0[1] - f[1] * 1.6, p0[2] - f[2] * 1.6];
  for (let n = 0; n < 40; n++) {
    const r = faltas(q);
    if (r.length !== 3) throw new Error("Un encuadre lleva tres condiciones");
    if (Math.max(...r.map(Math.abs)) < 0.01) return camara(q);
    const h = 1e-4;
    const col = [0, 1, 2].map((k) => { const z = [...q] as V3; z[k] += h; return faltas(z).map((v, i) => (v - r[i]) / h) as V3; });
    const det = punto(col[0], cruz(col[1], col[2]));
    const paso = [punto(r as V3, cruz(col[1], col[2])), punto(col[0], cruz(r as V3, col[2])), punto(col[0], cruz(col[1], r as V3))].map((v) => v / det);
    const largo = Math.min(1, 0.6 / Math.hypot(...paso));
    q = [q[0] - paso[0] * largo, q[1] - paso[1] * largo, q[2] - paso[2] * largo];
  }
  throw new Error(`Encuadre imposible: ${giro} ${picado}`);
};

export const crearMundo = (lienzo: HTMLCanvasElement, muestras: number, parteCorte: number) => {
  const gl = lienzo.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false })!;
  if (!gl) throw new Error("Este navegador no tiene WebGL2");
  const prog = gl.createProgram()!;
  const agrega = (tipo: number, codigo: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, codigo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "sombreador");
    gl.attachShader(prog, s);
  };
  agrega(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }");
  agrega(gl.FRAGMENT_SHADER, FRAG.replaceAll("MUESTRAS", String(muestras)));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "programa");
  gl.useProgram(prog);
  const { dist, id } = mapa();
  const textura = (n: number, f: () => void, filtro: number) => {
    gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); f();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  textura(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, TW, TH, 0, gl.RED, gl.FLOAT, dist), gl.LINEAR);
  textura(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, TW, TH, 0, gl.RED, gl.UNSIGNED_BYTE, id), gl.NEAREST);
  const en = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1i(en("uDist"), 0); gl.uniform1i(en("uId"), 1);
  gl.uniform2f(en("uRes"), lienzo.width, lienzo.height);
  gl.uniform2f(en("uCabaXZ"), ...CABA); gl.uniform2f(en("uNqnXZ"), ...NEUQUEN); gl.uniform1i(en("uNqn"), NQN);
  gl.uniform1f(en("uCorteX"), dondeCortar(id, parteCorte));
  gl.viewport(0, 0, lienzo.width, lienzo.height);
  return (e: Estado) => {
    const b = base(e.camara);
    gl.uniform3f(en("uPos"), ...e.camara.pos); gl.uniform3f(en("uF"), ...b.f); gl.uniform3f(en("uR"), ...b.r); gl.uniform3f(en("uU"), ...b.u);
    gl.uniform1f(en("uFoco"), e.camara.foco);
    gl.uniform1fv(en("uAltos"), e.altos); gl.uniform1f(en("uCaba"), e.caba);
    gl.uniform1f(en("uTope"), Math.max(...e.altos, e.caba, e.corte[2] > 0 ? e.corte[1] : 0) + 0.002);
    gl.uniform2f(en("uPlano"), ...e.plano); gl.uniform1f(en("uPetroleo"), e.petroleo);
    gl.uniform2f(en("uCorte"), e.corte[1], e.corte[2]); gl.uniform1f(en("uCuadro"), e.cuadro); gl.uniform1f(en("uLuz"), e.luz);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); // espera a que termine de dibujar
    const err = gl.getError(); if (err) throw new Error(`WebGL ${err}`);
  };
};
