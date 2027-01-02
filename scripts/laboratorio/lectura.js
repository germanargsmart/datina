// La lectura de una provincia (laboratorio?leer=jujuy): sus dos problemas enteros en una sola pantalla, para que quien vive ahí corrija lo que no es así y
// diga cuál falta. Los problemas se buscaron desde lejos, en documentos, y esta es la forma de que los lea alguien del lugar. Se llega con un enlace que
// manda Datina y desde "avisanos", en la entrada y en Ver.
// Es lo único del laboratorio que sale de la página, y solo si la persona lo manda. Va por /api/contacto cuando el correo de Datina está configurado (esa
// función lo dice) y, si no, por WhatsApp, por correo o copiado. Hasta entonces queda en la pestaña, como todo lo demás.
let LE = null, // la provincia que se lee: "" si falta elegirla y null si se está en otra pantalla
  LC = {}, // lo que se corrigió y se escribió en cada una
  ENVIA = -1, // si el sitio puede mandar el mensaje: 1, sí, 0, no, y -1, todavía no se sabe
  SALE = 0, // el mensaje está saliendo
  FALLO = 0, // no salió
  LLEGO = 0, // salió: en lugar de los problemas va el agradecimiento
  PASADO = 0; // se entró por un enlace con la lectura, que alguien mandó, y no desde "avisanos"
const ABIERTA = Date.now();
// por provincia: las frases corregidas (co), si conoce cada lugar (ve), qué problema falta y el correo
const leidas = () => (LC[LE] ||= { co: {}, ve: {}, fal: "", cor: "" });
const guardaLectura = () => {
  const hay = Object.values(LC).some((x) => x.fal || x.cor || Object.keys({ ...x.co, ...x.ve }).length);
  try {
    hay ? sessionStorage.setItem("lab2-lee", JSON.stringify(LC)) : sessionStorage.removeItem("lab2-lee");
  } catch {}
};
// la provincia de una dirección: jujuy, santiago-del-estero o su código
const provDe = (x) => PV.find((p) => p === x || ANCLA(D.P[p]) === ANCLA(x)) || "";
const dirLectura = (p = LE) => "laboratorio?leer" + (p ? "=" + ANCLA(D.P[p]) : "");
// ---------------------------------------------------------------- lo que Datina dice de un problema, frase por frase
// Cada una tiene su clave, para que lo corregido siga en su lugar: p38a-c3 es la cuarta causa
const dichos = (k) => {
  const t = TEMAS[k],
    con = (c, L) => L.map((x, i) => [c + i, x]);
  return [
    ["El dato", [["h", t.hecho]]],
    [
      "Por qué pasa",
      con(
        "c",
        t.ca.map((c) => c[1]),
      ),
    ],
    ["Con quién hablar", con("v", t.voz)],
    ["Qué preguntar", con("p", t.pre)],
    ["Qué probar", con("i", t.id3)],
    ["Qué contar", [["m", t.med.que]]],
    ["Dónde más pasa", [["o", t.tam]]],
    ...(t.cui ? [["Qué cuidar", [["u", t.cui]]]] : []),
  ];
};
const fila = (k, [c, x], dice = `<p>${esc(x)}</p>`) => {
  const i = `${k}-${c}`,
    y = leidas().co[i],
    t = y?.si ? "Deshacer" : "Corregir",
    cual = esc(x.replace(/^(.{50,70}) .+$/, "$1")); // en un lector de pantalla, el botón y el campo dicen de qué frase son, sin leerla entera
  return `<li${y?.si ? ' class="si"' : ""}>${dice}${bt("corrige", i, t, "texto", ` aria-label="${t}: ${cual}"`)}${
    y?.si ? campo("le-" + i, `¿Qué cambiarías?<span class="sr"> ${cual}</span>`, y.t, { n: 400 }) : ""
  }</li>`;
};
// si conoce el lugar: quien no lo conoce y no corrige nada no está diciendo que está bien contado
const CONOCE = [
  ["Vivo ahí", "Vive ahí."],
  ["Lo conozco", "Conoce el lugar."],
  ["No lo conozco", "No conoce el lugar."],
];
const frases = (k) => {
  const t = TEMAS[k],
    [dato, causas, ...resto] = dichos(k),
    lista = ([h, L]) => `<h3>${h}</h3><ul class="frases">${L.map((x) => fila(k, x)).join("")}</ul>`;
  return `<ul class="frases">${fila(k, dato[1][0], `<p class="dato-g">${marca(t.hecho, t.cifra)}</p>${fuente(t.fu, t.url)}`)}</ul>${lista(causas)}${det(
    "resto-" + k,
    "Ver el resto: con quién hablar, qué probar y qué contar",
    resto.map(lista).join(""),
  )}<h3>¿Conocés este lugar?</h3><div class="ops trio" role="group" aria-label="¿Conocés este lugar? ${esc(t.lugar)}">${CONOCE.map(([x], i) => bt("conoce", `${k}-${i}`, x, "op", pulsado(leidas().ve[k] === i))).join("")}</div>`;
};
// ---------------------------------------------------------------- lo que se manda
const corregidas = (k) =>
  dichos(k)
    .flatMap((x) => x[1])
    .map(([c, x]) => [x, leidas().co[`${k}-${c}`]])
    .filter((x) => x[1]?.si);
