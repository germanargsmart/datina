# Relevamiento de Pac-Man para el reel de los impuestos

29 de diciembre de 2026. Lo hizo un agente de investigación para el guion "El Pacman impositivo". Las cuentas de impuestos que aparecen acá son las del guion original: las controladas están en `video/guiones/impuestos-laberinto-propuesta.md`.

**Lo que cambia la decisión:** el laberinto y los puntos parecen lo menos riesgoso. El riesgo está en el comilón amarillo, los fantasmas, el nombre y los sonidos. Eso choca con "temática total".

Marcas: **[C]** leído en la página. **[S]** visto solo en resúmenes de buscador. **[NC]** no comprobado.

## 1. Ficha del arcade
Fuente [C] salvo aviso: Pac-Man Dossier, https://pacman.holenet.info/
- **Pantalla:** 224 x 288, vertical, 28 x 36 casillas de 8 px, 60,606 Hz. Es 7:9, menos alta que 9:16: a 1080 de ancho ocupa unos 1389 px de alto y quedan 531 para título y marcador (cuenta mía).
- **Puntos:** 240 de 10 y 4 energizers de 50, 2.600 por nivel. **Fantasmas:** 200, 400, 800 y 1.600.
- **Frutas:** cereza 100, frutilla 300, durazno 500, manzana 700, uvas 1.000, Galaxian 2.000, campana 3.000, llave 5.000. Salen a los 70 y 170 puntos comidos y duran de 9 a 10 s.
- **Velocidad:** 100% = 75,76 px/s. Nivel 1: Pac-Man 80% (cerca de 1 px por cuadro), 71% comiendo, fantasmas 75%, en el túnel 40%, asustados 50%. Pac-Man frena 1 cuadro por punto y 3 por energizer.
- **Asustados, nivel 1:** 6 s y 5 parpadeos.
- **Dispersión y persecución, nivel 1:** 7/20, 7/20, 5/20, 5 s y persecución sin fin.
- **Fantasmas en persecución:**

| Nombre | Rasgo japonés | Objetivo |
|---|---|---|
| Blinky, rojo | Perseguidor | La casilla de Pac-Man |
| Pinky, rosa | Emboscador | 4 casillas adelante |
| Inky, celeste | Caprichoso | 2 adelante, duplicando el vector desde Blinky |
| Clyde, naranja | Se hace el tonto | Persigue a 8 casillas o más. Más cerca, se va a su esquina |

  Traducción de los rasgos: https://en.wikipedia.org/wiki/Ghosts_(Pac-Man)
