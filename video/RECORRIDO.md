# El recorrido de los videos: qué se aprendió y cómo seguir (15 de diciembre de 2026)

**Es un informe, no reglas.** Lo que vale hoy está en `REGLAS.md`, de dónde sale cada regla en `BITACORA.md` y la investigación sobre la atención en `ATENCION.md`. Este archivo cuenta el camino desde el primer video, con qué herramientas se hizo, qué se descartó y qué conviene cambiar. Lo que el autor elija de acá pasa a la bitácora y a las reglas, como siempre.

## 1. El camino, en siete etapas

| Fecha | Qué pasó | Qué quedó |
|---|---|---|
| 3 de noviembre | Primer video, "cinematográfico", con **HyperFrames 0.9.9** y Three.js, fuera del repositorio (`Downloads\datina-cine` y su vertical). Renders de 5 a 7 minutos cada uno en esta computadora | La lección de correr los renders de a uno y con límite. Los documentos no dicen por qué no se siguió con HyperFrames |
| 29 de noviembre | Nace `video/` con **Remotion**. Seis videos y dos imágenes de referencia analizados cuadro por cuadro con Pillow (colores en hex, tiempos en cuadros) | Seis familias de estilo (A a F), los informes v1 a v6 y la guía `estilo/`. La familia D se probó en código y coincidió con el original |
| 1 de diciembre | Identidad: tipografías de cada familia, colores siempre de Datina, firma con el sol que gira y cierre con el sol que guiña. Primeros videos: `SalariosPapel`, `SalariosMapa` y `SalariosHistoria` (73 s, mudo) | El video mudo no convencía: las referencias que le gustaban al autor las conduce la voz |
| 11 de diciembre | Giro al **estilo Vox con voz**: `Natalidad40`. Primero la voz del autor con Whisper, después voces libres rioplatenses, y al final **ElevenLabs, Claudio Antoci**. El **motor v2** (cuatro prompts, A a D): zonas, cámara, subtítulos, música, masterizado, hoja de contacto | "La voz manda": un programa escribe el guion con los datos, la voz se graba y cada escena entra con su palabra (`cue()`) |
| 12 de diciembre | Música (rechazó "Don Juan", eligió "Tango de Manzana"), la frase final del Himno, el contador de nacimientos, las transiciones que siguen, el mapa gris claro, el final por edades. Motor v3, fase 1: `REGLAS.md` y `BITACORA.md`. Videos con lugares: satélite de la NASA, mapa gris con degradé (G) y satélite sin cuadro (C) | Las reglas separadas de la historia. Las maquetas con opciones antes de animar |
| 13 y 14 de diciembre | `NatalidadCompleto` y el primer comentario de afuera (guiar el ojo, efectos que se oigan, formato propio). Otros datos: pensiones y petróleo. El barril como unidad, las máquinas en **collage** (rechazó las dibujadas dos veces), "por qué te importa", **una sola pregunta y "Entonces"**, la letra B y la fuente abajo | El formato del petróleo aprobado. Las versiones "Preguntas" de natalidad, pensiones y petróleo |
| 15 de diciembre | La devolución "falta ritmo y hook". `ATENCION.md` (medidas propias contra cinco referencias, lo que dice Instagram, con niveles A, B y C), la prueba de natalidad, `NatalidadCorto` (59,7 s), el informe v8 (Kallaway, Chris Moran y seo.bros), tres habilidades propias, el corte por coincidencia (T15) y, después de "el guion es una cagada", `NatalidadGanchos` con la técnica ABT | Un método para el guion y otro para medir la atención. Todavía sin datos de público |

En números: 65 commits de video entre el 29 de noviembre y el 13 de diciembre, 20 carpetas de videos en `src/videos/`, 27 archivos en `guiones/` (voz, escenas y descripciones), 15 archivos de estado (`ESTADO.md`) y **siete versiones de natalidad** (Natalidad40, Provincias, Completo, Preguntas, Prueba, Corto y Ganchos). Buena parte de lo hecho desde el 13 de diciembre no tiene commit todavía (ver el punto 6).

