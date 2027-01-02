// Las hojas para imprimir del laboratorio de problemas: un PDF por problema, con una guía docente de una carilla y siete hojas A4, una por cada paso de la
// página. Pedido del autor del 2 de enero de 2027: "avanzá con la guía y las hojas para descargar".
//
// Los textos son los de la página (scripts/laboratorio/temas.js, motor.js y datos/manual/laboratorio/), con los datos de sitio/datos/laboratorio.json: un
// problema que cambia ahí cambia solo en el papel. Los estilos están en scripts/laboratorio/hojas.css y las letras, en scripts/fuentes/papel/.
//
// Chrome imprime cada archivo en sitio/hojas/ solo si cambió lo que lleva: sitio/hojas/huellas.json guarda la huella de cada uno, como las imágenes al
// compartir (imagen_social.py). Así el armado da los mismos archivos en cualquier computadora.
//
//   node scripts/laboratorio_hojas.mjs                                      pone al día las que cambiaron (lo corre 03_construir_sitio.py)
//   node scripts/laboratorio_hojas.mjs --solo p38a,internet --en CARPETA    arma esas en otra carpeta, para mirarlas
//
// Frena si una hoja se pasa de su carilla, si en una no queda lugar para escribir o si un texto lleva punto y coma.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirChrome } from "./cdp.mjs";
import { qr } from "./qr.mjs";

const RAIZ = fileURLToPath(new URL("../", import.meta.url)),
  lee = (r) => readFileSync(join(RAIZ, r), "utf8"),
  opcion = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : "");
const SALIDA = opcion("--en") || join(RAIZ, "sitio/hojas"),
  SOLO = opcion("--solo").split(",").filter(Boolean);
