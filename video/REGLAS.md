# Reglas de los videos de Datina

Lo que vale hoy. De dónde sale cada regla: `BITACORA.md`. Cómo se escribe en código: `estilo/05-remotion.md`. Columna N40: si Natalidad40 la cumple (sí, no, no aplica, o sin revisar cuando no se comprobó). † = la cumple solo una pieza que ningún video usa.

## Contenido
| Regla | Lo cumple | N40 |
|---|---|---|
| El título es una pregunta concreta y neutra, sin cifras ni años. En los reels cortos de una sola tesis puede ser una afirmación con su cifra (el autor dijo que sí el 16/12/2026, con los tres reels del PBI) | a mano | sí |
| Cada cifra dice qué mide, unidad, año y población, con fuente y año a la vista | `Fuente` (`piezas.tsx`), `cajaFuente()` | sí |
| Ninguna cifra escrita a mano: salen de las tablas del sitio, con el dato más reciente | `scripts/preparar-*.mjs` | sí |
| Cifras con el formato del sitio ("10%", "−46,8%", "413.135") | `src/estilo/textos.ts` | sí |
| La voz manda: un programa escribe el texto con los datos y frena si ya no es cierto, y cada escena entra con su palabra | `scripts/guion-voz-*.mjs`, `cue()` | sí |
| Sin punto y coma, "e" delante del sonido de la i, tono neutro y correlación no es causalidad | a mano | sí |
| El sello no repite la cifra del titular | a mano | no (escenas 2 y 4) |
| La voz y la pantalla dicen lo mismo con las mismas palabras ("lo que vendemos y lo que compramos" en los dos, no "lo que va y lo que viene" en la voz), y la cifra que el video quiere destacar también se dice en voz. Pedido del autor del 20/12/2026: "si no parece que dice dos cosas" | a mano | no aplica |
| Una metáfora visual por video, salvo repetición a propósito | a mano | sí |
| Suicidio no entra en los videos | a mano | no aplica |
| El guion dice por qué le importa a quien mira en los primeros 3 s y le habla de vos todo el video, según lo que sostiene cada dato (nunca "lo pagás vos") | `scripts/guion-voz-*.mjs` | no |
| Variedad de palabras en la voz: cada familia ("año" y "años", "nacen" y "nacimientos") como mucho 2 veces en todo el texto, la del tema del video 3, y ninguna en dos frases seguidas. Cuentan la pregunta del título y el cierre. Las cifras ("777 mil") no cuentan. Primero se saca la palabra que sobra y después se busca otra, sin sinónimos técnicos. Pedido del autor del 16/12/2026 | `scripts/variedad.mjs` (lo llama cada programa de guion nuevo, y `node scripts/variedad.mjs <tema>` revisa una voz escrita) | no (los guiones anteriores al 16/12/2026 no lo cumplen y no se regraban) |
| Una sola pregunta al comienzo (o todas anunciadas al inicio) y después un hilo sin cortes: el video contesta en voz alta la pregunta de su título y cierra con "Entonces" y un llamado a Datina | `scripts/guion-voz-petroleo-preguntas.mjs` | no |

## Identidad
| Regla | Lo cumple | N40 |
|---|---|---|
| Tipografías y texturas de la familia de referencia, colores solo de la tabla de abajo y con su alcance | `DATINA` (`datina.tsx`) | no (naranja fuera de las figuras, ver Abierto) |
| Fondo de papel claro, solo modo claro | `Papel` (`papel.tsx`) | sí |
| Firma con el sol en movimiento arriba a la derecha todo el video | `FirmaDatina` | sí |
| DATINA con la letra angosta del sitio ("wdth" 25, "opsz" 144) | `LogoDatina` | sí |
| Cierre solo con Datina y el sol, a velocidad 1,5 en los videos de 40 s | `CierreSol` | sí |
| Sin créditos en el video: lo que una licencia obliga a nombrar va en la descripción de la publicación | `guiones/<tema>-descripcion.md` | sí |
| La descripción de la publicación lleva la pregunta en la primera línea, el texto entero de la voz, la pregunta para los comentarios y, al final, los créditos (15/12/2026) | habilidad `descripcion-reel` | no aplica |
| Videos de otros datos: nombres y rótulos a 0,04 L y notas a 0,035 L (letra B) | `LETRAS` (`otros-datos/letra.tsx`) | no aplica |
| Videos de otros datos: la fuente abajo del todo, a 0,025 L, con el organismo y el año entre paréntesis, cuando no tapa una foto ni un dato. La entera, en la descripción | `FuenteAbajo` (`otros-datos/fuente.tsx`) | no aplica |
| Videos de otros datos: los renglones de cada texto, parejos | `ConLetra` (`textWrap: "balance"`) | no aplica |

