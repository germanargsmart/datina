// Prueba de /api/contacto (functions/_contacto/contacto.mjs, 4 de diciembre de 2026), sin red: simula a Resend. Uso: node scripts/prueba_contacto.mjs
import { responder, DESTINO, MAX_MENSAJE } from "../functions/_contacto/contacto.mjs";

let fallas = 0;
const ver = (ok, texto) => { console.log(`${ok ? "bien " : "FALLA"} ${texto}`); if (!ok) fallas++; };

const AHORA = 1_800_000_000_000;
const ENV = {RESEND_API_KEY: "re_prueba", CONTACTO_REMITENTE: "Datina <aviso@datina.com.ar>"};
let enviados = [];
const resend = async (url, op) => { enviados.push({url, op, cuerpo: JSON.parse(op.body)}); return new Response('{"id":"x"}', {status: 200}); };
const pedido = (cuerpo, {metodo = "POST", origen = "https://datina.com.ar", extra = {}} = {}) => new Request("https://datina.com.ar/api/contacto", {
  method: metodo, headers: {"Content-Type": "application/json", ...(origen ? {Origin: origen} : {}), ...extra}, body: metodo === "POST" ? JSON.stringify(cuerpo) : undefined});
const bueno = (o = {}) => ({mensaje: "El dato de salarios de Chubut parece tener un error.", correo: "ana@ejemplo.com", t: AHORA - 20000, web: "", ...o});
const llamar = (p, env = ENV) => responder(p, {env, buscar: resend, ahora: () => AHORA});
const estado = async (p, env) => { const r = await llamar(p, env); return [r.status, await r.json()]; };

// el camino bueno
let [s, j] = await estado(pedido(bueno({mensaje: "Mensaje uno, con tilde y ñ: ¿está bien?"})));
ver(s === 200 && j.ok === true && enviados.length === 1, "un mensaje bueno sale por Resend y responde ok");
const e1 = enviados[0];
ver(e1.url === "https://api.resend.com/emails" && e1.op.headers.Authorization === "Bearer re_prueba", "pide a la API de Resend con la clave");
ver(e1.cuerpo.to[0] === DESTINO && e1.cuerpo.from === ENV.CONTACTO_REMITENTE, `va a ${DESTINO} desde el remitente configurado`);
ver(e1.cuerpo.reply_to === "ana@ejemplo.com", "responder le contesta a quien escribió");
ver(e1.cuerpo.text.includes("ñ") && e1.cuerpo.text.includes("Correo: ana@ejemplo.com"), "el texto lleva el mensaje y el correo");

// con ficha
enviados = [];
[s] = await estado(pedido(bueno({mensaje: "La cifra no coincide con la fuente.", ficha: "f-salarios", pregunta: "¿Dónde se gana más?"})));
ver(s === 200 && enviados[0].cuerpo.subject.includes("¿Dónde se gana más?") && enviados[0].cuerpo.text.startsWith("Sobre la ficha f-salarios"), "un aviso de error lleva la ficha y su pregunta");

// la lectura de los dos problemas de una provincia, del laboratorio: su asunto, y sin llamarla ficha
enviados = [];
[s] = await estado(pedido(bueno({mensaje: "Lectura de los dos problemas de Jujuy, en Datina", ficha: "lectura-38", pregunta: "Jujuy"})));
ver(s === 200 && enviados[0].cuerpo.subject === "Datina, lectura de Jujuy" && enviados[0].cuerpo.text.startsWith("Lectura de los dos problemas de Jujuy"),
  "una lectura del laboratorio llega con su asunto y sin la línea de la ficha");

// si el envío está configurado, sin mandar nada
enviados = [];
[s, j] = await estado(pedido(null, {metodo: "GET"}));
ver(s === 200 && JSON.stringify(j) === '{"envia":true}' && !enviados.length, "GET dice que el envío está configurado, y nada más");
[s, j] = await estado(pedido(null, {metodo: "GET"}), {RESEND_API_KEY: "re_prueba"});
ver(s === 200 && JSON.stringify(j) === '{"envia":false}', "GET dice que falta configurarlo");

