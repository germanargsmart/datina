// POST /api/contacto: los mensajes de Contacto y de «Avisar de un error» de cada ficha. Lo que hace está en functions/_contacto/contacto.mjs
import { responder } from "../_contacto/contacto.mjs";

export const onRequest = contexto => responder(contexto.request, {env: contexto.env});
