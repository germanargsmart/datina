# Decimoquinta revisión del editor: Sector externo (1 de diciembre de 2026)

Unos 430 textos de la página Sector externo en inglés: las interpretaciones de `LEAD` y `TX`, las notas y el texto de las reservas, los textos de `TXP.externo`, las cifras destacadas y los minigráficos de `scripts/en/comun.js`, las trece fichas, la página, "Para entender los datos", las columnas y unos 220 valores nuevos (países, territorios y complejos exportadores). Se tomaron 27 de sus 28 observaciones, una de ellas en parte:

1. **Tres encabezados de "Ver tabla" tomaban el nombre de otra página**:
   - `capital` decía "Buenos Aires City" (de la confianza del consumidor);
   - `bienes`, "Durable goods and real estate";
   - `otras`, "Other causes (% of deaths)".
   
   Ahora van en "columnas_ficha" de cada ficha, con `total` y `combustibles`. Cuando otras páginas con `saldo`, `origen` o `destino` pasen al inglés, necesitan sus propios nombres.
2. **Los montos negativos** ("US$−2,126 million") pasan a "−US$2,126 million" (`usdS`).
3. **El eje de "¿Con qué países…?"** decía "5 mil" en inglés: pasa a `TXP.externo` (`ejeSocios`). El castellano no cambia.
4. **"¿Qué le vende y qué le compra?"** sin el calco "worth … with Brazil": "Average value per kilogram sold: US$1.10 for Brazil…". Además, sin la oración rota cuando no hay peso.
5. "Exports were unchanged", en plural.
6. **Con CABA elegida**, los destinos ya no dicen "the province".
7. Los máximos de las series con "From X through Y".
8. **Los cuadros de las áreas apiladas** decían "Total 87,111 millions of dollars": ahora "million dollars".
9. **Todos los montos en dólares** como "US$X million", también en los cuadros de las reservas.
10. **Un solo nombre para cada rubro**:
    - "manufactures of agricultural origin" y "of industrial origin";
    - "Agro-industry" en lugar de "Agribusiness" (en Estados Unidos incluye el campo, que acá es otro rubro);
    - "Primary products", "Capital goods", "Consumer goods" e "Intermediate goods";
    - y las columnas que decían "millions of US$", con la misma forma.
11. a 20. La redacción:
    - las cifras sin voz pasiva;
    - "Which countries does Argentina sell more to than it buys from?";
    - "The sectors and complexes that exported the most" (no las empresas);
    - las importaciones;
    - el valor por kilo;
    - la cuenta corriente ("goods showed…", "counting goods, services…");
    - el sujeto del texto de las reservas;
    - "exports to China grew the most";
    - la nota de los socios a lo largo del tiempo.
21. En parte: la nota de la cuenta corriente nombra el sexto manual del FMI (BPM6) y dice "when ownership changes". No se cambió "abroad" por "goods of foreign origin" en el origen provincial: el editor no lo confirmó con el INDEC.
22. a 28. Otros arreglos:
    - "From gross to net" para "De dónde salen";
    - "repurchase agreements (repos)" la primera vez;
    - los nombres de Estados Unidos ("Ivory Coast", "Macau", "East Timor", "All countries");
    - la presentación de la página ("the exchange rate, interest rates and the money supply") y los títulos de los artículos ("when the peso is weak", también en Turismo y en la portada);
    - INDEC explicado una sola vez por ficha;
    - el cuadro de los complejos compara "from a year earlier";
    - "1 month" en singular.

## Lo que vio del castellano (para el autor, no se cambió)

- **El texto de "¿Qué le vende y qué le compra?"**: sin datos de peso dice "valió sin dato con Brasil". Aun con datos, "Valió X dólares con Brasil" suena raro.
- **El texto de las exportaciones por provincia** cuenta "provincias" con CABA adentro (son jurisdicciones).
- **Los destinos de la provincia elegida** dicen "lo que exportó la provincia" también con CABA.
- **"Entre los seis primeros países"** y "el primer país de destino" incluyen a la Unión Europea, y "Sin contar las zonas que agrupan varios países" la deja: solo se filtran las claves que empiezan con "resto".
- **El cuadro de los complejos** dice "frente al año anterior" y compara semestres.
- **"La primera ficha", "más arriba" y "más abajo"** (el texto de la cuenta corriente y las notas de la balanza y la cuenta corriente) no funcionan ahora que se ve un capítulo por vez.
- **La nota de los socios a lo largo del tiempo** une dos oraciones con una coma: "…que más pesaron en 2025, la tabla descargable tiene todos".
- **Plurales que fallan**: "En 1 meses" (nota de las reservas netas) y "en 1 años, el último en X" (texto de la balanza).
- **El texto del valor por kilo** pone 2025 en presente ("son productos primarios").
- **"Extranjero"** en la nota del origen provincial no dice que se refiere a bienes de origen extranjero.
