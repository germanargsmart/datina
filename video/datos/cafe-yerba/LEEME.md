# Café o yerba: los datos (29 de diciembre de 2026)

- **INDEC**, https://comex.indec.gob.ar (pedido filtrado por producto, `commerceType=import|export`, `period=yearly`, 2002 a 2025). Con `imports` en plural devuelve exportaciones sin avisar.
- **Café** = importado menos exportado de 0901 y 2101.11, en los kilos con que cruza la aduana. Hay dos cuentas: sin las preparaciones (2101.12), la del plan, y con ellas, la elegida (el autor dijo que sí el 29 de diciembre de 2026). El USDA cuenta la 2101.12 como café soluble, y en 2012 y 2013 Brasil declaró como soluble unos 4 millones de kilos que antes y después van como preparaciones: sin ellas la serie da un salto falso.
- **Yerba** = salida de molino al mercado interno, INYM (`datos/crudo/sspmi_yerba_mate.csv`, variable 242), desde 2005.
- **Población**: INDEC base Censo 2001 (hasta 2009), base 2010 (2010 a 2021) y base 2022 (desde 2022). En la comparación de países, Banco Mundial para todos.
- **Hoja verde por departamento**: Ministerio de Agricultura (variable 237), dónde se cosecha. El 16,8% de Corrientes del INYM (variable 245) es la hoja que ingresa a secaderos de esa provincia.
- **Otros países**: ONU, por WITS (partida 0903.00). Siria no informa: se usa lo que le vende la Argentina. Líbano no tiene 2025 y Chile no tiene kilos en 2024.
- **Controles**: los países suman el total del INDEC en cada año. El total de café y preparaciones de 2025 (36,9 millones de kilos) coincide con el del informe del Ministerio de Agricultura de Brasil.
- **USDA** (en grano verde): sin las preparaciones, nuestra cuenta da entre 21% y 35% menos en cinco de los seis años mirados (2002, 2010, 2020, 2022 y 2024) y 10% más en 2023. Con las preparaciones, entre 12% menos y 2% más, salvo 2023 (46% más).
- **Veinte años** (2003 a 2005 contra 2023 a 2025, con preparaciones): 9,9% menos en kilos y 2,5% más en grano verde. Por eso se dice "no creció" o "casi igual", nunca "menos".
- **Sin comprobar:** si la salida de molino del INYM incluye la yerba que se importa ya envasada. Las importaciones de Uruguay se cruzaron con lo que declara haberle vendido Brasil (cerca de 1% de diferencia), pero no con la aduana uruguaya.
