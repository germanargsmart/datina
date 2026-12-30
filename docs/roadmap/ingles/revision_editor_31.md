# Trigésima primera revisión del editor: Elecciones por mesa (30 de diciembre de 2026)

Tres lecturas del agente `editor-ingles`, contra el castellano: los textos del programa, los fijos, el explicador y las 302 fuentes (48 puntos), las notas 0 a 199 (34 puntos) y las notas 200 a 484 (53 puntos). Se aplicaron casi todos. Después de aplicarlos se releyeron 45 notas al azar y se buscaron en todas las frases que se habían corregido: no quedó ninguna. No hubo una segunda lectura completa del editor.

## Vocabulario

| Castellano | Inglés |
|---|---|
| Mesa | Polling station ("the voting table, with its own ballot box") |
| Circuito electoral | Electoral circuit |
| Sección, departamento, comuna, circunscripción | Section, department, comuna, constituency |
| Votos positivos | Votes cast for candidates |
| Electores (del padrón) | Registered voters |
| Electores (de un colegio electoral) | Electors |
| Votantes | People who voted |
| Escrutinio definitivo, provisorio | Final count, provisional count |
| Nulos, blancos, recurridos, impugnados | Null, blank, under appeal, challenged |
| Votos de comando | Votes cast by election security forces |
| Acta, planilla, telegrama | Official record, tally sheet, tally report |
| Segunda vuelta | Runoff |
| Intervención federal | Federal intervention (national control of the province) |
| Ley de lemas | "ley de lemas," a system in which a party's competing candidates pool their votes |
| Fórmula | Ticket |
| Jefe de gobierno | Head of government (the city's equivalent of a governor) |

Los partidos, las alianzas, las listas, las personas, los lugares, los títulos de obras y los organismos provinciales quedan en castellano. Se traduce lo que no es un nombre propio: "Otros partidos", "Independientes", "Peronismo", "Circunscripción 5", "Capital y 3 más". Los 4.400 nombres que quedan están en `scripts/en/mesas_nombres.txt`, y uno nuevo frena el armado.

## Aplicadas

1. **"No da electores"** en las notas de antes de 1946 habla del colegio electoral y no del padrón: 11 notas decían "registered voters" y la página sí los muestra.
2. **"Gives no null votes"** se leía como que no hubo votos nulos. Ahora "gives no figures for null votes". Lo mismo con "there is no turnout", que se leía como que no votó nadie: "no turnout is shown".
3. **El balotaje del Chaco de 1995**: la nota le atribuía los votos de la primera vuelta.
4. **"They vote for the jurisdiction"** en el exterior: ahora, que su voto cuenta en la jurisdicción de su último domicilio.
5. **"It" sin antecedente** en 36 notas que decían que algo no se pudo comparar.
6. **Las constituciones provinciales** se leían como la nacional.
7. **Lo que un lector de afuera no conoce** se explica en cada nota, porque cada una se lee sola: la intervención federal, la ley de lemas, UCRI, UCRP, PolAr, las comunas. En "Understanding the data", también qué es una lista y qué es el peronismo.
8. **El nombre de la fila**: seis notas decían "Otros" y la tabla dice "Otras listas sin detalle en la fuente". En inglés las dos dicen lo mismo.
9. **Las frases que se repiten** ("For this election, the source gives only the total for the jurisdiction", en 122 notas).

## Aplicadas con cambios

- **PolAr**: el editor propuso "has the same votes for the lists". Va "agrees on the lists", más corto e igual en todas las notas.
- **"Los nulos suman 1.674 nulos..."**: el editor propuso tres formas. Va una: "The null total is the sum of...".
- **"Desde la nube"** (15 notas que cuentan que un archivo "no se pudo abrir desde la nube") no va en inglés: habla de cómo se hizo el trabajo y no del dato.

## Escrito después de la lectura del editor

Cuatro cambios chicos, al mirar la página armada, que el editor no leyó:

- **"The results cover all 24 jurisdictions since 1983 and, before that, from 1912 on, the provinces that existed at the time."** Antes repetía 1983.
- **"No polling stations"** en el buscador por número: la frase entera no entraba en el celular.
- **"No data"** en los selectores de circuito y de mesa, por lo mismo.
- **"and other parties in 2"**: lo que no es un nombre propio va en minúscula en el medio de una frase.

## Del castellano, sin tocar

- **Nota de Córdoba 1998 (gobernador)**: tiene puntos donde van comas ("del Juzgado Electoral. que está incompleto", "Kammerath. 793.916").
- **Nota de Neuquén 2023**: los separadores entre listas están mezclados.
- **"La fuente abrevia "U.C.R.": acá van completos"**, con un solo nombre (Chubut 1991 y 1999).
- **"Los nulos suman 1 voto impugnado"** (Jujuy 2019).
- **"No se pudo abrir desde la nube"**, en 15 notas: es lenguaje interno.
- **"Otros" u "otros partidos"** en seis notas, y la fila de la tabla se llama "Otras listas sin detalle en la fuente".
- **"Fórmula electa"** con un solo nombre en cinco notas.
- **"(est.)"** en el nombre de una lista de "Otros", sin explicar.
- **La tesis de María del Mar Solís Carnicer** figura en "Para entender los datos" como de la UNLP y en las fuentes de cada elección como de la Universidad Nacional de Cuyo. No se comprobó cuál es.
- **"La ficha de elecciones de Política"**: la sección se llama Instituciones políticas.
- **Con una sola mesa sin resultado**, "1 de 200 mesas figuran... no las cuenta". **Con una sola fuerza de más**, "Otras 1 fuerzas ganan en 1 lugares".
- **Con un departamento elegido**, "puede no sumar exacto el total de la jurisdicción": un departamento solo nunca lo suma.
- **Los títulos del mapa**: "¿Cuánta gente votó...?" sobre un porcentaje.
- **El padrón del exterior** trae "Etiopía" y "Senegal" como nombre del consulado: en castellano se lee "en una representación: Etiopía". En inglés va la capital.
