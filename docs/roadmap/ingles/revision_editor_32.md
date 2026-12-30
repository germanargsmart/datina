# Trigésima segunda revisión del editor: Explorador de relaciones (30 de diciembre de 2026)

Una lectura completa del agente `editor-ingles`, contra el castellano: las 255 descripciones de archivos, los 84 organismos, los "depende de", las unidades, los textos del programa y los fijos de la página. Marcó 29 puntos y cambió unos 50 textos. Se aplicaron todos, uno con otra redacción. No hubo una segunda lectura del editor.

## Vocabulario

| Castellano | Inglés |
|---|---|
| Explorador de relaciones | Relationship explorer |
| Organismo, archivo, ficha | Organization, file, chart |
| Alimenta | Feeds |
| Depende de | Affiliation |
| Inicio (del diagrama) | Reset |
| Jefatura de Gabinete | Cabinet Chief's Office |
| Votos afirmativos | Affirmative votes (votes cast for candidates) |
| Aportantes por beneficio | Contributors per retirement or survivor benefit |
| Etapas de fractura | Frac stages |
| Fija (los archivos de la Antártida) | One-time copy |
| Inscripciones iniciales | First registrations |
| Solicitudes de refugio | Applications for refugee status |
| IANIGLA | Argentine Institute of Snow, Ice and Environmental Sciences |

Los nombres de archivos, las rutas y las líneas de código quedan en castellano, marcados como tales para los lectores de pantalla, y la bajada en inglés lo dice.

## Aplicadas

1. **Lo que se leía como otra cosa**: "People convicted" son solo las que están en las cárceles, la provincia no "identifica" a la población (la identifica el RENAPER) y "marital status of separated parents" juntaba dos datos.
2. **"Parent body"** no servía para "Dominio público", "Reino Unido" o "Universidades y congresos": ahora *Affiliation*.
3. **"Per 100 people"** por *residents*, la forma del glosario.
4. **"Foreign tourists"** por *tourists from abroad*: la encuesta cuenta a quienes viven afuera, también argentinos.
5. **"Fixed"** en seis archivos de la Antártida no se entendía. Son copias hechas una sola vez.
6. **Lo que un lector de afuera no conoce**: la Liga Profesional de Fútbol es "Argentina's top division", y los Mundiales son los de fútbol masculino.
7. **Una cosa con dos nombres**: dólares, refugio, red vial nacional, tarjetas SUBE, alojamiento e inscripciones de autos y motos dicen lo mismo que en el resto del sitio.

## Aplicada con cambios

- **La sigla de la División de Población de las Naciones Unidas**: el editor propuso "UN Population". Va "Population Division", que es parte de su nombre: con la otra, el detalle repetía las dos. Por lo mismo, y para que entre en el diagrama, el Registro Nacional de Femicidios es "Registry of Femicides".

## Errores del castellano, sin corregir

Para el autor. El inglés dice lo correcto donde podía sin cambiar un dato.

- El período de `f-meses` dice "1 a 9" y la tabla tiene los doce meses (se ordenan como texto). Otros períodos salen crudos: "1890 a 1899 a 2020 a 2026" (`f-titulos-decadas`), "1983 a 2023-paso" (`f-elecciones`), "1T2017".
- La página dice que las fichas sobre suicidio no están, pero está `f-muertes` ("Muertes por suicidio, homicidio..."). **Corregido el 30 de diciembre de 2026, con el sí del autor.**
- La Cancillería figura como dependiente de la Dirección Nacional del Antártico: es al revés. El inglés lo copia. **Corregido el 30 de diciembre de 2026, con el sí del autor.**
- "Depende de" no describe a "Dominio público", "Reino Unido" ni "Universidades y congresos".
- "Turistas extranjeros por provincia" cuenta a quienes viven afuera, también argentinos.
- "Fija" en seis archivos de la Antártida no se entiende.
- "% de estudiantes de 6 grado": falta el "°".
- Espacios de más antes de un punto o de dos puntos en las notas de `f-migracion-interna`, `f-nacimientos` y `f-legisladores`, y "¿Cómo Votó?." con doble puntuación en el aviso del filtro.
- El recuadro del detalle no tiene margen adentro y dos rótulos de la leyenda se tocan: `relaciones.css` usa `--e-5`, un espacio que ya no existe en `datina.css`. Se ve en los dos idiomas. **Corregido el 30 de diciembre de 2026, con el sí del autor.**
- El texto de ayuda del buscador no entra entero en 1440 ni en 390 píxeles (en inglés se acortó).
- En las fichas con el dato atrasado, como `f-empleo`, la frecuencia queda dentro de la fuente.

Fuera de esta página: el explicador de Naturaleza en inglés llama a IANIGLA "Environmental Research" y acá es "Environmental Sciences", que es su nombre.
