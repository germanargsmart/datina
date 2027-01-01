// Cliente mínimo del protocolo de Chrome (DevTools Protocol), sin dependencias: Node 22 o más ya trae WebSocket.
// Abre Chrome sin ventana, crea pestañas y deja mandar comandos, evaluar JavaScript y recorrer la página.
// Lo usa scripts/prueba_paginas.mjs. La ruta de Chrome se puede dar en la variable CHROME.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME || {
  win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
}[process.platform] || "google-chrome";
export const espera = ms => new Promise(r => setTimeout(r, ms));

// las opciones para que Chrome diga que la computadora tiene mouse, aunque no tenga: la máquina de GitHub no lo tiene, y ahí no se aplica nada de lo
// que datina.css pone en @media (hover:hover) and (pointer:fine) (1 de enero de 2027)
export const CON_MOUSE = ["--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4"];
export async function abrirChrome(puerto = 9333, opciones = []) {
  const perfil = mkdtempSync(join(tmpdir(), "cdp-"));
  // en Linux (la actualización automática de GitHub) Chrome no puede usar su aislamiento dentro de la máquina virtual
  const linux = process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : [];
  const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, ...linux, ...opciones,
    // WebGL por software (24 de noviembre de 2026): el mapa de Rutas comerciales es MapLibre GL, y desde Chrome 137 sin placa de video (la máquina
    // de GitHub) WebGL no anda si no se pide SwiftShader a mano
    "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "--disable-gpu", "--enable-unsafe-swiftshader",
    "--force-color-profile=srgb", "--font-render-hinting=none", "about:blank"], { stdio: "ignore" });
  proc.on("error", e => { console.error(`No se pudo abrir Chrome (${CHROME}): ${e.message}`); process.exit(1); });
  // hasta 60 segundos: en la actualización del 12 de octubre de 2026 Chrome tardó más de 15 en abrir en la máquina de GitHub y la prueba se cortó
  let ok = false;
  for (let i = 0; i < 400 && !ok; i++) {
    try { await (await fetch(`http://127.0.0.1:${puerto}/json/version`)).json(); ok = true; } catch { await espera(150); }
  }
  if (!ok) throw new Error(`Chrome no respondió en 60 segundos (${CHROME})`);
  return {
    async pestana() {
      const t = await (await fetch(`http://127.0.0.1:${puerto}/json/new?about:blank`, { method: "PUT" })).json();
      return conectar(t.webSocketDebuggerUrl);
    },
    async cerrar() { try { proc.kill(); } catch {} await espera(400); try { rmSync(perfil, { recursive: true, force: true }); } catch {} },
  };
}

async function conectar(url) {
  const ws = new WebSocket(url);
  await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  let n = 0;
  const pend = new Map(), oyentes = new Map();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const { ok, mal } = pend.get(m.id); pend.delete(m.id); m.error ? mal(new Error(m.error.message)) : ok(m.result); }
    else if (m.method) (oyentes.get(m.method) || []).forEach(f => f(m.params));
  };
  const manda = (method, params = {}) => new Promise((ok, mal) => { const i = ++n; pend.set(i, { ok, mal }); ws.send(JSON.stringify({ id: i, method, params })); });
  // siempre de día (28 de diciembre de 2026, docs/roadmap/NOCHE.md): con la computadora en modo oscuro, Chrome le pide a la página los colores de noche, y
  // el armado y las pruebas darían distinto en cada máquina. Cada pedido de medios lleva el tema claro, salvo que quien llama pida el oscuro
  const TEMA = "prefers-color-scheme";
  const send = (method, params = {}) => manda(method, method !== "Emulation.setEmulatedMedia" || params.features?.some(f => f.name === TEMA) ? params
    : { ...params, features: [...(params.features || []), { name: TEMA, value: "light" }] });
  const on = (ev, f) => { if (!oyentes.has(ev)) oyentes.set(ev, []); oyentes.get(ev).push(f); };
  const errores = [];
  on("Runtime.exceptionThrown", p => errores.push("excepción: " + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)));
  on("Runtime.consoleAPICalled", p => { if (p.type === "error") errores.push("console.error: " + p.args.map(a => a.value ?? a.description).join(" ")); });
  // las teselas del fondo de los mapas vienen de servidores de afuera (el IGN y Esri, 9 de noviembre de 2026): si no contestan, el mapa sigue
  // andando con los puntos, así que una tesela que no llega no es un error de la página
  const TESELAS = /^https:\/\/(wms\.ign\.gob\.ar|server\.arcgisonline\.com)\//;
  on("Log.entryAdded", p => { if (p.entry.level === "error" && !TESELAS.test(p.entry.url || "")) errores.push(`log: ${p.entry.text} ${p.entry.url || ""}`); });
  let cargada = () => {};
  on("Page.loadEventFired", () => cargada());
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
  await send("Emulation.setEmulatedMedia");
  const pag = {
    send, errores, on,
    async tamano(ancho, alto) {
      await send("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 1, mobile: ancho < 768 });
    },
    async ir(u, extra = 1200) {
      errores.length = 0;
      const carga = new Promise(r => { cargada = r; });
      await send("Page.navigate", { url: u });
      await Promise.race([carga, espera(20000)]);
      await pag.eval("document.fonts ? document.fonts.ready.then(() => true) : true");
      await espera(extra);
    },
    async eval(expr) {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error("eval: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async recorrer(paso = 700, pausa = 120) {
      // baja por toda la página para que se dibuje cada ficha (los gráficos se dibujan al entrar en pantalla) y vuelve arriba.
      // La página crece mientras se dibujan: el largo se vuelve a medir en cada paso
      for (let y = 0; ; ) {
        await pag.eval(`window.scrollTo(0, ${y})`); await espera(pausa);
        const fin = await pag.eval("document.documentElement.scrollHeight - innerHeight");
        if (y >= fin) break;
        y = Math.min(y + paso, fin);
      }
      await pag.eval("window.scrollTo(0, 0)");
    },
  };
  return pag;
}
