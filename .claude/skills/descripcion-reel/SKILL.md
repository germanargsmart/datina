---
name: descripcion-reel
description: Arma la descripción de la publicación de un video de Datina en Instagram o X: la pregunta, el texto entero de la voz, la pregunta para los comentarios y los créditos que piden las licencias. Usar cuando un video está listo para publicar o el autor pide la descripción de un reel.
---

# La descripción de un reel

Arma el texto que acompaña un video de Datina en la publicación.

## Qué leer antes, cada vez

1. `video/guiones/<tema>-descripcion.md`: los créditos. Los pide la licencia de la música y de las imágenes y van siempre al final, sin cambios.
2. `video/guiones/<tema>-voz.md`: el texto de la voz, como lo escribió su programa.
3. `video/REGLAS.md` y las últimas entradas de `video/BITACORA.md`: si el autor cambió la descripción después del 15 de diciembre de 2026, gana lo más nuevo.

## Cómo es

El autor lo eligió el 15 de diciembre de 2026 (`video/BITACORA.md`, "Tres cuentas de Instagram"), en lugar de la descripción con solo los créditos:

1. La pregunta del título, en la primera línea.
2. El texto de la voz, en párrafos cortos, uno por parte del video. Se copia del `-voz.md`: las cifras van tal cual, sin redondear ni volver a escribirlas.
3. La pregunta para los comentarios que eligió el autor (`BITACORA.md`).
4. El bloque de créditos, sin cambios.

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
- **Créditos:** que estén todos los de `licencias.ts` y `musicas.ts` que usa el video. Si cambió la música, cambia su crédito, que sale de `credito` en `video/src/estilo/musicas.ts`.

## Qué entregar

La descripción en el chat, lista para copiar, con su largo en caracteres. No se guarda en el repositorio: las cifras de la voz ya están en el `-voz.md`, que escribe un programa, y una copia se quedaría vieja. `-descripcion.md` sigue siendo el lugar de los créditos.

**Publicar es otra cosa:** en Buffer, Instagram o X, nunca sin un sí explícito del autor para esa publicación.
