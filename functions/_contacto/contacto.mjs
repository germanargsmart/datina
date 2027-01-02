// POST /api/contacto: los mensajes de la página Contacto y del enlace «Avisar de un error» de cada ficha (4 de diciembre de 2026, decisión del autor:
// un formulario de verdad en lugar de abrir el programa de correo de quien escribe, que fallaba en las computadoras sin uno configurado).
// Desde el 2 de enero de 2027, también la lectura de los dos problemas de una provincia del laboratorio (laboratorio?leer=jujuy, en
// scripts/laboratorio/lectura.js), que llega con ficha "lectura-38" y su propio asunto.
// GET /api/contacto dice solo si el envío está configurado, {"envia": true} o {"envia": false}: con eso la lectura ofrece de entrada los botones que andan, y
// el autor puede controlarlo abriendo la dirección, sin mandar un mensaje de prueba.
// Entrega el mensaje por correo con Resend (https://resend.com/docs/api-reference/emails/send-email) a contacto@datina.com.ar, que Email Routing de
// Cloudflare reenvía al autor. Necesita dos variables en Cloudflare Pages (Settings > Variables and Secrets), que carga el autor:
//   RESEND_API_KEY      secreto: la clave de Resend (solo con permiso de enviar)
//   CONTACTO_REMITENTE  texto: «Datina <aviso@datina.com.ar>», de un dominio verificado en Resend
// Opcional: CONTACTO_DESTINO (por defecto contacto@datina.com.ar). Sin RESEND_API_KEY responde 503 y la página vuelve a lo de antes: abrir el
// programa de correo, con el mensaje armado y la opción de copiarlo. No guarda nada ni escribe el mensaje en el registro.
//
// Contra el spam, sin servicios de terceros ni cookies: solo desde las direcciones del propio sitio (Origin), un campo escondido que una persona
// no completa («web»), un mínimo de tres segundos desde que se abrió la página, un máximo de tamaño y un solo envío por mensaje repetido
// en la misma instancia. No es infalible: el tope real es el de Resend (100 por día gratis).
export const DESTINO = "contacto@datina.com.ar";
export const MAX_MENSAJE = 4000;
export const MIN_MENSAJE = 10;
const HOSTS = new Set(["datina.com.ar", "www.datina.com.ar", "datina.pages.dev", "localhost", "127.0.0.1"]);
const MIN_MS = 3000, MAX_MS = 24 * 3600 * 1000;

const json = (cuerpo, estado = 200) => new Response(JSON.stringify(cuerpo), {status: estado, headers: {
  "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}});

// el mismo mensaje dos veces seguidas desde esta instancia no se manda otra vez (el doble clic, o un robot que insiste)
const recientes = new Map();
const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); };

const texto = (v, max) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "";
const correoValido = c => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(c) && c.length <= 200;
const origenValido = p => {
  const o = p.headers.get("Origin") || p.headers.get("Referer");
  if (!o) return false;
  try { return HOSTS.has(new URL(o).hostname) || new URL(o).hostname.endsWith(".datina.pages.dev"); } catch { return false; }
};

export async function responder(pedido, {env = {}, buscar = fetch, ahora = Date.now} = {}) {
  const listo = Boolean(env.RESEND_API_KEY && env.CONTACTO_REMITENTE);
  if (pedido.method === "GET") return json({envia: listo});
  if (pedido.method !== "POST") return json({error: "Solo se puede enviar con POST."}, 405);
  if (!origenValido(pedido)) return json({error: "origen"}, 403);
  if (Number(pedido.headers.get("Content-Length") || 0) > 20000) return json({error: "tamaño"}, 413);
  let d;
  try { d = await pedido.json(); } catch { return json({error: "formato"}, 400); }
  if (!d || typeof d !== "object") return json({error: "formato"}, 400);
  // un campo que una persona no ve y un robot completa: se responde como si hubiera salido bien, para que no pruebe otra cosa
  if (texto(d.web, 100)) return json({ok: true});
  const t = Number(d.t);
  if (!Number.isFinite(t) || ahora() - t < MIN_MS || ahora() - t > MAX_MS) return json({error: "demasiado_rapido"}, 400);
  const mensaje = texto(d.mensaje, MAX_MENSAJE + 1);
  if (mensaje.length < MIN_MENSAJE) return json({error: "mensaje_corto"}, 400);
  if (mensaje.length > MAX_MENSAJE) return json({error: "mensaje_largo"}, 400);
  const correo = texto(d.correo, 200);
  if (correo && !correoValido(correo)) return json({error: "correo"}, 400);
  const nombre = texto(d.nombre, 120);
  const ficha = texto(d.ficha, 120), pregunta = texto(d.pregunta, 300);
  if (!listo) return json({error: "no_configurado"}, 503);
  const clave = huella(`${correo}|${mensaje}`), antes = recientes.get(clave);
  if (antes && ahora() - antes < 3600 * 1000) return json({ok: true});
  const lectura = /^lectura-\d\d$/.test(ficha) && pregunta;
  const asunto = (lectura ? `Datina, lectura de ${pregunta}` : ficha ? `Datina, error en un dato: ${pregunta || ficha}` : `Datina, mensaje${nombre ? " de " + nombre : ""}`)
    .replace(/\s+/g, " ").slice(0, 200);
  const cuerpo = [ficha && !lectura ? `Sobre la ficha ${ficha}${pregunta ? `: ${pregunta}` : ""}` : "", mensaje, "", nombre ? `Nombre: ${nombre}` : "",
    correo ? `Correo: ${correo}` : "Sin correo: no se puede responder."].filter((x, i) => x || i === 2).join("\n");
  let r;
  try {
    r = await buscar("https://api.resend.com/emails", {method: "POST", headers: {"Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json"},
      body: JSON.stringify({from: env.CONTACTO_REMITENTE, to: [env.CONTACTO_DESTINO || DESTINO], subject: asunto, text: cuerpo, ...(correo ? {reply_to: correo} : {})})});
  } catch { return json({error: "envio"}, 502); }
  if (!r.ok) return json({error: "envio"}, 502);
  recientes.set(clave, ahora());
  if (recientes.size > 200) recientes.delete(recientes.keys().next().value);
  return json({ok: true});
}
