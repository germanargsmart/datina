# Atención en los videos: diagnóstico e investigación (15 de diciembre de 2026)

La devolución que recibió el autor el 15 de diciembre de 2026: los videos están bien y los datos también, pero "falta un poco de ritmo" y "más hook". Falta un salto en cómo llamar y retener la atención, en la voz y en los ganchos. Este documento junta lo que medimos en nuestros videos y lo que se sabe hoy sobre la atención en Instagram.

**Es investigación, no reglas.** Lo que el autor elija pasa a `REGLAS.md` y a `BITACORA.md`. Hasta entonces valen las decisiones de antes:

- la pregunta del título, sobre el país y sin cifras
- nada de "te importa" dicho en voz alta
- "Si vivís en..." solo cuando el dato le pasa a la persona
- una sola pregunta y un hilo sin cortes
- tono neutro, sin dramatismo y sin causas.

**Cómo se mide cada afirmación de afuera:**

| Nivel | Qué es |
|---|---|
| **A** | Lo dice Instagram o Meta en una fuente oficial |
| **B** | Estudio o análisis medido, con muestra conocida |
| **C** | Práctica o recomendación sin datos |

## 1. Qué medimos en nuestros videos

Los tres últimos, los de una sola pregunta. La voz se midió con los tiempos de cada palabra y la imagen con el video exportado, comparando cada cuadro con el de 200 ms antes, en color (el 15 de diciembre se midió primero en grises, y el mapa que pasa de gris a amarillo casi no contaba). Se repite con `python scripts/medir-atencion.py <nombre> <video>` desde `video/`.

| | Petróleo v5 | Natalidad v2 | Pensiones v2 |
|---|---|---|---|
| Largo | 87,9 s | 83,3 s | 106,9 s |
| Cuándo termina la pregunta del título | 1,9 s | 2,3 s | 2,1 s |
| Primera cifra dicha (sin contar años) | 14,0 s | 5,3 s | 3,4 s |
| Cuándo llega la cifra central | 14 s ("el número 21") | 10,3 a 12,9 s ("46,8% menos en 10 años") | 6 a 9 s ("se multiplicaron por 16") |
| Cifra del dato en pantalla en los primeros 3 s | ninguna | ninguna | ninguna (solo la escala, "Cada cuadrito: 50.000 pensiones") |
| Voz: palabras por minuto (cada cifra cuenta como una palabra, así que la real es algo mayor) | 173 | 165 | 168 |
| Pausas de la voz, medidas en el audio (mediana y la más larga) | 0,27 s y 0,43 s | 0,18 s y 0,32 s | 0,23 s y 0,38 s |
| Silencio dentro de la voz | 8% | 5% | 7% |
| Cortes de escena completos | 1 | 2 | 2 |
| Tiempo en que cambia algo grande (más del 2% de la pantalla en 200 ms) | 32% | 20% | 12% |
| Tramo más largo sin ningún cambio grande | 13,1 s | 13,6 s | 20 s |
| Tramo más largo sin ningún cambio, ni siquiera chico | 5,7 s | 5,3 s | 6,2 s |
| Desde la última frase con dato hasta el final (comentarios, Datina e Himno) | 13,5 s | 13,0 s | 11,7 s |

**El primer cuadro, sin sonido:**

| Video | Qué se ve en el cuadro 0 |
|---|---|
| Petróleo | El collage del balancín, sin texto |
| Natalidad | Una tarjeta vacía sobre el satélite oscuro |
| Pensiones | El satélite oscuro con los límites de las provincias, sin texto |

La pregunta se escribe palabra por palabra y termina de leerse a los 2 s. Hasta los 3 s no hay ninguna cifra en pantalla. La hoja con los cuadros de los segundos 0, medio, 1, 2, 3 y 5 está en `out/aperturas-preguntas.png`.

**Lo que dicen las medidas:**

