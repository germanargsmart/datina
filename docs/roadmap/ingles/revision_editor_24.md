# Vigesimocuarta revisión del editor: Diagnóstico educativo, Departamentos y Ordenar las 24 (29 de diciembre de 2026)

Unos 308 textos nuevos de las tres páginas en inglés: 184 fijos (título, bajada, "Sobre los datos", ficha, encabezados de "Ver tabla"), 20 de la interfaz y de "valores" y 104 que escribe el código
(`scripts/en/partes/diagnostico.js`, `departamentos.js` e `indice.js`). Cada uno se comparó con su castellano. Unos 249 estaban bien. El editor marcó 29 puntos.

## Aplicadas

1. **Medidas que decían otra cosa** (encabezados de la tabla de Ordenar las 24):
   - los votos de 2023 son "votes cast for candidates" y no "valid votes", que incluye los votos en blanco;
   - el apoyo al gobierno y al presupuesto es de los legisladores de la provincia ("the province's legislators"), y dice qué votos cuenta;
   - los ATN son un promedio anual de todo el período;
   - el resultado fiscal es "overall balance";
   - el salario es por puesto ("per job");
   - las exportaciones, en "US dollars"; las regalías, con sus cuatro orígenes; el hacinamiento, con su definición.
2. **La pregunta de Ordenar las 24**: "Which province is doing best on what matters to you?". "Is best" juzgaba a la provincia.
3. **La pregunta de Diagnóstico**: "how large are the differences within it". "How much does it vary" hacía variar a la educación.
4. **"Hides" solo donde el castellano dice "esconde"**: en Departamentos el dato provincial "no muestra".
5. **Las oraciones que arma el código**, con uno o varios elementos en la lista: "It has one of the five highest figures in the country for…". El editor proponía "This jurisdiction is among…", que quedaba repetido en dos oraciones seguidas.
6. **Dos números pegados** ("About 5,300 6th-grade students"): "5,300 students in 6th grade".
7. **Sobreedad**: "students over-age for 6th grade", con el grado siempre al lado, también en los encabezados de la tabla.
8. **Las fuentes**, con el organismo de cada una entre paréntesis, como en castellano.
9. **Las notas del mapa**: "Buenos Aires City's 15 comunas, or districts", "calculated out of all the people", "rest on assumptions about future births, deaths and moves".
10. **La escala**: un valor extremo no aplasta al resto es "does not push all the others to the bottom of the scale".
11. **"Only from 2022 on"** y no "only since 2022", y el anuncio para lectores de pantalla: "Education diagnostic for Chaco: 6th-grade math."

## No aplicadas

- **La aclaración de Neuquén** no dice quién advierte que el dato es solo orientativo. Es el texto corto que ya usan las demás páginas ("distorsiones" de `textos.json`): cambiarlo toca a Educación y al perfil de provincia.

## Fuera de estas páginas

- `scripts/en/partes/provincia.js` dice "Severe overcrowding" y el resto del sitio, "Critical overcrowding".

## Del castellano, sin tocar

- `scripts/partes/diagnostico.js`, `bajos`: "Está entre las cinco con valores más bajos" queda sin sustantivo cuando no hay ningún valor alto antes.
- `datos/manual/explicadores.json`, Diagnóstico: "se aleja más del promedio del país" (el código compara con el total del país) y "En 2025" escrito a mano.
- `datos/manual/explicadores.json`, Departamentos: el SNIC registra lo que llega a "la policía o la justicia", y la nota del mapa dice "las fuerzas de seguridad".
