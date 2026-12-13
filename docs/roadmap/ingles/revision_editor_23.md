# Vigesimotercera revisión del editor: el perfil de provincia (10 de diciembre de 2026)

Unos 300 textos nuevos del perfil de provincia en inglés (provincia.html y las 24 páginas fijas):

- los 91 de `scripts/en/partes/provincia.js` (las claves de `TP`, los temas y la capital);
- 64 de "comun" y 30 de "valores" en `scripts/en/textos.json`;
- los 112 párrafos de "historia";
- las cinco formas fijas de `_forma_prov` en `scripts/ingles.py`.

Cada uno se comparó con su castellano. Unos 235 estaban bien.

## Importantes (aplicadas)

1. **Los temas tenían dos nombres.**
   - Trabajo es "Jobs" y Seguridad "Public safety", como en el menú de la página, que escribe 03.
   - Antes el h2 decía "Work" y "Crime and safety", y el menú cambiaba al cargar.
2. **Los nombres de las medidas, iguales a los de las tarjetas y las fichas.**
   - Recursos propios es "Own-source revenue" (regla 6).
   - Gasto en personal es "Payroll", como en Cuentas públicas. La nota de "Cómo cambió su puesto" está reescrita con los dos nombres.
   - Inversión educativa por alumno es "Education investment per student".
3. **"Among the 24 capitals"**, y no "provincial capitals": la Ciudad está entre ellas.
4. **Escuelas y hospitales.**
   - El texto de los hospitales:
     - concordaba mal con un solo departamento ("1 of its 19 departments have none");
     - empezaba oraciones con una cifra.
     
     Ahora dice "There are none in…" y "Of them, 30 have intensive care".
   - Lo mismo en las escuelas rurales ("Of them, 12% are rural").
   - Con una sola escuela, "primary or secondary".
   - La nota:
     - "Two locations can share a building";
     - "excluding residences for older people";
     - "the center of the town".
   - El subtítulo:
     - "as of May 2026", porque "of May 2026" se leía como parte del nombre del registro;
     - el registro de salud, con el mismo nombre que en la nota.
   - Salud mental: "mental health hospital".
5. **"Improved by 3 places" y "Worsened by 3 places"**, la misma palabra que el color. Antes decía "Up" y "Down".
6. **INDEC y CONICET con su nombre** la primera vez.
   - La nota de los censos recupera además "de facto" y "de jure census", como Migraciones.
   - El IGN tiene un solo nombre en la página: "National Geographic Institute (IGN)".
7. **La historia.**
   - **Una sola forma para los territorios nacionales**: "the National Territory of X", la que impone el nombre oficial de Tierra del Fuego.
   - **"Acta"**:
     - "A document signed on March 1" (Mendoza y San Juan, donde además "quedaron como" es "became");
     - "founding charter" (Rawson);
     - "declaration of Jujuy's political autonomy".
   - **Las cifras desde 10 en números**: 30 y 12 misiones, 14 pueblos y "more than 30 years".
   - **Un solo nombre en todas las provincias**:
     - "League of the Free Peoples";
     - "Governorate of Chaco";
     - "governor-intendant";
     - "the Incas".
   - **Tierra del Fuego, solo la forma**:
     - la lista de pueblos, con los oficios entre paréntesis;
     - "South Georgia and South Sandwich Islands", la forma del autor.
   - **San Luis**: "Residents of San Luis are called puntanos, after Punta de los Venados (Deer Point)". Sin saber qué son los venados, la oración del escudo no se entendía.

## Menores (aplicadas)

- El título de la historia es "What are the origins of Neuquén?": "Where does … come from?" se leía como una pregunta por el nombre.
- Los rótulos:
  - "Odd fact", porque Curiosidades es *Odd facts*;
  - "Population" en la ficha de datos;
  - "Sources: each card's sources are listed in the chart it links to.".
- `deA` dice "In 2013 it ranked 5th…". La columna del CSV del perfil es "out_of".
- Las unidades de "Cómo cambió su puesto", iguales a las de las tarjetas:
  - "deaths of children under 1 year old per 1,000 live births";
  - "net enrollment rate, %";
  - y las demás.
- Redacción de la historia, fiel y más clara:
  - "the oath to the Constitution";
  - "Cuarteto is the province's own music";
  - "The Argentine state first struck oil…";
  - "Under Law 1532 of 1884, it became…";
  - "a farming colonization that was among the first in the country";
  - "“beautiful” in old Spanish";
  - "made provinces of the national territories of La Pampa and Chaco";
  - "It also has tourism, based in the capital";
  - "the Río Negro" en la provincia de Río Negro.

## Sin aplicar

- **Las glosas para el lector de afuera** (adelantado, Supreme Director, corregimiento, sapukay, Fiesta de la Vendimia, Casa Histórica, Araucanization): suman texto que el castellano no tiene. Quedan para cuando el autor decida si la historia en inglés explica más que la castellana.
- **"Provincia Presidente Perón" y "Provincia Patagonia"** con su traducción entre paréntesis: lo mismo.
- **Los números de ley** con y sin separador ("Law 1532", "Law 14,037"): el castellano tampoco tiene una sola forma. Va con la decisión del castellano (abajo).
- **Giganotosaurus**: mover "near Villa El Chocón" al final dejaba la frase ambigua ("Villa El Chocón, one of the largest…").

## Para el autor: Tierra del Fuego (cambios de contenido, sin aplicar)

- Con el criterio de los nombres antárticos (el argentino primero y el internacional entre paréntesis):
  - "Isla de los Estados (Staten Island)";
  - "Isla Grande de Tierra del Fuego": "Isla Grande" sola no le dice nada a un lector de afuera.
- En la lista de la ley, "Antártida Argentina" es el sector y no el departamento: "Antártida Argentina (the Argentine Antarctic Sector)".

## Lo que vio del castellano (para el autor, sin cambiar)

- **"Viviendas por habitante"** es el rótulo de una medida cada 1.000 habitantes (`CAP_P`).
- **Paraná, "fundada en 1730"**, en la ficha de datos, choca con la historia: dice que no tuvo acta de fundación y que 1730 es la creación del curato.
- **Buenos Aires, primer párrafo**: va de 1882 (La Plata) a 1820 (la Junta de Representantes) sin aviso.
- **Santiago del Estero**: "en su mayoría bilingües con el castellano" puede referirse a los hablantes de quichua o a los migrantes de Bolivia y Perú.
- **Los números de ley** se escriben con y sin punto ("Ley 1532", "Ley 14.037").
- **"Quiénes"**, como título corto de "Quiénes fueron y quiénes son", no dice de qué se trata. "Los pueblos" sería más claro.
- **Cuyo tiene dos nombres**: "Gobernación Intendencia de Cuyo" en Mendoza y San Juan, e "Intendencia de Cuyo" en San Luis.
