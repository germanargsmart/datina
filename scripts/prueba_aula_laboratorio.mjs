// Prueba del laboratorio de problemas (docs/aula/laboratorio/laboratorio.html, que arma scripts/aula_laboratorio.py), en Chrome sin ventana.
// Abre la página como archivo, sin servidor ni red, y controla, en unos 20 segundos:
//   - las 24 jurisdicciones por las cuatro puertas: cada problema en todos sus pasos y sus pruebas, sin "undefined", sin punto y coma, sin
//     errores de concordancia y sin correrse de costado, en 1280, 768, 390 y 320 píxeles
//   - las cuatro pruebas de punta a punta: medir antes y después (de las dos formas), el mapa, los números y con personas, con lo que dice la ficha
//   - el departamento, el problema propio, el ejemplo terminado y lo que quedó guardado con una versión anterior
// Uso: node scripts/prueba_aula_laboratorio.mjs (la variable CHROME da la ruta de Chrome). Termina con 1 si algo falla.
import { fileURLToPath, pathToFileURL } from "node:url";
import { abrirChrome } from "./cdp.mjs";

const PAGINA = pathToFileURL(fileURLToPath(new URL("../docs/aula/laboratorio/laboratorio.html", import.meta.url))).href;
const fallas = [];
// las provincias sin dato para un problema, a propósito: CABA no tiene secundarias rurales
const SIN_DATO = ["02 hospital"];

// lo que cada recorrido usa adentro de la página: tocar, escribir y mirar
const AYUDA = `
  const q = x => document.querySelector(x), qq = x => [...document.querySelectorAll(x)], F = [];
  const turno = () => new Promise(r => setTimeout(r, 0));
  const toca = x => { const e = typeof x === "string" && /^[#.]/.test(x) ? q(x) : document.getElementById("b-" + x); if (!e) { F.push("no está " + x); return; } if (e.disabled) F.push("apagado " + x); e.click(); };
  const pone = async (x, v) => { const e = q(x); if (!e) { F.push("no está " + x); return; } e.value = v;
    e.dispatchEvent(new Event("input", {bubbles: true})); e.dispatchEvent(new Event("change", {bubbles: true})); await turno(); };
  const dice = (donde, t, que) => { const x = q(donde)?.innerText.replace(/\\s+/g, " ") || ""; if (!x.includes(t)) F.push(que + ": no dice «" + t + "»"); };
  const mira = que => { const x = q("#app").innerText, roto = x.match(/.{0,40}(undefined|NaN|Infinity|null|\\[object).{0,40}/);
    if (roto) F.push("roto en " + que + ": " + roto[0]);
    if (x.includes(";")) F.push("punto y coma en " + que);
    const g = x.match(/¿Cuántas \\S+os\\b.{0,20}|¿Cuántos \\S+as\\b.{0,20}|las 24 provincias|\\bla Ciudad\\b|\\d,0(?! ?\\d)(?= ?%| de cada| km)/); if (g) F.push("redacción en " + que + ": " + g[0]);
    if (document.documentElement.scrollWidth > innerWidth) F.push("se corre de costado en " + que); };`;