- **La voz no es lenta, pero casi no respira.** Va a 165 a 173 palabras por minuto, más que las 150 del habla normal. Las pausas, medidas en el audio, tienen una mediana de 0,2 a 0,3 s, ninguna llega a medio segundo y el silencio es solo el 5 a 8% del tiempo de la voz. `eleven_v4` lee con pausas cortas y la aceleración a 1,12 las acorta más. No hay un lugar donde la voz se detenga antes de una cifra. Lo del tono parejo es de oído: no se midió.
- **La cifra que contesta la pregunta llega tarde.** En Natalidad, "46,8% menos en 10 años" llega recién entre los 10 y los 13 s. Además, la voz tarda 1,7 s en decir "cuarenta y seis coma ocho por ciento". En Petróleo, la primera cifra llega a los 14 s.
- **La imagen se queda quieta mucho tiempo.** Los porcentajes se comparan con cinco videos de referencia, medidos igual, en la tabla de abajo. Cada parte es un solo plano que se va llenando ("llegada, una o dos acciones y espera", de la guía de estilo). En Pensiones pasan 20 s sin un cambio grande, mientras la voz recorre las provincias, de Buenos Aires a Tierra del Fuego. En todo el video hay solo uno o dos cortes de escena completos.
- **El primer cuadro no dice nada sin sonido.** No hay texto, no hay cifra y, en dos de los tres, el fondo es oscuro.
- **La cola es larga.** De 12 a 14 s sin datos nuevos, entre el 11% y el 16% del video. Instagram premia mirar el video entero comparado con otros del mismo largo (ver el punto 2), y esos segundos son donde más gente se va.

**Cinco videos de referencia, medidos igual (15 de diciembre de 2026):** bajados de YouTube Shorts con el permiso del autor, con yt-dlp, sin iniciar sesión, a 360 x 640 y fuera del repositorio. Solo se mide la imagen, con `python scripts/medir-atencion.py --solo-imagen <video>`.