// el mensaje, en párrafos. Lleva el día y la hora: dos personas que no corrigen nada mandan dos mensajes distintos
const parrafos = () => {
  const L = leidas(),
    f = new Date();
  return [
    `Lectura de los dos problemas de ${D.P[LE]}, en Datina`,
    ...deAca(LE).flatMap((k) => {
      const [uno = L.ve[k] === 2 ? "" : "Nada para corregir.", ...mas] = corregidas(k).map(([x, y]) => `No es así: «${x}»${y.t.trim() ? `\nCambiaría: ${y.t.trim()}` : ""}`);
      return [[TEMAS[k].n, CONOCE[L.ve[k]]?.[1], uno].filter(Boolean).join("\n"), ...mas];
    }),
    L.fal.trim() && `Qué falta: ${L.fal.trim()}`,
    `Leída el ${f.toLocaleDateString("es-AR", { day: "numeric", month: "long" })} a las ${f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}`,
  ].filter(Boolean);
};
const mensaje = () => parrafos().join("\n\n");
// cada mensaje puede llevar 4.000 letras (MAX_MENSAJE, en la función). Una lectura con mucho para decir sale en varios, sin cortar ningún párrafo: el más
// largo que se puede escribir no llega a 1.000
const enTandas = (P) => {
  const R = [""];
  for (const p of P) {
    if (R[R.length - 1].length + p.length > 3800) R.push("");
    R[R.length - 1] += (R[R.length - 1] && "\n\n") + p;
  }
  return R.map((x, i) => (R.length > 1 ? `Parte ${i + 1} de ${R.length}\n\n${x}` : x));
};
// Windows no abre un enlace de correo de más de unas 2.000 letras, y el navegador no avisa. Los teléfonos y los demás sistemas aguantan más, y una lectura
// común entra. La que se pasa se copia al tocar el botón, y el correo se abre con el lugar para pegarla. En un enlace de WhatsApp entra siempre
const tope = () => (/Windows/.test(navigator.userAgent) ? 1900 : 6000),
  CORREO = [...(D.co || "")].reverse().join(""),
  porWhatsapp = () => "https://wa.me/?text=" + encodeURIComponent(mensaje()),
  paraCorreo = () => mensaje() + (leidas().cor.trim() ? `\n\nCorreo: ${leidas().cor.trim()}` : ""),
  correoCon = (t) => `mailto:${CORREO}?subject=${encodeURIComponent(`Lectura de ${D.P[LE]}`)}&body=${encodeURIComponent(t)}`;
