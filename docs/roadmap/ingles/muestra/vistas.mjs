// Recorre las vistas que la primera captura no abría: cada botón de los conmutadores, la OCDE, el cuadro de una barra, el minigráfico de
// "En cifras" y los nombres de los gráficos (aria-label). Lista los errores y el texto que parece castellano.
// Uso: node vistas.mjs RUTA_A_scripts/cdp.mjs URL
import { pathToFileURL } from "node:url";
const { abrirChrome, espera } = await import(pathToFileURL(process.argv[2]).href);
const url = process.argv[3] || "http://localhost:8790/trabajo.html";
const ch = await abrirChrome(9343);
const p = await ch.pestana();
await p.tamano(1440, 900);
await p.ir(url, 1500);
await p.recorrer(500, 250); await espera(800);
const ES = /\b(de la|del|los|las|una|que|en el|cada|país|habitantes|tasa|desocupación|salario|promedio|trimestre|personas|millones|Ver|Descargar|Fuente|gráfico|barras)\b/i;
const sospechoso = t => t.split("\n").map(l => l.trim()).filter(l => l && ES.test(l) && !/^(Santiago del Estero|Tierra del Fuego|Mar del Plata|Santiago del Estero-La Banda)$/.test(l));
const mirar = async rotulo => {
  const r = await p.eval(`(() => {
    const art = [...document.querySelectorAll("article.ficha")];
    const txt = art.map(a => a.innerText).join("\\n");
    const aria = [...document.querySelectorAll("article.ficha [aria-label], article.ficha svg title, article.ficha svg desc")].map(e => e.getAttribute("aria-label") || e.textContent).join("\\n");
    const tip = document.getElementById("tip")?.innerText || "";
    const mini = [...document.querySelectorAll(".en-cifras, .mini-cifra, [class*=mini]")].map(e => e.innerText).join("\\n");
    return {txt, aria, tip, mini};
  })()`);
  const malos = [...new Set([...sospechoso(r.txt), ...sospechoso(r.aria), ...sospechoso(r.tip), ...sospechoso(r.mini)])];
  console.log(`== ${rotulo}: ${malos.length} sospechosas`); malos.slice(0, 12).forEach(l => console.log("   ", l.slice(0, 170)));
};
await mirar("vista inicial");
for (const [g, m] of [["empleo", "var_12m"], ["salarios", "mes"], ["desocupacion", "serie"]]) {
  await p.eval(`document.querySelector('.conmutador[data-g="${g}"] button[data-m="${m}"]').click()`); await espera(1200);
  await mirar(`${g} -> ${m}`);
}
// la OCDE de la desocupación (vuelve antes a "Por ciudad")
await p.eval(`document.querySelector('.conmutador[data-g="desocupacion"] button[data-m="ciudad"]').click()`); await espera(800);
const ocde = await p.eval(`(() => { const b = [...document.querySelectorAll("#f-desocupacion button")].find(b => /OECD|OCDE/.test(b.textContent)); if (!b) return "sin botón"; b.click(); return b.textContent; })()`);
await espera(1500); await mirar("OCDE (" + ocde + ")");
// el cuadro de una barra de salarios y el minigráfico de una tarjeta de "En cifras"
for (const [sel, rot] of [["#f-salarios .grafico svg rect", "cuadro de una barra"], [".en-cifras .cifra", "minigráfico de En cifras"]]) {
  const xy = await p.eval(`(() => { const e = document.querySelector("${sel}"); if (!e) return null; e.scrollIntoView({block: "center"}); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  if (!xy) { console.log("no está:", sel); continue; }
  await espera(300);
  await p.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: xy[0], y: xy[1] }); await espera(700);
  const vis = await p.eval(`[...document.querySelectorAll("body > div, #tip")].filter(d => d.offsetParent !== null && getComputedStyle(d).position !== "static").map(d => d.innerText).filter(Boolean).join(" | ").slice(0, 400)`);
  console.log(`== ${rot}: ${vis}`);
}
if (p.errores.length) console.log("ERRORES:", p.errores);
await ch.cerrar();
