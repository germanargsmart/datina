# Familia F: años tipográficos

**Referencia:** v2 (5,8 s). Es una grabación de pantalla de un sitio con desplazamiento, no una pieza de video pura. Informe: `../fuentes/informe-v2-anios-tipograficos.md`.

**Qué es:** un contador de años gigante y centrado sobre papel liso, en el que **cada año aparece en una tipografía de su época** y cada cifra rueda como un odómetro. Se abre con un iris de anillos de color y sigue con un desplazamiento continuo de página. Sensación de "viaje en el tiempo" que se acelera.

**Esta familia es continua, no va a saltos.** Exportar a 60 cuadros por segundo. Los tiempos se dan en segundos.

## Paleta

| Papel | Hex |
|---|---|
| Papel | #e0ddd2 (punto medio entre #e3ddd1 y #dedfd3, medidos) |
| Tinta de los años | #2f2d29 |
| Tinta del subtítulo | #3d3e31 |
| Iris: anillo exterior | #a08282 (malva) |
| Iris: anillo interior | #c0adab (rosa claro) |
| Iris: centro | #e1dbce (el papel) |
| Punto central | #221914 |
| Capítulo 2: aro, centro y fondo | #9c8389, #baafb2, #c5acb2 |
| Marco de foto | #dad1c2 |

Sin grano ni viñeta.

## Las tipografías de cada época

Todas a la misma altura de cifra (unos 0,195 H, cuerpo de unos 0,28 H) y en la misma ventana. Alternativas abiertas, por parecido:

| Año del original | Estilo | Alternativa abierta |
|---|---|---|
| 1905 | Didona "fat face", contraste extremo, terminales en gota | **Abril Fatface** (o Playfair Display 900) |
| 1957 | Grotesca muy expandida y negra | **Archivo** variable (ancho 125, peso 900) o Unbounded 900 |
| 1965 | "Burbuja" psicodélica, formas infladas | **Modak** o Bagel Fat One |
| 1974 | Serif pesada con remates en cuña | **Ultra** o Alfa Slab One |
| 1980 | Pincel seco en cursiva | **Kaushan Script** o Permanent Marker (mejor dibujar cada cifra en SVG) |
| 1992 | Sans geométrica negra | **Jost** 800 o League Spartan 800 |
| 2008 | Sans humanista negra | **Fira Sans** 700 |
| 2021 | Grotesca contemporánea | **Space Grotesk** 700 o Bricolage Grotesque 800 |

Las de 1965, 1974 y 1980 son las más lejanas a sus alternativas.

## Composición

- **Eje central absoluto:** iris, punto, logo, año y subtítulo centrados en x = 0,5 W.
- **Año:** banda de 0,367 a 0,623 H (centro en 0,495 H). Ocupa de 0,43 a 0,51 W de ancho.
- **Arriba del año:** una marca chica (0,28 a 0,34 H). **Abajo:** el subtítulo (0,645 a 0,71 H).
- **Esquinas:** arriba a la izquierda un ícono y un enlace en monoespaciada chica (0,016 H), abajo a la derecha el rango de años en la didona (0,03 H). Márgenes de 0,014 H.
- **Subtítulo:** monoespaciada (**IBM Plex Mono**) de 0,028 H, interlínea 1,45, centrado, con nombres y año en 600.

## El rodillo de cifras

- **Estructura:** una ventana por cifra (4), con `overflow: hidden`, de 0,257 H de alto. Dentro, una tira con dos cifras apiladas, cada una centrada en una celda del alto de la ventana.
- **Hacia adelante en el tiempo:** la cifra nueva va debajo y la tira sube una ventana (la vieja sale por arriba). **Hacia atrás:** al revés.
- **Ruedan las cuatro cifras aunque el dígito no cambie**, porque cambia la tipografía. La cifra vieja conserva la letra del año viejo y la nueva usa la del nuevo.
- **Escalonado:** cada cifra arranca un poco después que la anterior: 0,06 s al principio, 0,02 s al final.
- **Duración por cifra:** de 0,12 s en el primer cambio a 0,08 s en el último. La vuelta atrás, 0,14 s.
- **Curva:** `Easing.bezier(0.65, 0, 0.35, 1)`. La primera entrada, `Easing.bezier(0.16, 1, 0.3, 1)`.
- **Intervalo entre años:** se acelera. Medido: 0,30, 0,28, 0,26, 0,16, 0,16, 0,14 s, y 0,18 s para la vuelta. Regla: duración de cifra + 3 × escalonado = intervalo.
- **Ancho:** cada tipografía tiene otro ancho. Animar el ancho de cada ventana para que el número quede centrado.

Las "capas grises" que se ven en el original durante el rodillo son un defecto de la grabación (mezcla de cuadros), no diseño. No copiarlas.

## Línea de tiempo

| Segundos | Qué pasa |
|---|---|
| 0 a 0,32 | Iris de anillos (T13) |
| 0,06 a 0,36 | Entra el primer año, cifra por cifra desde abajo |
| 0,38 a 1,84 | Siete cambios de año, cada vez más rápidos |
| 1,86 a 2,18 | Vuelta al primer año, rodando al revés y más lenta |
| 2,06 a 2,20 | Subtítulo, línea por línea desde su máscara (0,08 s por línea, desfase 0,08 s) |
| 2,20 a 2,34 | Única pausa |
| 2,36 en adelante | Desplazamiento continuo de página (T14) hacia lo siguiente |

## Qué necesita imagen

Nada para el contador. Las fotos y siluetas del desplazamiento posterior, sí.

## Errores a evitar

- Animarlo a 12 poses: esta familia es fluida.
- Usar una sola tipografía: el cambio de letra es la idea.
- Hacer rodar solo las cifras que cambian.