const cuenta = () => {
  const K = deAca(LE),
    n = K.reduce((s, k) => s + corregidas(k).length, 0),
    sin = K.filter((k) => leidas().ve[k] === 2).length;
  return n
    ? `Marcaste ${n === 1 ? "una frase" : `${n} frases`} para corregir.`
    : `No marcaste nada para corregir.${sin === K.length ? "" : ` Si lo ${ENVIA ? "enviás" : "mandás"} así, entendemos que ${sin ? "el que conocés " : ""}está bien contado.`}`;
};
const correoMal = () => leidas().cor.trim() && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(leidas().cor.trim());
let MAL = 0; // el correo está mal escrito y ya se lo quiso mandar
const cierre = () => {
  const L = leidas(),
    aMano = !ENVIA || FALLO; // no se puede enviar desde acá, o no salió: lo manda la persona
  return `<h2 tabindex="-1" id="q-cierre">Para terminar</h2>${campo("le-fal", "¿Qué problema falta?", L.fal, {
    n: 900,
    ay: `Uno que en ${esc(D.P[LE])} pese más que estos dos, o lo que quieras decirnos.`,
  })}<div class="juntos">${campo("le-cor", "Tu correo", L.cor, { l: 1, m: "email", au: "email", ay: "Solo si querés que te contestemos." })}</div>${MAL && correoMal() ? '<p class="aviso mal" role="alert">Revisá el correo: no parece una dirección.</p>' : ""}<div class="manda">${
    FALLO
      ? `<p class="aviso" role="alert" id="nosale" tabindex="-1">No se pudo enviar. Lo que escribiste no se perdió: ${ENVIA ? "probá de nuevo o " : ""}mandalo de otra forma.</p>`
      : ""
  }<p id="cuenta"></p>${ENVIA ? `<p class="botones">${bt("envia", 1, SALE ? "Enviando" : FALLO ? "Probar de nuevo" : "Enviar", "lleno")}</p>` : ""}${
    aMano
      ? `<p class="botones">${PASADO ? `<a class="${ENVIA ? "borde" : "lleno"}" id="b-whatsapp" href="https://wa.me/" target="_blank" rel="noopener">Mandar por WhatsApp</a>` : ""}<a class="${ENVIA || PASADO ? "borde" : "lleno"}" id="b-correo" href="mailto:${CORREO}">Mandar por correo</a>${bt("copialo", 1, ic("copiar") + "Copiar", "borde")}</p>`
      : ""
  }<p class="ay">${
    aMano ? `${PASADO ? "Por WhatsApp, a quien te pasó este enlace. " : ""}Por correo, a ${CORREO}.` : "Nos llega solo lo que marcaste y escribiste en esta pantalla."
  } No hace falta que digas quién sos.</p>${det("mensaje", "Ver el mensaje", '<p id="mensaje"></p>')}</div>`;
};
// lo que depende de cada letra que se escribe: se pone al día sin volver a dibujar los campos
const alDia = () => {
  if (!LE || LLEGO) return;
  $("cuenta").textContent = cuenta();
  $("mensaje").textContent = mensaje();
  if ($("b-whatsapp")) $("b-whatsapp").href = porWhatsapp();
  const b = $("b-correo");
  if (!b) return;
  const todo = paraCorreo(),
    entra = correoCon(todo).length <= tope();
  b.href = correoCon(entra ? todo : "Pegá acá tu lectura: ya está copiada.\n\n");
  b.onclick = entra
    ? null
    : () => {
        $("d-mensaje").open = true;
        copia(todo, "No entra entera en el correo. Quedó copiada: pegala en el que se abre.", $("mensaje"));
      };
};
// ---------------------------------------------------------------- la pantalla
const pregunta = () =>
  LLEGO ? `Nos llegó tu lectura de ${D.P[LE]}` : LE ? `¿Contamos bien estos dos problemas de ${D.P[LE]}?` : "¿Contamos bien los problemas de tu provincia?";
