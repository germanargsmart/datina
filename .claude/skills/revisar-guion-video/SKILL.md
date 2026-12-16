---
name: revisar-guion-video
description: Revisa el guion de voz de un video de Datina (video/guiones/<tema>-voz.md y su programa video/scripts/guion-voz-<tema>.mjs) contra las reglas vigentes y la investigación de atención, y propone cambios. Usar antes de grabar una voz, después de cambiar un generador de guion o cuando el autor pide revisar el gancho, el ritmo o el final de un video.
---

# Revisar el guion de un video

Revisa un guion de voz de un video de Datina y devuelve qué cumple, qué no y qué se podría probar. No graba voces ni cambia reglas.

## Qué leer antes, cada vez

Las reglas cambian con las decisiones del autor. Por eso esta habilidad no las copia: se leen en el momento.

1. `video/REGLAS.md`: lo que vale hoy (sobre todo "Contenido").
2. `video/BITACORA.md`: las últimas entradas, por si hay una decisión más nueva.
3. `video/ATENCION.md`: los puntos 6, 7 y 9 (qué está en prueba y qué es solo propuesta).
4. `.claude/rules/video.md`: cifras, zonas, movimiento, sonido.
5. El guion, `video/guiones/<tema>-voz.md`, y el programa que lo escribe, `video/scripts/guion-voz-<tema>.mjs`.

Si algo de abajo contradice a `REGLAS.md` o a `BITACORA.md`, ganan ellos.

## Qué controlar

Cada control lleva su estado:

- **regla:** el autor lo decidió (`REGLAS.md`, `BITACORA.md` o las reglas del proyecto)
- **en prueba:** el autor lo eligió para probar en un video (`BITACORA.md`)
- **propuesta:** solo está en `ATENCION.md` o en un informe, sin decidir.

Los estados de abajo se miraron el 30 de diciembre de 2026. **Cada vez, volver a sacarlos de `REGLAS.md` y `BITACORA.md`:** una prueba puede haber pasado a regla o haberse descartado. Una propuesta se informa como sugerencia, nunca como un error del guion.

