# Séptima revisión del editor: Migraciones (29 de noviembre de 2026)

Unos 270 textos de la página Migraciones en inglés: 31 que escribe el código, 60 fijos (la página, las fichas y "Para entender los datos") y unos 180 de los diccionarios (países, nacionalidades y columnas). Se tomaron 21 de sus 23 observaciones:

1. **El año de ACNUR**: "at the end of 2026" no puede ser, con el armado del 29 de noviembre de 2026. El inglés dice "in 2026, the latest year with data", y la nota, "on one date each year".
2. **"Mostly from Bolivia"** afirmaba una mayoría que no hay (36,6% en Mendoza): "The most common country of birth was Bolivia".
3. **La columna del país más frecuente** se calcula sobre quienes declararon su país, no sobre todos los nacidos afuera.
4. **"In every census"** para los países limítrofes: 2010 no tiene ese dato. Dice "in every census with that figure".
5. **"The highest share since 1869"** se leía como si 1869 hubiera sido más alto: "the highest share of any census since the first, in 1869".
6. **Con una provincia elegida**, la vista por país perdía la oración del país sin declarar. Ahora la dice.
7. **"Until the 1980 census"** puede dejar afuera 1980: "Through".
8. **"Applications were unchanged"**: `EN.cambio` da "was unchanged" en singular. Se arregla en la parte, porque el núcleo lo usa también Trabajo.
9. El eje que decía "0K" era de un armado viejo: ya dice "0".
10. a 12. **CONARE, ACNUR y el Mercosur** con su explicación donde aparecen por primera vez.
13. **"Other Americas"** parecía un lugar: "Others from the Americas (14 nationalities)".
14. **La leyenda de dónde nacieron**: "Same province", "Another province", "Another country", y "Born in the same province" en las columnas.
15. y 16. **"The nationalities granted the most residence permits"**: los permisos los reciben las personas. Y "the year of the pandemic" va junto al año.
17. **Un solo nombre** donde se mezclaban en la misma ficha: "born in another country" en las interpretaciones del país y de los mapas, y en los rótulos (no "foreign-born"). "Born abroad" queda donde se habla de las personas nacidas afuera como grupo ("among people born abroad"). "Asylum seeker" como en el gráfico y "not reported" como en el resto.
18. a 22. "The figure", "Argentina's first de jure census", "a much larger share", los cinco grupos con la misma cantidad de departamentos y qué es un departamento en los textos de los mapas.

No se tomaron:

- **El botón "Origin"** de la ficha del refugio: "Nationality" no entra en 390 píxeles con los otros dos botones (el castellano ya corta "Nacionalidad"). En las residencias, con dos botones, dice "Nationality" (sin "By": "By nationality" también se cortaba).
- **Malvinas** (punto 23): la nota dice "the Malvinas Islands", decisión del autor del 29 de noviembre de 2026. El editor señalaba que la lista de las Naciones Unidas lo llama "Falkland Islands (Malvinas)", y que un lector de afuera puede no reconocer el nombre.

## Lo que vio del castellano (para el autor, no se cambió)

- **ACNUR "a fines de 2026"**, en el texto de la vista Refugiados y en la nota: con el armado del 29 de noviembre de 2026 no puede ser un dato de fin de año. Haría falta que 02 diga de qué fecha es la última fila.
- **"Fueron en todos los censos entre el 2,0% y el 2,9%"**: 2010 no tiene el dato de los países limítrofes.
- **`migracion-historia-nota`** dice "Hasta 2001 los censos contaban... donde pasó la noche del censo", pero el de 2010 también era de hecho: tendría que decir "Hasta 2010".
- **La cifra destacada de los censos**: "la parte más alta desde 1869" se puede leer como si 1869 hubiera sido más alta.
- **El eje de las residencias** dice "0 mil" abajo de todo.
- **"Britanica"** viene sin tilde en la tabla de la Dirección Nacional de Migraciones.
- En 390 píxeles, el castellano ya cortaba el botón "Nacionalidad" del refugio y "Santiago del Estero" en las barras apiladas de dónde nacieron. En inglés pasa lo mismo con "Buenos Aires Prov.".
