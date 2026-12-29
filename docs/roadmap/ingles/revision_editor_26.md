# Vigesimosexta revisión del editor: Cruces, Sobre nosotros, Usar los datos, Contacto y la 404 (29 de diciembre de 2026)

Unos 350 textos nuevos: los 62 indicadores, 20 temas, 25 fuentes y 49 textos del código de Cruces (`scripts/en/partes/cruces.js`), 16 de Usar los datos (`usar-datos.js`) y unos 180 fijos de `textos.json`. Cada uno se
comparó con su castellano, en los archivos y en las páginas armadas. El editor marcó 31 puntos.

## Aplicadas

1. **Espacios alrededor de los enlaces**: "the Contactpage", "( Creative Commons Attribution 4.0license)" y "Data catalog , which". El texto de cada lado de un enlace conserva los espacios del castellano, así que el inglés tiene que partirse en el mismo lugar.
2. **Los rótulos de la matriz y de la regresión**: cortados a 16 letras, cuatro pares de indicadores decían lo mismo ("Support for the" gobierno y presupuesto). Los nombres largos llevan uno corto (`ROTULOS` en `cruces.js`), y dos iguales frenan el armado.
3. **El valor p**: "unlikely to be due to chance" es la lectura equivocada. Va "a relationship like it is unlikely to appear by chance alone", como en el resto de la página.
4. **El nombre de la herramienta** Elecciones por mesa es "Elections by polling station", como en el menú.
5. **Calcos**: "The text" y no "The texts", "as long as you credit" y no "by crediting", "least-squares linear regression", "the year you accessed it", "If it did not open" y la R² explicada como en el glosario de la página.
6. **Para quien lee de afuera**: "the 24 jurisdictions (23 provinces and Buenos Aires City)", "in Argentina's national assessment" en los dos indicadores de Aprender, Fundar como "think tank", datos.gob.ar como "the government's open data portal", "Argentina's Supreme Court" y la sigla VIF desarrollada en la nota.
7. **"Freely licensed"** en lugar de "free" para los escudos y las fotos, que se leía como gratis.
8. **Las transferencias no automáticas** dicen "adjusted for inflation to" y el año, como los ATN.
9. Los puntos 7, 12, 13, 15, 16, 19, 20, 21, 24, 25 y 30 de su lista, tal como los propuso: gramática y frases que se podían leer de dos maneras.

## Segunda vuelta: los rótulos cortos

Los rótulos cortos de la matriz y de la regresión se escribieron después de la primera vuelta, y el editor los revisó aparte, junto con las unidades del voto y los trimestres del calendario (32 textos, 19 observaciones). Cuatro rótulos decían otra cosa que su indicador:

- "Weight in Congress" se leía como el peso de la provincia. Va "Congress seats per resident".
- "Government support" es la ayuda que da un gobierno, y "Budget support", la que recibe un presupuesto. Van "Backed government in Congress" y "Backed budget in Congress".
- "Older people per 100" perdía el denominador. Va "Old-age dependency ratio", como en Población.

También se aplicaron los que se entendían mal al cortarse (cobertura, salario, cargos provinciales, nacidos en otra provincia, AUH), los del glosario ("Investment per student", "Households, unmet basic needs"), "first round of the presidential election" en la participación ("first-round presidential vote" en el voto al oficialismo, para que entre en el eje) y casi todos los de gusto. Quedan tres nombres nuevos: "Internet connections", "Internet speed" y "Enrolled in secondary school".

No se aplicaron "three-year average" (el castellano dice "promedio 3 años", y la prueba compara las cifras de los dos idiomas) ni "ATN Treasury contributions" (perdía "per resident").

## No aplicada

- **La descripción para Google de Cruces**: el editor propone decir que es una herramienta de Datina. Queda la fórmula de las demás páginas ("Every figure comes with its source and its period"), la misma de Ordenar las 24.

## Del castellano, sin tocar

- `scripts/datina.js`, `sugerencia` de `CRUCES_TX`: pasa todo el segundo nombre a minúsculas y queda "Maternidad adolescente y aprender, matemática". Aprender es un nombre propio.
- `scripts/datina.js`, `claras`, y `scripts/plantilla.html`, nota de la regresión: "es poco probable que se deba al azar" es la lectura equivocada del valor p. La frase de la dispersión, en la misma página, lo dice bien.
- `datos/manual/explicadores.json`, Cruces: nombra "la vista Regresión múltiple", y la pestaña se llama "Avanzado". También cita el botón "Ver la evolución", que cuando hay años dice "Ver la evolución desde" y el año.
- `scripts/plantilla.html`, Usar los datos: "Cada ficha lo enlaza al final de su fuente" no vale para Cruces, Ordenar las 24, Diagnóstico y Departamentos, que no llevan "de dónde sale".
- Sobre nosotros: las banderas dicen "Public domain" en inglés, y los escudos y las fotos, "dominio público".
- La 404: su `<base href="/">` hace que "Saltar al contenido" lleve a la portada y no al contenido de la página. La versión en inglés tiene lo mismo.
- Cruces, indicadores casi repetidos: "sin cobertura" y "solo con cobertura pública" dan lo mismo en las seis jurisdicciones que miró el editor, y las dos medidas de necesidades básicas insatisfechas, lo mismo salvo el redondeo en la que comparó. Las dos de cloacas dan distinto con una descripción casi igual. No se averiguó la causa.