## 2. Paquetes y tecnología

### Lo que se usa

| Herramienta | Para qué | Dónde |
|---|---|---|
| Remotion 4.0.549 (con `bundler`, `renderer`, `fonts`, `media`, `noise` y `paths`), React 19 y TypeScript 5.9 | Todo el video es código: cada cuadro sale de una función del número de cuadro | `src/`, `package.json` |
| `d3-geo` | Los mapas de las provincias y el satélite reproyectado con la misma proyección | `src/videos/lugares/mapas.tsx` |
| `roughjs` | Trazos a mano, siempre con semilla | `src/estilo/trazos.tsx` |
| ElevenLabs, modelo `eleven_v4`, voz Claudio Antoci | La voz, con el tiempo de cada carácter, que da el momento de cada palabra sin Whisper | `scripts/voz-elevenlabs.mjs` (clave en `.env`, fuera de git) |
| ffmpeg | Acelerar la voz ×1,12 sin cambiar el tono, fabricar los efectos (papel, tecla, sello), dejar la voz y la mezcla en −14 LUFS | `editar-voz.mjs`, `sintetizar-efectos.mjs`, `masterizar.mjs` |
| Python (Pillow el 29 de noviembre, numpy desde el 15 de diciembre) | Medir cuadros: los colores de las referencias y cuánto cambia la imagen cada 200 ms | `estilo/fuentes/` y `scripts/medir-atencion.py` |
| Imágenes libres | Blue Marble de la NASA, fotos CC BY de Añelo, recortes de dominio público para el collage | `licencias.ts` (un id sin licencia no compila) |
| Música y sonido libres | "Tango de Manzana" (Kevin MacLeod, CC BY) y el Himno de la Banda de la Marina de los Estados Unidos (dominio público) | `public/sonidos/ORIGEN.md` |
| yt-dlp y Claude in Chrome | Bajar Shorts de referencia para medirlos, y mirar reels de Instagram sin bajarlos | `ATENCION.md`, punto 1, y la habilidad `analizar-reel` |
| Habilidades | Las oficiales de Remotion y tres propias: `revisar-guion-video`, `analizar-reel` y `descripcion-reel` | Las de Remotion en `video/.claude/skills/`, las propias en `.claude/skills/` de la raíz |
| Buffer | Programar las publicaciones en Instagram (datina.arg) y X (@DatinaArg) | Conectado desde el 14 de diciembre, sin ninguna publicación todavía |

### Lo que se probó y se descartó (de acá salió la mayoría de las reglas)

| Qué | Por qué no | Qué regla dejó |
|---|---|---|
| HyperFrames | Renders lentos y un camino aparte del sitio | Remotion, dentro del repositorio, leyendo las tablas del sitio |
| Whisper (whisper.cpp) | `transcribe()` se colgó dos horas y Whisper adelanta la palabra que sigue a un silencio | Los tiempos salen de ElevenLabs. Las cifras se mandan en palabras, porque con dígitos los tiempos salen mal |
| La voz del autor grabada con el celular | La reemplazó una voz de IA a su pedido | Desde entonces todos los videos usan la misma voz (es la práctica, no una regla escrita) |
| alpa-es y TTSLibre (voces libres rioplatenses) | Una cambiaba las cifras y la otra sonó poco natural | Pagar ElevenLabs |
| Higgsfield y servicios pagos de imagen | Lo que agregan son personas e imágenes generadas | Imágenes solo libres y con su licencia anotada |
| "Don Juan" de fondo | "No me gusta para nada" | Música CC BY moderna, nombrada en la descripción y no en el video |
| Créditos dentro del video | Primero los pidió del color del fondo y después los sacó | La descripción de la publicación lleva los créditos |
| La zona segura con un lápiz y un clip | No le gustó el lápiz y cerró la rama | Las zonas siguen siendo una estimación, sin decidir |
| Máquinas dibujadas, simples y "con oficio" | "Tiene que ser bricolaje o collage" | Collage con recortes de fotos de dominio público |
| Varias preguntas a lo largo del video | Un comentario pidió un hilo sin cortes | Una sola pregunta y "Entonces" al final |
| Letras chicas (0,0175 a 0,027 L) | "No se leían" | La letra B (0,04 L) y los rótulos de un cuadro desde 0,033 L |
| Seis golpes de sonido en 3,5 s | "Horribles", "insostenibles" | Sonido en cada caja con cifra, no en las series rápidas |

