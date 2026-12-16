#!/usr/bin/env bash
# Guarda la carpeta video/ en el repositorio PRIVADO datina-videos (decisión del autor del 30/12/2026).
# El repositorio público (datina) no se toca: esta copia usa su propia carpeta de git, afuera del proyecto.
# Uso, desde cualquier lado:  bash video/scripts/guardar-privado.sh "qué cambió"
set -euo pipefail
V="$(cd "$(dirname "$0")/.." && pwd)"
R="$(cd "$V/.." && pwd)"
G="${DATINA_VIDEOS_GIT:-$(dirname "$R")/datina-videos.git}"
MSJ="${1:-Copia del $(date '+%d/%m/%Y %H:%M')}"
command -v cygpath >/dev/null && G="$(cygpath -m "$G")"
[ -d "$G" ] || { echo "No está $G. Cómo se arma: video/estilo/08-copia-privada.md"; exit 1; }
cd "$V"
g() { git --git-dir="$G" "$@"; }

[ "$(g symbolic-ref --short HEAD)" = main ] || { echo "La copia no está en main: no guardo nada."; exit 1; }
[ "$(gh repo view germanargsmart/datina-videos --json visibility -q .visibility)" = PRIVATE ] || { echo "datina-videos no figura como privado: no subo nada."; exit 1; }

# Lo de los videos que vive fuera de video/ (reglas y habilidades de Claude)
mkdir -p respaldo-claude/rules respaldo-claude/skills
cp "$R/.claude/rules/video.md" respaldo-claude/rules/
for s in analizar-reel descripcion-reel revisar-guion-video; do
  mkdir -p "respaldo-claude/skills/$s"; cp -r "$R/.claude/skills/$s/." "respaldo-claude/skills/$s/"
done

g add -A .
# Estas dos están en .gitignore para que nunca entren al repositorio público: acá se suman a mano
g add -f public/voz
[ -f COMO_TRABAJAMOS.md ] && g add -f COMO_TRABAJAMOS.md

# Controles antes de guardar
if g ls-files | grep -E '(^|/)\.env($|\.)|^node_modules/|^out/'; then echo "Hay una clave o una carpeta que no va: no guardo nada."; exit 1; fi
grande="$(g diff --cached --name-only --diff-filter=AM -z | xargs -0 -r -I{} find "{}" -maxdepth 0 -size +95M)"
[ -z "$grande" ] || { echo "GitHub no acepta archivos de más de 100 MB: $grande"; exit 1; }

# Si la carpeta pasó a otra rama del repositorio público, faltan archivos de golpe: no se borran de la copia
borrados="$(g diff --cached --name-only --diff-filter=D | wc -l)"
if [ "$borrados" -gt 20 ] && [ "${BORRAR_IGUAL:-no}" != si ]; then
  g reset -q
  echo "Faltan $borrados archivos que están en la copia. ¿La carpeta está en otra rama? No guardo nada. Si se borraron a propósito: BORRAR_IGUAL=si"; exit 1
fi

if g diff --cached --quiet; then echo "Nada nuevo para guardar."; else g commit -q -m "$MSJ"; fi
g push -q origin main
g fetch -q origin
[ "$(g rev-parse main)" = "$(g rev-parse origin/main)" ] && echo "Guardado en datina-videos: $(g log -1 --format='%h %s')"
