# Sexta revisión del editor: Población (29 de noviembre de 2026)

Unos 195 textos de la página Población en inglés. Se tomaron las 17 observaciones:

1. **El título de la pirámide con una provincia elegida** decía "CABA" y "Buenos Aires": ahora pasa por `nombreProv` de `TXP.poblacion`, que en inglés usa `EN.nom`. La prueba en Chrome elige solo la provincia de Buenos Aires y no lo vio.
2. **Los organismos con su nombre en inglés** en cada fuente: INDEC, DEIS, ANSES y ARCA.
3. **La frase de los cruces con el Censo**: "the share of ...", la etiqueta de la cobertura de salud ("People covered only by the public health system") y "nearly nonexistent" sin "and inverse".
4. **La nota de las jubilaciones**: el salario sobre el que se aporta, y los montos desde el primer año del índice expresados en pesos de hoy.
5. **La cifra destacada de los chicos de 5 a 14 años**, sin la doble negación de "−36,5% drop": "the projected change".
6. a 14. Estilo y lector:
   - "The number falls";
   - contra qué año se compara;
   - "people ages 15 to 64";
   - "salary of registered employees" y "pesos a month";
   - "Another 14 jurisdictions";
   - "percentage";
   - el año de cada provincia;
   - la nota de los aportantes;
   - las canastas.
15. **Los rótulos al final de las líneas** de las jubilaciones no entraban en 390 píxeles: "With extras" y "No extras", del largo del castellano. La leyenda lleva los nombres completos.
16. **"Secondary school"**, como en el resto del sitio.
17. **La bajada de la página** y la descripción de la ficha de envejecimiento.

## Lo que vio del castellano (para el autor, no se cambió)

- `TX["chicos-escuela"]` en `datina.js`: cuando alguna provincia sube, "la que menos cambia" nombra a la que más sube, y si suben todas, nombra dos veces a la misma. Hoy no se ve porque bajan las 24. El inglés ya tiene la lógica bien.
- `"adonse-nota"`: "valores menores a 0,4 pueden deberse al azar" se olvida de los negativos. El inglés dice "between minus 0.4 and 0.4".
- El texto del gráfico de madres adolescentes afirma que esas provincias "suelen tener también peores indicadores socioeconómicos" sea cual sea la correlación. Además dice "proporción de madres adolescentes", cuando lo que se mide es la parte de los nacimientos.
- La cifra destacada de los chicos de 5 a 14 años ("−36,5% bajan") tiene una doble negación.
- `TX.adolescentes`: "fueron 35.292, 69,9% menos" no dice contra qué año.
- `"envejecimiento-mch"`: en "Otras 14 jurisdicciones pasan a tenerlos", "tenerlos" no tiene a qué referirse.
- El mismo círculo se llama "el oscuro" en una nota y "el lleno" en la otra de la misma ficha.
- Los beneficios suspendidos se dejan de contar "desde abril de 2019" en una ficha y "desde 2020" en la otra: confirmar con el boletín si son cortes distintos.
