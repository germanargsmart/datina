/* Consultas con IA (25 de octubre de 2026, pedido del autor: "empezá a integrar IA para consultas generativas con la información").
   Lo copia 03_construir_sitio.py a sitio/consulta-ia.js solo con "consulta_ia": true en datos/manual/sitio.json, y lo pide la página de
   las consultas (sección consulta-ia de la plantilla). Envía la pregunta a la función de Cloudflare Pages /api/consulta
   (functions/api/consulta.js) y escribe lo que contesta a medida que llega: una línea de JSON por evento (docs/ia/CONSULTAS.md).
     {"t":"paso","texto":...}     qué está leyendo el modelo (va al aviso para lectores de pantalla)
     {"t":"texto","texto":...}    un pedazo de la respuesta
     {"t":"reinicio"}             lo escrito hasta ahí no era la respuesta (el modelo siguió leyendo tablas): se borra
     {"t":"fuentes","fichas":[{"titulo","url","tabla"}]}   las fichas de las tablas que leyó
     {"t":"error","texto":...}    no se pudo contestar
     {"t":"fin"}
   La respuesta se escribe como texto (nunca como HTML) y los enlaces de las fichas solo pueden ir a páginas del propio sitio.
   Revisión de accesibilidad del mismo día: el botón no se deshabilita (el foco se perdía) y mientras trabaja dice "Detener"; al terminar,
   bien o mal, el foco va al título de la tarjeta; el aviso para lectores de pantalla existe desde que carga la página; un error se ve
   como "No se pudo contestar", con un enlace al Catálogo de datos, y nunca deja una respuesta a medias como si estuviera completa; la
   respuesta crece al final, sin volver a escribir los párrafos que ya estaban.
   En inglés (29 de diciembre de 2026, docs/roadmap/INGLES.md): sitio/en/consulta-ia.html pide este mismo archivo, después de sus textos
   (scripts/en/partes/consulta-ia.js, window.DATINA_IA_EN). La función busca las tablas y contesta en castellano: la página en inglés lo dice, la
   respuesta va marcada con su idioma (lang="es") y los avisos fijos de la función pasan al inglés por su texto exacto (TX.servidor) */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const form = $("ia-form");
  if (!form || !window.fetch || !window.TextDecoder) return;
  const campo = $("ia-pregunta"), boton = $("ia-enviar"), estado = $("ia-estado"), caja = $("ia-respuesta"), texto = $("ia-texto"),
    fuentes = $("ia-fuentes"), lista = $("ia-fichas"), titulo = $("ia-respuesta-tit"), eco = $("ia-pregunta-eco"), salida = $("ia-salida");
  const EN = document.documentElement.lang === "en", RAIZ = EN ? "../" : "";
  // los textos que escribe este código. servidor y paso: [texto, idioma] de lo que manda la función. ficha: [título, dirección, idioma] de una fuente
  const TX = {
    disponible: "Las consultas con IA no están disponibles en este momento. Probá más tarde.",
    cortada: "La respuesta se cortó antes de terminar. No uses lo que llegó a escribirse: probá de nuevo.",
    tarda: "La consulta tardó demasiado. Probá de nuevo o con una pregunta más acotada.",
    detenida: "La detuviste antes de que terminara.", detenidaTit: "Consulta detenida",
    escrita: "Tu pregunta quedó escrita. Tocá Preguntar para enviarla.", corta: "Escribí una pregunta de al menos tres letras.",
    buscando: "Buscando en los datos de Datina…", buscandoMas: "Buscando más datos…", escribiendo: "Escribiendo la respuesta…",
    respuesta: "Respuesta", lista: "Respuesta lista.", error: "No se pudo contestar",
    servidor: t => [t, "es"], paso: t => t, ficha: f => [String(f.titulo || f.url), f.url, "es"],
  };
  if (EN) {
    const en = window.DATINA_IA_EN || {}, faltan = Object.keys(TX).filter(k => !(k in en)), sobran = Object.keys(en).filter(k => !(k in TX));
    if (faltan.length || sobran.length) throw new Error(`datina, inglés: los textos de consulta-ia no coinciden: faltan ${faltan.join(", ") || "ninguno"} y sobran ${sobran.join(", ") || "ninguno"}`);
    Object.assign(TX, en);
  }
  const ESPERA_MAX = 90000;   // sin ningún dato del servidor en este tiempo, la consulta se da por caída
  // solo enlaces a páginas del sitio: "trabajo#f-salarios", "provincia", "./" (y las de antes del 16 de noviembre de 2026, con .html)
  const URL_PROPIA = /^(?:\.\/|[\w-]+(?:\.html)?)(?:#[\w-]+)?$/;
  let actual = null;

  // la pregunta que llega en el enlace (?q=..., desde el buscador) queda escrita, sin enviarse: cada consulta tiene un costo y la decide
  // quien pregunta
  const q = new URLSearchParams(location.search).get("q");
  if (q) {
    campo.value = q.slice(0, 400);
    estado.textContent = TX.escrita;
  }

  // la respuesta, párrafo por párrafo: solo cambia el último y se agregan los nuevos (un lector de pantalla no pierde su lugar)
  // (en inglés, idioma dice en qué idioma está lo escrito: la respuesta, en castellano, y los avisos, en inglés)
  let escrito = "", pendiente = false, idioma = "es";
  // el punto de miles en las cifras de cinco o más cifras: el motor gratis le da al modelo las cifras sin puntos (con puntos, Workers AI
  // perdía los ceros de la derecha), y el modelo a veces las copia así. Las de cuatro quedan como vienen, como acepta la RAE: pueden ser años
  const miles = t => t.replace(/(?<![\d.,])\d{5,}(?!\d|\.\d)/g, n => n.replace(/\B(?=(\d{3})+$)/g, "."));
  // "e" solo delante del sonido de la i, como yE() de datina.js: el modelo gratis escribió "en Neuquén e 0,17 en Jujuy"
  const yE = t => t.replace(/ e (?![iíIÍ]|h[iíIÍ](?![aeoáéó])|[yY](?![aeiouáéíóú]))/g, " y ");
  // un porcentaje redondo sin ",0" ("10%", no "10,0%"), como en todo el sitio (pedido del autor del 2 de diciembre de 2026)
  const sin0 = t => t.replace(/(\d),0+(\s?%)/g, "$1$2");
  const pintar = () => {
    pendiente = false;
    // sin marcas de formato: el modelo escribe párrafos, y si se le escapa un ** no se muestra
    // y sin espacios repetidos (el modelo gratis a veces deja dos alrededor de un número)
    const limpio = escrito.replace(/\*\*/g, "").replace(/[ \t]{2,}/g, " ");
    const parrafos = (idioma === "es" ? sin0(yE(miles(limpio))) : limpio).split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    const hay = texto.children;
    if (EN) texto.lang = idioma;
    while (hay.length > parrafos.length) hay[hay.length - 1].remove();
    parrafos.forEach((p, i) => {
      if (!hay[i]) texto.append(document.createElement("p"));
      // datina.js une las últimas palabras con un espacio que no se corta (sinViuda): se compara sin eso
      if (hay[i].textContent.replace(/\u00a0/g, " ") !== p) hay[i].textContent = p;
    });
  };
  const agregar = t => {
    if (!escrito) { caja.hidden = false; avisar(TX.escribiendo); [t, idioma] = TX.servidor(t); }
    escrito += t;
    if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
  };
  const borrar = () => { escrito = ""; pintar(); };
  const avisar = t => { estado.textContent = t; };

  const mostrarFuentes = fichas => {
    const vistas = new Set();
    const items = fichas.filter(f => f && typeof f.url === "string" && URL_PROPIA.test(f.url) && !vistas.has(f.url) && vistas.add(f.url))
      .map(f => {
        const li = document.createElement("li"), a = document.createElement("a"), [tit, url, lengua] = TX.ficha(f);
        a.className = "enlace";
        a.href = url;
        a.textContent = tit;
        if (EN && lengua === "es") a.lang = "es";
        li.append(a);
        // la tabla que leyó, para bajarla como desde el pie de la ficha
        if (typeof f.tabla === "string" && /^\w+$/.test(f.tabla)) {
          const t = Object.assign(document.createElement("a"), {className: "ia-tabla", href: `${RAIZ}datos/${f.tabla}.csv`, textContent: `${f.tabla}.csv`});
          t.setAttribute("download", "");
          li.append(" ", t);
        }
        return li;
      });
    lista.replaceChildren(...items);
    fuentes.hidden = !items.length;
  };

  const ocupado = si => {
    form.toggleAttribute("aria-busy", si);
    boton.querySelectorAll(".ia-e").forEach(e => e.classList.toggle("activa", e.dataset.e === (si ? "trabaja" : "listo")));
  };
  const terminar = (mensaje, pregunta, nombre = TX.error) => {
    ocupado(false);
    caja.hidden = false;
    if (mensaje) {
      // un error no es una respuesta: se dice en el título, lo escrito a medias se borra y se ofrece seguir en el catálogo
      titulo.textContent = nombre;
      [escrito, idioma] = TX.servidor(mensaje); pintar();
      mostrarFuentes([]);
      // en inglés, sin la pregunta: está en castellano y ese buscador lee los textos en inglés
      salida.href = EN ? "catalogo" : "catalogo?q=" + encodeURIComponent(pregunta);
      salida.hidden = false;
      avisar("");
    } else avisar(TX.lista);
    titulo.focus({preventScroll: true});
  };

  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    // mientras trabaja, el mismo botón detiene la consulta
    if (form.hasAttribute("aria-busy")) { if (actual) { actual.motivo = "persona"; actual.abort(); } return; }
    const pregunta = campo.value.trim();
    if (pregunta.length < 3) { avisar(TX.corta); return; }
    const corte = actual = new AbortController();
    let reloj = 0;
    const vigilar = () => { clearTimeout(reloj); reloj = setTimeout(() => { corte.motivo = "espera"; corte.abort(); }, ESPERA_MAX); };
    ocupado(true);
    borrar();
    mostrarFuentes([]);
    caja.hidden = true;
    salida.hidden = true;
    titulo.textContent = TX.respuesta;
    eco.textContent = pregunta;
    avisar(TX.buscando);
    let fallo = "", fin = false;
    try {
      vigilar();
      const r = await fetch(RAIZ + "api/consulta", {method: "POST", headers: {"Content-Type": "application/json"},
                                             body: JSON.stringify({pregunta}), signal: corte.signal});
      if (!r.ok || !r.body) {
        let m = TX.disponible;
        try { const j = await r.json(); if (j && typeof j.error === "string") m = j.error; } catch (e) { /* sin cuerpo en JSON */ }
        throw Object.assign(new Error(m), {propio: true});
      }
      const lector = r.body.getReader(), dec = new TextDecoder();
      let resto = "";
      const evento = linea => {
        if (!linea.trim()) return;
        let e;
        try { e = JSON.parse(linea); } catch (x) { return; }
        if (e.t === "texto" && typeof e.texto === "string") agregar(e.texto);
        else if (e.t === "reinicio") { borrar(); caja.hidden = true; avisar(TX.buscandoMas); }
        else if (e.t === "paso" && typeof e.texto === "string") avisar(TX.paso(e.texto));
        else if (e.t === "fuentes" && Array.isArray(e.fichas)) mostrarFuentes(e.fichas);
        else if (e.t === "error") fallo = typeof e.texto === "string" ? e.texto : TX.disponible;
        else if (e.t === "fin") fin = true;
      };
      for (;;) {
        const {value, done} = await lector.read();
        if (done) break;
        vigilar();
        resto += dec.decode(value, {stream: true});
        const lineas = resto.split("\n");
        resto = lineas.pop();
        lineas.forEach(evento);
      }
      evento(resto + dec.decode());
      pintar();
      if (fallo) throw Object.assign(new Error(fallo), {propio: true});
      // sin "fin", la respuesta llegó cortada (se cayó la conexión o la función)
      if (!fin || !escrito.trim()) throw Object.assign(new Error(escrito.trim() ? TX.cortada : TX.disponible), {propio: true});
      if (actual === corte) terminar("", pregunta);
    } catch (err) {
      if (actual !== corte) return;   // la reemplazó otra consulta
      if (corte.motivo === "persona") terminar(TX.detenida, pregunta, TX.detenidaTit);
      else terminar(err?.propio ? err.message : corte.motivo === "espera" ? TX.tarda : TX.disponible, pregunta);
    } finally {
      clearTimeout(reloj);
      if (actual === corte) actual = null;
    }
  });
})();
