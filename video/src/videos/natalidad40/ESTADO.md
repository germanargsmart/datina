# Natalidad40: estado

Cómo está el video el 12 de diciembre de 2026, en el commit 4ce0da92, con el cambio del 13 de diciembre: sin "madre" (pedido del autor), la voz dice "más cuanto más baja la edad" y se volvió a leer entera, y la pantalla dice "según la edad al tener un hijo". La duración y los cuadros de abajo son los de esa voz. Las medidas salen de la composición (`npx remotion compositions` y `npm run inspeccionar -- Natalidad40 --con-guias`), no de lo que dicen los documentos.

## Medidas
- **Duración:** 1480 cuadros a 30 por segundo, 49,33 s, en vertical (1080 x 1920).
- **De dónde sale:** de la voz (45,16 s) más la frase final del Himno, que entra 3 s antes de que termine la voz y dura 7,14 s. `DURACION_OBJETIVO` (40 s) queda como mínimo, y como la voz y el Himno pasan de 40 s, no cambia nada.
- **Última exportación:** `out/natalidad-40s-claudio.mp4` y su versión masterizada `natalidad-40s-claudio-master.mp4` (−14 LUFS, sin huecos de silencio), del 13 de diciembre de 2026, con `--image-format=png`.

## Voz
- Claudio Antoci, de ElevenLabs (eleven_v4, velocidad 1,12), con los tiempos de cada palabra de la misma API y sin Whisper.
- La voz que se usa es `public/voz/natalidad-40s-claudio-editada.wav`, a −14 LUFS y con volumen 0,56 en la mezcla.
- Lee el guion B (`guiones/natalidad-40s-voz.md`, 114 palabras), que escribe `scripts/guion-voz-natalidad.mjs` con los datos de 2024.

## Música y sonido
- **Música:** "Tango de Manzana", de Kevin MacLeod (`tangoDeManzana` en `musicas.ts`), baja bajo la voz con `musica-curva.ts`. Se apaga antes del Himno.
- **Himno:** la frase final (`sonidos/himno-frase-final.wav`), sobre el cierre.
- **Efectos:** papel, tecla, sello, lápiz, tick y whoosh, fabricados con `sintetizar-efectos.mjs`.
- **Créditos:** no van en el video. Están en `guiones/natalidad-40s-descripcion.md`.
- **Subtítulos:** apagados.

## Escenas
Cuadro en el que empieza cada una, con la palabra de la voz que la hace entrar.

| # | Desde | Entra con | Qué muestra | Cámara | Cómo pasa a la siguiente |
|---|---|---|---|---|---|
| 1 | 0 | el comienzo | "¿Cuántos chicos nacen por año?" y un contador con los nacimientos registrados de cada año, de 2014 (777.012) a 2024 (413.135). Sello "CADA VEZ MENOS" | quieta | viaje: el contador va a su lugar (14 cuadros) |
| 2 | 122 | "En 2014" | "En 10 años, los nacimientos bajaron 46,8%", con chicos naranjas (cada uno, 10.000 nacimientos) que se apagan. Sello −46,8% | acerca 3% | zoom (12 cuadros) |
| 3 | 436 | "Contando" | "La natalidad bajó en las 24 jurisdicciones": mapa en grises de 2024, con Tierra del Fuego en color y su ficha (20,5 y 6,9 cada 1.000 habitantes). Sello −66,3% | acerca 3% | zoom (12 cuadros) |
| 4 | 689 | "38" | "En los 38 países de la OCDE, la baja fue de 15,7%": líneas con índice 100, la Argentina en celeste fuerte y la OCDE en violeta. Sello −15,7% | acerca 3% | papel partido (14 cuadros) |
| 5 | 864 | "edades" | "¿A qué edad se tienen hijos hoy?": barras por edad al tener un hijo, de 2014 a 2024, con el grupo de más nacimientos de cada año marcado | acerca 3% | el sol del cierre la tapa |
| Cierre | 1291 | "argentinas" | Datina con el Sol de Mayo (`CierreSol`, a velocidad 1,5) | — | — |

## Pendiente
- **Cuadro 15:** se ve el contador, pero la mitad de abajo está vacía. No cumple la regla de que algo ocupe la mitad de abajo, que sirve para la vista previa de las redes.
- **`zonaSegura` apagada:** la firma y la fuente van donde iban antes, no dentro de la zona segura. La versión con zona segura (rama `claude/natalidad40-zona-segura-f7761c`) no le gustó al autor. Las medidas de las zonas siguen abiertas (`REGLAS.md`, "Abierto").
- **La escena quieta:** en el código, la escena 1 va quieta (`modo: "quieta"`) y las otras cuatro se acercan un 3%. La fase 0 dijo que no había ninguna quieta, y eso estaba mal. Queda por decidir si la portada cuenta como la escena quieta que pide la regla (`REGLAS.md`, "Abierto").
- **El sello repite el titular:** en las escenas 2 (46,8%) y 4 (15,7%).
- **"CADA VEZ MENOS"** se ve menos de 1,2 s antes del corte. El autor lo aceptó.
- **Licencia de la música:** `musicas.ts` dice "CC BY 3.0" y el texto para la descripción dice "Attribution 4.0". Hay que confirmar cuál es antes de publicar.
- **Exportar otra vez** con `--image-format=png` si la de `out/edades/` salió en JPEG, y masterizarla con `masterizar.mjs`.
- **El naranja** se usa también en la cifra de 2024 y en la barra de las más jóvenes, no solo en los chicos (`REGLAS.md`, "Abierto").