| Control | Estado | Cómo se mira |
|---|---|---|
| El título es una pregunta sobre el país, sin cifras ni años. Un reel corto de una sola tesis puede afirmar, con su cifra | Regla (excepción del 16/12/2026) | La primera frase del guion y el título del video |
| Una sola pregunta, un hilo sin cortes, cierre con "Entonces" | Regla | Ninguna otra pregunta en el medio, salvo la de los comentarios al final |
| La última frase | Regla (22/12/2026) | "Te leemos." y después "Estos y otros datos, encontralos en la página de datina.com.ar.", en todos los videos nuevos. Si la voz ya está grabada con "Más datos, en Datina.", no es un error. La frase solo se dice: en la imagen quedan DATINA y datina.com.ar en blanco (26/12/2026). Si el guion del autor llega sin esas dos frases, o con "Te leo", se ponen igual (29/12/2026) |
| Variedad de palabras | Regla (16/12/2026) | `node scripts/variedad.mjs <tema>` desde `video/`: cada familia de palabras como mucho 2 veces, la del tema 3, ninguna en dos frases seguidas. Para cada problema, proponer primero sacar la palabra y después una palabra común, nunca un sinónimo técnico ("alumbramientos", "período") ni una que cambie lo que mide la cifra |
| Largo | Regla (30/12/2026) | De 40 a 50 s con el cierre, y 55 como tope salvo que el tema lo exija. `node scripts/avisos-guion.mjs <tema>` desde `video/`. No se aplica a lo ya aprobado o grabado |
| El comienzo | Regla (30/12/2026) | No arranca con lo que no pasó ni con una introducción de informe. El mismo programa avisa |
| El puente entre las dos partes | Regla (30/12/2026) | Nace de lo que se acaba de decir y deja algo sin contestar, sin sumar otra pregunta. Nunca "Un dato aparte", "Por otro lado" ni parecidos. Prueba: si las dos partes se pueden dar vuelta y nada cambia, falta el puente |
| La voz da el resultado, no la cuenta | Regla (30/12/2026) | "cada mil habitantes", nunca "si lo dividís por la población". La fuente, simple en la voz y entera en pantalla. Al redondear, "10 veces lo de" y no "10 veces más", que es otra cuenta |
| Comparaciones justas | Regla (30/12/2026) | Entre provincias, por habitante, salvo que la pregunta sea por el total. Con la región, la Argentina es parte: "el resto de América Latina" |
| Ningún recorte inventado | Regla (30/12/2026) | Cada edad, tope o aclaración del texto está en la fuente. Si no está, se saca |
| Tono neutro | Regla | Sin "te importa" dicho en voz alta, sin dramatismo, sin causas: "Estos datos muestran..., no sus causas". El tramo largo, a través de varios gobiernos, y nunca de un modo que parezca un ataque a uno (30/12/2026) |
| Lectores sin contexto | Regla (24/12/2026) | Dos o tres subagentes leen solo la voz: la cuentan con sus palabras, dicen desde cuándo se cuenta cada número, qué frase no entendieron y qué parece contradecirse. Si dos tropiezan en lo mismo, se cambia y se prueba con lectores nuevos. Se le cuenta al autor qué encontraron |
| Economista | Regla (25/12/2026) | Si el guion habla de economía, un agente economista controla definiciones con fuente oficial, cuentas y comparaciones, sobre el texto final. Cada monto se dice con su moneda |
| La voz dice lo que se ve | Regla (20/12/2026) | Las mismas palabras en la voz y en la pantalla, y la cifra que se destaca también se dice |
| La prueba del grupo de chat | Regla (28/12/2026) | Con qué mensaje alguien mandaría el video a su grupo. Ver "La prueba del grupo de chat", abajo |
| Redacción | Regla | Sin punto y coma. "y" pasa a "e" delante del sonido de la i. Nada de suicidio |
| Ninguna cifra a mano | Regla | Cada cifra del `.md` tiene que salir de `video/src/datos/` por el programa. Una cifra que está en el `.md` y no en el programa es un error |
| La respuesta enseguida de la pregunta, con el tamaño del cambio | En prueba ("Cifra a los 3 s") | El tamaño, redondeado en la voz ("casi la mitad"), justo después de la pregunta. Sin superlativos ni promesas: es la versión neutra de las "4 S" de Kallaway (informe v8) |
| La primera cifra antes de los 4 s | En prueba ("Cifra a los 3 s") | Contar las palabras hasta la primera cifra. Nuestras voces van a unas 165 a 173 palabras por minuto, casi 3 por segundo (`ATENCION.md`, punto 1) |
| Un cambio visible por frase | En prueba | Armar una tabla de dos columnas, voz y qué se ve, con la composición del video (`video/src/videos/...`). Marcar las frases en las que no entra nada nuevo y los tramos de más de 5 o 6 s sin un cambio grande |
| El final, de 6 a 7 s | En prueba | Lo que va del último dato al final del video |
| Frases de 8 a 12 palabras, una cifra por frase | Propuesta | Contar las palabras de cada frase. Marcar las de más de 15 y las que tienen dos cifras o más |
| La medida se nombra una vez, antes de usarla | Propuesta | "contando los nacidos cada mil habitantes" tiene que aparecer antes de la primera tasa |
| De lo general a lo particular | Propuesta | El orden de las partes: el país, después las jurisdicciones, una provincia, un grupo |
| Un dato fuerte antes de los 15 s | En prueba | Los 15 reels publicados al 30/12/2026 se miran entre 8 y 21 s en promedio. Es un motivo para no guardar lo mejor, no una prueba de que funcione |
| El texto en pantalla del comienzo | Propuesta | Dos renglones como mucho, cortados donde se corta la frase al leerla, y a la vista al menos 3 s (Kallaway, informe v8). Los signos de la pregunta se quedan |
| La prueba, entre los 5 y los 10 s | Propuesta | Lo que sigue al gancho confirma lo que prometió, y la fuente oficial con su año ya está a la vista (la "zona de enganche" de Kallaway, informe v8) |