## 3. Cómo "aprendí"

Una aclaración honesta: entre una sesión y otra no recuerdo nada. Lo aprendido no queda en mí: queda escrito en cuatro lugares, y cada sesión nueva lo lee.

1. **Los documentos.** `REGLAS.md` (lo vigente, con qué pieza lo cumple), `BITACORA.md` (cada decisión con su fecha y su porqué), un `ESTADO.md` por video, `ATENCION.md`, los informes v1 a v8 y la memoria del proyecto.
2. **Los programas que frenan.** Es la forma más fuerte de aprender, porque no depende de que alguien se acuerde:
   - cada `guion-voz-*.mjs` no escribe una frase si los datos dejaron de decir eso ("casi la mitad", "más que en Uruguay")
   - el de los ganchos frena si "bajar" vuelve o si el cierre repite una palabra de lo anterior
   - `cue()` no arma el video si falta la palabra o si la grabación es de otro año
   - `licencias.ts` no compila una imagen sin licencia, y `prueba-textos.mjs` controla el formato de las cifras.
3. **Las medidas.** `medir-atencion.py` y la hoja de contacto (`npm run inspeccionar`) convierten "me parece lento" en segundos.
4. **Las habilidades.** Las tres propias guardan el método de revisar un guion, mirar un reel y escribir la descripción.

**El aviso de hoy:** la memoria automática de claude-mem no guarda nada desde el 4 de diciembre de 2026. El error que da es "The Claude Code login stored in this credential store has ended (loginEnded=time_limit)". Se arregla con `/login` en Claude Code (o `claude auth login` en una terminal). Mientras tanto, lo que sí funciona es la memoria de archivos de arriba.

**Lo que más enseñó fueron los rechazos.** Muchas reglas de la tabla del punto 2 nacieron de un "no me gusta" con el video ya terminado. Otras, de fallas técnicas (Whisper, los tiempos de las cifras con dígitos).

## 4. El documento de hoy: `ATENCION.md`

Junta en un lugar lo que se midió y lo que se sabe. En corto:

- **Lo medido en nuestros videos** (Petróleo, Natalidad y Pensiones, los de una sola pregunta):
  - la cifra que contesta llega tarde en Natalidad (de 10 a 13 s) y en Petróleo (14 s), y en Pensiones de 6 a 9 s
  - cambia algo grande en pantalla solo del 12% al 32% del tiempo, con tramos de 13 a 20 s sin un cambio grande
  - el primer corte llega a los 13 s en Natalidad y a los 81 s en Petróleo. Pensiones corta a los 2,4 s, pero solo dos veces en todo el video
  - la cola sin datos nuevos dura de 12 a 14 s
  - el primer cuadro no dice nada sin sonido.
- **Las referencias medidas igual:** los dos videos que son solo gráficos (The Guardian y Kurzgesagt) cambian algo grande el 71% y el 82% del tiempo, y todas cortan antes de los 5 s.
- **Lo que dice Instagram (nivel A):** mide los primeros 3 segundos, predice si vas a mirar más que el 95% de quienes vieron Reels del mismo largo, y pesan el tiempo visto, los "me gusta" y los envíos. Desde agosto de 2025 muestra la tasa de salto y la curva de retención de cada Reel.
- **Lo que no tiene respaldo:** "un corte cada 2 o 3 s", los "8 segundos de atención" y casi todas las cifras que circulan.
- **La propuesta, solo en papel y en la prueba:** la cifra a los 3 s, un cambio por frase, final de 6 a 7 s y una versión de 60 s.

