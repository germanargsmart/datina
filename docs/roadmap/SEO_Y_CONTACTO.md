# Estrategia de posicionamiento y de contacto (propuesta del 4 de diciembre de 2026)

Estado: propuesta, sin decisiones del autor todavía. Nada de esto está construido.

## Lo que ya está hecho (no se repite)

`sitemap.xml` con `lastmod` (88 direcciones), un Dataset de schema.org por tabla (291), `llms.txt`, MCP y API de datos, imagen al compartir por página,
el texto de los artículos y de las interpretaciones escrito en el HTML, `robots.txt` abierto (verificado en vivo el 4 de diciembre: `Allow: /`, sin
reglas de Cloudflare que bloqueen robots), título y descripción propios por página. La parte técnica no es el límite.

## Lo que no se sabe (hay que confirmarlo antes de gastar trabajo)

1. Si el autor dio de alta el sitio en Google Search Console y en Bing Webmaster Tools. En `docs/` no hay ninguna mención. Sin eso no hay forma de saber qué
   búsquedas traen gente ni qué páginas Google indexó.
2. Si hay medición de visitas. Tampoco figura en `docs/`.
3. Cuántas páginas indexó Google. La búsqueda `site:datina.com.ar` hecha desde esta sesión no sirve (la herramienta no respeta el operador).

## Por qué hoy no aparece (diagnóstico)

- Dominio de un mes (desde el 1 de noviembre de 2026) y sin enlaces desde otros sitios: es el límite real. Google no confía en un dominio sin referencias,
  por bueno que sea el contenido.
- Los títulos son "Trabajo | Datina" o "Chaco en números | Datina": no contienen lo que la gente escribe ("salarios por provincia", "pobreza en Chaco").
  La regla del autor (títulos de ficha en pregunta, sin cifras ni años) protege la redacción pero no ayuda a buscar. Es una decisión del autor.
- La unidad que Google ve es la página, no la ficha. Hay 88 páginas para cientos de fichas: una búsqueda como "tasa de mortalidad infantil en Salta" no tiene una
  página que la responda sola.

## Palancas, de mayor a menor impacto

### 1. Medir (semana 1, lo hace el autor)
- Search Console con la propiedad de dominio (verificación por DNS en Cloudflare) y enviar `sitemap.xml`.
- Bing Webmaster Tools (importa desde Search Console). Bing alimenta a ChatGPT, Copilot y DuckDuckGo.
- Cloudflare Web Analytics (sin cookies, gratis, un interruptor en el panel): visitas por página y de dónde llegan.
- Cada 15 días, mirar en Search Console qué consultas dan impresiones. Eso decide el resto.

### 2. Páginas que respondan una búsqueda concreta (la palanca "agresiva", la que se construye acá)
Una página por indicador y jurisdicción, con la cifra y su texto escritos en el HTML, por ejemplo `pobreza-chaco`, `salario-neuquen`. Ya existen los datos, la
interpretación automática y las 24 páginas de provincia como modelo. Reglas para que no se penalice:
- contenido propio de cada página (cifra, ranking, evolución, comparación con el país, fuente, tabla), nunca el mismo texto con otro nombre;
- empezar chico: los 10 indicadores más buscados (pobreza, salarios, desempleo, inflación, población, mortalidad infantil, alquileres, dólar, educación,
  delitos que no sean suicidio) por 24 jurisdicciones son 240 páginas. Primero 2 indicadores por 24 como prueba, y medir seis semanas;
- fuera: suicidio y todo lo sensible, como siempre;
- entran al sitemap y al enlazado interno (provincia ↔ tema ↔ artículo).
Qué buscar primero lo da Search Console (punto 1) y Google Trends. Sin esos datos se construye a ciegas.

### 3. Títulos y descripciones con las palabras de la búsqueda
Título propuesto: la pregunta se queda como h1 y en la página, y el `<title>` (lo que ve Google) pasa a "Salarios por provincia en Argentina: cuánto se gana en
cada una | Datina". La portada: "Datina | Estadísticas de Argentina por provincia: datos públicos y tablas descargables". No cambia lo que se lee en la página,
solo la pestaña y el resultado de Google. Hay que cambiar `TITULO_DE` en 03, `prueba_metadatos.py` y los inglés.

### 4. Autoridad: enlaces desde otros sitios (el límite real, lo hace el autor, lleva meses)
- Kaggle (ya hay `docs/roadmap/KAGGLE.md`): subir tablas con enlace a Datina. Kaggle tiene mucha autoridad.
- Wikipedia y Wikidata: citar Datina solo donde la tabla sea la mejor fuente o la única que desagrega por provincia (no meter enlaces por promoción: los borran).
- Periodistas de datos: Chequeado, La Nación Data, Infobae Data, Perfil, Letra P, Fundar, universidades y centros de estudio. Un mensaje corto con un dato propio que
  nadie tiene (los cruces, las rutas comerciales, las mudanzas, las encuestas juntas) y la oferta de la tabla descargable.
