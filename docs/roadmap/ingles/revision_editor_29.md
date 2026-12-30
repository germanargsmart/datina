# Vigesimonovena revisión del editor: Gobiernos y Migración interna (29 de diciembre de 2026)

Unos 1.600 textos nuevos: lo que escriben los dos programas (`scripts/en/herramientas/gobiernos.js` y `mudanzas.js`), los fijos de las dos páginas y los de los datos de Gobiernos (épocas, 111 biografías, cómo gobernó cada uno y sus hechos). Cuatro lecturas en paralelo, cada texto contra su castellano. El editor marcó unos 350 textos, muchos por el mismo motivo.

## Aplicadas

1. **Sentido**: "régimen político del ochenta" es el que empezó en 1880, no el de la década. "Normas" son leyes y decretos, no solo leyes. La pregunta de los ministerios es por cada momento, no por el total de la historia. Perón ganó influencia por su cargo en el área de trabajo.
2. **Lo que un lector de afuera no sabe**, con pocas palabras y entre paréntesis: cabildo, Audiencia, intervención federal, lista incompleta, Leyes de Indias, pliego de providencia, Junta Conservadora, decreto de necesidad y urgencia, CONINTES, Punto Final y Obediencia Debida, y los lugares que hoy están en otro país (Charcas, Alto Perú, Banda Oriental, Misiones Orientales).
3. **Un solo nombre para cada institución**: "House of Representatives" para la Junta y la Sala de Representantes ("Chamber of Representatives" en la legislatura de dos cámaras de 1854), "Court of Justice", "Court of Appeals" y "Directorate".
4. **Los gobiernos de varias personas**: "Several people governed jointly" y el cargo de cada uno entre paréntesis, en lugar de una fila de comas.
5. **Calcos**: "come out of", "reached the presidency for", "passed the Constitution", "since" con algo que ya terminó, y la coma que faltaba después de la frase inicial.
6. **Los años del nombre de una época** van adelante ("1930 coup"), y lo que sigue abierto termina en "present".
7. **Números hasta nueve en palabras** en las oraciones de la Corte y de los ministerios.
8. **Migración interna**: lo que se reparte es el origen de las personas y no las personas, "its" o "the" según haya una provincia elegida, y "Residents away" y "Used as an office, clinic or store" en los motivos.

## Aplicadas con cambios

- **Los partidos**: el editor propuso "Radical Civic Union (UCR)", como en La Corte Suprema. Quedan en castellano, que es la regla de esta tanda, con la aclaración en cada época ("the Radical Civic Union") y "(the Peronist party)" al lado del Partido Justicialista.
- **La guerra de Malvinas**: "the war over the Malvinas Islands", sin sumar el año, que el castellano no dice.
- **La lista incompleta**: "the leading list and the runner-up shared the seats", sin los dos tercios y el tercio, que el castellano no da.
- **Fechas de batallas y de personas** que el editor agregaba de memoria: no se sumaron.

## El inglés dice lo que muestran los datos, y el castellano no

- **Los cierres del Congreso**: el castellano dice que el nombre es el del gobierno que empezó en ese momento. No se cumple en tres de seis (`gobiernos.csv` contra `gobiernos_congreso.csv`): Onganía asumió el 29 de junio de 1966 y el cierre es del 28, Videla asumió el 29 de marzo de 1976 y el cierre es del 24, y Guido gobernaba desde el 29 de marzo de 1962 y el cierre es del 19 de mayo. El inglés dice "the president in office when the closure began or a few days later".
- **El saldo de las siete provincias de signo indeterminado**: el castellano afirma que es positivo o negativo y dos párrafos después, que no se puede saber (Chubut: 193 de más, y 6.037 de menos si se reparte el origen no declarado). El inglés empieza con "Without assigning an origin to those who did not state it".
- **Lezama**: el castellano dice que se creó entre los dos censos y que en 2010 "No existía". Se separó de Chascomús en 2009 (`docs/roadmap/MESAS.md` y `scripts/elecciones_jurisdiccion.py`). El inglés dice que el dato de 2010 no los separa.
- **De dónde vino la mayoría**: el programa toma los tres primeros orígenes sin mirar si suman más de la mitad. El inglés dice "The most common origins".
- **Alvear**: el castellano dice "levantamientos radicales de 1890 y 1893". La UCR es de 1891, y la biografía de Yrigoyen lo dice bien. El inglés dice "the uprisings of 1890 and 1893".
- **"Doce años antes"**, escrito a mano: el inglés dice "the earlier census".

## Para el autor

- El nombre de la UCR en inglés: en Gobiernos va en castellano con la aclaración y en La Corte Suprema en inglés. Conviene una sola forma.
- "Several people governed jointly" para juntas y triunviratos, y "de facto government (it took power in a coup)" para los de 1930 en adelante.

## Del castellano, sin tocar

- **Vicepresidencias**: "el 12 de octubre de 1862 al 2 de enero…" (falta "del"), en unas veinte fichas. Sale de `limpio()` en `scripts/gobiernos_sitio.py`.
- **Dorrego**: un hecho con fecha "1827 a 1827".
- **El cierre de 1930**: un texto dice que el Congreso se disolvió "después del 6 de septiembre" y otro, y la tabla, el 6. **El de 1955**: un texto dice "con el golpe del 16/9/1955" y la tabla cuenta desde el 23.
- **Hasta cuándo hubo dos Estados**: una época dice 1862 y otros dos textos, 1861.
- **"Provincias sin presidente" (1820 a 1852)**: la época lista a Rivadavia, presidente en 1826 y 1827, y a López y Planes, presidente provisorio en 1827.
- **Lo que no se entiende fuera de su planilla**: "(fila siguiente)", "el corte de esta tabla", "La Asamblea los renovó" y "No asumió según Wikipedia".
- **Lo que envejece**: "En ejercicio al 23 de diciembre de 2026", "3 en diciembre de 2026" y "El 23 de diciembre de 2026 son 8 ministerios".
- **Formas mezcladas**: "5 jueces" y "cinco jueces", "8960 desaparecidos" y las leyes de 11.157 a 11.544 sin punto de miles, y "10.000 habitantes" escrito a mano en `mudanzas.js`.
- **Para verificar con la fuente**: el nacimiento de Dorrego (11 de junio o de julio de 1787), la muerte de Ramírez (12 de mayo de 1962) y el alcance de la ley 22.924.

## Corregido después en castellano (29 de diciembre de 2026, con el sí del autor)

El saldo de las siete provincias de signo indeterminado, Lezama y Tolhuin ("Sin dato aparte": la ley 14.087 creó Lezama en diciembre de 2009 y el Censo 2010 la contó dentro de Chascomús), el nombre de cada cierre del Congreso, los levantamientos de 1890 y 1893 en la biografía de Alvear y el "del" que faltaba en las vicepresidencias. Lo demás de la lista sigue sin tocar.
