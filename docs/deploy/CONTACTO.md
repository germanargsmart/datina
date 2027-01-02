# Contacto: cómo se activa el envío de mensajes

Desde el 4 de diciembre de 2026 (decisión del autor) la página Contacto y el enlace «Avisar de un error» del pie de cada ficha mandan el mensaje por `/api/contacto`
(`functions/_contacto/contacto.mjs`), que lo entrega por correo con Resend a `contacto@datina.com.ar` (Email Routing de Cloudflare lo reenvía al autor).

Mientras no esté configurado, la función responde 503 y la página usa el respaldo de antes: abre el programa de correo de quien escribe con el mensaje armado, y ofrece copiarlo.
Nada se rompe por no tenerlo, pero llegan menos mensajes.

Desde el 2 de enero de 2027 también manda por ahí la lectura de los dos problemas de una provincia (`laboratorio?leer=jujuy`, en `docs/aula/laboratorio/LABORATORIO.md`). Llega con el asunto "Datina, lectura de Jujuy" y, si es muy larga, en varias partes. Sin configurar, quien lee la manda por WhatsApp, por correo o la copia.

**Cómo saber si está configurado:** abrir https://datina.com.ar/api/contacto. Si dice `{"envia":true}`, los mensajes llegan solos. Si dice `{"envia":false}`, faltan los pasos de abajo. No manda nada.

## Pasos (los hace el autor: son secretos y DNS)

1. Crear una cuenta en Resend (https://resend.com), plan gratis (100 correos por día, 3.000 por mes).
2. En Resend, Domains, agregar `datina.com.ar` y cargar en Cloudflare, DNS, los registros que pide (SPF y DKIM, en un subdominio: no pisan Email Routing). Esperar a "Verified".
3. En Resend, API Keys, crear una clave con permiso "Sending access" y solo para ese dominio. Copiarla una vez.
4. En Cloudflare, Workers & Pages, proyecto de Datina, Settings, Variables and Secrets (producción y vista previa):
   - `RESEND_API_KEY` como Secret: la clave del paso 3.
   - `CONTACTO_REMITENTE` como Text: `Datina <aviso@datina.com.ar>`.
   - Opcional, `CONTACTO_DESTINO`: otro correo de destino (por defecto, `contacto@datina.com.ar`).
5. Volver a publicar (un nuevo despliegue toma las variables) y mandar un mensaje de prueba desde https://datina.com.ar/contacto.

La clave nunca va al repositorio ni a un chat.

## Contra el spam

Sin cookies ni servicios de terceros: solo acepta pedidos desde las direcciones del propio sitio, tiene un campo escondido que un robot completa, pide tres segundos desde que se abrió la página,
limita el tamaño y no manda dos veces el mismo mensaje. El tope real es el de Resend. Si llega spam igual, el paso siguiente es sumar Cloudflare Turnstile (gratis, sin cookies).