| Video | Qué se ve | Largo | Primer corte | Cortes por minuto | Cambio grande | Tramo más largo sin cambio grande |
|---|---|---|---|---|---|---|
| Financial Times, "Why birth rates are falling everywhere all at once" (https://www.youtube.com/shorts/D85FSLnMyhM) | Un presentador a cámara, gráficos de líneas e imágenes de archivo | 47 s | 3,2 s | 13 | 61% | 11 s, sobre los gráficos de líneas |
| The Economist, "India's surprising baby bust" (https://www.youtube.com/shorts/uEyDuIKEkNY) | Imágenes de archivo | 165 s | 1,0 s | 25 | 68% | 12,3 s |
| The Guardian, satélite antes y después de una inundación en Nepal y el Tíbet (https://www.youtube.com/shorts/xaRoCIdg_2U) | Solo satélite, con rótulos | 30 s | 4,5 s | 12 | 71% | 1,6 s |
| Leo But, cuánto se gana repartiendo para Rappi o PedidosYa (https://www.youtube.com/shorts/DoZjAZQB-_0) | Él mismo filmado, con la cámara en la mano | 75 s | 3,3 s | 30 | 100% | 0,2 s |
| Kurzgesagt, "How Many People Can You Feed with a Dollar?" (https://www.youtube.com/shorts/39Hc0MZtE4w) | Solo animación | 77 s | 4,0 s | 9 | 82% | 2,6 s |
| Natalidad v2, para comparar | El satélite, la hoja y el mapa | 83 s | 13,0 s | 1 | 20% | 13,6 s |

- **Con personas o imágenes filmadas, el porcentaje sale alto igual:** la cámara y la gente se mueven todo el tiempo. En Leo But, el 100% sale de eso. Se comparan solo los que son gráficos: el Guardian, Kurzgesagt y la parte de gráficos del FT.
- **Los dos que son solo gráficos nunca se quedan quietos.** Cambia algo grande el 71% y el 82% del tiempo, y nunca pasan más de 1,6 y 2,6 s sin un cambio grande. El satélite del Guardian siempre se mueve: se acerca, se corre y pasa del antes al después. Los nuestros cambian algo grande del 12% al 32% del tiempo y tienen tramos quietos de 13 a 20 s.
- **Un gráfico quieto no es raro en un medio de datos:** el FT pasa 11 s sin un cambio grande mientras muestra sus líneas. Pero corta cada 4 o 5 s en promedio, y nosotros, una o dos veces en todo el video.
- **Todos tienen su primer corte antes de los 5 s.** Natalidad corta por primera vez a los 13 s y Petróleo, a los 81 s. Pensiones corta a los 2,4 s, pero en todo el video corta solo dos veces.
- **Los límites:** un video por medio, elegido entre lo que había, de temas distintos. Son medidas nuestras, no un estudio. Lo que muestran es la distancia, no una meta.

## 2. Qué dice Instagram

Consultado el 15 de diciembre de 2026.

- **[A] Los primeros 3 segundos se miden y deciden el reparto.**
  - La tarjeta de transparencia de Meta sobre cómo ordena los Reels (actualizada el 11 de noviembre de 2025) dice que el sistema predice si vas a mirar menos de 3 segundos. Para eso usa datos de cuántos miraron 3 segundos o más, cuántos lo descartaron, si lo vieron con sonido y si lo saltaron en 2 segundos.
  - También predice si vas a mirar más que el 95% de quienes vieron Reels del mismo largo, y si vas a comentar, compartir o seguir a la cuenta.
  - Meta no publica cuánto pesa cada señal.
  - https://transparency.meta.com/features/explaining-ranking/ig-reels-chaining/
- **[A] Las tres señales que más pesan: tiempo de visualización, "me gusta" y envíos.**
  - Lo dijo Adam Mosseri, jefe de Instagram, en enero de 2025.
  - En mayo de 2026 repitió que entre los seguidores pesan más los "me gusta" y entre quienes no siguen a la cuenta, los envíos.
  - Se mide en tasas, sobre el alcance, y no en totales.
  - https://www.instagram.com/p/DFFyRp-pINJ/ y https://www.instagram.com/p/DYzhl3iAXIo/
- **[A] Cómo se reparte un Reel.** Primero se muestra a un grupo chico de no seguidores, y si les funciona pasa a grupos más grandes. Por eso los primeros segundos frente a desconocidos son los que deciden. https://creators.instagram.com/blog/helping-creators-of-all-sizes-break-through
- **[A] La tasa de salto existe desde agosto de 2025.** Es el porcentaje de vistas en que la persona pasa al siguiente Reel en los primeros 3 segundos. Cada Reel trae también su curva de retención, segundo a segundo. Instagram no dice qué tasa es "buena": se compara con la propia cuenta, que la app muestra al lado. https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/
- **[A] Reels de prueba.** Se muestran primero solo a no seguidores. A las 24 horas dan reproducciones, "me gusta", comentarios y envíos. Sirven para comparar dos comienzos del mismo video, aunque Instagram no lo presenta como una prueba A/B controlada. https://creators.instagram.com/blog/instagram-trial-reels
- **[A] El largo.**
  - Hasta 3 minutos se recomiendan a quien no sigue a la cuenta. Más largos, no.
  - Mosseri (enero de 2025): "we still are focused on short form video". En febrero de 2025 agregó que se cuentan el porcentaje visto y los segundos vistos, para no castigar los videos largos.
  - Nuestros videos de 80 a 110 s están dentro de lo recomendable.
- **[B] El mejor largo es dudoso.** Dos estudios grandes dan resultados distintos, y ninguno prueba causa:
  - Buffer (noviembre de 2026, 2,7 millones de Reels): de 90 a 179 s dan algo más de alcance.
  - Socialinsider (2026, 9,8 millones de Reels de marcas): la mediana de vistas más alta está entre 45 y 60 s.
- **[A] Lo que dice la guía de Instagram para los creadores.**
  - Captar la atención en los primeros 3 segundos y sostenerla todo el video.
  - Que el texto no tape la mayor parte de la pantalla.
  - Sin marcas de agua.
  - https://creators.instagram.com/blog/instagram-recommendations-eligibility-tips-creators
- **[sin verificar] Mosseri, en 2025, según una nota de Inman que no se pudo abrir.** El gancho no necesita trampa ni suspenso. Recomienda decir al principio de qué trata el video y poner texto en pantalla, porque muchos miran sin sonido.
- **El sonido.** El único dato de Meta es el "más del 75% de las vistas de Reels son con sonido" (punto 3), de un blog para anunciantes y sin detalle de cómo se midió. El "80% con sonido" y el "68% sin sonido" que circulan no tienen fuente primaria.

## 3. Qué se sabe de la atención en video corto

Lo primero que hay que saber es que hay mucho menos medido de lo que circula. Casi todo lo que tiene datos de las plataformas es de anuncios, no de videos comunes, y de 2015 a 2021.

**Los primeros segundos**

- **Ninguna plataforma publica cuánta gente se va en los segundos 1 a 3.**
- **[B] Cuánto se mira en TikTok.** Un estudio con datos donados por 347 usuarios (9,2 millones de videos, CHI 2024) encontró que:
  - el 55% de las vistas se abandona antes del final
  - el 24% se corta antes del 20% del video.
  - Son videos de 10 a 35 s. https://arxiv.org/html/2301.04945v2
- **[B] Shorts de YouTube.** Galloway (2023) analizó 5.400 Shorts de 33 canales. Los que tenían menos de 60% de "vistos" contra "deslizados" casi nunca funcionaron, y los mejores andaban entre 70% y 90%. Es una correlación, con canales elegidos por él.
- **No hay comparaciones medidas de qué apertura funciona mejor:** cifra, pregunta, cara o movimiento. Tampoco tienen fuente verificable cifras que circulan, como el "63%" de TikTok o el "estudio de 46.605 ganchos".
- **[B] La pregunta que abre un hueco despierta curiosidad.**
  - La curiosidad nace de un hueco que uno nota en lo que sabe (Loewenstein, 1994).
  - Activa circuitos de recompensa y mejora el recuerdo (Kang y otros, 2009).
  - Pero si la respuesta no llega, o no es la prometida, la gente se desengancha (estudio cualitativo de 2026).

**El ritmo de la imagen**

- **No hay estudios que relacionen la cantidad de cortes con la retención en video corto.** Los "un corte cada 2 o 3 s" son recomendaciones sin datos [C].
- **[B] Lo más cercano son experimentos de laboratorio con mensajes de televisión de 30 s** (Annie Lang y otros, 1993 a 2000):
  - más cambios de plano dentro del mismo tema suben la atención y el recuerdo sin sobrecargar
  - saltar a algo que no tiene que ver baja el recuerdo
  - un ritmo rápido junto con un contenido que excita también lo baja.
- **[A, anuncios de 2021] Los anuncios de TikTok con varias escenas** convirtieron más que los de una sola.

**Texto en pantalla y sonido**

- **[A] Meta (noviembre de 2024):** más del 75% de las vistas de Reels son con sonido. Queda una parte importante sin sonido.
- **[B] Poner en pantalla la misma frase que dice la voz, con un gráfico que se mueve, ayuda poco o compite con la imagen.** Unas pocas palabras clave sincronizadas con la voz sí ayudan (Mayer, metaanálisis de Adesope y Nesbit).

**Mitos**

- Los "8 segundos de atención" o el "pez dorado" no tienen ninguna fuente: la BBC lo investigó en 2017.
- El "85% mira sin sonido" es de 2016 y no es de Meta.

## 4. La voz

La voz se graba con `eleven_v4`, con stability 0,5 y similarity 0,75, en un solo pedido. El 1,12 no es un ajuste de ElevenLabs: es `atempo` de ffmpeg sobre el audio ya grabado.

- **[B] La velocidad no es el problema.** En un estudio de la UCLA de 2022, con 231 estudiantes, la comprensión de clases aceleradas casi no bajó hasta el doble de velocidad. El habla normal ronda las 150 palabras por minuto y la nuestra ya va a 165 a 173. Pero es otro caso: clases largas, no un video de 90 s que se mira una vez. Acelerar más no está respaldado.
- **[B] El tono variado se asocia con el carisma percibido.**
  - Niebuhr y Skarnitzl, 51 hablantes evaluados por 42 oyentes.
  - Un estudio sobre la voz de los locutores de noticias de los Estados Unidos dice que el noticiero necesita energía para sostener la atención y, a la vez, parecer imparcial. Es justo nuestro caso.
- **No hay estudios** que midan directamente la pausa antes de una cifra.
- **[A] Lo que se puede mover en `eleven_v4`, según la documentación de ElevenLabs:**
  - **Stability:** bajarla amplía el rango expresivo, pero puede volver la lectura errática. Recomiendan bajarla y grabar varias tomas.
  - **Etiquetas:** `[short pause]` y `[long pause]`, y etiquetas descriptivas, una por cláusula.
  - **Mayúsculas** para el énfasis, y puntos suspensivos y guiones para las pausas.
  - **Lo que v4 no tiene:** Speed, Style ni SSML.
  - Las etiquetas explícitas dan resultados más predecibles que el contexto solo.
  - https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices
- **Riesgo a controlar:** las etiquetas y las mayúsculas van en el texto que se manda. Pueden aparecer en los tiempos de cada palabra, de los que dependen `cue()` y los controles del guion. Probarlo en una muestra antes de grabar un video entero.
- **[A] Probado el 16/12/2026:** las mayúsculas no cambiaron nada medible (duración, volumen y tono de "diez" y "triple", una toma de cada una). Las pausas se ponen después de grabar, con `scripts/pausar-voz.py`, a la medida de lo que se ve (`BITACORA.md`, 16/12/2026). Las etiquetas `[short pause]` no se probaron: con la pausa por edición no hacen falta.
- **[C] Escribir para el oído** (manuales de redacción para radio y televisión):
  - una idea por frase, de 8 a 12 palabras
  - cifras redondeadas en la voz ("casi la mitad") cuando el exacto no importa, con el exacto en pantalla.
- **[B] El gancho, en voz y en pantalla a la vez, pero no la misma frase.** Según el metaanálisis de Mayer (2021):
  - repetir en pantalla todo lo que dice la voz ayuda poco (efecto mediano de 0,10)
  - marcar lo clave ayuda mucho (0,70)
  - en pantalla va la cifra o la palabra clave, no la frase entera.

## 5. Referentes

Con las herramientas de búsqueda no se pueden ver los videos de TikTok ni de Instagram. Lo de abajo sale de las leyendas y de análisis publicados. Las vistas, el largo y la primera frase dicha hay que medirlos bajando los videos, con permiso del autor.

Desde el 15 de diciembre de 2026 los reels de Instagram se pueden mirar sin bajarlos, con Claude in Chrome: el largo, las vistas, la leyenda y un cuadro por segundo, sin el sonido. Así se miraron las tres cuentas del punto 9 (el método está en la habilidad `analizar-reel`, en `.claude/skills/analizar-reel/SKILL.md` de la raíz del repositorio).

- **[B] Bradshaw (agosto de 2026) miró 50 TikTok de datos** de la BBC, ITV, The Guardian, The Times y el Financial Times.
  - En los 50 habla un periodista, y en 43 aparece a cámara.
  - 33 tienen un gráfico, y 29 de esos están animados.
  - Duran 84 s en promedio: los de la BBC, 58 s, y los del FT, 105 s.
  - Recomienda guiones de unas 200 palabras.
  - https://onlinejournalismblog.com/2026/08/10/how-data-journalism-is-done-on-tiktok-six-key-takeaways-from-watching-50-videos/
  - **Es el hallazgo más incómodo:** los explicativos de datos que se estudiaron casi siempre llevan una persona, y la nuestra es una voz sintética sin cara.
- **The Economist (2023)** tiene cuatro pautas:
  - explicaciones simples de preguntas difíciles, con gráficos ingeniosos y una narración clara
  - ingenio y personalidad, que se pueden lograr sin presentador
  - quedarse en sus temas centrales
  - que cada video entre en una de sus series fijas.
  - Solo eligen temas que se puedan contar bien en menos de un minuto y medio.
  - Sus leyendas abren con una pregunta concreta ("¿Quién tuvo más contacto con Epstein en la última década de su vida?") o con una afirmación tajante.
- **Johnny Harris** (en una entrevista):
  - abre "en frío", con primeras líneas que meten en la acción, sin anunciar lo que va a contar
  - escribe en dos columnas, el texto y la imagen, con una imagen nueva cada una o dos oraciones
  - dice temprano por qué alguien haría clic y lo responde enseguida.
- **Kurzgesagt** (sin cara, todo animado): la voz marca el ritmo de los animadores, y cada video tiene música compuesta para él.
- **En la Argentina, Leo But** abre con una pregunta en segunda persona ("¿Cuánto ganás trabajando en Rappi o PedidosYa?") y pone fuentes y metodología en cada leyenda.

**Para bajar y medir después, con permiso:**

- los TikTok de natalidad del FT y de The Economist (el mismo tema que el nuestro)
- uno del Guardian con imágenes satelitales
- uno de Leo But
- un Short de Kurzgesagt.

## 6. Dónde perdemos la atención, y qué probar

| Qué pasa hoy | Qué probar | En qué se apoya | ¿Hay que decidirlo? |
|---|---|---|---|
| El primer cuadro no dice nada sin sonido: no hay texto ni cifra, y el fondo es oscuro | Que el primer cuadro ya muestre el tema, con la pregunta escrita entera y la cifra central en grande | A (los 3 s y la tasa de salto) y B (palabra clave en pantalla) | Sí: reemplaza la pregunta que se escribe palabra por palabra, que aprobaste, y muestra una cifra antes de que la voz diga la pregunta. La pregunta sigue siendo el título |
| La cifra que contesta llega a los 10 a 14 s | La respuesta, redondeada en la voz ("casi la mitad"), antes de los 4 s, y la cifra exacta en pantalla | A (la tarjeta de transparencia: los primeros 3 s) y B (la curiosidad necesita la respuesta) | No |
| Hay tramos de 13 a 20 s sin un cambio grande | Un cambio visible por frase, dentro del mismo tema: la cámara va a lo que se nombra, entra la cifra grande o cambia el encuadre | B (Lang, en televisión) y C (Harris). El umbral de 5 a 6 s es nuestro, sin datos | Sí: cambia "llegada, una o dos acciones y espera" de la guía de estilo |
| La voz no hace pausas (0,07 s entre frases) y lleva el mismo tono parejo | Una pausa corta antes de la cifra central, una palabra marcada por frase y menos stability, con varias tomas | A (documentación de ElevenLabs) y B (tono y carisma). No hay estudios de la pausa antes de una cifra | Sí: hay que regrabar y eso cuesta créditos |
| De 12 a 14 s al final sin datos nuevos | Cerrar en 6 a 7 s: la pregunta para los comentarios y Datina en una sola frase, con el Himno debajo | A (la predicción de si vas a mirar más que el 95% de quienes vieron Reels del mismo largo) | Sí: toca el pedido de comentarios y el llamado a Datina que elegiste |
| Frases de hasta 25 a 27 palabras y cifras con decimales leídas enteras | Frases de 8 a 12 palabras, una cifra por frase, redondeada en la voz y exacta en pantalla | C (manuales de radio y televisión) | No |
| El largo, de 80 a 110 s | Probar una versión de unos 60 s del mismo video | B, que se contradice (Buffer contra Socialinsider) | Sí |
| Una voz sintética sin cara. Los 50 explicativos de datos de medios que miró Bradshaw tienen voz humana, y 43 muestran a alguien a cámara | Probar una voz humana, la tuya u otra, en un video | B (una muestra de medios británicos, que tienen periodistas) | Sí: cambia la voz de todos los videos. Es una opción, no una recomendación |

## 7. Un ejemplo: el comienzo de Natalidad, antes y después

**Antes (la v2):**

| Tiempo | Voz | Pantalla |
|---|---|---|
| 0 s | (nada) | Una tarjeta vacía sobre el satélite oscuro |
| 0 a 2,3 s | "¿Cuántos chicos nacen por año en la Argentina?" | La pregunta se escribe palabra por palabra |
| 2,5 a 2,9 s | "Cada vez menos." | El mapa se ilumina |
| 3,6 a 6,8 s | "En 2014 se registraron 777 mil nacimientos." | La tarjeta de la Argentina con su barra |
| 7,7 a 12,9 s | "En 2024, 413 mil: 46,8% menos en 10 años." | La segunda barra |

**Después (propuesta, solo en papel):**

| Tiempo | Voz | Pantalla |
|---|---|---|
| 0 s | (nada) | El mapa ya iluminado, la pregunta escrita entera arriba y abajo, en grande, "777 mil" con su barra de 2014 |
| 0 a 2,2 s | "¿Cuántos chicos nacen por año en la Argentina?" | La cámara se acerca a la barra |
| 2,2 a 2,6 s | (pausa corta) | La barra se achica hasta 2024 y la cifra rueda de 777 mil a 413 mil |
| 2,6 a 4,5 s | "Casi la mitad que hace diez años." | "413 mil en 2024" y "46,8% menos", con la fuente abajo |
| 4,5 a 6 s | "Y pasó en las 24 jurisdicciones." | Corte al mapa: las 24 se encienden de a una (la puerta a lo que sigue: ¿dónde bajó más?) |

**Qué cambia:**

- La cifra central llega a los 3 s en lugar de a los 10 a 13 s.
- El primer cuadro ya tiene el tema y una cifra.
- El primer cambio grande de imagen llega a los 2,2 s.
- La respuesta deja abierta la siguiente pregunta.

"Casi la mitad" es la frase del cierre que ya controla el programa del guion.

## 8. Cómo probarlo

- **No hay datos propios todavía.** Buffer no tiene ninguna publicación enviada, así que lo primero que se publique va a ser la referencia.
- **Por cada video, mirar en las estadísticas de Instagram:**
  - la tasa de salto (los primeros 3 s)
  - la curva de retención
  - el tiempo promedio de visualización
  - los envíos y los "me gusta" sobre el alcance.
  - Comparar siempre con los videos propios, no con cifras de afuera.
- **Para comparar dos comienzos:** publicar el mismo video con dos aperturas como Reels de prueba, que se muestran solo a no seguidores. A las 24 horas, comparar la tasa de salto y la retención a los 5 y a los 15 s. No es una prueba controlada: sirve para ver diferencias grandes.
- **Probar un cambio por vez**, o se sabe que algo mejoró pero no qué.

## 9. Tres cuentas de Instagram y un video de YouTube (15 de diciembre de 2026)

El autor pasó tres reels y se miró todo lo que esas cuentas publicaron del 1 al 15 de diciembre:

- **@kallawaymarketing:** 14 reels sobre ganchos, guiones y leyendas
- **@chrismoran__:** 2 reels sobre estilos de edición, más el del corte de Vox que pasó el autor
- **@seo.bros:** 4 reels en la grilla, más el de los lazos abiertos.

Después sumó un video largo de Kallaway en YouTube sobre los ganchos ("The Psychology of Killer Hooks", agosto de 2026) y un texto con su marco de los "ladrillos".

El detalle, cuadro por cuadro y reel por reel, está en `estilo/fuentes/informe-v8-instagram-atencion.md`. **Todo es nivel C:** son creadores que cuentan lo que les funciona, sin datos publicados de retención, y Kallaway vende cursos sobre eso.

**Lo que va en la misma dirección que la prueba de Natalidad (punto 7):**

- **El texto en pantalla pesa más que la voz en el comienzo** (Kallaway). Apoya la pregunta escrita entera y la cifra en el primer cuadro.
- **Un elemento nuevo por frase.** En los reels de Kallaway entra algo nuevo cada 2 a 4 s. En el de seo.bros, un dibujo simple cambia con cada frase.
- **De lo general a lo particular** (Kallaway): el orden que ya tienen nuestros videos, del país a las jurisdicciones, una provincia y las edades.
- **Los cortos tuvieron más vistas.** En los 13 reels de Kallaway del 1 al 14 de diciembre, los de menos de 90 s tuvieron una mediana de 47 mil vistas, y los de 90 s o más, de 33 mil. Ordenados por largo y por vistas, la correlación da −0,73. Es una sola cuenta, con temas distintos: apoya probar la versión de 60 s, no prueba nada más.
- **El texto en pantalla, corto y quieto** (Kallaway, en YouTube): dos renglones como mucho, cortados donde se corta la frase, a un tercio de la pantalla desde arriba y a la vista al menos 3 s.
- **La prueba enseguida.** Kallaway llama "zona de enganche" a las 2 a 4 frases que siguen al gancho, de los 5 a los 10 s: ahí quien mira confirma que el video es de lo que prometía y decide si confía, y lo que más ayuda es una prueba. En Datina la prueba es la fuente oficial con su año, que la propuesta del punto 7 muestra con la cifra.
- **Una pieza por vez.** El marco de los "ladrillos" parte cada video en 11 piezas (formato, tema, premisa, contenido, los tres ganchos, estructura, pedido final, diseño de pantalla y elementos propios) y pide cambiar una por vez, con una hipótesis. Es lo mismo que el punto 8.
- **Dos comienzos del mismo video.** seo.bros publicó el mismo reel dos veces el mismo día, una con una pregunta de once palabras y otra con una de cinco. Es lo que propone el punto 8 con los Reels de prueba.

**Lo que suma, sin probar:**

- **Lazos abiertos.** Cada parte termina con una frase que abre la siguiente, sin pregunta nueva: "Pero no bajó igual en todas las jurisdicciones." Respeta la regla de una sola pregunta.
- **Nombrar la medida una vez, con su propio plano,** antes de usarla.
- **Anunciar cuántas partes hay** y dejar un rótulo fijo con la parte que corre. Los videos "Preguntas" ya tienen el rótulo.
- **Alternar dos o tres diseños de pantalla** en lugar de llenar siempre el mismo plano.
- **Un corte por coincidencia** (Chris Moran sobre Vox): dos imágenes de lo mismo con el mismo encuadre, y el corte en el momento más rápido de un acercamiento, a 12 cuadros por segundo. En Datina, del satélite al mapa gris o de la foto de Añelo al collage. No está en el catálogo de transiciones.
- **Texturas de papel impreso y escaneado,** propias, sin problema de licencia.
- **El texto entero de la voz en la descripción,** que sirve también a quien mira sin sonido.
- **Publicar seguido:** el marco de los "ladrillos" pide como mínimo 3 videos por semana.

**Lo que choca con decisiones del autor, y no se recomienda:**

- **"Comentá la palabra y te mando...":** Datina no tiene nada que mandar, y según Mosseri pesan más los envíos y los "me gusta" (punto 2).
- **Promesas con superlativo** ("lo mejor", "imposible de saltear"): van contra el tono neutro.
- **"Lo que está en juego" dicho en el gancho:** en Datina ya lo dice el tamaño del cambio ("casi la mitad").
- **Sacar los signos de puntuación del texto en pantalla** (Kallaway, en YouTube): la pregunta del título se escribe con sus dos signos.

**Las tres cuentas muestran a una persona a cámara,** como los 50 videos de Bradshaw (punto 5).

**Lo que eligió el autor el 15 de diciembre de 2026** está en `BITACORA.md`, "Tres cuentas de Instagram":

- la descripción con el texto entero de la voz, que pasó a `REGLAS.md`
- el corte por coincidencia, en una escena de prueba aparte. Entre las tres pruebas eligió alejarse, que es T15 en `estilo/03-transiciones.md` ("El corte por coincidencia: alejarse", en `BITACORA.md`)
- los diseños alternados, en una maqueta.

Los lazos abiertos quedaron para más adelante y las figuritas, sin elegir.

## 10. @argenmetricas: los rankings de provincias (20 de diciembre de 2026)

Informe completo: `estilo/fuentes/informe-v10-argenmetricas.md`. Nivel C: una sola cuenta, 44 reels, sin datos de retención.

- **Seis de 44 reels juntan el 88% de las vistas.** Los cinco grandes de diciembre (de 111 mil a 590 mil) son todos "qué provincia o ciudad está primera o última" en plata o en seguridad. En las mismas semanas, los de temas del mundo o de historia quedaron debajo de 5 mil. Lo que los separa es el tema, como en el informe v9.
- **El gancho que se repite, sin separar a los grandes:** decir a los 4 o 5 s la respuesta "que todos darían" y desmentirla, con la verdadera a la mitad. Tres reels chicos hacen lo mismo. Es distinto de la incógnita del informe v9, que guarda la respuesta hasta el final.
- **Para Datina, sin decidir:** la respuesta descartada tendría que salir de otro dato, no de "lo que todos dirían", que no tiene fuente. El texto de a una o dos palabras, los títulos con valoración, las portadas generadas, el fondo oscuro y el final que vuelve al comienzo se le preguntan al autor (informe v10, punto 9).
- **Datina tiene tablas de 7 de los 10 temas,** y en tres (maestros, tránsito y desocupación) la respuesta cambia según la medida o el período. El informe propone cinco ideas con un corte propio, sin guion, cifras ni voz.

## 11. Mapas en relieve y un solo mundo (27 de diciembre de 2026)

Informe completo: `estilo/fuentes/informe-v14-mapas-y-datos-en-instagram.md`. Nivel C: pocos reels, mirados en pocos cuadros y sin sonido.

- **Un caso argentino:** @matiasalegim, de Tucumán, pone el dato adentro de un mapa en relieve. Dos de sus reels de la última semana tienen 296 mil y 274 mil vistas.
- **Lo que se repite:** un solo mundo por video, con la cámara que se mueve adentro, en lugar de un dibujo nuevo por escena.
- **Para Datina, sin decidir:** el país como maqueta, con la imagen satelital de la NASA (`src/videos/esperanza-vida/maqueta.tsx`).
