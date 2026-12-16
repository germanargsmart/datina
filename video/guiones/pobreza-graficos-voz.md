# Voz: La Argentina triplicó la cantidad de personas pobres en medio siglo.

Aprobado por el autor el 27 de diciembre de 2026 y acortado el 28. Esta parte la escribe `node scripts/guion-voz-pobreza-graficos.mjs`: no se edita a mano. Lo que sigue desde "De dónde sale cada frase", sí. 112 palabras.

### Portada

La Argentina triplicó la cantidad de personas pobres en medio siglo.

### Los millones

En 1974 había, como mucho, cinco millones. Hoy son alrededor de quince. Y en ese tiempo, la población ni siquiera llegó a duplicarse.

### La región

El resto de América Latina hizo el camino al revés. En 1980, cuatro de cada diez habitantes de la región eran pobres. En la Argentina, apenas uno de cada diez. Después las curvas se cruzaron, y desde 2022 estamos por encima.

### Los países

Desde 2011, la pobreza bajó en ocho países de Sudamérica. Subió en uno solo: la Argentina.

### Cierre

¿Qué creés que hace falta para volver a bajarla? Te leemos. Estos y otros datos, encontralos en la página de datina.com.ar.

## De dónde sale cada frase

`scripts/pobreza-pais-region.py` calcula todo y frena si alguna deja de ser cierta.

| Frase | Dato | Límite |
|---|---|---|
| "Cinco millones" y "triplicó" | De 5,1 a 15,0 millones: 2,9 veces. Los 5,1 salen de la tasa del Gran Buenos Aires que calculó Leopoldo Tornarolli, del CEDLAS (11,1% en octubre de 1974), llevada al país con lo que el resto era más pobre en 1980 según la CEPAL (10,4% contra 5,8%) y con la población de 1974 | La tasa es del CEDLAS, el paso al país es de Datina: no hay una medición nacional de 1974. Es el máximo de seis cálculos (el mínimo es 1,9 millones). Con cualquiera de los otros, la suba es mayor |
| "Desde 2022 estamos por encima" | CEPAL, CEPALSTAT 3328, misma medición todos los años desde 2000: la Argentina está arriba de la región desde 2022 (29,6% y 29,0%) y sigue en 2025 (26,1% y 24,4%) | Argentina, población urbana. Ya había estado arriba en 2001 a 2004, por la crisis: se ve en el gráfico |
| "Subió en uno solo" | De los nueve países de Sudamérica con datos, de 2011 a 2025 (Chile, 2024) | Es la proporción. En Bolivia la proporción bajó (36,3% a 34,9%), pero la cantidad de personas subió 0,6 millones. Venezuela no tiene datos desde 2014. Contra 2002, la Argentina también bajó |
| "La más baja de los diez" | CEPAL, "Magnitud de la pobreza en América Latina en los años ochenta", anexo F.2: 10,4%, contra 14,6% de Uruguay | Encuestas de 1977 a 1981 |
| "Entre las tres más altas" | Tercera de los nueve con dato (26,1%), detrás de Guatemala y Colombia. Mirando solo la población urbana de todos, segunda | Venezuela, sin datos recientes. La línea de pobreza no es la misma que en 1980, pero cambió para todos |

"Ocho países suman más de diez millones de personas pobres menos" sale del guion: más de la mitad es de Brasil, que cambió su encuesta en 2012, y en Bolivia la cantidad subió.

## Los gráficos

Planos y animados, sin nada en 3D (pedido del autor):

1. **Portada, como afirmación y solo con letra** (elegida por el autor el 28 de diciembre de 2026): "TRIPLICÓ" tres veces, que se encienden cuando la voz lo dice.
2. **Columnas de cuadrados**, uno por millón de habitantes: la hilera de cinco millones de personas pobres de 1974 salta tres veces a la columna de hoy y se junta en un bloque de quince.
3. **Líneas de 1980 a 2025:** los años se abren a medida que avanza la línea, el eje se estira cuando la crisis de 2002 no entra, y el espacio entre las dos curvas toma el color de la que va arriba. Termina con un acercamiento al cruce de 2022.
4. **Mapa y barras:** los países se despegan del mapa y cuelgan de su barra, ocho para abajo y la Argentina para arriba. Reemplaza al gráfico de dispersión, que el autor sacó. Mide cuántas personas pobres de cada 100 hay de más o de menos que en 2011.

**Lo que salió el 28 de diciembre de 2026**, cuando el autor pidió un video más corto: "según nuestro cálculo" (le sonaba raro, y ahora el pie nombra al CEDLAS), "Hoy la región está en 24 de cada 100, y nosotros en 26" (las dos cifras quedan escritas en las curvas) y las barras de los diez países de 1980 (repetían el 1980 de las curvas y la comparación del mapa). Las filas de la tabla sobre los diez países y las tres más altas quedan por si vuelven.
