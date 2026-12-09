# Decimonovena revisión del editor: Instituciones políticas (1 de diciembre de 2026)

Unas 420 claves de la página Instituciones políticas en inglés: los textos de `TXP.politica` y las notas de `TX`, las 13 fichas, la página, "Para entender los datos", las 29 leyes y proyectos clave, las columnas, los valores (los ministerios, los espacios, los votos) y lo nuevo de `scripts/en/comun.js`. Tema político: se revisó también que el tono sea neutro. Cuatro observaciones importantes y 27 menores. Se tomaron todas, salvo donde se dice.

## Importantes

1. **"term" decía dos cosas**: el período legislativo (dos años) y el mandato (cuatro o seis). Un lector entendía que un diputado dura dos años. Ahora "período legislativo" es *legislative period* y *term* queda solo para el mandato (las fichas de legisladores, composición y mujeres, sus notas, los textos y la descarga "By legislative period (CSV)").
2. **"the election that brought him to office"**, en la nota del voto por provincia: era falso para el gobierno de Cristina Fernández de Kirchner. Dice "the president".
3. **"abs." por ausente**: en una tabla que cuenta abstenciones se leía *abstention*. Dice "absent", también en la nota.
4. **Listas de espacios con "and" adentro** ("the UCR and its allies", "Cambiemos and Juntos por el Cambio"): no se sabía cuántos grupos votaron. Llevan coma antes del último "and" cuando algún nombre ya lo tiene (`listaE`), y Cambiemos y Juntos por el Cambio concuerda en plural.

## Menores

- Los anexos de los ministerios son de Wikipedia. "No minister or cabinet chief was born in…" (decía "None of them", que se leía como los gabinetes).
- "in favor of Buenos Aires City" (decía "the City"). "Legislative elections are not included" (decía *midterm*: tampoco están las legislativas de los años presidenciales).
- "how each senator voted in this vote" (decía "for this bill", y algunas son leyes).
- La justicia electoral: *the national electoral courts* (Justicia Nacional Electoral) y *the National Electoral Chamber* (Cámara Nacional Electoral), un nombre por cosa.
- Crédito devengado: *accrued spending*, como en Construcción y Cuentas públicas. Electores habilitados: *registered voters*.
- Rangos con *through* y "the 1997–2001 Alianza". "billions of 2025 pesos". "of 70 deputies are women". "In small delegations, a single seat moves the share a lot".
- La lista de leyes sin acta del Senado: "the 2008 vote on…", sin dos paréntesis seguidos. "No published total was found…".
- El texto de los años en el Congreso ya no dice el total de quien más sumó, como el castellano (la cifra destacada lo dice).
- "first place", "on average nationwide", "they totaled", la coma después de la cámara, "Only groups with… are shown", "Which laws and bills are shown", "as in the chart of votes with the governing bloc", "10 percentage points".
- La AMIA explicada en el memorándum con Irán, la UCR y el PRO con su nombre la primera vez, la ESMA explicada, "electoral circuit", y los partidos del Gran Buenos Aires como *Greater Buenos Aires suburbs* (término fijo).
- Dos leyes con mejor inglés: la de Educación Nacional ("returned to organizing schooling into primary and secondary school") y la reforma previsional.

## Lo que vio del castellano (para el autor, sin cambiar)

1. La nota de la tabla por espacio dice "el punto" para los espacios sin legisladores, y la celda dibuja una raya.
2. La nota de las transferencias dice "la Ciudad" tres veces (coparticipación, policía y el fallo de la Corte), contra el término fijo CABA, salvo que "Policía de la Ciudad" se tome como nombre oficial.
3. Dos fechas de los senadores para revisar contra los datos: la nota de legisladores dice que la reforma de 1995 sumó un tercer senador (la reforma es de 1994; los terceros senadores asumieron en 1995), y la de la composición dice que hasta 2001 los senadores eran 46 o 48.
4. La representación dice "al menos cinco diputados y tres senadores": los senadores son exactamente tres.
5. En `textoAnios` (`datina.js`), la última línea con el total de personas no se ejecuta nunca.
6. La nota de las votaciones dice dos veces que la selección de leyes es propia.
7. "la mayoría del espacio se dividió": una mayoría no se divide.
8. "Los gabinetes con más nacidos en el AMBA" se mide en porcentaje: sería "con la mayor parte de nacidos".
9. La nota del presupuesto dice "como en el apoyo al gobierno", que hoy es una pestaña de otra ficha.
10. "Ministros con rango de ministro" es redundante.
11. "Las delegaciones chicas cambian mucho con una sola banca": cambia el porcentaje, no la delegación.
