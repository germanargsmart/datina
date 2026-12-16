# De dónde salen los datos del empleo en blanco (bajados el 26 de diciembre de 2026)

- `sipa_t21_*` y `sipa_t22_*`: Secretaría de Trabajo, Situación y evolución del trabajo registrado, septiembre de 2026 (provisorio), hojas T.2.1 y T.2.2. Miles de personas. https://www.argentina.gob.ar/sites/default/files/trabajoregistrado_2609_estadisticas.xlsx
- `indec_cgi_puestos.csv`: INDEC, Cuenta de generación del ingreso, miles de puestos de trabajo por trimestre, por la API de series de datos.gob.ar (324.1). El segundo trimestre de 2026 coincide con el informe: https://www.indec.gob.ar/uploads/informesdeprensa/cgi_10_266562BFDF4C.pdf
- `indec_eph_desocupacion.csv`: INDEC, EPH, tasa de desocupación por trimestre desde 2003, serie 42.3 de datos.gob.ar. El 8,3% del tercer trimestre de 2026 sale del informe del 18 de diciembre: https://www.indec.gob.ar/uploads/informesdeprensa/mercado_trabajo_eph_3trim26391DC18BAC.pdf
- El empleo privado de 1996 a 2026 por año: `datos/crudo/oede_empleo_ramas.csv` del sitio (OEDE).
