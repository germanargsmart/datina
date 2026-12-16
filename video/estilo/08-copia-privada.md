# La copia privada de los videos

Desde el 30 de diciembre de 2026, todo lo de `video/` se guarda en el repositorio **privado** `germanargsmart/datina-videos`. El público, `datina`, lleva solo los datos y el sitio.

## Guardar

Al terminar una tanda de trabajo, desde la raíz del proyecto:

`bash video/scripts/guardar-privado.sh "qué cambió"`

El programa controla que el repositorio siga siendo privado y que no entre la clave, suma las voces, guarda y sube.

## Cómo está armado

- La raíz del repositorio privado es esta carpeta, `video/`.
- Su carpeta de git está afuera del proyecto, al lado: `datina-videos.git`. Por eso `git status` del proyecto no la ve, y un `git add` común nunca sube nada al privado.
- `public/voz` sigue en `.gitignore` a propósito, para que nunca entre al repositorio público. El programa la suma a mano.
- El programa frena si faltan más de 20 archivos de golpe, que es lo que pasa cuando la carpeta quedó en otra rama.
- `respaldo-claude/` tiene copias de las reglas y habilidades de `.claude/` que usan los videos.

## Qué no se sube

- `.env` (la clave), `node_modules/` y `out/` (los videos exportados van a Drive).
- Las fotos sin licencia comprobada: `public/comercio-fotos/`, `public/local/`, `datos/comercio-fotos/originales/` y los billetes de `datos/billetes/`.

## Las ramas

- `main`: lo vigente.
- `archivo/...`: la carpeta `video/` de las cinco ramas del repositorio público, tal como estaba el 30 de diciembre de 2026, y `archivo/remotion-local`, la versión que solo estaba en la computadora. No se tocan: las cinco públicas se borraron ese día, con el sí del autor, así que esta es la única copia en GitHub. Lo que esas ramas tenían fuera de `video/` está en `respaldo-claude/ramas-publicas/`.

## Recuperar todo en otra computadora

1. Bajar `datina` (el sitio y sus datos).
2. Bajar `datina-videos` dentro de esa carpeta, con el nombre `video`.
3. `npm install` en `video/`, y volver a escribir la clave en `.env`.
4. En esa computadora la carpeta de git queda adentro de `video/`: se guarda con `git add`, `git add -f public/voz`, `git commit` y `git push`.

## Desde la nube

Todavía no se probó. Una sesión que haga videos trabaja en `datina-videos`, nunca en una rama de `datina`. Las voces que grabe se suben con `git add -f public/voz`: las de PISA, del sueldo docente y de la pobreza se perdieron de vista por no hacerlo.

La regla está solo en esta computadora: `main` de `datina` todavía no la tiene, así que hay que decírsela a la sesión de la nube.
