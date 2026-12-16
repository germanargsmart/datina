#!/bin/sh
# sh pintar.sh CARPETA escena1 escena2 ... : pinta varias escenas a la vez
S="$1"; shift
printf '%s\n' "$@" | OMP_NUM_THREADS=1 xargs -P 8 -I{} sh -c 'python escenas.py {} "'"$S"'" > "'"$S"'"/{}.log 2>&1 || (echo FALLO {}; tail -2 "'"$S"'"/{}.log)'
