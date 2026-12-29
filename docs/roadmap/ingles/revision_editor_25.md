# Vigesimoquinta revisión del editor: Curiosidades, Laboratorio y Corte Suprema (29 de diciembre de 2026)

Unos 212 textos nuevos: 70 de la Corte Suprema (`scripts/en/partes/corte.js`), 11 del Laboratorio (`laboratorio.js`), 48 de Curiosidades (`curiosidades.js`), 8 de `comun.js` y 75 fijos de `textos.json`. Cada uno se
comparó con su castellano, y los hechos de la Corte, con sus tablas. El editor marcó 31 puntos, que tocan unos 45 textos.

## Aplicadas

1. **Lo que decía otra cosa**:
   - la carne: los cinco cortes con su nombre en Estados Unidos (el cuadril es "top sirloin"), sin un "five" que el castellano no dice;
   - la salida de molino es "mill shipments" y no "mill output", que es lo que se produce;
   - la Corte: "since its first justices were sworn in" y no "established", que chocaba con la ley de 1862;
   - los presidentes de facto: "unelected, in power after a military coup", que vale también para Guido y para los que reemplazaron a otro de facto;
   - "impeached and removed": en Estados Unidos "impeachment" es solo la acusación;
   - la firma de Guido: "signed a document in front of the armed forces". La frase anterior se podía leer al revés.
2. **Para quien lee de afuera**: "Argentina's Supreme Court" en la primera oración, los partidos con el presidente de cada uno (Mitre, Macri y Milei), la UCRI y la UCRP con su nombre entero en inglés y la yerba mate
   explicada en cada ficha ("the dried leaves brewed to make a drink called mate").
3. **Las descripciones para Google** de la Corte y del Laboratorio siguen a las castellanas y no a la fórmula de las secciones.
4. **"Were unchanged"** cuando las ventas o los despachos no cambian, y "Mills shipped more yerba mate in 2023 than in any other year since 2005".
5. **Estilo**: "sworn in" en lugar de "reached a swearing-in", "took office in 1862", "Charts to take your time with", "See all Lab charts", "right on target" y el punto dentro de las comillas.

## Aplicada de otra forma

- **Los jueces que siguieron con un decreto nuevo** (Justo en 1932, Perón en 1946 y Frondizi en 1958): el editor proponía "Reappointed by". Va "Kept in office by", porque la página no los cuenta como otra designación.

## No aplicada

- **SSPMI** queda sin desarrollar, como en castellano: el nombre de esa oficina no está en los archivos del sitio.

## Del castellano, sin tocar

- `scripts/datina.js`, `estado` de `TEND_TX`: con una sola búsqueda dice "1 búsquedas en aumento".
- `scripts/datina.js`, `enLoQueVa`: con un cambio que redondea a cero escribe "subieron 0%" o "bajaron 0%". Las ventas de vino están en −0,2%.
- `scripts/partes/corte.js`, `presidentesTexto`: "cada uno" aparece solo en el tercer puesto, así que un empate en el primero o en el segundo quedaría sin aclarar.
- `scripts/plantilla.html`, fuentes de `f-carne` y `f-precio-consumo`: "Ministerio de Agricultura". En `datos/manual/explicadores.json` la misma fuente es la "Secretaría de Agricultura, Ganadería y Pesca".
- `datos/manual/explicadores.json`, Curiosidades: "desde 2012 hasta 2024" y "un año de atraso" escritos a mano. Con el sitio en diciembre de 2026, el atraso ya es de dos años.
- `scripts/partes/curiosidades.js`, nota de precio y consumo: "el primer año completo de la planilla frente al IPC" no se entiende.
- `scripts/plantilla.html`, comentario del Laboratorio: nombra `PIEZA_CORTE`, que ya no existe.
