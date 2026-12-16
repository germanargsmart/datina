---
name: analizar-reel
description: Mira reels de Instagram y videos de YouTube de referencia en el Chrome del autor (Claude in Chrome), sin bajarlos, y los vuelca en un informe de video/estilo/fuentes/. Sirve para cuentas, reels sueltos, videos largos o "todo lo de los últimos N días". Usar cuando el autor pasa enlaces de reels o pide estudiar cómo editan o escriben otras cuentas.
---

# Analizar reels de referencia

Cómo se miraron las tres cuentas del informe v8 (`video/estilo/fuentes/informe-v8-instagram-atencion.md`, 15 de diciembre de 2026). Se mira todo en el navegador: no se baja nada.

## Lo que no se hace

- **Nada en la cuenta del autor:** ni "me gusta", ni comentarios, ni seguir, ni guardar, ni mensajes. Solo mirar.
- **Nada de la API interna de Instagram** (`/api/v1/...`). El 15 de diciembre de 2026 el sistema de permisos la frenó. Se usa solo lo que muestra la página.
- **Nada de yt-dlp ni de las cookies del autor.**
- **No bajar videos sin un sí del autor.** Antes de preguntar, decir cuántos son y cuánto pesan, unos 3 a 10 MB cada uno. Los archivos van a la carpeta temporal, nunca al repositorio.
- **Nada de las referencias pasa a un video de Datina:** ni imágenes, ni música, ni texto (`video/REGLAS.md`). Los guiones se resumen con palabras propias: como mucho una cita, de menos de 15 palabras.

## Pasos

1. **Las herramientas de Chrome**, todas juntas en una sola llamada a `ToolSearch`: `tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `javascript_tool`, `get_page_text`, `find` y `tabs_close_mcp`. Trabajar en una pestaña nueva.

2. **La grilla del perfil.** Abrir `https://www.instagram.com/<cuenta>/reels/`. Las vistas de cada reel están ahí y en ningún otro lado. Un reel que no está en la grilla no muestra sus vistas.

3. **Cada publicación**, en `https://www.instagram.com/p/<código>/`:
   - **La fecha:** el primer `time[datetime]` de la página.
   - **La leyenda:** `main.innerText`. Para el gancho, los primeros 230 caracteres. No cortar en el primer renglón en blanco, porque se pierde la primera línea.
   - **"Me gusta", comentarios y envíos:** del mismo texto.

4. **Los cuadros**, sin sonido:
   1. Sacar una captura para ubicar el video en la pantalla. La zona cambia con el tamaño de la ventana.
   2. Con `javascript_tool`, hacer que el video cargue: `v=document.querySelector('video'); v.muted=true; v.playbackRate=4; v.play()`. Esperar unos 10 s. Sin esto, mover el video muestra siempre el mismo cuadro.
   3. Definir una función para llevarlo a un segundo y esperar a que llegue. Usar `await` directo: una función que se llama a sí misma devuelve `{}`.

      ```js
      window.__s = async t => { v.pause(); v.currentTime = t; await new Promise(r => { v.addEventListener('seeked', r, {once: true}); setTimeout(r, 1500) }); await new Promise(r => setTimeout(r, 250)); return v.currentTime.toFixed(2) }
      ```

   4. Por cada segundo que interesa: `await __s(12)` y `computer` con `zoom` sobre la zona del video, a escala 0,4 o 0,5.
   5. Para el ritmo, un cuadro cada 2 o 3 s alcanza. Para un corte o una transición, cada segundo alrededor.

5. **Textos largos.** Lo que devuelve `javascript_tool` se corta a unos 1.000 caracteres, y a veces se bloquea si tiene un "=". En ese caso:
   - guardar el resultado en `sessionStorage`, que sobrevive al cambiar de página
   - escribirlo en la página como `<main><pre>...</pre></main>`
   - leerlo con `get_page_text`.

6. **Sin apuro.** Esperar 5 o 6 s entre una página y otra. Si Instagram se queda en la pantalla de carga, esperar y hacer otra cosa mientras tanto.

7. **Al terminar, cerrar la pestaña.**

## Videos de YouTube

Un video largo se lee por su transcripción, que YouTube ofrece en la misma página:

1. Abrir el video y pausarlo (`document.querySelector('video').pause()`).
2. **La fecha, las vistas y los capítulos** están en la descripción. Abrirla con su botón "más".
3. **La transcripción:** el botón "Mostrar transcripción" de la descripción abre un panel a la derecha. Su texto se toma con `javascript_tool`, buscando el bloque de la derecha que contiene el texto del panel, y se guarda en `sessionStorage`.
4. **Para leerla:** reemplazar la página por un `<pre>` con `textContent` (YouTube no acepta `innerHTML`) y leerla con `get_page_text`. Unos 45.000 caracteres para 30 minutos.
5. **Los cuadros,** solo si hace falta ver algo. Se toman igual que en Instagram.

Del video se anotan los capítulos y, de cada uno, lo que dice, resumido.

## Qué anotar de cada reel

- fecha, largo, vistas, "me gusta", comentarios y envíos
- la primera frase, resumida en castellano
- el diseño de la pantalla y cuántos diseños alterna
- cada cuánto entra algo nuevo
- cómo cierra y cuánto dura el cierre.

Para comparar largo y vistas de una cuenta, usar la correlación de Spearman, con Python, y decir siempre sus límites:

- una sola cuenta
- pocos videos
- temas distintos
- videos de pocas horas, que no se comparan.

## El informe

- **Dónde va:** `video/estilo/fuentes/informe-vN-<tema>.md`, con el formato del informe v8:
  - cómo se miró y sus límites
  - los reels del autor cuadro por cuadro
  - una tabla por cuenta
  - lo que se repite
  - qué le sirve a Datina (confirma, suma o choca, y si lo decide el autor)
  - recetas propuestas
  - repositorios
  - lo que queda por medir.
- **El nivel de cada afirmación** (A, B o C), como en `video/ATENCION.md`. Lo que dice un creador sin datos publicados es C.
- **Un resumen** como un punto nuevo de `video/ATENCION.md`, y una línea en "Fuentes" de `video/estilo/README.md`.
- **`video/REGLAS.md` y `video/BITACORA.md` no se tocan.** Lo que choca con una decisión del autor se le pregunta, todo junto y con opciones.