Si existe el video exportado, medirlo desde `video/`:

```
python scripts/medir-atencion.py <tema> <ruta del mp4>
```

Comparar con la versión anterior del mismo video, no con cifras de afuera: los números de ese programa no tienen una referencia externa.

## La prueba del grupo de chat

Va primero, antes de mirar frase por frase: si falla, el problema es el ángulo y no la redacción. La eligió el autor el 28 de diciembre de 2026 (informe v15). Apunta a los envíos, que según Instagram pesan más entre quienes no siguen a la cuenta (`video/ATENCION.md`, punto 2).

1. Darle solo el texto de la voz a un lector sin contexto (un subagente que no vio esta conversación ni los archivos). Quien escribió el guion no sirve: ya sabe por qué importa.
2. Pedirle que escriba, como en WhatsApp, el mensaje con el que lo mandaría y a quién. Tiene que poder contestar "no lo mandaría" y decir por qué.
3. Pasa si el mensaje cumple las cuatro:
   - es corto y suena a una persona, no a un título
   - sirve solo para este video ("mirá qué interesante" sirve para cualquiera: no pasa)
   - se apoya en algo que el video dice de verdad
   - no es un ataque a un partido, un gobierno o una provincia.
4. Si no pasa, proponer otro ángulo con datos que existan, antes de tocar las frases. No se arregla con un superlativo ni pidiendo que lo compartan.

El mensaje es una herramienta de trabajo: no se dice en la voz, no se escribe en pantalla y no va en la descripción. Se anota en la propuesta del guion, en una línea: "Grupo de chat: ...". No predice cuánto se va a enviar: después de publicar, se compara con los envíos sobre el alcance, sin las promociones.

## Una pieza por vez

Antes de proponer cambios, describir el video en sus 11 piezas (el marco de los "ladrillos", informe v8, punto 3), una línea cada una:

1. formato
2. tema
3. premisa en una línea
4. contenido
5. texto en pantalla del comienzo
6. imagen del comienzo
7. lo que dice la voz al comienzo
8. estructura
9. final y pedido
10. diseño de pantalla y ritmo
11. elementos propios de Datina.

Si el video se va a publicar para comparar, proponer **una sola pieza** para cambiar, con su hipótesis ("si la cifra llega antes, menos gente se va en los primeros 3 s"), y anotar cuál se cambió. Cambiar varias a la vez no deja saber qué funcionó (`video/ATENCION.md`, punto 8).

## Qué entregar

Primero, una línea con la prueba del grupo de chat: el mensaje, si pasa y por qué. Después, una tabla con cuatro columnas:

| Control | Estado (regla, en prueba, propuesta) | Qué pasa en el guion | Qué cambiar |
|---|---|---|---|

Debajo, las frases reescritas, si hacen falta, como cambios al programa `scripts/guion-voz-<tema>.mjs` y nunca al `.md`, que el programa vuelve a escribir. Las cifras de una frase nueva salen de los datos con `textos.ts` o con las funciones del programa, nunca escritas a mano.

## Lo que no se hace

- **No grabar la voz:** gasta créditos de ElevenLabs. Se graba solo con el sí del autor.
- **No cambiar `REGLAS.md` ni `BITACORA.md`.** Una propuesta pasa a regla solo cuando el autor la elige. Si hay varias, preguntarlas juntas, con opciones.
- **No sumar recursos que chocan con decisiones del autor** y que el informe v8 no recomienda: "comentá la palabra y te mando...", promesas con superlativo y "lo que está en juego" dicho en voz alta (`ATENCION.md`, punto 9).