## 5. Loops: cuatro ciclos, y cuál falta

### 5.1 El ciclo de trabajo (el que tenemos)

Pedido del autor → maqueta con dos o tres opciones → elige → video → lo mira (o lo mira otra persona) → lo que dice pasa a la bitácora y a las reglas → el programa lo controla.

Funciona: cada vuelta deja una regla escrita. Pero quien opina es el autor y tres o cuatro personas que vieron el video, no el público.

### 5.2 El ciclo que falta: el público

**Paso cero:** según la memoria del proyecto, al perfil de Instagram le falta el enlace a datina.com.ar, que solo se carga desde la app del celular. Conviene hacerlo antes de publicar.

**Verificado hoy en Buffer: no hay ninguna publicación**, ni enviada, ni programada, ni en borrador. (Si se publicó algo directo en Instagram, no lo veo desde acá.) Hay siete versiones de natalidad y ninguna salió.

Sin publicar, todo `ATENCION.md` sigue siendo hipótesis: no hay forma de saber si "la cifra a los 3 s" sirve con este público. El ciclo que falta es:

1. **Publicar** un video congelado.
2. **Mirar a las 24 horas y a los 7 días,** en las estadísticas de Instagram:
   - la tasa de salto (los primeros 3 s)
   - la retención a los 3, 5 y 15 s
   - el tiempo promedio visto
   - los envíos y los "me gusta" sobre el alcance.
3. **Anotarlo** en una tabla propia (una fila por video) y comparar siempre contra los videos propios, nunca contra cifras de afuera.
4. **Cambiar una sola cosa** para el próximo, con una hipótesis escrita ("si la cifra llega a los 3 s, la tasa de salto baja").
5. **Para comparar dos comienzos:** el mismo video con dos aperturas, como Reels de prueba, que se muestran solo a quien no sigue la cuenta.

### 5.3 Los lazos abiertos del guion

Cada parte termina con una frase que abre la siguiente, sin hacer otra pregunta: "Pero el cambio no fue igual en todo el mapa". Ya están en `NatalidadGanchos`, con el corte en la última palabra de cada lazo. Respetan la regla de una sola pregunta.

### 5.4 Dos ideas sin respaldo en los documentos

- **El video que vuelve a empezar:** que el último cuadro empalme con el primero, para que la repetición no se note. Ninguna fuente de `ATENCION.md` lo mide y choca con el cierre del sol y el Himno. Se podría probar recién cuando el final dure 6 o 7 s.
- **Un ciclo automático con Claude:** una tarea programada (o `/loop`) que cada lunes lea las estadísticas de Buffer y sume una fila a la tabla del punto 5.2. Sirve recién cuando haya publicaciones, y Buffer pide un permiso aparte para leer las estadísticas.

## 6. Cómo mejorar: lo que muestra la bitácora

1. **Publicar ya.** Es lo que más falta. Elegir un video (el candidato es `NatalidadGanchos`, si al autor le cierra después de la última vuelta, o `NatalidadPreguntas` v2, el que más le gustó), congelarlo y subirlo. Ningún ajuste fino vale tanto como el primer dato de público.
2. **Decidir en la maqueta, no en el video terminado.** Los rechazos caros llegaron con todo armado: el lápiz de la zona segura, dos rondas de máquinas dibujadas, "Don Juan" y el guion de `NatalidadCorto`, ya grabado. Un orden más barato:
   - el guion aprobado en texto, revisado antes con `revisar-guion-video`
   - una muestra de voz de una o dos frases (una lectura entera de 40 s gasta unos 713 créditos)
   - una maqueta de cuadro fijo de cada escena nueva
   - la hoja de contacto
   - recién ahí, el video entero.
