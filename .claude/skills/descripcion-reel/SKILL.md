---
name: descripcion-reel
description: Arma la descripción de la publicación de un video de Datina en Instagram o X: la pregunta, el texto entero de la voz, la pregunta para los comentarios y, si su licencia los pide, los créditos de las fotos, sin fuentes de los datos. Usar cuando un video está listo para publicar o el autor pide la descripción de un reel.
---

# La descripción de un reel

Arma el texto que acompaña un video de Datina en la publicación.

## Qué leer antes, cada vez

1. `video/guiones/<tema>-descripcion.md`, si existe: las fuentes y lo que hay que revisar antes de publicar. Es un registro interno: nada de eso se copia en la publicación, salvo un texto que diga "para publicar".
2. `video/guiones/<tema>-voz.md`: el texto de la voz, como lo escribió su programa.
3. `video/REGLAS.md` y las últimas entradas de `video/BITACORA.md`: si el autor cambió la descripción después del 15 de diciembre de 2026, gana lo más nuevo.

## Cómo es

El autor lo eligió el 15 de diciembre de 2026 (`video/BITACORA.md`, "Tres cuentas de Instagram"), y el 21 de diciembre de 2026 pidió sacar los créditos "de absolutamente todos los copys":

1. La pregunta del título, en la primera línea.
2. El texto de la voz, en párrafos cortos, uno por parte del video. Se copia del `-voz.md`: las cifras van tal cual, sin redondear ni volver a escribirlas.
3. La pregunta para los comentarios que eligió el autor (`BITACORA.md`).
4. Los créditos de las fotos con licencia CC BY, que obliga a darlos, en un solo renglón al final: autor, licencia y "modificadas" si se cambiaron. El autor, 22 de diciembre de 2026: "los creditos van en el copy", nunca en el video. Lo de dominio público o CC0 no lleva.

Nada más: ni créditos de la música o del Himno (el autor, 20 y 21 de diciembre de 2026), ni fuentes de los datos, ni notas de método. Tampoco en una respuesta en X.

Sirve también a quien mira sin sonido, y la usan las cuentas del informe v8 (nivel C).

## Controles

- **Largo:** Instagram acepta unos 2.200 caracteres (a verificar en la ayuda de Instagram antes de confiar en el número). Contarlos.
- **El comienzo:** sin abrir la descripción se ve solo la primera línea, unos 125 caracteres (a verificar en un celular). Ahí tiene que entrar la pregunta entera.
- **Redacción:**
  - sin punto y coma
  - "y" pasa a "e" delante del sonido de la i
  - tono neutro, sin superlativos ni promesas
  - nada de suicidio.
- **Lo que no va:**
  - "comentá la palabra y te mando..."
  - etiquetas (hashtags), salvo que el autor las pida
  - una cifra que no esté en el `-voz.md` o en el video.
- **Créditos:** los de cada foto con licencia CC BY que usa el video, y ninguno más. Salen de `video/src/estilo/licencias.ts`.

## Qué entregar

La descripción en el chat, lista para copiar, con su largo en caracteres. No se guarda en el repositorio: las cifras de la voz ya están en el `-voz.md`, que escribe un programa, y una copia se quedaría vieja. `-descripcion.md` guarda las fuentes, como registro interno.

**Publicar es otra cosa:** en Buffer, Instagram o X, nunca sin un sí explícito del autor para esa publicación.
