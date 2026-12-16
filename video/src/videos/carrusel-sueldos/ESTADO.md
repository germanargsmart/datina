# Carrusel "¿Dónde se gana más?"

Muestras del 22 de diciembre de 2026 (el autor: "Armá las láminas"). **Sin aprobar y sin publicar.** Es el primero de los tres carruseles que propone `estilo/fuentes/informe-v12-carruseles.md`, y acompaña al reel de sueldos del 24 de diciembre.

- **Láminas:** seis, de 1080x1350, en `out/carrusel-sueldos/lamina-1.png` a `lamina-6.png`. La pregunta, las dos puntas, las 24 en dos listas, qué cuenta el dato y el cierre.
- **Armar:** desde `video/`, `python scripts/preparar-carrusel-sueldos.py` (los datos, con sus controles) y `node scripts/laminas-carrusel-sueldos.mjs`. Entrada propia, sin tocar `Root.tsx`.
- **Datos:** OEDE, septiembre de 2026, el mismo mes que el reel, desde `datos/neuquen/sueldos_zonas.csv`. Buenos Aires junta sus dos zonas según su empleo registrado (primer trimestre de 2026, el último publicado en `datos/crudo/`), con la cuenta del sitio.
- **Escala:** las dos listas usan la misma: desde cero, con tope en Neuquén.
- **Imágenes:** solo el satélite de la NASA, de dominio público. No pide crédito en el copy.

**Antes de publicar:** el sitio muestra mayo de 2026 y la última lámina manda ahí. Tiene que mostrar septiembre, o el carrusel tiene que pasar a mayo.
