# De dónde salen estos datos

Bajados el 19 de diciembre de 2026 para los guiones "¿Qué vendemos los argentinos al mundo?" y "Históricamente, ¿qué nos trae los dólares?". No pasan por `01_descargar.py` ni entran al sitio.

- `indec_complejos_2025.csv` y `indec_complejos_2025_detalle.csv`: INDEC, "Complejos exportadores, año 2025" (4 de marzo de 2026, provisorio), resumen ejecutivo, cuadros 1 y 3 y textos de cada complejo. https://www.indec.gob.ar/uploads/informesdeprensa/complejos_03_2686A1604947.pdf
- `indec_rubros_1992_2025.csv`: INDEC, Intercambio Comercial Argentino, por la API de series de datos.gob.ar. Total y grandes rubros: series mensuales 74.3 sumadas por año (las anuales 74.1 de primarios y de industria vienen vacías). Mineral de cobre, material de transporte terrestre y petróleo crudo: series anuales 75.1. Millones de dólares de cada año.
- `onu_cuci2_1985_2000.csv`: Naciones Unidas, Comtrade, exportaciones de la Argentina al mundo, clasificación CUCI revisión 2, total, secciones (un dígito) y capítulos (dos dígitos). Millones de dólares de cada año. El INDEC no tiene los rubros por la API antes de 1992.