- Redes: X, LinkedIn y Bluesky con una cifra y su gráfico por semana (los videos de `video/` sirven). Los enlaces de redes no pasan autoridad, pero traen visitas y
  hacen que otros escriban de Datina.
- Directorios de datos abiertos: datos.gob.ar (portal nacional), Google Dataset Search (toma el schema Dataset que ya está), el portal de datos abiertos de
  Buenos Aires y los de cada provincia.
- Que cada artículo se pueda citar: botón "Citar" con la referencia lista.

### 5. Inglés (decisión ya tomada: no se abre ahora)
Hoy está en `noindex` por decisión del autor. Es una palanca futura (el público de investigadores y organismos internacionales busca en inglés). No se reabre acá.

### 6. Búsquedas con IA
`llms.txt`, el MCP y la API ya están. Faltan las altas en Bing (alimenta a los asistentes) y citas desde otros sitios: los asistentes citan lo que otros citan.

## Qué esperar

No hay garantía ni forma de acelerarlo sin pagar. Un dominio nuevo suele tardar de 3 a 6 meses en aparecer por búsquedas que no sean su nombre. Las páginas por
indicador y jurisdicción (punto 2) más los primeros diez enlaces de calidad (punto 4) son lo que más lo adelanta. Lo que no se hace: comprar enlaces, texto repetido,
páginas vacías. Google lo detecta y hunde todo el dominio.

## Contacto: por qué no funciona y qué hacer

Causa: "Enviar" abre el programa de correo de quien escribe. Falla en cualquier computadora sin programa de correo configurado y en la mayoría de los celulares con Gmail
web. Además pide cuatro campos obligatorios y la persona se va. El correo `contacto@datina.com.ar` existe (Email Routing de Cloudflare lo reenvía al autor).

Opciones:

A. **Formulario real con `/api/contacto`** (una función de Cloudflare Pages, como `/api/tendencias`): un campo de mensaje y un correo opcional, con control anti-spam
   (Cloudflare Turnstile, gratis, sin cookies). El mensaje llega por correo (con un servicio de envío tipo Resend, gratis hasta 100 por día) o por Telegram (se
   combina con el bot ya aprobado). Lleva secretos: lo configura el autor. Es la que más mensajes trae.
B. **"Avisar de un error en este dato"** en cada ficha, con la ficha ya identificada en el mensaje. Trae mensajes más útiles (qué dato, qué página) y es el motivo de
   escritura más natural para un sitio de datos. Usa la misma función que la opción A. Es un cambio visual: se consulta antes.
C. **Canal directo**: un botón de WhatsApp o de Telegram con el mensaje armado, y/o la suscripción por correo de novedades (hoy apagada). Sin servidor, pero la gente
   tiene que tener esas aplicaciones y el autor da su número o usuario.

Recomendación: A y B juntas (una sola función, dos puertas de entrada), con un mensaje simple de un solo campo obligatorio. Antes hay que mirar qué
envío de correo admite Cloudflare Pages desde una función (no lo hace solo) y decidir el canal de entrega.

Lo que arrastra tocar el contacto: `"formularios"` y su `assert` en 03, la regla E9 de `prueba_metadatos.py` (que reserva la palabra "formulario"), el párrafo "Tus
datos" de Sobre nosotros, los textos en inglés y `docs/deploy/CLOUDFLARE.md`.

## Entrega

Este documento no abre PR ni toca código. Cuando el autor elija, cada punto sale como un cambio por vez en la rama que corresponda, mirando antes los PR abiertos
(el CLAUDE.md pide un solo frente: el 28 de noviembre figuraba abierto el PR #200 del inglés, verificar si sigue).

## Decisiones del autor y avance (4 de diciembre de 2026)

- Altas hechas: Search Console (dominio, sitemap enviado), Bing Webmaster Tools y Cloudflare Web Analytics.
- Títulos de Google: sí, solo el `<title>`. Hecho en la rama `claude/seo-titulos`: `TITULO_GOOGLE` y `titulo_google()` en `03_construir_sitio.py` (25 páginas y las 24 de provincia). La pregunta de cada página y el título al compartir no cambian.
- Páginas por indicador y provincia: sí, prueba de 2 indicadores por 24 jurisdicciones (48 páginas). Pendiente: elegir los dos con Search Console y Google Trends.
- Contacto: formulario real más "Avisar de un error" en cada ficha. Pendiente: canal de entrega (correo o Telegram) y secretos, con el autor.
- Páginas por indicador y provincia: hechas en la misma rama (PR #214): `pobreza-en-<provincia>` y `salarios-en-<provincia>` (48 páginas, `scripts/seo_indicadores.py`), enlazadas desde cada perfil de provincia y entre sí. Falta decidir cuáles siguen (con Search Console y Google Trends).
- Contacto: entrega por correo con Resend (decisión del autor del 4 de diciembre de 2026). Hecho en la rama: `/api/contacto`, un solo campo obligatorio y «Avisar de un error» en el pie de cada ficha. Falta que el autor cargue las variables en Cloudflare: `docs/deploy/CONTACTO.md`. Sin ellas anda el respaldo de antes (abre el programa de correo).
