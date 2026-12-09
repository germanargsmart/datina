// Los textos de cada vista de las fichas de una página (castellano o inglés), con provincias elegidas. Sin provincia recorre también cada
// opción de los selectores de las fichas (la variable del BCRA, la región del IPC). Lee el texto, el cuadro de una barra, los rótulos del
// gráfico, la cabecera de los gráficos de líneas (.lectura-serie), la nota y las opciones. Uso: node eco_textos.mjs RAIZ es|en PAGINA prov...
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { pathToFileURL } from "node:url";
const [REPO, LANG, PAG, ...PROVS] = process.argv.slice(2); const PRE = LANG === "en" ? "en/" : "";
const { abrirChrome, espera } = await import(pathToFileURL(join(REPO, "scripts", "cdp.mjs")).href);
const SITIO = normalize(join(REPO, "sitio")) + (process.platform === "win32" ? "\\" : "/");
const TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".csv": "text/csv", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".jpg": "image/jpeg"};
const archivoDe = r => { if (r.endsWith("/")) r += "index.html"; else if (!/\.[a-z0-9]+$/i.test(r)) r += ".html"; return normalize(join(SITIO, r)); };
const srv = createServer((req, res) => { const f = archivoDe(decodeURIComponent(new URL(req.url, "http://x").pathname));
  try { const b = readFileSync(f); res.writeHead(200, {"Content-Type": TIPOS[extname(f)] || "application/octet-stream"}); res.end(b); } catch { res.writeHead(404); res.end(); } });
await new Promise(r => srv.listen(0, "127.0.0.1", r));
const B = `http://127.0.0.1:${srv.address().port}/`;
const ch = await abrirChrome(9380 + Math.floor(Math.random() * 10));
const p = await ch.pestana();
await p.tamano(1440, 900);
const LEER = `(async (f) => {
  const tipEl = document.getElementById("tip"); if (tipEl) { tipEl.classList.remove("on"); tipEl.innerHTML = ""; }
  const marca = [...f.querySelectorAll(".grafico svg rect.barra, .grafico svg rect, .grafico svg path.dep, .grafico svg circle")].find(e => e.getBoundingClientRect().width > 3);
  let tip = "";
  if (marca) { marca.scrollIntoView({block: "center"}); const b = marca.getBoundingClientRect();
    for (const t of ["pointerenter", "pointermove", "mouseover", "mousemove"]) marca.dispatchEvent(new PointerEvent(t, {bubbles: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2}));
    await new Promise(r => setTimeout(r, 400)); tip = document.getElementById("tip")?.classList.contains("on") ? document.getElementById("tip").innerText : ""; }
  return {lead: f.querySelector(".lead")?.textContent, tip, ejes: [...f.querySelectorAll(".grafico svg text")].map(t => t.textContent).join(" | "),
    cab: [...f.querySelectorAll(".lectura-serie")].map(e => e.textContent).join(" | "), calc: [...f.querySelectorAll(".calc")].map(e => e.innerText.replace(/\\s+/g, " ")).join(" | "),
    nota: f.querySelector(".nota")?.textContent, opts: [...f.querySelectorAll("option")].map(o => o.textContent).join(" | "),
    botones: [...f.querySelectorAll(".conmutador button")].map(b => b.textContent + (b.getAttribute("aria-pressed") === "true" ? "*" : "")).join(" | "),
    aria: [...f.querySelectorAll(".grafico [aria-label], .grafico svg[aria-label]")].map(e => e.getAttribute("aria-label")).join(" | ")};
})`;
const imprimir = (cab, r) => console.log(`--- ${cab}\nLEAD: ${r.lead}\nTIP: ${r.tip.replace(/\n/g, " / ")}\nCAB: ${r.cab}\nSVG: ${r.ejes}\nCALC: ${r.calc}\nNOTA: ${r.nota}\nBOT: ${r.botones}\nOPT: ${r.opts}\nARIA: ${r.aria}`);
for (const prov of PROVS) {
  await p.ir(B + PRE + PAG + (prov === "-" ? "" : "?prov=" + prov), 3000); await p.recorrer(700, 150); await espera(1500);
  console.log("\n===== prov", prov);
  const ids = await p.eval(`[...document.querySelectorAll("article.ficha")].map(f => f.id)`);
  for (const id of ids) {
    const vistas = await p.eval(`[...document.querySelectorAll("#${id} .conmutador button[data-m]")].map(b => b.dataset.m)`);
    const sels = prov === "-" ? await p.eval(`[...document.querySelectorAll("#${id} select")].map(s => [s.id || s.className, [...s.options].map(o => o.value)])`) : [];
    for (const v of (vistas.length ? vistas : [null])) {
      const r = await p.eval(`(async () => { const f = document.getElementById("${id}"); f.scrollIntoView();
        ${v ? `const b = f.querySelector('.conmutador button[data-m="${v}"]'); if (b) b.click();` : ""} await new Promise(r => setTimeout(r, 1500));
        return await ${LEER}(f); })()`);
      imprimir(`${id} ${v || ""}`, r);
    }
    // cada opción de cada selector, con la primera vista y, en el BCRA, con cada vista que ofrece esa variable
    for (const [sid, vals] of sels) for (const val of vals.slice(1)) {
      const rs = await p.eval(`(async () => { const f = document.getElementById("${id}"); const s = [...f.querySelectorAll("select")].find(x => (x.id || x.className) === ${JSON.stringify(sid)});
        s.value = ${JSON.stringify(val)}; s.dispatchEvent(new Event("change", {bubbles: true})); await new Promise(r => setTimeout(r, 1500));
        const out = []; const bs = [...f.querySelectorAll(".conmutador button[data-m]")].map(b => b.dataset.m);
        for (const m of (${JSON.stringify(id)} === "f-bcra" && bs.length ? bs : [null])) {
          if (m) { f.querySelector('.conmutador button[data-m="' + m + '"]').click(); await new Promise(r => setTimeout(r, 1200)); }
          out.push([m, await ${LEER}(f)]); }
        return out; })()`);
      for (const [m, r] of rs) imprimir(`${id} [${sid}=${val}] ${m || ""}`, r);
    }
  }
}
if (p.errores.length) console.log("ERRORES", p.errores);
await ch.cerrar(); srv.close();