// sin correo: se manda, avisando que no se puede responder
enviados = [];
[s] = await estado(pedido(bueno({correo: "", mensaje: "Sin correo pero con mensaje largo."})));
ver(s === 200 && !("reply_to" in enviados[0].cuerpo) && enviados[0].cuerpo.text.includes("Sin correo"), "el correo es opcional");

// lo que se rechaza
enviados = [];
const malos = [
  ["método PUT", pedido(null, {metodo: "PUT"}), 405],
  ["sin origen", pedido(bueno(), {origen: ""}), 403],
  ["origen ajeno", pedido(bueno(), {origen: "https://malo.example.com"}), 403],
  ["origen que termina igual", pedido(bueno(), {origen: "https://datina.com.ar.malo.example.com"}), 403],
  ["demasiado rápido", pedido(bueno({t: AHORA - 500})), 400],
  ["sin hora", pedido(bueno({t: undefined})), 400],
  ["hora de hace más de un día", pedido(bueno({t: AHORA - 3 * 24 * 3600 * 1000})), 400],
  ["mensaje corto", pedido(bueno({mensaje: "hola"})), 400],
  ["mensaje largo", pedido(bueno({mensaje: "a".repeat(MAX_MENSAJE + 1)})), 400],
  ["correo mal escrito", pedido(bueno({correo: "ana@@x"})), 400],
  ["correo con salto de línea", pedido(bueno({correo: "ana@x.com\nBcc: otro@x.com"})), 400],
];
for (const [nombre, p, esperado] of malos) { [s] = await estado(p); ver(s === esperado, `${nombre}: ${s}`); }
ver(enviados.length === 0, "ninguno de los rechazados llegó a Resend");

// JSON roto
let r = await llamar(new Request("https://datina.com.ar/api/contacto", {method: "POST", headers: {Origin: "https://datina.com.ar"}, body: "{no es json"}));
ver(r.status === 400, "un cuerpo que no es JSON da 400");

// el campo escondido: responde ok y no manda nada
[s, j] = await estado(pedido(bueno({web: "http://spam.example.com", mensaje: "Mensaje de un robot con enlace."})));
ver(s === 200 && j.ok && enviados.length === 0, "el campo escondido completo responde ok y no manda nada");

// un mensaje repetido no se manda dos veces
const rep = bueno({mensaje: "Mensaje repetido para la prueba, del mismo día."});
await estado(pedido(rep)); const antes = enviados.length; [s] = await estado(pedido(rep));
ver(s === 200 && enviados.length === antes, "el mismo mensaje dos veces sale una sola");

// sin configuración: 503, para que la página vuelva al programa de correo
[s, j] = await estado(pedido(bueno({mensaje: "Otro mensaje distinto, sin la clave."})), {});
ver(s === 503 && j.error === "no_configurado", "sin RESEND_API_KEY ni remitente responde 503 no_configurado");
[s] = await estado(pedido(bueno({mensaje: "Otro mensaje más, sin remitente."})), {RESEND_API_KEY: "x"});
ver(s === 503, "sin remitente también");

// Resend falla
const roto = async () => new Response("no", {status: 500});
r = await responder(pedido(bueno({mensaje: "Mensaje cuando Resend está caído."})), {env: ENV, buscar: roto, ahora: () => AHORA});
ver(r.status === 502, "si Resend responde con error, 502");
const cae = async () => { throw new Error("red"); };
r = await responder(pedido(bueno({mensaje: "Mensaje cuando no hay red hacia Resend."})), {env: ENV, buscar: cae, ahora: () => AHORA});
ver(r.status === 502, "si no hay red hacia Resend, 502");
ver(!(await (await responder(pedido(bueno({mensaje: "Verifica que no se filtre la clave."})), {env: ENV, buscar: roto, ahora: () => AHORA})).text()).includes("re_prueba"), "la respuesta nunca lleva la clave");

console.log(fallas ? `\n${fallas} fallas` : "\nTodo en orden.");
process.exit(fallas ? 1 : 0);
