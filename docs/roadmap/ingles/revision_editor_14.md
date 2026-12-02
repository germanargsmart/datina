# Decimocuarta revisión del editor: Cuentas públicas (1 de diciembre de 2026)

Unos 190 textos de la página Cuentas públicas (gobierno) en inglés: las interpretaciones de `LEAD`, las ocho notas, los textos de `TXP.gobierno`, las cifras destacadas, indicadores y minigráficos de `scripts/en/comun.js`, las ocho fichas, la página, "Para entender los datos", las columnas y los nombres de los impuestos y del gasto. Se tomaron sus 26 observaciones, salvo la mitad de la última:

1. **"Non-automatic transfers", nunca "discretionary"**: el castellano prohíbe "transferencias discrecionales" (`.claude/rules/redaccion.md`), y el resto del sitio en inglés ya decía "non-automatic". Desde ahora la prueba del inglés (`GLOSARIO` en `scripts/prueba_ingles.py`) frena "discretionary transfers".
2. **Finanzas de las provincias, vista "Balance"**: la cantidad de jurisdicciones con superávit va siempre en número, como en castellano. Antes, con una sola, decía "one jurisdiction".
3. a 5. **Tres textos que se leían mal**:
   - La deuda por habitante del país ya no queda pegada a La Pampa, y "La Rioja was second".
   - En la coparticipación, el rango por habitante es "the total".
   - La deuda de la provincia elegida dice "of the debt".
6. **INDEC con su nombre en inglés** en cada ficha que lo nombra (regla 6).
7. La serie de las finanzas provinciales está en **"the Correlations page, in Spanish"**, el nombre del menú.
8. a 10. La redacción:
   - La deuda nacional va en US$ ("US$474,198 million").
   - El empleo nacional cuenta "from 341,692 in July 2022".
   - Los máximos van con "From 2016 through 2025".
11. Un solo nombre, **"overall balance"**: en la descripción de la ficha y en "Para entender los datos".
12. a 18. Otros arreglos de redacción:
    - la cifra de los impuestos provinciales;
    - la deuda por acreedor, en oraciones cortas;
    - los rótulos de la deuda provincial entre comillas;
    - "in 16 of the 24 jurisdictions" con `EN.de24`, que también escribe "in all 24" y "in none";
    - las jurisdicciones atrasadas ("is shown with its 2024 figures");
    - el empleo de la provincia elegida, con los cargos primero;
    - "Each province reports its own figures" y el botón “National” entre comillas.
19. a 25. Para lectores de afuera:
    - ARCA es "the federal tax and customs agency";
    - "shares almost all national taxes";
    - qué es el esquema ahorro inversión financiamiento;
    - "current pesos";
    - "statistical fee";
    - tres columnas que no decían de qué eran el porcentaje o el sí o no;
    - el cuadro de cada impuesto ("of national tax revenue");
    - "provincial positions" en la leyenda corta;
    - "debt still pending restructuring";
    - el Banco de la Nación Argentina explicado.
26. **La Secretaría de Hacienda** se llama "Secretariat of the Treasury" en todo el sitio (la fuente de la obra pública decía "Treasury Secretariat").

Lo que no se tomó del punto 26: "both in Spanish" y "Two pages in Spanish" siguen escritos a mano. Cuando Energía o Instituciones políticas tengan inglés, hay que sacarlos, como en las demás páginas que enlazan a algo en castellano.

## Lo que vio del castellano (para el autor, no se cambió)

- **Cuentas de la Nación**:
  - `fin_min` es un mínimo: si todos los años tuvieran superávit, el texto llamaría "el superávit financiero más grande" al más chico.
  - El texto dice "un superávit de 0,2%" sin "del PBI".
- **Finanzas de las provincias, vista "Resultado"**:
  - escribe "1 jurisdicciones";
  - con ningún superávit, llama "el mayor superávit" a un número negativo.
- **Finanzas de las provincias, vistas "Recursos propios" y "Personal"**: nombran la provincia más alta y la más baja sin decir que lo son.
- **Jurisdicciones atrasadas**: una vista dice "todavía no publicó X: figura con Y" y las otras dos, solo "figura con Y".
- **La deuda de las provincias, por habitante**: "sin contar La Pampa, que no informó su deuda: 780 mil pesos por habitante" pega la cifra a La Pampa, y en "y le seguía La Rioja" no queda claro a quién sigue.
- **La coparticipación, en % de los ingresos**:
  - "sin contar La Pampa" va al lado de "16 de las 24 jurisdicciones", que sí la cuenta con 2024;
  - con 24 o con 0 escribiría "24 de las 24" (no usa `deLas24`).
  - Lo mismo pasa con los bonos en la deuda, si ninguna provincia tiene más de la mitad en bonos.
- **La coparticipación, por habitante**: "Por habitante, iba de" queda ambiguo después de "El X% fue coparticipación federal".
- **La nota de la coparticipación**: "CABA y Tierra del Fuego, que en 1988 no eran provincias": CABA tampoco lo es hoy.
- **Empleo público**: el total de "cargos ocupados" incluye los cargos presupuestados de La Pampa y San Luis.
- **La descripción de f-fiscal** dice "resultado fiscal", y el resto de la página, "resultado financiero".
- **La deuda de la provincia elegida, por acreedor**: no dice "de su deuda", y con CABA y Buenos Aires escribe "el 0,0%, con el Gobierno nacional".