3. **Un cambio por vez.** `NatalidadGanchos` cambió a la vez el guion, las nubes, la flecha y el zoom. Si gusta más, no se sabe por qué. `ATENCION.md` (punto 8) y el marco de los "ladrillos" de Kallaway dicen lo mismo.
4. **El guion primero, con técnica.** Lo que se aprendió el 15 de diciembre:
   - "Y, Pero, Entonces" (ABT)
   - el gancho con su tamaño en los primeros 3 s
   - una cifra con escala humana ("por cada 10 que nacían, ahora nacen poco más de 5")
   - lazos abiertos y un cierre en espejo
   - sinónimos neutros, con un tope en el programa.
5. **Un formato propio.** El comentario del 13 de diciembre dijo que el formato se parece a muchos videos hechos con IA, y el autor eligió encararlo "en los próximos". The Economist pone cada video en una de sus series fijas. Propuesta: dos o tres formatos con nombre (por ejemplo, el de la unidad que se repite, como el barril, y el del mapa que va de lo general a lo particular), cada uno con su apertura reconocible.
6. **El ritmo, con números nuestros.** Medir cada video con `medir-atencion.py` antes de exportarlo y mirar tres cosas: cuándo llega el primer corte, el tramo más largo sin un cambio grande y cuánto dura la cola. No son metas: `ATENCION.md` dice que las referencias muestran "la distancia, no una meta", y "un cambio por frase" sigue en prueba en `REGLAS.md`. La propuesta en prueba es el primer corte antes de los 5 s, ningún tramo de más de 5 o 6 s sin un cambio grande y la cola de 6 a 7 s.
7. **Más corto.** Una versión de unos 60 s de cada tema (el estudio de Buffer y el de Socialinsider se contradicen, y en las cuentas de Kallaway los cortos tuvieron más vistas: nivel C).
8. **Cerrar lo abierto.** `REGLAS.md` tiene cinco temas en "Abierto" (el naranja, el índigo, las imágenes generadas, las zonas y la escena quieta) y cuatro en "Para confirmar". Una tanda de preguntas con opciones los cierra en un rato y evita que cada sesión los vuelva a tropezar.
9. **Guardar el trabajo.** Mucho de lo hecho desde el 13 de diciembre está sin commit en `claude/remotion`: 16 archivos cambiados y 96 entradas sin seguimiento (archivos y carpetas enteras: los videos de petróleo y pensiones, las versiones de natalidad del 14 y el 15, sus guiones y programas, las imágenes del collage, `ATENCION.md`, el informe v8 y las habilidades). Si algo se pisa o otra sesión cambia de rama, se pierde. Conviene un commit por tema.
10. **Una fecha a corregir.** La última entrada de la bitácora dice "16 de diciembre" y fue la noche del 15. Probablemente la sesión que la escribió tomó la fecha en UTC.
11. **Una opción que queda abierta.** Los 50 explicativos de datos que miró Bradshaw y las tres cuentas del informe v8 muestran a una persona. Una voz humana, o una cara, es una prueba posible, no una recomendación.
12. **La cadencia.** Una vez que haya un primer video afuera, el cuello de botella va a ser hacer seguido: datos → guion → muestra de voz → maqueta → video → hoja de contacto → descripción (`descripcion-reel`) → Buffer. Con ese orden escrito se puede medir cuánto lleva cada video y fijar una cadencia con ese dato. El canal de Instagram en Buffer tiene cargada una meta de 3 por semana, la misma del marco de Kallaway (nivel C).

**Lo que no se recomienda,** porque el autor ya lo descartó o choca con el tono de Datina: "comentá la palabra y te mando", promesas con superlativo, sacar los signos de la pregunta, decir "lo pagás vos" y volver a proponer lo que cerró con "dejalos así".
