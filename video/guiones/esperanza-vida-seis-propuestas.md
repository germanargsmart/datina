# Seis propuestas de imagen para el reel de la esperanza de vida

27 de diciembre de 2026. Cuadros fijos, rechazadas ese mismo día ("no me gusta ninguna"). Cada una tiene otra materia y otra forma de llevar el dato. Las láminas están en `out/esperanza-vida/propuestas/`.

## La idea común

El dato es la materia, no un adorno encima. Si se saca el objeto, se pierde la cifra. Un solo material por video, pocos colores, un solo gesto que se repite y se corta antes en Chaco. Nada de mapas en relieve, personas como marca, íconos ni brillos.

## Las seis

| | Qué lleva el dato | Los años (79 y 72) | La cobertura (84 y 48 de cada 100) | Cómo se mueve | Riesgo |
|---|---|---|---|---|---|
| 1. Anillos | El radio del tronco, un anillo por año | Medio tronco de cada lugar, y los 7 anillos claros que en Chaco no están | La corteza cubre esa parte del borde | Los anillos salen del centro, parejos. Al llegar a 72, la mitad de Chaco se detiene y la otra sigue | El que menos cambia de una escena a la otra |
| 2. Dominó | Cuántas fichas hay para caer | Filas de diez. En Chaco quedan 7 lugares vacíos | Cien lugares, con ficha los que tienen cobertura | Una caída sola, con su sonido. En Chaco se termina antes y queda el silencio | El fondo rojo y las fichas que caen pueden sentirse fuertes |
| 3. Tejido | Cuántas vueltas tiene la lana | Dos tejidos que cuelgan de la aguja, una vuelta por año | Una manta: lo que falta son hilos sueltos | Se teje vuelta por vuelta. En la cobertura, el tejido se detiene y los hilos quedan moviéndose | La guarda es un motivo inventado, no el de un pueblo en particular |
| 4. Letra | El alto del número | El 79 y el 72 crecen desde el piso. Los puntos marcan lo que falta | El número se llena de tinta hasta esa parte de su superficie | Las letras se estiran y frenan de golpe, cada una en su altura | Es la más gráfica y la menos cálida |
| 5. Tablero | La lista de las 24 jurisdicciones | De la Ciudad a Chaco, con las 24 a la vista | El mismo tablero gira y se reordena | Las paletas giran por filas, con su ruido. Se apagan todas menos dos | Mucha lectura en una pantalla de celular |
| 6. Tinta | Hasta dónde llega una pincelada | Dos trazos que se van quedando sin tinta | Un trazo sobre un largo de cien | Una sola pasada por trazo, rápida al comienzo y lenta al final | El final seco se lee menos justo que un borde recto |

## Tiempos de movimiento

- Todo a 12 poses por segundo, como los demás videos. Nada lineal: arranca rápido y frena (`cubic-bezier(0.23, 1, 0.32, 1)`).
- El gesto de los años dura lo que tarda la voz en decir las dos cifras. Chaco se detiene antes, en proporción a los años.
- Cada rótulo se ve entero al menos 1,2 s antes de su corte.

## Con qué se hicieron

- **Anillos, tejido y tablero:** dibujados punto por punto con `numpy`, `scipy` y `pillow`, ya instalados.
- **Dominó:** luz calculada con `numba`, ya instalado. Cada punto de la imagen sigue rayos que rebotan.
- **Letra y tinta:** terminadas con `@remotion/effects`, ya instalado y sin usar hasta hoy. Los efectos son papel, trama de puntos y bordes gastados.
- **Nada se instaló.** Las letras son de la habilidad canvas-design y cada una trae su licencia libre (SIL Open Font License). Si se elige una propuesta, hay que copiar las suyas al proyecto con su licencia.

## Lo que falta en cualquiera

- La voz final dice "En la Ciudad de Buenos Aires, la tienen 84 de cada 100 personas. En Chaco, 48." Los cuadros usan esas palabras en otro orden: al animar, van en el orden de la voz.
- Las 24 del tablero coinciden con las tablas del sitio, pero la voz solo nombra la Ciudad de Buenos Aires y Chaco. En cobertura, ninguna de las dos es el extremo: Tierra del Fuego tiene 85, y Formosa y Santiago del Estero, 44.
- En la letra, la cobertura llena superficie, no altura: el 48 llega a una altura de 51 de cada 100.
- Tejido, letra y tinta son, en el fondo, dos barras de distinto alto. El autor dijo que las barras eran "muy simples".
- El movimiento, el sonido y el cierre no están armados.