| Color | Hex | Alcance |
|---|---|---|
| Celeste, celeste fuerte y sol del sitio | #74acdf, #2c74b5, #f6b40e | acento de cualquier escena |
| Naranja | #f0861a | solo figuras de personas |
| Violeta | #7a4fa0 | solo la OCDE |
| Rojo | #c8102e | solo el gorro del logo y las guías de zonas. Excepción del 16/12/2026, por pedido del autor ("una montaña rusa roja"): la línea de la inflación de `InflacionCeros` y, desde esa tarde, la de `InflacionReelCeros` (el autor la eligió roja otra vez, en lugar de celeste). Segunda excepción, del mismo día y también por pedido del autor, que quiso a Perú en un rojo intenso: la línea de Perú de `InflacionReelVecinos`. Desde que esos dos reels van sobre fondo negro (16/12/2026, a la noche), el rojo de sus líneas es uno aclarado, #ff3b4e, porque el de la guía se hunde en el negro |

Agregados por mí, sin decisión del autor (están definidos en `datina.tsx` y `sol.tsx` y salen del sitio): celeste suave #dcebf8, sol fuerte #b27a00, borde del sol #85340a, rojo oscuro #8a1422, tinta #18212b y los neutros del papel, y en `InflacionCeros`, el brillo del riel #ff8a96 y el gris de los años de menos de 10% #8f8777.

A corregir en la fase 6 (no son del sitio): #62a3c9 y #75b3d5 en `PruebaGraficoPapel` (`prueba-d/GraficoPapel.tsx`), #5c98cf en `SalariosPapel` y `salarios/historia/ActosPapel.tsx`, #dc9f05 en `SalariosPapel`. En `papel.tsx`, #62a3c9 aparece solo en un comentario. El índigo de los mapas de Salarios está en "Abierto".

## Movimiento
| Regla | Lo cumple | N40 |
|---|---|---|
| Todo a 12 poses por segundo (la familia B a 24 y la F continua) | `enPoses` (`reloj.ts`) | sí |
| Azar siempre con semilla, nunca `Math.random` | `random()` de Remotion | sí |
| Entradas con dos propiedades o más y nunca lineales, salvo lo que `02-movimiento.md` mide como lineal | a mano | sin revisar |
| Salidas más rápidas que las entradas | a mano | sin revisar |
| Escalonado de 8 a 18 cuadros en grupos de hasta 6, y los valores de `02-movimiento.md` en grupos grandes | a mano | sin revisar |
| Acercamiento lento en la espera y al menos una escena quieta | `CamaraEditorial` | sí (solo la portada, ver Abierto) |
| **En prueba (15/12/2026, Natalidad):** un cambio visible por frase dentro del mismo tema, y ningún tramo de más de 5 o 6 s sin un cambio grande. El umbral es nuestro, sin estudios que lo respalden. Si el autor lo aprueba, reemplaza la espera casi quieta de cada escena | `scripts/medir-atencion.py` | no |
| En el cuadro 15 algo ocupa la mitad de abajo | a mano | no |
| Cada rótulo se ve entero 1,2 s antes de su corte | hoja de contacto | no ("CADA VEZ MENOS", aceptado por el autor) |
| Texturas y trazos que hierven cambian cada 3 cuadros | `TexturaPapelViva` †, `TrazoMarcador` † | no aplica |
| El marcador en sol va detrás del texto en tinta, nunca el sol como color de letra | `TrazoMarcador` †, `Marcado` (`piezas.tsx`) | sí |

