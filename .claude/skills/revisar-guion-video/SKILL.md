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

Los estados de abajo son los del 15 de diciembre de 2026. **Cada vez, volver a sacarlos de `REGLAS.md` y `BITACORA.md`:** una prueba puede haber pasado a regla o haberse descartado. Una propuesta se informa como sugerencia, nunca como un error del guion.

| Control | Estado | Cómo se mira |
|---|---|---|
| El título es una pregunta sobre el país, sin cifras ni años | Regla | La primera frase del guion y el título del video |
| Una sola pregunta, un hilo sin cortes, cierre con "Entonces" | Regla | Ninguna otra pregunta en el medio, salvo la de los comentarios al final |
| Variedad de palabras | Regla (16/12/2026) | `node scripts/variedad.mjs <tema>` desde `video/`: cada familia de palabras como mucho 2 veces, la del tema 3, ninguna en dos frases seguidas. Para cada problema, proponer primero sacar la palabra y después una palabra común, nunca un sinónimo técnico ("alumbramientos", "período") ni una que cambie lo que mide la cifra |
| Tono neutro | Regla | Sin "te importa" dicho en voz alta, sin dramatismo, sin causas: "Estos datos muestran..., no sus causas" |
| Redacción | Regla | Sin punto y coma. "y" pasa a "e" delante del sonido de la i. Nada de suicidio |
| Ninguna cifra a mano | Regla | Cada cifra del `.md` tiene que salir de `video/src/datos/` por el programa. Una cifra que está en el `.md` y no en el programa es un error |
| La respuesta enseguida de la pregunta, con el tamaño del cambio | En prueba ("Cifra a los 3 s") | El tamaño, redondeado en la voz ("casi la mitad"), justo después de la pregunta. Sin superlativos ni promesas: es la versión neutra de las "4 S" de Kallaway (informe v8) |
| La primera cifra antes de los 4 s | En prueba ("Cifra a los 3 s") | Contar las palabras hasta la primera cifra. Nuestras voces van a unas 165 a 173 palabras por minuto, casi 3 por segundo (`ATENCION.md`, punto 1) |
| Un cambio visible por frase | En prueba | Armar una tabla de dos columnas, voz y qué se ve, con la composición del video (`video/src/videos/...`). Marcar las frases en las que no entra nada nuevo y los tramos de más de 5 o 6 s sin un cambio grande |
| El final, de 6 a 7 s | En prueba | Lo que va del último dato al final del video |
| Frases de 8 a 12 palabras, una cifra por frase | Propuesta | Contar las palabras de cada frase. Marcar las de más de 15 y las que tienen dos cifras o más |
| La medida se nombra una vez, antes de usarla | Propuesta | "contando los nacidos cada mil habitantes" tiene que aparecer antes de la primera tasa |
| De lo general a lo particular | Propuesta | El orden de las partes: el país, después las jurisdicciones, una provincia, un grupo |
| Cada parte abre la siguiente (lazo abierto) | Propuesta | La última frase de cada parte deja algo sin contestar, sin pregunta nueva ("Pero no bajó igual en todas las jurisdicciones.") |
| El texto en pantalla del comienzo | Propuesta | Dos renglones como mucho, cortados donde se corta la frase al leerla, y a la vista al menos 3 s (Kallaway, informe v8). Los signos de la pregunta se quedan |
| La prueba, entre los 5 y los 10 s | Propuesta | Lo que sigue al gancho confirma lo que prometió, y la fuente oficial con su año ya está a la vista (la "zona de enganche" de Kallaway, informe v8) |

Si existe el video exportado, medirlo desde `video/`:

```
python scripts/medir-atencion.py <tema> <ruta del mp4>
```

Comparar con la versión anterior del mismo video, no con cifras de afuera: los números de ese programa no tienen una referencia externa.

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

Una tabla con cuatro columnas:

| Control | Estado (regla, en prueba, propuesta) | Qué pasa en el guion | Qué cambiar |
|---|---|---|---|

Debajo, las frases reescritas, si hacen falta, como cambios al programa `scripts/guion-voz-<tema>.mjs` y nunca al `.md`, que el programa vuelve a escribir. Las cifras de una frase nueva salen de los datos con `textos.ts` o con las funciones del programa, nunca escritas a mano.

## Lo que no se hace

- **No grabar la voz:** gasta créditos de ElevenLabs. Se graba solo con el sí del autor.
- **No cambiar `REGLAS.md` ni `BITACORA.md`.** Una propuesta pasa a regla solo cuando el autor la elige. Si hay varias, preguntarlas juntas, con opciones.
- **No sumar recursos que chocan con decisiones del autor** y que el informe v8 no recomienda: "comentá la palabra y te mando...", promesas con superlativo y "lo que está en juego" dicho en voz alta (`ATENCION.md`, punto 9).