// las pestañas corren a la vez: sin estas opciones, Chrome frena los relojes de las que no están adelante
const ch = await abrirChrome(9500 + Math.floor(Math.random() * 400), ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"]);
async function recorrido(nombre, ancho, codigo) {
  const p = await ch.pestana();
  await p.tamano(ancho, 800);
  await p.ir(PAGINA, 50);
  try {
    const r = await p.eval(`(async () => { ${AYUDA} const r = await (async () => { ${codigo} })(); return {F, r}; })()`);
    fallas.push(...r.F.map(f => `${nombre}, ${ancho}: ${f}`));
    // la página pide la letra a Google: sin red, usa la de reemplazo
    fallas.push(...p.errores.filter(e => !/fonts\.(googleapis|gstatic)\.com/.test(e)).map(e => `${nombre}, ${ancho}: ${e}`));
    return r.r;
  } catch (e) { fallas.push(`${nombre}, ${ancho}: ${e.message.slice(0, 300)}`); }
}

// todo lo que se puede abrir: cada jurisdicción, cada puerta y cada problema, en todos sus pasos y sus pruebas
const todo = (parte, partes) => `
  const sin = []; let n = 0; const ve = w => { mira(w); n++; }, xs = a => qq('[data-a="' + a + '"]').map(e => e.dataset.x);
  const P = qq("#pv option").map(o => o.value); if (P.length !== 24) F.push("hay " + P.length + " jurisdicciones");
  for (const [j, v] of P.entries()) { if (j % ${partes} !== ${parte}) continue;
    await pone("#pv", v);
    for (const z of ["aca", "prov", "siglo", "barrio"]) {
      if (z === "barrio" && j >= ${partes}) continue;              // los del barrio son los mismos en todas
      toca("cat-" + z);
      const T = xs("tema").filter(t => t !== "propio");
      if (z === "aca" && T.length !== 2) F.push(v + " tiene " + T.length + " problemas propios");
      for (const t of T) {
        toca("tema-" + t); ve(v + " " + t + ", entrada");
        if (q('[id="b-ir-0"]').disabled) { sin.push(v + " " + t); continue; }
        toca("ir-0"); ve(v + " " + t + ", Ver");
        if (q("#dp")) { const o = qq("#dp option").map(e => e.value).filter(Boolean);
          for (const d of [o[0], o[o.length >> 1], o[o.length - 1]]) { await pone("#dp", d); ve(v + " " + t + ", departamento " + d); } }
        if (q('[id="b-modo-d"]')) for (const m of ["p", "d"]) { toca("modo-" + m); await pone("#med-" + (m === "p" ? "pa" : "a") + "-0", "12"); await pone("#med-" + (m === "p" ? "pa" : "a") + "-1", "9"); ve(v + " " + t + ", medir de la forma " + m); }
        for (const h of [1, 2, 3]) { toca("#p-" + h); ve(v + " " + t + ", paso " + h); }
        toca("#p-4");
        for (const y of xs("ban")) { toca("ban-" + y); ve(v + " " + t + ", prueba " + y);
          if (y === "numeros") for (const g of xs("gnum")) { toca("gnum-" + g); ve(v + " " + t + ", meta " + g); toca("rnum-0"); toca("#b-vnum"); ve(v + " " + t + ", resultado " + g); toca("renum-0"); } }
        for (const h of [5, 6]) { toca("#p-" + h); ve(v + " " + t + ", paso " + h); }
        toca("paso--1");
      } } }
  return {sin, n};`;

// de Escuchar a Elegir, con tres causas y una idea
const HASTA_PROBAR = `toca("#b-sig"); toca("pen-1"); toca("#b-sig"); if (!q("#b-sig").disabled) F.push("se puede elegir sin tres causas");
  for (const i of [0, 2, 4]) toca("cau-" + i); for (const i of [0, 1, 2]) toca("marca-" + i + "-" + i);
  toca("#b-sig"); toca("foco-0"); toca("seed-0"); toca("id-0"); await pone("#afu", "Quienes viven lejos"); toca("#b-sig");`;

const cinco = (puerta, tema) => `
  toca("cat-${puerta}"); toca("tema-${tema}"); toca("ir-0"); await pone("#ini", "Hay pocos.");
  await pone("#med-esp", "20"); for (const [i, x] of ["12", "15", "9", "14", "10"].entries()) await pone("#med-a-" + i, x);
  dice("#zona", "12 ", "el promedio de los cinco días"); ${HASTA_PROBAR}
  toca("ban-medir"); await pone("#med-cam", "Una sola cosa"); await pone("#med-meta", "6"); for (const [i, x] of ["6", "5", "7", "4", "3"].entries()) await pone("#med-b-" + i, x);
  mira("el antes y el después"); toca("#p-6"); dice("#hoja", "Pasó de 12 a 5 en promedio", "la ficha"); dice("#hoja", "Quienes viven lejos", "a quién deja afuera");`;

const varias = (pv, tema) => `
  await pone("#pv", "${pv}"); toca("tema-${tema}"); toca("ir-0"); await pone("#med-esp", "5"); await pone("#med-pa-0", "20"); await pone("#med-pa-1", "25");
  dice("#zona", "No pueden ser más que el total", "más casos que el total"); await pone("#med-pa-1", "7"); dice("#zona", "7 de 20 ", "lo medido"); dice("#zona", "o 3,5 de cada 10", "lo medido");
  await pone("#med-que", "Litros de agua que usa la escuela"); dice("#zona", "¿Cuántas preguntaste o miraste, en total?", "con otra cosa para contar, sin la unidad del problema");
  dice("#zona", "7 de 20, o 3,5", "con otra cosa para contar"); ${HASTA_PROBAR}
  toca("ban-medir"); await pone("#med-cam", "Un cartel"); await pone("#med-meta", "6"); await pone("#med-pb-0", "10"); await pone("#med-pb-1", "5");
  dice("#zona", "De 3,5 a 5 de cada 10.", "el resultado"); dice("#zona", "El total no es el mismo", "el aviso de totales distintos"); mira("la segunda medición");
  toca("#p-6"); for (const t of ["Pasó de 3,5 a 5 de cada 10, así que no llegó", "6 de cada 10 o más"]) dice("#hoja", t, "la ficha");`;

// el hospital de Jujuy: las cifras que también están en la guía y en la mesa de pruebas en papel
const MAPA = `
  await pone("#pv", "38"); toca("cat-prov"); toca("tema-hospital"); toca("ir-0"); toca("#p-4"); toca("ban-mapa"); toca("corte-30");
  dice("#zona", "Hoy son 36 de 109 las secundarias rurales a más de 30 km", "el punto de partida");
  await pone("#lug", "Lagunillas"); toca("rmapa-0"); toca("#b-vmapa"); dice("#zona", "a 79,3 km", "la primera prueba"); mira("la primera prueba");
  await pone("#lug", "Catua"); toca("rmapa-1"); toca("#b-vmapa"); dice("#zona", "Prueba 2", "la segunda prueba"); mira("la segunda prueba");
  toca("#p-6"); dice("#hoja", "Lagunillas", "la ficha"); dice("#hoja", "Catua", "la ficha");`;

const PERSONAS = `
  toca("cat-siglo"); toca("tema-ia"); toca("ir-0"); toca("#p-4"); toca("ban-personas"); await pone("#pn", "5"); await pone("#pm", "4"); await pone("#r1", "3");
  dice("#zona", "No llegó a lo que fijaste antes", "la primera versión"); await pone("#per-cam", "El orden"); await pone("#r2", "5"); dice("#zona", "3 de 5, y después 5 de 5", "la segunda versión");
  mira("con personas"); toca("#p-6"); dice("#hoja", "mostramos la idea. Funciona si lo logran 4 de 5", "la ficha sin decir qué se mostró"); dice("#hoja", "Segunda versión, 5 de 5", "la ficha");
  toca("#p-4"); await pone("#per-que", "Un aviso en papel"); toca("#p-6"); dice("#hoja", "Con personas: Un aviso en papel", "la ficha");`;

const DEPARTAMENTO = `
  toca("cat-prov"); await pone("#pv", "66"); toca("tema-cocina"); toca("ir-0"); await pone("#dp", qq("#dp option").find(o => o.textContent === "Rivadavia").value);
  dice("#zona", "En Rivadavia", "el departamento"); toca("#p-4"); toca("ban-numeros"); toca("gnum-prov"); toca("rnum-1"); toca("#b-vnum"); mira("los números de un departamento");
  dice("#top", "Rivadavia, Salta", "el título"); toca("#p-6"); dice("#hoja", "Rivadavia", "la ficha");`;

const PROPIO = `
  toca("tema-propio"); toca("ir-0"); if (!q("#b-sig").disabled) F.push("se puede seguir sin ponerle nombre"); await pone("#tit", "El patio se inunda"); if (q("#b-sig").disabled) F.push("con nombre no deja seguir");
  await pone("#med-que", "Baldosas con agua"); for (const [i, x] of ["4", "6"].entries()) await pone("#med-a-" + i, x); dice("#zona", "5 en promedio, con 2 mediciones", "lo medido"); mira("el problema propio");
  toca("#p-6"); dice("#hoja", "El patio se inunda", "la ficha");`;

const EJEMPLO = `
  toca("ejemplo-1"); mira("el ejemplo"); dice("#hoja", "Ejemplo inventado, con datos reales", "el ejemplo"); dice("#hoja", "A quién deja afuera", "el ejemplo");
  const s = JSON.parse(sessionStorage.getItem("lab2")); delete s.afu; delete s.med; sessionStorage.setItem("lab2", JSON.stringify(s));`;

try {
  const anchos = [1280, 768, 390, 320];
  const [a, b, c, d] = await Promise.all([...anchos.map((w, i) => recorrido("todo", w, todo(i, 4))),
    recorrido("cinco días, basura", 1280, cinco("barrio", "basura")), recorrido("cinco días, calor", 390, cinco("siglo", "calor")),
    recorrido("varias, Concordia", 1280, varias("30", "p30b")), recorrido("varias, Posadas", 390, varias("54", "p54b")),
    recorrido("en el mapa", 1280, MAPA), recorrido("en el mapa", 390, MAPA), recorrido("con personas", 390, PERSONAS),
    recorrido("un departamento", 1280, DEPARTAMENTO), recorrido("el problema propio", 390, PROPIO)]);
  // lo guardado con una versión sin los campos nuevos: se vuelve a abrir la misma pestaña
  const p = await ch.pestana(); await p.tamano(1280, 800); await p.ir(PAGINA, 50);
  const uno = await p.eval(`(async () => { ${AYUDA} ${EJEMPLO} return F; })()`);
  await p.ir(PAGINA, 50);
  const dos = await p.eval(`(async () => { ${AYUDA} mira("lo guardado"); dice("#hoja", "A quién escuchamos", "lo guardado"); toca("#p-3"); if (!q("#afu")) F.push("sin el campo nuevo"); return F; })()`);
  fallas.push(...[...uno, ...dos, ...p.errores.filter(e => !/fonts\./.test(e))].map(f => "el ejemplo: " + f));
  const r = [a, b, c, d].filter(Boolean), sin = r.flatMap(x => x.sin).sort();
  if (String(sin) !== String(SIN_DATO)) fallas.push(`sin dato: ${sin.join(", ")} y se esperaba ${SIN_DATO.join(", ")}`);
  console.log(`${r.reduce((x, y) => x + y.n, 0)} pantallas en las 24 jurisdicciones, las cuatro pruebas, el ejemplo y lo guardado`);
} finally { await ch.cerrar(); }
if (fallas.length) { console.error(`${fallas.length} fallas:\n- ${fallas.slice(0, 30).join("\n- ")}`); process.exit(1); }
console.log("Sin fallas");
