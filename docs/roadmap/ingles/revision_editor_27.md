# Vigesimoséptima revisión del editor: Artículos, el Catálogo de datos y Consultas con IA (29 de diciembre de 2026)

Unos 400 textos nuevos: 295 fijos de `textos.json` (las tres páginas, `"catalogo"` y `"organismos"`), las formas con que se arma la respuesta de cada artículo (`scripts/ingles_listas.py`) y lo que escribe el código (`scripts/en/partes/articulos.js`, `breves.js`, `catalogo.js` y `consulta-ia.js`). Cada uno se comparó con su castellano. El editor marcó 47 puntos.

## Aplicadas

1. **Una forma que habría frenado el armado**: "No: la relación va en sentido contrario." llega siempre seguida de la comparación, y no se entendía. Hoy ningún cruce la da. `prueba_ingles.py` la prueba, con otras cuatro que hoy no salen.
2. **Consultas con IA, en castellano**: que se pregunta en castellano estaba en medio de una oración larga. Ahora va en la segunda ("Write it in Spanish") y dice por qué. El ejemplo lleva su traducción al lado, y el enlace desde el Catálogo avisa que solo entiende castellano.
3. **El enlace al Catálogo después de un error** llevaba la pregunta en castellano a un buscador que lee textos en inglés, y no habría encontrado nada. En inglés lleva al Catálogo sin la pregunta.
4. **El sentido de las comparaciones**: "more households with internet" se leía como cantidad de hogares. Va "a higher share of households with internet", y lo mismo en departamentos, cloacas y cobertura de salud. "Higher education spending" se leía como gasto en universidades: "higher spending on education per student".
5. **El glosario y lo que ya decía el sitio**: "tourists from abroad", "US$32,340 million", "when the peso is weak", "season" para la campaña agrícola, "6th graders", "the national learning assessment", "votes cast for candidates", "indexes", "health insurance or a government health plan", "Greater" para los aglomerados, "Departments (counties)" y "See the chart".
6. **Frases que se entendían mal**: "the country's top ticket" (la fórmula más votada del país), "from 1983 to 2009" con las exclusiones encadenadas, "the authorities of Buenos Aires" (la provincia, no la ciudad), "the South, Cuyo and Patagonia" (parecían tres), "net change" (es migración neta) y "how far they are from men".
7. **Un mismo castellano con dos versiones en inglés**: las bajadas de Vaca Muerta y de los países ricos en el menú y en Artículos, y el título de la cobertura de salud en Salud y en Artículos. Quedó una sola de cada una, y "GDP per capita" en todo el sitio.
8. **Datos breves**: "the next chart" y "the tab for each park" no existen en la página Artículos. El inglés nombra el gráfico y la página, y vale en las dos.
9. **El aviso de las líneas de ayuda** dice que el 107 es el número de emergencias médicas, como el recuadro de Salud.
10. Los demás puntos, tal como los propuso.

## Aplicadas con cambios

- **[00194989]**: los valores de la tabla van como están en el archivo ("suposicion", sin tilde) y con su inglés al lado.
- **[6e5665a2]**: "opens with what you typed already in the question box", que se lee de corrido después del nombre del enlace.

## No aplicada

Ninguna.

## Del castellano, sin tocar

- "Turistas extranjeros", en el artículo del turismo: la cuenta es de no residentes.
- "Las 12 jurisdicciones con más hogares con internet" (y con cloacas, con departamentos o sin obra social): ordena por porcentaje, no por cantidad.
- La bajada de los aportantes: "cuánto representan los haberes" no dice de qué (es del salario promedio).
- Datos breves de Artículos: la nota de patentamientos nombra "la ficha siguiente" y la de visitas, "la pestaña de cada parque", que ahí no están.
- El Catálogo, `mudanzas_departamentos`: "una vivienda sin personas no es una vivienda abandonada" sería "no necesariamente".
- El Catálogo, `dolar_inversion_trimestral` y `nafta_dolares_anual`: la fuente se corta en `(Comunicación \`, porque `catalogo.py` corta en la comilla. El inglés la dice entera.
- El Catálogo, `calendario_indec`: el título es el nombre del archivo.
