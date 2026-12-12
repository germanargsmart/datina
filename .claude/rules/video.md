---
paths:
  - "video/**"
---

# Reglas de los videos

Los videos se hacen en Remotion dentro de `video/`, aparte del sitio. Antes de hacer o cambiar un video, leer la guía en el orden de `video/estilo/README.md`. Lo que vale hoy para los videos de Datina está en `video/REGLAS.md`, y las decisiones del autor con su fecha y sus motivos, en `video/BITACORA.md` (los videos con voz, en "Video con voz" y "Motor Vox v2"). Cómo está Natalidad40: `video/src/videos/natalidad40/ESTADO.md`.

Reglas que no se saltean:

- **Cifras:** solo con `video/src/estilo/textos.ts` (`n0`, `n1`, `pct`, `variacion`). Ninguna cifra escrita a mano ni formateada en un componente: salen de las tablas de Datina.
- **Zonas seguras** en vertical: con `video/src/estilo/zonas.tsx`. En los videos nuevos, la firma y la fuente dentro de la zona segura (`zonaSegura`).
- **Movimiento:** nada lineal, salvo lo que `video/estilo/02-movimiento.md` mide como lineal. Todo a 12 poses por segundo (`enPoses` de `reloj.ts`), con las excepciones de `video/estilo/01-base.md` (la familia B a 24 poses, la F continua). Nunca `Math.random`: azar con semilla.
- **Economía:** el sello no repite la cifra del titular, y cada rótulo se ve entero 1,2 s antes de su corte.
- **Sonido:** música solo con dominio público, CC0 o CC BY, registrada en `musicas.ts` y con su origen en `video/public/sonidos/ORIGEN.md`. Imágenes de archivo, solo desde `licencias.ts`.
- **Antes de entregar un video:** `npm run inspeccionar -- <id>` y `npm run inspeccionar -- <id> --con-guias` desde `video/`, y mirar las dos hojas de contacto. Después, `npm run lint`.
- Las reglas de contenido del sitio valen igual: título en pregunta, cada cifra completa con su fuente y año, sin punto y coma, y nada de suicidio en videos.
- La clave de ElevenLabs está en `video/.env`, que no se sube ni se muestra. Las voces grabadas (`video/public/voz/`) tampoco se suben.