const marcoLectura = () => {
  const p = LE || "00";
  return `<div id="ent" class="lee"><div id="cab" class="agua"><h1 id="h1" tabindex="-1">${esc(pregunta())}</h1><p class="bajada">${
    LLEGO
      ? "Gracias. La leemos entera, y lo que haya que cambiar lo controlamos antes con una fuente."
      : LE
        ? "Los buscamos desde lejos, en documentos. Si vivís ahí, leelos y corregí lo que no sea así. Son unos cinco minutos."
        : "Elegimos dos de cada una y los buscamos desde lejos, en documentos. Elegí la tuya y corregí lo que no sea así."
  }</p></div><div id="donde" class="agua">${
    LLEGO
      ? `<p>Si conocés a alguien más que viva ahí, pasale el enlace.</p><p class="botones">${bt("pasala", 1, ic("copiar") + "Copiar el enlace", "lleno")}${bt("acasa", 1, "Trabajar un problema", "borde")}</p>`
      : `<label for="pv">Tu provincia</label>${sel(
          "pv",
          PV.map((q) => [q, D.P[q]]),
          LE,
          LE ? "" : "Elegir",
        )}`
  }</div><div id="atlas" class="agua">${recorte(
    p,
    (m) =>
      (LE ? deAca(LE) : Object.keys(D.F))
        .map((k) => `<circle data-k="${k}" cx="${m.X([D.F[k].lat, D.F[k].lon]).toFixed(1)}" cy="${m.Y([D.F[k].lat, D.F[k].lon]).toFixed(1)}" r="${(m.W * 0.0175).toFixed(1)}"/>`)
        .join(""),
    LE ? `Relieve de ${D.P[LE]}, con sus dos lugares marcados` : `Relieve de la Argentina, con los ${CUANTOS} lugares marcados`,
  )}</div><div id="cred" class="agua">${EOX}</div>${
    LE && !LLEGO
      ? `<div id="leer">${deAca(LE)
          .map(
            (k, i) =>
              `<section aria-labelledby="q-${k}"><div class="toma">${foto(k, TEMAS[k].lugar, "corre-" + k).replace(/<img /g, i ? '<img loading="lazy" ' : "<img ")}</div><div class="texto-l"><div><h2 id="q-${k}" tabindex="-1">${esc(TEMAS[k].q)}</h2><p class="ay">${esc(TEMAS[k].lugar)}</p></div><div id="fr-${k}"></div></div></section>`,
          )
          .join("")}<section aria-labelledby="q-cierre"><div class="texto-l" id="cierre"></div></section></div>`
      : ""
  }</div>`;
};
const dibLectura = () => {
  const f = document.activeElement?.id,
    forma = `lectura${LE}${LLEGO ? " ya" : ""}`;
  document.title = `${pregunta()}${LLEGO ? "." : ""} Laboratorio | Datina`;
  document.documentElement.dataset.lab = "entrada";
  lab.className = `entrada${LE ? " una" : ""}`;
  if (lab.dataset.forma !== forma) {
    lab.dataset.forma = forma;
    for (const k in M_) delete M_[k];
    $("app").innerHTML = marcoLectura();
  }
  if (LE && !LLEGO) {
    for (const k of deAca(LE)) pinta("fr-" + k, frases(k));
    pinta("cierre", cierre());
    alDia();
  }
  if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true });
  guardaLectura();
};
// si el correo de Datina está configurado, se pregunta una sola vez: así los botones del final son los que andan
const pregunto = () => {
  if (ENVIA >= 0) return;
  fetch("/api/contacto")
    .then((r) => r.json())
    .then((j) => (ENVIA = j.envia ? 1 : 0))
    .catch(() => (ENVIA = 0))
    .then(() => LE !== null && dib());
};
// nueva: una pantalla más para volver. Elegir otra provincia es la misma
const leeDe = (p, nueva) => {
  if (LE === null && S.v < 0) YE = scrollY;
  LE = p;
  LLEGO = FALLO = MAL = 0;
  anota(nueva);
  if (nueva) llega();
  else dib();
  pregunto();
};
const escribeLectura = (t) => {
  const i = t.id.slice(3),
    L = leidas();
  if (L.co[i]) L.co[i].t = t.value;
  else L[i] = t.value;
  guardaLectura();
  alDia();
};
const enviaLectura = async () => {
  if (SALE) return;
  if (correoMal()) {
    MAL = 1;
    dib();
    return $("le-cor").focus();
  }
  SALE = 1;
  MAL = 0;
  dib();
  const p = LE,
    correo = leidas().cor.trim(); // mientras sale, la persona puede irse a otra pantalla
  let bien = 0;
  try {
    for (const [i, m] of enTandas(parrafos()).entries()) {
      if (i) await new Promise((r) => setTimeout(r, 600)); // el servicio que los entrega toma pocos por segundo
      const r = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // la función pide que hayan pasado tres segundos desde que se abrió la página, y menos de un día: una pestaña puede quedar abierta más
        body: JSON.stringify({ mensaje: m, correo, ficha: "lectura-" + p, pregunta: D.P[p], web: "", t: Math.max(ABIERTA, Date.now() - 36e5) }),
      });
      if (r.status === 503) ENVIA = 0; // el correo de Datina no está configurado
      if (!r.ok || !(await r.json()).ok) throw 0;
    }
    bien = 1;
  } catch {}
  SALE = 0;
  if (bien) delete LC[p];
  if (LE !== p) return guardaLectura(); // mientras salía se fue a otra pantalla
  LLEGO = bien;
  FALLO = 1 - bien;
  if (bien) return llega();
  dib();
  $("nosale").focus();
};