## Sonido
| Regla | Lo cumple | N40 |
|---|---|---|
| Voz de ElevenLabs con los tiempos de cada palabra de la misma API | `voz-elevenlabs.mjs` | sí |
| Voz a −14 LUFS sin cambiar su duración | `editar-voz.mjs` | sí |
| Efectos fabricados, nunca bajados | `sintetizar-efectos.mjs` | sí |
| Música opcional, solo dominio público, CC0 o CC BY, con su origen anotado y baja bajo la voz | `musicas.ts`, `ORIGEN.md`, `musica-curva.ts` | sí |
| La frase final del Himno en el cierre | `HIMNO` (en el video) | sí |
| Subtítulos apagados de entrada | `subtitulos.tsx` | sí |
| Mezcla final a −14 LUFS y −1,5 dB de pico | `masterizar.mjs` | sí (`out/edades/natalidad-edades-master.mp4`) |

## Zonas
| Regla | Lo cumple | N40 |
|---|---|---|
| En vertical, nada importante en las franjas que tapan las redes | `zonas.tsx`, hoja con guías | no |
| Firma y fuente dentro de la zona segura en los videos nuevos | opción `zonaSegura` | no (apagada) |
| La fuente encima de la línea de abajo de la zona | `cajaFuente()` | sí |

## Imágenes
| Regla | Lo cumple | N40 |
|---|---|---|
| Imágenes de archivo como opción, solo dominio público, CC0 o CC BY, de los bancos de `06-imagenes.md` | `licencias.ts` †, `RecorteArchivo` † | no aplica |
| Nunca material de los videos de referencia | a mano | no aplica |

## Exportación
| Regla | Lo cumple | N40 |
|---|---|---|
| Antes del video final, hoja de contacto con y sin guías, mirada | `npm run inspeccionar` | sí |
| `npm run lint` sin errores | eslint y tsc | sí |
| Video final en H.264, con `--image-format=png` | `05-remotion.md` | sin revisar (no quedó el comando de la exportación) |
| La clave (`.env`) y las voces (`public/voz/`) no se suben | `.gitignore` | sí |

## Piezas que ningún video usa
`TexturaPapelViva` (`papel.tsx`), `HojaQueEntra` (`transiciones.tsx`), `TrazoMarcador` (`trazos.tsx`, solo en `PruebaPiezasV2`), `RecorteArchivo` con `licencias.ts` (`archivo.tsx`, registro vacío) y `SateliteAnimado` (`src/videos/lugares/piezas.tsx`, solo en su prueba). `MapaGrisAnimado` lo usan `NatalidadProvincias` y `NatalidadCompleto` desde el 12 de diciembre de 2026.

## Para confirmar
Reemplazos que la bitácora no declara. Se toma el más reciente como vigente:
- **Voz:** Claudio Antoci de ElevenLabs, sin Whisper (reemplaza la voz del autor con Whisper, "Video con voz", puntos 3 y 4).
- **Transiciones:** zoom, viaje y papel partido (reemplazan la hoja que entra desde la derecha, punto 11).
- **Cierre sin créditos:** lo que una licencia obliga a nombrar va en la descripción (reemplaza "queda solo el del himno", punto 14).
- **Escena 5 de Natalidad40:** barras por edad (reemplaza a los chicos, "Motor Vox v2", punto 5).

## Abierto
- **El naranja fuera de las figuras:** Natalidad40 lo usa también en la cifra de 2024 del contador (`#a85300`, el mismo tono oscuro para que se lea) y en las barras de las madres más jóvenes de la escena 5. Ampliar el alcance a "personas y lo que las cuenta", o dejarlo solo en las figuras.
- **El índigo de `SalariosMapa` y `ActoMapa`** frente a "negro y azul marino no": dejarlo como excepción de la familia E, o pasarlo a papel claro.
- **Imágenes generadas:** prohibidas ("Video con voz", punto 1) o solo para objetos genéricos (decisión 3 del 1 de diciembre y `06-imagenes.md`).
- **Zonas:** 180, 320, 60 y 130 (las de `zonas.tsx`) o 250, 480, 100 y 170 (las que eligió el autor para la zona segura).
- **"Al menos una escena quieta":** la fase 0 dijo que Natalidad40 no la cumplía, pero la escena 1 va quieta. Darla por cumplida así, o pedir además una escena quieta con contenido que no sea la portada.
