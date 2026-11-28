// Abre la muestra (y la página original, para comparar), lista los errores y el texto en castellano que quedó, y saca capturas.
// Uso: node capturar.mjs RUTA_A_scripts/cdp.mjs CARPETA_CAPTURAS
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const { abrirChrome, espera } = await import(pathToFileURL(process.argv[2]).href);
const dir = process.argv[3];
const ch = await abrirChrome(9341);
const p = await ch.pestana();
const paginas = [["en", "http://localhost:8790/trabajo.html"], ["es", "http://localhost:8765/trabajo"]];
for (const [nombre, url] of paginas) {
  for (const ancho of [1440, 390]) {
    await p.tamano(ancho, 900);
    try { await p.ir(url, 1500); } catch (e) { console.log(nombre, "no abre:", e.message); continue; }
    await p.recorrer(500, 250); await espera(1200);
    if (p.errores.length) console.log(nombre, ancho, "errores:", p.errores);
    if (nombre === "en" && ancho === 1440) {
      // palabras en castellano que quedaron a la vista en la parte de arriba y en las tres fichas
      const txt = await p.eval(`[...document.querySelectorAll(".tema-intro, .en-cifras, article.ficha")].map(e => e.innerText).join("\\n")`);
      writeFileSync(dir + "/texto_en.txt", txt);
      const es = txt.split("\n").filter(l => /\b(de la|del|los|las|una|que|en el|cada|país|habitantes|Ver tabla|Descargar|Compartir|Fuente)\b/.test(l));
      console.log("líneas con castellano:", es.length); es.slice(0, 40).forEach(l => console.log("  ", l.slice(0, 160)));
      // "Ver tabla" y "Compartir y descargar" de salarios, que se arman al tocarlos
      const tabla = await p.eval(`(() => { const f = document.getElementById("f-salarios");
        const b = [...f.querySelectorAll("button, summary")].filter(x => /table|tabla/i.test(x.textContent))[0]; b && b.click();
        return new Promise(r => setTimeout(() => r((b ? b.textContent : "sin botón") + "\\n" + (f.querySelector("table")?.innerText.slice(0, 600) || "sin tabla")), 600)); })()`);
      console.log("VER TABLA:\n" + tabla);
      const comp = await p.eval(`(() => { const f = document.getElementById("f-salarios");
        const b = [...f.querySelectorAll("button, summary")].filter(x => /share|compartir/i.test(x.textContent))[0]; b && b.click();
        return new Promise(r => setTimeout(() => r((b ? b.closest("details, div")?.innerText : "sin botón")), 400)); })()`);
      console.log("COMPARTIR:\n" + comp);
    }
    const alto = await p.eval("document.documentElement.scrollHeight");
    await p.send("Emulation.setDeviceMetricsOverride", { width: ancho, height: Math.min(alto, 9000), deviceScaleFactor: 1, mobile: ancho < 768 });
    await espera(800);
    const { data } = await p.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
    writeFileSync(`${dir}/trabajo_${nombre}_${ancho}.png`, Buffer.from(data, "base64"));
  }
}
await ch.cerrar();
