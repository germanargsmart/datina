# Guion para leer: ¿Hay cada vez más inmigrantes en la Argentina?

Lo escribe `node scripts/guion-voz-inmigrantes-incognita.mjs` con las tablas del sitio: no se edita a mano.

**Solo texto.** No hay voz grabada ni video. Usa la plantilla de la incógnita del informe v9: la respuesta falta hasta el final.

## La voz, de corrido

¿Hay cada vez más inmigrantes en la Argentina?

Imaginá a 100 habitantes y fijate cuántos nacieron en otro país.

En 1914 eran 30.

En 2001 eran 4.

Y en 2022, el último censo:

También 4.

Entonces: desde 2001 aumentaron al mismo ritmo que todo el país.

¿Cuántos pensabas que eran?

Te leemos.

Estos y otros datos, encontralos en la página de datina.com.ar.

62 palabras, unos 30 s de voz y 34 s de reel (estimado con el ritmo de la voz grave del petróleo).

## La voz y la pantalla

Una sola imagen en todo el video: las mismas 100 figuras, que se pintan y se despintan. Es el gráfico.

| # | Paso | Voz | Qué se ve | Pausa después | Golpe visual en |
|---|---|---|---|---|---|
| 1 | La pregunta | ¿Hay cada vez más inmigrantes en la Argentina? | 100 figuras de personas en fila de a diez. Arriba, "?" de cada 100 | 1,5 s |  |
| 2 | Qué se cuenta | Imaginá a 100 habitantes y fijate cuántos nacieron en otro país. | Las 100 figuras quedan en gris. En grande: "Nacidos en otro país, de cada 100 habitantes" | 0,9 s | 100 |
| 3 | El primer dato | En 1914 eran 30. | 30 figuras se pintan de naranja. "1914: 30 de cada 100" | 1 s | 30. |
| 4 | El que sigue | En 2001 eran 4. | Quedan 4 pintadas. "2001: 4 de cada 100" | 1 s | 4. |
| 5 | Lo que falta | Y en 2022, el último censo: | Se despintan todas y vuelve el "?". "2022: ? de cada 100". Nada más se mueve | 1,3 s | censo: |
| 6 | La respuesta | También 4. | 4 figuras pintadas. "2022: 4 de cada 100" | 1,5 s | 4. |
| 7 | Qué significa | Entonces: desde 2001 aumentaron al mismo ritmo que todo el país. | La pregunta del título cambia por "Desde 2001 aumentaron al mismo ritmo que todo el país" y queda quieta. Debajo, dos renglones: "Nacidos en otro país: 1,5 a 1,9 millones, +26%" y "Todo el país: 36,3 a 45,6 millones, +26%". Chica, la línea con los 11 censos | 1,8 s | ritmo |
| 8 | Cierre | ¿Cuántos pensabas que eran? | La pregunta para los comentarios, grande y sola | 0,3 s |  |
| 9 | Cierre | Te leemos. | "Te leemos en los comentarios", debajo | 0,3 s |  |
| 10 | Cierre | Estos y otros datos, encontralos en la página de datina.com.ar. | El sol con la frase escrita, cada renglón con su palabra, y el Himno |  |  |

Abajo, todo el video: "Fuente: INDEC, censos (1869 a 2022)".

## Las cifras

Población nacida en otro país, en % del total de cada censo nacional (INDEC). Tabla del sitio: `migracion_censos.csv`.

| Censo | % |
|---|---|
| 1869 | 12,1% |
| 1895 | 25,4% |
| 1914 | 29,9% |
| 1947 | 15,3% |
| 1960 | 13% |
| 1970 | 9,5% |
| 1980 | 6,8% |
| 1991 | 5% |
| 2001 | 4,2% |
| 2010 | 4,5% |
| 2022 | 4,2% |

## Lo que hay que saber antes de publicar

- **La respuesta tiene dos mitades y van siempre juntas: son más personas, pero el país creció igual.** De 2001 a 2022 la cantidad pasó de 1.531.940 a 1.933.463 personas (26,2% más), y la población, un 25,8%. Por eso la proporción quedó en 4,2%. En el medio, el censo de 2010 dio 4,5%.
- **La cantidad de 2001 no está en el sitio.** Sale del INDEC, "Aquí se cuenta" 12 (2004), cuadro 2, la misma publicación del porcentaje. Si se hace el video, conviene sumarla a la tabla, con la población de ese censo.
- La de 2022 cuenta solo a quienes viven en viviendas particulares. Con el resto, la suba sería apenas mayor.
- **1914 es el valor más alto de los 11 censos.** Para que no parezca elegido a propósito, la pantalla final muestra la serie entera.
- **Hay otra fuente oficial, que da algo más.** El RENAPER cuenta 2.367.573 personas nacidas en otro país con DNI argentino en 2026, unas 5 de cada 100. Usa el domicilio del DNI, que puede estar desactualizado. No cambia la conclusión frente a 1914.
- **El último censo es de 2022.** La voz lo dice. Lo que pasó después no está en estos datos.
- La voz dice "inmigrantes" en el título y enseguida aclara qué se cuenta: personas nacidas en otro país, como las nombra el sitio. Incluye a quienes llegaron hace décadas.
- Es el promedio del país. En algunas provincias la proporción es mucho más alta.
- El reel no dice por qué cambió ni si es bueno o malo.