const D = JSON.parse(lee("sitio/datos/laboratorio.json")),
  SITIO = JSON.parse(lee("datos/manual/sitio.json")).url,
  CORTA = SITIO.replace(/^https?:\/\//, "");
// los problemas, los pasos y la forma de escribir los números son los de la página
const { TEMAS, PASOS, BAJADA, consejo, GR, DE, TI, ES, fmt, nf, r1, largo, esc, hojas } = new Function(
  "D",
  `${lee("scripts/laboratorio/temas.js")}\n${lee("scripts/laboratorio/motor.js")}\nreturn {TEMAS, PASOS, BAJADA, consejo, GR, DE, TI, ES, fmt, nf, r1, largo, esc, hojas};`,
)(D);

// ---------------------------------------------------------------- piezas
const casilla = (t) => `<p class="cas"><i></i><span>${t}</span></p>`,
  hueco = (mm) => `<i class="h" style="width:${mm}mm"></i>`,
  // renglones: una cantidad fija, los que entren en lo que queda de la hoja, o uno que empieza con algo escrito y sigue hasta el final
  lin = (n = 1) => `<div class="lin">${"<i></i>".repeat(n)}</div>`,
  llena = (min = 2) => `<div class="llena" data-min="${min}"></div>`,
  fin = (a, b = "", c = "") => `<p class="ora fin ${c}"><span>${a}</span><i class="r"></i>${b ? `<span>${b}</span>` : ""}</p>`,
  ora = (t) => `<p class="ora">${t}</p>`,
  ay = (t) => `<p class="ay">${t}</p>`,
  marca = (t, c) => esc(t).replace(esc(c), `<mark>${esc(c)}</mark>`),
  punto = (t) => (/[.?!]$/.test(t) ? t : t + "."),
  lugar = (t) => (t.nat ? t.lugar : ""),
  pie = (t) => (t === TEMAS.propio ? "Hojas en blanco" : esc(t.n)),
  url = (k) => `/laboratorio?problema=${k}`,
  codigo = (k) => qr(SITIO + url(k), `Código para abrir este problema en ${CORTA}`);
const hoja = (t, n, h1, cuerpo) =>
  `<section class="hoja n${n}"><header><p class="pasos">${PASOS.map((p, i) => (i === n - 1 ? `<b>${p[0]}</b>` : `<span>${p[0]}</span>`)).join("")}</p><p class="eq">Equipo<i class="r"></i></p></header><h1>${h1}</h1>${BAJADA[n - 1] ? `<p class="baj">${BAJADA[n - 1]}</p>` : ""}${cuerpo}<footer><span>${pie(t)}</span><span>${CORTA}/laboratorio</span><span>Hoja ${n} de ${PASOS.length}</span></footer></section>`;

// ---------------------------------------------------------------- hoja 1, Ver
const fotosDe = (k) => (TEMAS[k].nat ? [k, ...(D.F[k].antes || D.F[k].otra ? [k + "-2"] : [])] : []),
  leeFoto = (n) => readFileSync(join(RAIZ, `datos/manual/laboratorio/fotos/${n}.webp`));
const foto = (k) => {
  const t = TEMAS[k],
    f = D.F[k],
    L = f.antes ? [["-2", f.antes], ["", f.dia]] : f.otra ? [["", f.dia], ["-2", f.otra]] : [["", f.dia]],
    km = [1, 2, 5, 10].filter((x) => x <= f.km * 0.4).pop();
  return `<figure class="${L.length > 1 ? "dos" : "una"}"><div class="fotos">${L.map(
    ([s, d]) => `<div><img data-foto="${k + s}" alt="Foto de satélite. ${esc(t.lugar)}, ${largo(d)}"><p>${largo(d)}</p></div>`,
  ).join("")}</div><p class="esc"><i style="width:${((km / f.km) * (L.length > 1 ? 86 : 92)).toFixed(2)}mm"></i>${km} km</p><figcaption><p>${esc(f.pie)}</p><p class="cred">Satélite Sentinel-2. Contiene datos modificados de Copernicus Sentinel (${[...new Set(L.map(([, d]) => d.slice(0, 4)))].join(" y ")}).</p></figcaption></figure>`;
};
const PV = Object.keys(D.P);
// el país pintado con el dato, como en la página: cuanto más oscuro, más problema. Sirve igual en una fotocopia
const mapa = (k) => {
  const [o, s, e, n, w, h] = D.M["00"],
    v = D.V[k],
    mal = TEMAS[k].mal,
    x = PV.filter((p) => v[p] !== undefined).map((p) => v[p]).sort((a, b) => a - b),
    a = x[0],
    b = x[x.length - 2],
    color = (z) => {
      const q = Math.max(0, Math.min(1, (z - a) / (b - a))),
        r = mal ? q : 1 - q;
      return `rgb(${[0xe3, 0xee, 0xf7].map((c, i) => Math.round(c + ([0x17, 0x4a, 0x79][i] - c) * r)).join(",")})`;
    },
    X = (z) => (((z[1] - o) / (e - o)) * w).toFixed(0),
    Y = (z) => (((n - z[0]) / (n - s)) * h).toFixed(0),
    tope = `${fmt(b, k)} o más`;
  return `<div class="mapa"><svg viewBox="-6 -6 ${w + 12} ${h + 12}" role="img" aria-label="Mapa de las jurisdicciones pintado con este dato. Los mismos valores están en la tabla">${Object.keys(
    D.G,
  )
    .map((p) => `<path d="${D.G[p].map((r) => "M" + r.map((z) => X(z) + " " + Y(z)).join("L") + "Z").join("")}" fill="${v[p] === undefined ? "#fff" : color(v[p])}"/>`)
    .join("")}</svg><p class="leyenda"><span>${mal ? fmt(a, k) : tope}</span><i></i><span>${mal ? tope : fmt(a, k)}</span></p></div>`;
};
// la oración del dato con huecos para completar: va un solo número, así que la que dice también el de 2040 se corta antes
const oracion = (k) => TEMAS[k].frase(hueco(18), D.V[k]["00"], "00").replace(/, y en \d{4} habría .*$/, ""),
  delPais = (k) => TEMAS[k].frase(`<mark>${TEMAS[k].f === "n" ? nf(D.V[k]["00"]) : r1(D.V[k]["00"])}</mark>`, D.V[k]["00"], "00").replace("</mark>%", "%</mark>");
const tabla = (k) => {
  const v = D.V[k],
    L = PV.filter((p) => v[p] !== undefined).sort((a, b) => (TEMAS[k].mal ? v[b] - v[a] : v[a] - v[b])),
    m = Math.ceil(L.length / 2),
    col = (Q) => `<table><tbody>${Q.map((p) => `<tr><th scope="row">${esc(D.P[p])}</th><td>${fmt(v[p], k)}</td></tr>`).join("")}</tbody></table>`,
    sin = PV.filter((p) => v[p] === undefined).map((p) => esc(D.P[p]));
  return `<div class="tablas">${col(L.slice(0, m))}${col(L.slice(m))}</div><p class="fu">${esc(TEMAS[k].d)}, ${TEMAS[k].a}. Fuente: ${esc(TEMAS[k].fu)}.${sin.length ? ` Sin dato: ${sin.join(", ")}.` : ""}${L.some((p) => v[p] < -0.05) ? " Con el signo menos, aumentó." : ""}</p>`;
};
const ver = (k) => {
  const t = TEMAS[k],
    falta = `<h2>¿Qué te falta saber?</h2>${ay(t.hecho || t.d ? "El dato no dice todo. Marcá lo que más te importe averiguar." : "Marcá lo que más te importe averiguar.")}<div class="marcas">${t.no.map((x) => casilla(esc(x))).join("")}</div>`,
    idea = `<h2>¿Por qué creés que pasa?</h2>${ay("Tu primera idea, como te salga. Al final la vas a volver a leer.")}${t.nat || t.d ? llena(3) : lin(5)}`, // donde hay lugar para dibujar, lo que sobra es para el dibujo
    dato = `<div class="dato"><p>${t.nat ? marca(t.hecho, t.cifra) : esc(t.hecho || "")}</p><p class="fu">Fuente: ${esc(t.fu || "")}.</p></div>`;
  let c;
  if (k === "propio")
    c = `<h2>Ponele un nombre corto</h2>${ay("Por ejemplo, el patio se inunda.")}${lin(1)}<h2>Dibujá el lugar, visto desde arriba</h2>${ay("Marcá dónde pasa.")}<div class="dibujo crece"></div><h2>¿Qué muestra que pasa?</h2>${ay("Cuántas veces, a cuántas personas, desde cuándo. Si no hay un dato, contalo.")}${lin(3)}`;
  else if (t.nat) c = fotosDe(k).length > 1 ? foto(k) + dato : `<div class="lado">${foto(k)}${dato}</div>`;
  else if (t.d)
    c = `<div class="lado pais">${mapa(k)}<div><p class="grande">En el país, ${delPais(k)}.</p>${tabla(k)}</div></div><h2>Marcá tu provincia en la tabla y completá</h2>${ora(`En ${hueco(46)}, ${oracion(k)}.`)}${ora(`Otra provincia, para comparar: ${hueco(46)}, con ${hueco(18)}${{ km: " km", "%": "%" }[t.f] || ""}.`)}`;
  else if (t.cifra) c = `<div class="cifra"><p class="num">${esc(t.cifra).replace(/^(\S+) (.+)$/, "$1<small>$2</small>")}</p>${dato}</div><h2>¿Y en tu lugar?</h2>${ay("¿Te parece que pasa más, menos o igual? ¿Por qué?")}${lin(3)}<h2>Dibujá o pegá un ejemplo</h2>${ay("Algo que hayas visto cerca: una noticia, un aviso, una escena. Sin nombres ni caras.")}<div class="dibujo crece"></div>`;
  else c = `<p class="grande">Nadie midió esto todavía. El primer número lo vas a hacer vos.</p><h2>Dibujá el lugar, visto desde arriba</h2>${ay("Marcá dónde pasa y qué hay alrededor.")}<div class="dibujo crece"></div>`;
  return hoja(t, 1, esc(t.q), c + falta + idea);
};
// ---------------------------------------------------------------- hoja 2, Escuchar
const escuchar = (k) => {
  const t = TEMAS[k],
    con = `<h2>¿Con quién vas a hablar?</h2>${ay("Alcanza con una persona. Con dos, se puede comparar.")}`,
    persona = (n) => `<div><h3>${n}</h3>${ay("¿Quién es? Su relación con el tema, sin el nombre.")}${lin(1)}${ay("¿Qué te contó? Con sus palabras.")}${llena(6)}</div>`;
  return hoja(
    t,
    2,
    PASOS[1][1],
    `${
      t.nat // en los problemas de un lugar, cada pregunta es para la persona que está a su lado
        ? `${con}<table class="quien"><thead><tr><th scope="col">A quién</th><th scope="col">Qué preguntarle primero</th></tr></thead><tbody>${t.voz.map((v, i) => `<tr><td>${casilla(esc(v))}</td><td>${esc(t.pre[i])}</td></tr>`).join("")}</tbody></table>`
        : `<div class="par"><div>${con}${t.voz.map((v) => casilla(esc(v))).join("")}</div><div><h2>Qué preguntar</h2>${t.pre.map((p) => `<p class="preg">${esc(p)}</p>`).join("")}</div></div>`
    }<p class="mas">Preguntá también lo que marcaste en la hoja 1.</p><p class="cuida"><b>Cuidado.</b> No anotes nombres ni preguntes por la salud o los problemas de nadie. ${t.cui ? esc(t.cui) + " " : ""}Si sos menor, acordá la charla con un adulto.</p><div class="par crece personas">${persona("Una persona")}${persona("Otra persona")}</div><h2>¿Qué no esperabas escuchar?</h2>${lin(2)}`,
  );
};
// ---------------------------------------------------------------- hoja 3, Desarmar
const desarmar = (k) => {
  const t = TEMAS[k],
    fila = (x, g) => `<tr>${g ? `<th scope="rowgroup" rowspan="2">${g}</th>` : ""}<td>${x}</td>${'<td class="o"><i></i></td>'.repeat(6)}</tr>`;
  return hoja(
    t,
    3,
    PASOS[2][1],
    `<table class="causas"><thead><tr><td colspan="2"></td><th colspan="3" scope="colgroup">¿Pasa en tu lugar?</th><th colspan="3" scope="colgroup">Si pasa, ¿cómo lo sabés?</th></tr><tr class="min"><td colspan="2"></td>${["Sí", "No", "No sé", "Hay un dato", "Me lo contaron", "Lo sospecho"].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead>${GR.map(
      (g, i) => `<tbody>${t.ca.filter((c) => c[0] === i).map((c, j) => fila(esc(c[1]), j ? "" : g)).join("")}</tbody>`,
    ).join("")}<tbody>${fila("", "Otras, las tuyas")}${fila("")}</tbody></table>${ay("Las causas las escribimos nosotros para empezar. Nadie las comprobó en tu lugar.")}<h2>¿Alguien prometió arreglarlo?</h2>${ay("Un anuncio, una ordenanza o una obra, con su fecha y en qué quedó. Buscá en noticias, en actas o en la página del municipio.")}${llena(3)}`,
  );
};
// ---------------------------------------------------------------- hoja 4, Elegir
const elegir = (k) => {
  const t = TEMAS[k];
  return hoja(
    t,
    4,
    PASOS[3][1],
    `<h2>¿Con qué causa empezás?</h2>${ay("Alcanza con una en la que puedas hacer algo, aunque sea chico.")}${lin(1)}<h2>¿Quién puede cambiar eso?</h2><div class="marcas tres">${DE.map((x) => casilla(x)).join("")}</div><h2>Convertila en una pregunta</h2>${fin("¿Cómo podríamos")}${fin("para", "?")}<h2>¿Qué probarías?</h2>${ay("Una idea chica, que se pueda probar en una semana. Estas tres son para arrancar: cambialas o escribí la tuya.")}<div class="ideas">${TI.map((x, i) => `<div><h3>${x}</h3><p>${esc(punto(t.id[i]))}</p>${llena(3)}</div>`).join("")}</div><h2>La idea que vas a probar</h2>${lin(2)}<h2>¿A quién deja afuera?</h2>${ay("Toda idea deja a alguien afuera. Por ejemplo, quienes viven lejos o todavía no leen.")}${lin(1)}`,
  );
};
// ---------------------------------------------------------------- hoja 5, Probar
const CINCO = [1, 2, 3, 4, 5];
// para dibujar cinco barras de antes y cinco de después
const grilla = () => {
  const W = 178,
    H = 50,
    x0 = 14,
    an = (W - x0) / 11,
    raya = (d, eje) => `<path d="${d}"${eje ? ' class="eje"' : ""}/>`;
  return `<svg class="grilla" viewBox="0 0 ${W} ${H + 6}" role="img" aria-label="Cuadrícula para dibujar cinco barras de antes y cinco de después">${Array.from({ length: 9 }, (_, i) => raya(`M${x0} ${(i * H) / 8}H${W}`, i === 8)).join("")}${Array.from({ length: 12 }, (_, i) => raya(`M${(x0 + i * an).toFixed(2)} 0V${H}`, !i)).join("")}${[...CINCO, 0, ...CINCO].map((i, j) => (i ? `<text x="${(x0 + (j + 0.5) * an).toFixed(2)}" y="${H + 4.4}">${i}</text>` : "")).join("")}<text x="${(x0 + 2.5 * an).toFixed(2)}" y="4.2">Antes</text><text x="${(x0 + 8.5 * an).toFixed(2)}" y="4.2">Después</text></svg>`;
};
const probar = (k) => {
  const t = TEMAS[k],
    m = t.med,
    sentido = m && m.mejor === "baja" ? "menos" : "más",
    cambio = `<h2>Después, un solo cambio</h2>${ay("Puede ser tu idea. Una sola cosa, para saber qué influyó.")}${lin(1)}`;
  let c;
  if (!m) {
    const vez = `<table class="gente"><thead><tr><th scope="col">Persona</th><th scope="col">¿Lo logró?</th><th scope="col">Qué hizo o qué dijo</th></tr></thead><tbody>${CINCO.map((i) => `<tr><th scope="row">${i}</th><td>${casilla("Sí")}${casilla("No")}</td><td></td></tr>`).join("")}</tbody></table>${ora(`Lo lograron ${hueco(14)} de ${hueco(14)}.`)}`;
    c = `<h2>Prepará la prueba</h2>${ay("¿Qué le vas a mostrar o pedir a la gente? Una versión barata de tu idea: un papel, una lista, un aviso.")}${lin(2)}${ora(`La pruebo con ${hueco(14)} personas. Funciona si lo logran ${hueco(14)}.`)}${ay("Fijalo antes de probar. Elegí personas que no sepan de qué se trata, y no hagas llamadas de emergencia ni pruebas riesgosas.")}<h2>La primera vez</h2>${vez}<h2>Cambiá una sola cosa</h2>${lin(1)}<h2>La segunda vez, con otras personas</h2>${vez}<h2>¿Qué aprendiste?</h2>${ay("Que no funcione también es información.")}${llena(1)}`;
  } else if (m.parte) {
    const vez = (ayuda) =>
      `<div class="palos"><div><p>Sí</p></div><div><p>No</p></div></div>${ora(`Sí en ${hueco(14)} de ${hueco(14)} ${esc(m.u)}. Son ${hueco(14)} de cada 10.`)}<div class="diez">${"<i></i>".repeat(10)}${ayuda ? ay("Dividí los sí por el total y multiplicá por 10. Pintá esos casilleros.") : ""}</div>`;
    c = `<h2>Primero, cómo está hoy</h2><p class="que">${esc(punto(m.que))}</p>${ay("Siempre lo mismo y de la misma manera. Hacé un palito por cada caso, sin anotar nombres.")}${ora(`Antes de empezar: creo que van a ser ${hueco(14)} de cada 10.`)}${vez(1)}${cambio}${ora(`Voy a decir que funcionó con ${hueco(14)} de cada 10 o ${sentido}.`)}<h2>Volvé a contar</h2>${vez(0)}<h2>¿Qué más cambió entre una vez y la otra?</h2>${llena(2)}`;
  } else {
    const dia = m.dia || "Día",
      vez = `<table class="cinco"><thead><tr>${CINCO.map((i) => `<th scope="col">${dia} ${i}</th>`).join("")}<th scope="col">En promedio</th></tr></thead><tbody><tr>${"<td></td>".repeat(6)}</tr></tbody></table>`,
      propio = k === "propio";
    c = `<h2>Primero, cómo está hoy</h2>${propio ? fin("Voy a medir") : `<p class="que">${esc(punto(m.que))}</p>`}${ay("Siempre lo mismo y de la misma manera. El promedio es la suma de las cinco, dividida por cinco.")}${ora(`Antes de empezar: creo que van a ser ${hueco(18)}${propio ? "" : " " + esc(m.u)}.`)}${vez}${cambio}${ora(`Voy a decir que funcionó con ${hueco(18)}${propio ? ` o ${hueco(18)}` : ` ${esc(m.u)} o ${sentido}`}.${propio ? " En el segundo hueco va más o menos." : ""}`)}<h2>Volvé a medir</h2>${vez}<h2>Dibujá las diez mediciones</h2>${ay("Una barra por medición. Escribí la escala a la izquierda y marcá con una línea el número que fijaste antes.")}${grilla()}<h2>¿Qué más cambió entre una vez y la otra?</h2>${llena(1)}`;
  }
  return hoja(t, 5, PASOS[4][1], c);
};
// ---------------------------------------------------------------- hoja 6, Mover
// el dato con el que empieza la nota y la ficha
const partida = (k) => {
  const t = TEMAS[k];
  return t.hecho ? `${esc(t.hecho)} ${esc(t.fu)}.` : t.d ? `En ${hueco(40)}, ${oracion(k)}. ${esc(t.d)}, ${t.a}. ${esc(t.fu)}.` : "";
};
const mover = (k) => {
  const t = TEMAS[k],
    d = partida(k),
    // a la izquierda, la ayuda. A la derecha, la nota
    L = [
      ["¿Quién puede resolverlo? También sirve quien pueda autorizarlo o dar el dato.", fin("Para")],
      ["", k === "propio" ? `<p>Estamos trabajando sobre este problema:</p>${lin(2)}` : `<p>Estamos trabajando sobre esta pregunta${lugar(t) ? ` (${esc(lugar(t))})` : ""}: ${esc(t.q)}</p>`],
      d ? ["El dato, con su fuente y su año.", `<p>Partimos de este dato. ${d}</p>`] : ["Lo que contaste en la hoja 5, con el lugar y los días.", `<p>Lo medimos:</p>${lin(2)}`],
      ["La de la hoja 4. Aclará si hay un dato, si te la contaron o si la sospechás.", `<p>Una de las causas que encontramos:</p>${lin(2)}`],
      ["", `<p>Queremos probar una idea chica:</p>${lin(2)}`],
      ["Algo que no necesite permiso de nadie.", `<p>De nuestra parte, vamos a hacer esto:</p>${lin(2)}`],
      ["Un dato, una respuesta, un permiso o una decisión.", `<p>Les pedimos:</p>${llena(2)}`, 1],
      ["Poné una fecha y cumplila.", ora(`Les volvemos a escribir el ${hueco(44)}.`)],
      ["Si son menores, firma también la escuela.", `<p>Gracias por leernos.</p>${fin("Firma", "", "firma")}`],
    ];
  return hoja(
    t,
    6,
    PASOS[5][1],
    `<h2>La nota, para completar y entregar</h2><div class="nota" style="grid-template-rows:${L.map((x) => (x[2] ? "minmax(0,1fr)" : "auto")).join(" ")}">${L.map(([a, b]) => `<p class="al">${a}</p><div>${b}</div>`).join("")}</div><h2>¿Qué pasó con la nota?</h2>${ora(`La entregamos el ${hueco(32)}. Contestaron el ${hueco(32)}.`)}${fin("Dijeron")}`,
  );
};
// ---------------------------------------------------------------- hoja 7, Dejar: la ficha
const dejar = (k) => {
  const t = TEMAS[k],
    d = partida(k),
    parte = (a, b, c = "") => `<div class="parte ${c}"><h3>${a}</h3><div>${b}</div></div>`;
  return hoja(
    t,
    7,
    PASOS[6][1],
    `<div class="ficha">${[
      parte("El problema", k === "propio" ? lin(2) : `<p>${esc(t.q)}${d ? ` ${d}` : ""}</p>${d ? "" : lin(1)}`),
      parte("A quién escuchamos", lin(3)),
      parte("Por qué pasa", lin(3)),
      parte("La idea, y a quién deja afuera", lin(3)),
      parte("Qué esperábamos y qué pasó", `${lin(3)}<div class="marcas">${ES.map((x) => casilla(x)).join("")}</div>`),
      parte("A quién se lo llevamos, y qué contestó", lin(2)),
      parte("Qué cambió en nosotros", fin("Creíamos que") + fin("Ahora creemos que")),
      parte("Lo que queda para quien siga", llena(2), "crece"),
    ].join("")}</div><div class="cierre"><div>${fin("Lugar y fecha")}${fin("Seguimos el trabajo de")}</div>${ay("Para seguirlo en la página.")}${codigo(k)}</div>`,
  );
};
// ---------------------------------------------------------------- la guía docente, una carilla
const ORIGEN =
  "Ver, de la investigación estadística (PPDAC). Escuchar, del diseño centrado en las personas, de IDEO. Desarmar, de Mario Bunge y del PDIA, de Harvard. Elegir, del Doble Diamante. Probar, del método científico y el prototipado. Mover, del aprendizaje-servicio y de OmaStadi, de Helsinki. Dejar, de los laboratorios ciudadanos.";
// cuánto lleva la prueba de la hoja 5, que es lo que más cambia la planificación
const demora = (k) => {
  const m = TEMAS[k].med;
  if (k === "propio") return "La medición de la hoja 5 puede llevar dos semanas: cinco días antes del cambio y cinco después.";
  if (!m) return "La prueba de la hoja 5 se hace con dos grupos de personas y entra en dos recreos.";
  if (m.parte) return "En la hoja 5 se cuenta dos veces, antes y después del cambio. Dejá una semana en el medio.";
  return m.dia
    ? "La hoja 5 pide medir cinco lluvias antes del cambio y cinco después. Puede llevar meses: avisalo al empezar."
    : "La medición de la hoja 5 lleva dos semanas: cinco días antes del cambio y cinco después.";
};
const guia = (k) => {
  const t = TEMAS[k],
    nuestras = "Las causas, las preguntas y las ideas las escribimos nosotros, para empezar.",
    interno = t.fi || (!/^https?:/.test(t.url || "x:") && t.url) || "",
    saber = t.nat
      ? `Lo buscamos desde lejos, en documentos, y todavía no lo leyó nadie del lugar. ${nuestras}`
      : t.d
        ? `Es un número de toda la provincia: adentro hay lugares muy distintos.${interno ? ` Está, con su gráfico y su tabla, en ${CORTA}/${esc(interno)}.` : ""} ${nuestras}`
        : t.hecho
          ? `Es de todo el país y no dice qué pasa en la escuela o en el barrio. Para eso está la hoja 5. ${nuestras}`
          : `No hay una base que lo mida. La medición de la hoja 5 es la primera, y vale para ese lugar y esos días. ${nuestras}`;
  const caja = (h, x) => `<div class="caja"><h2>${h}</h2>${x}</div>`;
  return `<section class="hoja guia"><header><p class="pasos"><b>Guía docente</b></p>${MARCA}</header><div class="titulo"><div><h1>${k === "propio" ? "Un problema elegido por el equipo" : esc(t.n)}</h1><p class="baj">${lugar(t) ? `${esc(lugar(t))}. ` : ""}Siete hojas${k === "propio" ? " en blanco" : ""} para cada equipo, una por cada paso de la página, que se abre con este código.</p></div>${codigo(k)}</div><div class="par"><div>${caja(
    "La idea",
    "<p>Cada equipo averigua por qué pasa, prueba una idea chica que puede fallar y deja una ficha para que otro la siga. No hay una respuesta correcta guardada. Que la idea no funcione también es un resultado.</p>",
  )}${caja(
    "Qué hace falta",
    "<p>Esta carilla es para vos. Las páginas 2 a 8 son un juego para cada equipo de tres o cuatro, con lápiz y regla. Sirven en blanco y negro y sin internet. Pensadas para Geografía, Matemática o Ciudadanía, desde 3.º año.</p>",
  )}</div><div>${caja("Si tenés una clase", "<p>En 80 minutos entran las hojas 1, 3 y 4. Al final, cada uno vuelve a leer su primera idea y dice si la cambiaría.</p>")}${caja(
    "Si tenés cuatro",
    `<p>En la primera, hojas 1 y 2. En la segunda, 3 y 4. En la tercera, la 5. En la cuarta, 6 y 7. Las charlas se hacen entre la primera y la segunda. ${demora(k)}</p>`,
  )}</div></div><table class="paso"><thead><tr><th scope="col">Hoja</th><th scope="col">Minutos</th><th scope="col">Qué conviene decir</th><th scope="col">Dónde se traban</th></tr></thead><tbody>${PASOS.map((p, i) => `<tr><th scope="row">${i + 1}. ${p[0]}</th><td>${p[2]}</td>${consejo(t, i).map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table><div class="cajas">${caja(
    "Cuidados",
    `${k === "propio" ? "<p><b>Que el problema sea de un lugar, y no de una persona.</b></p>" : t.cui ? `<p><b>${esc(t.cui)}</b></p>` : ""}<p>Nadie tiene que contar algo propio ni de su familia. Si alguien lo cuenta igual, se lo escucha aparte. Las charlas las acuerda un adulto de la escuela, y en las hojas no van nombres.</p><p>Resolver el problema no les toca a los chicos: la hoja 6 es para pedírselo a quien le corresponde.</p>`,
  )}${caja(t.hecho || t.d ? "Lo que hay que saber del dato" : "El dato lo hace el equipo", `<p>${saber}</p>`)}${caja(
    "Cómo evaluar",
    `<p>Un punto cada una. No importa si la idea funcionó.</p>${[
      t.hecho || t.d ? "Dicen qué muestra el dato, su año y su fuente." : "Dicen qué contaron, dónde y qué días.",
      "En cada causa dicen cómo lo saben.",
      "Escribieron lo que esperaban antes de probar.",
      "Cambiaron una sola cosa por vez.",
      "Otro equipo entiende la ficha sin preguntar.",
    ]
      .map(casilla)
      .join("")}`,
  )}${caja("De dónde sale el método", `<p class="cred">${ORIGEN}</p><p class="cred"><b>Material de prueba: todavía no se usó en un aula.</b> Contanos cómo salió, o qué no es así, en ${CORTA}/contacto.</p>`)}</div><footer><span>${pie(t)}</span><span>${CORTA}${url(k)}</span><span>Guía docente</span></footer></section>`;
};

// ---------------------------------------------------------------- el documento
const MARCA = lee("scripts/laboratorio/marca.svg").trim(),
  LETRAS = [["Texto", 400, "texto"], ["Texto", 700, "fuerte"], ["Angosta", 500, "angosta"], ["Titulo", 600, "titulo"]]
    .map(([f, p, n]) => `@font-face{font-family:${f};font-weight:${p};src:url(data:font/woff2;base64,${readFileSync(join(RAIZ, `scripts/fuentes/papel/${n}.woff2`)).toString("base64")}) format("woff2")}`)
    .join("\n"),
  CSS = lee("scripts/laboratorio/hojas.css");
const pagina = (k) => {
  const t = TEMAS[k],
    titulo = k === "propio" ? "Cualquier problema, en blanco" : t.n + (lugar(t) ? `, ${lugar(t)}` : "");
  return `<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><title>${esc(titulo)}. Guía docente y hojas para imprimir | Datina</title><style>${LETRAS}\n${CSS}</style></head><body>${[guia, ver, escuchar, desarmar, elegir, probar, mover, dejar].map((f) => f(k)).join("")}</body></html>`;
};
// lo que corre en la página antes de imprimir: las fotos, los renglones y los controles
const AJUSTA = async (fotos) => {
  await document.fonts.ready;
  const mm = document.querySelector(".hoja").getBoundingClientRect().width / 210,
    mal = [],
    de = (e) => (e.closest(".guia") ? "guía" : "hoja " + e.closest(".hoja").className.match(/n(\d)/)[1]);
  // con onload y no con decode(), que en una pestaña que no está a la vista no termina nunca
  const carga = (im, src) => new Promise((ok, no) => Object.assign(im, { onload: ok, onerror: () => no(new Error("una foto no abre")), src }));
  // entran como JPEG de 640 puntos: a 9 centímetros son 180 por pulgada, lo que da una fotocopiadora. El webp Chrome lo guarda sin comprimir
  for (const im of document.querySelectorAll("img[data-foto]")) {
    const o = new Image(),
      c = document.createElement("canvas");
    await carga(o, fotos[im.dataset.foto]);
    c.width = c.height = 640;
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(o, 0, 0, 640, 640);
    await carga(im, c.toDataURL("image/jpeg", 0.7));
  }
  // los renglones que entran en lo que queda de cada hoja. Primero se miden todos y después se escriben
  const L = [...document.querySelectorAll(".llena")].map((e) => [e, e.clientHeight]);
  for (const [e, alto] of L) {
    const n = Math.floor(alto / (8.2 * mm) + 0.02);
    if (n < +e.dataset.min) mal.push(`${de(e)}: entran ${n} renglones y hacen falta ${e.dataset.min}`);
    e.innerHTML = `<i style="height:${Math.min(alto / Math.max(1, n), 9.4 * mm).toFixed(2)}px"></i>`.repeat(n);
  }
  for (const s of document.querySelectorAll(".hoja")) {
    if (s.scrollHeight > s.clientHeight + 1) mal.push(`${de(s)}: se pasa ${((s.scrollHeight - s.clientHeight) / mm).toFixed(1)} mm de alto`);
    if (s.scrollWidth > s.clientWidth + 1) mal.push(`${de(s)}: se pasa ${((s.scrollWidth - s.clientWidth) / mm).toFixed(1)} mm de ancho`);
    if (/[;→•—]|undefined|NaN/.test(s.innerText)) mal.push(`${de(s)}: no va «${s.innerText.match(/.{0,30}(?:[;→•—]|undefined|NaN).{0,30}/)[0]}»`);
  }
  return mal;
};
const imprime = async (pag, k, html) => {
  const { frameTree } = await pag.send("Page.getFrameTree");
  await pag.send("Page.setDocumentContent", { frameId: frameTree.frame.id, html });
  const fotos = Object.fromEntries(fotosDe(k).map((n) => [n, `data:image/webp;base64,${leeFoto(n).toString("base64")}`])),
    mal = await pag.eval(`(${AJUSTA})(${JSON.stringify(fotos)})`),
    { data } = await pag.send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, generateTaggedPDF: true }),
    pdf = Buffer.from(data, "base64"),
    carillas = (pdf.toString("latin1").match(/\/Type \/Page\b(?!s)/g) || []).length;
  if (carillas !== 8) mal.push(`tiene ${carillas} carillas y van 8`);
  return [mal.map((x) => `${k}, ${x}`), pdf];
};

// ---------------------------------------------------------------- qué hay que volver a imprimir
const t0 = Date.now(),
  claves = SOLO.length ? SOLO : Object.keys(TEMAS),
  archivo = (k) => hojas(k).split("/").pop(),
  guardadas = join(SALIDA, "huellas.json"),
  antes = existsSync(guardadas) ? JSON.parse(readFileSync(guardadas, "utf8")) : {},
  ahora = {},
  falta = [];
if (new Set(claves.map(archivo)).size !== claves.length) throw new Error("dos problemas darían el mismo archivo: cambiá el nombre de uno");
mkdirSync(SALIDA, { recursive: true });
for (const k of claves) {
  const html = pagina(k),
    h = createHash("sha1").update(html + AJUSTA);
  fotosDe(k).forEach((n) => h.update(leeFoto(n)));
  ahora[archivo(k)] = h.digest("hex").slice(0, 16);
  if (antes[archivo(k)] !== ahora[archivo(k)] || !existsSync(join(SALIDA, archivo(k)))) falta.push([k, html]);
}
const mal = [];
if (falta.length) {
  const chrome = await abrirChrome(9500 + Math.floor(Math.random() * 400)),
    cola = [...falta];
  try {
    await Promise.all(
      Array.from({ length: Math.min(4, cola.length) }, async () => {
        const pag = await chrome.pestana();
        for (let x; (x = cola.shift()); ) {
          const [m, pdf] = await imprime(pag, ...x);
          mal.push(...m);
          // la que no está bien no se guarda: queda la de antes, con su huella, y se vuelve a intentar la próxima vez
          if (m.length) ahora[archivo(x[0])] = antes[archivo(x[0])];
          if (!m.length || opcion("--en")) writeFileSync(join(SALIDA, archivo(x[0])), pdf);
        }
      }),
    );
  } finally {
    await chrome.cerrar();
  }
}
if (!SOLO.length) for (const n of readdirSync(SALIDA)) if (n !== "huellas.json" && !ahora[n]) rmSync(join(SALIDA, n));
writeFileSync(guardadas, JSON.stringify(SOLO.length ? { ...antes, ...ahora } : ahora, null, 1) + "\n");
if (mal.length) {
  console.error(`Las hojas del laboratorio no están bien:\n- ${mal.sort().join("\n- ")}`);
  process.exit(1);
}
const kb = claves.reduce((a, k) => a + readFileSync(join(SALIDA, archivo(k))).length, 0) / 1024;
console.log(`Hojas del laboratorio: ${claves.length} archivos de 8 carillas, ${(kb / 1024).toFixed(1)} MB. Impresos de nuevo: ${falta.length}, en ${((Date.now() - t0) / 1000).toFixed(0)} segundos`);