- **Nivel 256:** media pantalla rota, 114 puntos a la izquierda y 9 a la derecha. **Puntaje perfecto:** 3.333.360.
- **Colores [C, pero de una recreación, no de la ROM]:** Pac-Man #FFFF00, Blinky #FF0000, Pinky #FFB8FF, Inky #00FFFF, Clyde #FFB851 (https://raw.githubusercontent.com/masonicGIT/pacman/master/src/actors.js). Pared #2121FF, puntos #FFB8AE, fondo #000 (https://raw.githubusercontent.com/masonicGIT/pacman/master/src/maps.js). Asustado #2121FF con cara #FF0, y en el parpadeo #FFF con cara #F00 (https://raw.githubusercontent.com/masonicGIT/pacman/master/src/sprites.js).
- **Boca [C, otra recreación]:** ciclo de 4 fases, una cada 2 cuadros. El energizer cambia cada 8 cuadros. Textos: HIGH SCORE, PLAYER ONE, READY!, GAME OVER, CREDIT 0, CHARACTER / NICKNAME (https://raw.githubusercontent.com/floooh/pacman.c/main/pacman.c).
- **[S]:** intermedios tras las rondas 2, 5, 9, 13 y 17 (Pac-Man gigante, sábana rota, sábana cosida). Vida extra a los 10.000.
- **[NC]:** "1UP" e "INSERT COIN" no aparecieron en lo que abrí.

## 2. Historia
- Toru Iwatani, de Namco. El 22 de mayo de 1980 fue la prueba en Shibuya y la salida nacional en Japón fue en julio. "Puck Man" pasó a "Pac-Man" por temor a que cambiaran la P por una F [C]: https://en.wikipedia.org/wiki/Pac-Man
- El nombre viene de "paku paku", el ruido de comer [C]: https://www.lanacion.com.ar/tecnologia/pac-man-o-el-apetito-por-la-diversion-nid1112105/
- La pizza: Iwatani la dio por "mitad cierta" en 1986 y la sostuvo en 2020 [S]. Mejor no afirmarla.
- **Nombre en la Argentina [NC]:** no encontré fuente.

## 3. Derechos (orientativo, no es asesoramiento)
**Bastante firme**
- Dueño: Bandai Namco Entertainment, con registros de la marca PAC-MAN en EE.UU. [S] y Canadá [S]: https://ised-isde.canada.ca/cipo/trademark-search/1014978
- **K.C. Munchkin (EE.UU., 1982) [C]:** laberinto, tabla de puntaje, puntos y túnel son recursos comunes, protegidos solo contra copia casi idéntica. El comilón y los fantasmas sí están protegidos. Philips perdió **aunque había cambiado el laberinto y los puntos**. https://law.resource.org/pub/us/case/reporter/F2/672/672.F2d.607.81-2920.html En la Argentina solo orienta.
- **Ley 11.723 [C]:** el art. 25 habla de quien parodia *con autorización del autor*. El art. 10 permite citar con fines didácticos o científicos y solo lo indispensable. No vi una excepción general de parodia. https://www.argentina.gob.ar/normativa/nacional/ley-11723-1933-42755/texto
- **Ley de marcas 22.362 [C]:** la exclusividad nace del registro. https://www.argentina.gob.ar/normativa/nacional/ley-22362-18803/texto

**Política de fans, en japonés [C]:** solo personas (no empresas), sin fin de lucro, con aviso de que es contenido de fans, sin sugerir patrocinio y sin fin de promover ideas políticas. https://pacman.com/jp/policy/fanmade.php No usaría esto como permiso: es un video sobre impuestos y no hallé versión global. La de partidas grabadas también excluye lo político [C]: https://automaton-media.com/articles/newsjp/20210521-162192/

**Retiros:** un Pac-Man estudiantil en Scratch, 2010 [C]: https://www.pocketgamer.com/pac-man/namco-shuts-down-student-pac-man-project. No encontré un caso de un video informativo dado de baja, y eso no prueba que no los haya.

**[NC]:**
- Registro en la Argentina: el buscador del INPI no se pudo consultar con mis herramientas. Se hace a mano, "PAC-MAN", solo vigentes: https://portaltramites.inpi.gob.ar/marcasconsultas/busqueda
- Marcas de diseño de los fantasmas y del sonido.
- Fallos argentinos sobre parodia de un videojuego.

**Escala de riesgo (criterio mío)**
1. **Prudente:** laberinto propio, puntos, letra pixelada, marcador y un comilón propio (por ejemplo, una moneda o un billete con boca). Sin fantasmas con ojos y flecos, sin el nombre, con sonidos nuevos.
2. **Medio:** círculo amarillo con boca y colores del arcade, sin fantasmas ni nombre. Sigue siendo reconocible.
3. **Alto:** personaje, fantasmas, laberinto exacto, sonidos originales y "Pac-Man" en título o portada.

Hacer los dibujos por código no cambia el riesgo: lo protegido es la expresión, no el archivo.

## 4. Material libre
**Letras, todas OFL con latín extendido [C]:**
- Press Start 2P: https://raw.githubusercontent.com/google/fonts/main/ofl/pressstart2p/METADATA.pb
- Pixelify Sans: https://raw.githubusercontent.com/google/fonts/main/ofl/pixelifysans/METADATA.pb
- VT323: https://raw.githubusercontent.com/google/fonts/main/ofl/vt323/METADATA.pb
- Silkscreen: https://raw.githubusercontent.com/google/fonts/main/ofl/silkscreen/METADATA.pb

Ñ, tildes, ¿ y $: probables, no los vi dibujados. Probar "¿Año? $100".

**Sonido y música [S]** (varias páginas me rechazaron: confirmar la licencia al bajar):
- 512 efectos de 8 bits, SubspaceAudio, CC0: https://opengameart.org/content/512-sound-effects-8-bit-style
- "8 bit battle loop", CC0: https://opengameart.org/content/8-bit-battle-loop
- Sonido de "recolectar", CC0: https://freesound.org/s/450614
- Kenney Digital Audio, CC0 según terceros: https://kenney.nl/assets/digital-audio

**Código, solo como referencia técnica [C]:**
- floooh/pacman.c: MIT, pero incluye gráficos y sonidos volcados de la ROM. La licencia del código no libera eso. https://github.com/floooh/pacman.c
- masonicGIT/pacman: GPL-3, con audios que incluyen una carpeta "original". Copiar su código arrastra la GPL. https://github.com/masonicGIT/pacman

## 5. Referencias
**En la Argentina, la metáfora ya se usa, pero no la encontré para impuestos:**
- Deuda, 2020: "estrategia Pac-Man" de canjes parciales. https://www.lanacion.com.ar/economia/deuda-definiciones-del-hombre-revelo-estrategia-pac-man-nid2392917/
- Cepo, 2023: Patricia Bullrich, "el cepo es un pac-man". https://noroestesantafesino.com.ar/nota/21026/los-precandidatos-presidenciales-pasaron-por-la-rural-y-expusieron-sus-propuestas-al-campo-
- La Libertad Avanza y el PRO, 2025: https://www.memo.com.ar/poder/eleccion-bonaerense-cristina-milei-kicillof-pro/
- Inflación y tarifas, 2026: https://www.nuevodiariosanjuan.com.ar/19496-2/

La usan sectores distintos, siempre como algo que devora. No hallé "el Pacman impositivo" ni "el Estado Pac-Man", pero mis búsquedas no cubren bien Instagram, TikTok ni X: conviene mirarlo ahí a mano.

**Afuera [S]:**
- Torta "porcentaje del gráfico que se parece a Pac-Man", 2006, un chiste muy repetido: https://boingboing.net/2006/11/02/hilarious-piechartvi.html
- Video de campaña de Dewhurst contra Ted Cruz, Texas: un Cruz comilón se traga aportes de los PAC. https://blog.chron.com/texaspolitics/?p=10537

No encontré ningún reel ni campaña que cuente impuestos con Pac-Man.

## 6. Diez ideas donde el juego es el dato
**Aviso de cuentas:** 23 + 28 + 35 + 13 da 99. Con decimales (23,1 + 28,3 + 35,3 + 13,3) da 100. Las cifras son las del guion: no las controlé.

| Idea | Dato | Riesgo |
|---|---|---|
| 1. 100 puntos = $100, cada uno del color de su destino | El reparto | Con enteros sobra un punto y tres destinos empatan para recibirlo: aclararlo |
| 2. Cuatro marcadores que suben | $28,3, $23,1, $35,3 y $13,3 | "Puntaje" suena a que alguien gana |
| 3. Cuatro zonas con puntos proporcionales | Tamaño de cada parte | El área engaña si varía la densidad |
| 4. Un solo camino en cuatro tramos | Orden y largo del reparto | El primero parece prioritario |
| 5. 365 puntos, se comen 172 a 182 | Días de trabajo para impuestos | No es calendario literal, es una familia tipo |
| 6. La boca abierta como torta | Una parte de cada $100 | Es el chiste gastado y solo muestra una proporción |
| 7. Cuatro salidas de túnel | Los cuatro destinos | El túnel del juego vuelve al laberinto: sugiere que la plata regresa |
| 8. 10 puntos grandes contra 140 chicos | 10 tributos juntan el 94%, de 150 | Confundir cantidad con recaudación |
| 9. Cuatro niveles, uno por destino | Un dato por pantalla | Parece dificultad creciente y se pierde la comparación |
| 10. HIGH SCORE como tabla ordenada | Ranking de destinos | Provincias y CABA son 24 juntas, no un ente |

**Quién es quién:** si el Estado es el comilón o los fantasmas, el video ya opina, y eso choca con el tono neutro de Datina. Más neutro: que el comilón sea el recorrido de los $100 y los destinos sean lugares.

**Mi recomendación:** 1 + 2 (puntos por destino y marcador con decimales), con la 5 solo si entra el dato de los días. Estética en el nivel "prudente", o entre prudente y medio si el autor acepta el riesgo. "Temática total" con personaje y fantasmas originales es nivel alto: decisión suya, idealmente con un abogado.

## 7. Qué se probó después

- **Press Start 2P** tiene ñ, tildes, ¿ y $, pero las mayúsculas con acento salen con el alto de una minúscula. En `video/src/videos/impuestos-laberinto/maqueta.tsx` el acento se dibuja aparte.
- **El recorrido:** el laberinto de las maquetas es propio. Un solo camino pasa una vez por cada uno de los 100 puntos, así que lo comido es siempre el dato exacto.
- **El comilón representa a los tributos**, no al Estado ni a un gobierno, y no lleva ningún nombre escrito encima.
- **Los sonidos** se fabrican, como en los demás videos: los de la sección 4 quedan solo como referencia.
