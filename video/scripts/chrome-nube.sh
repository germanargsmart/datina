#!/bin/sh
# Navegador para Remotion en las sesiones de Claude Code en la nube (22 de diciembre de 2026). Remotion abre Chrome con
# --no-proxy-server y --proxy-server='direct://': así no pasa por el proxy de la nube, la conexión directa no tiene un
# certificado en el que confíe y no llegan las letras de Google (net::ERR_CERT_AUTHORITY_INVALID). Este envoltorio saca
# esas tres opciones y abre el headless shell de Playwright de la imagen, que va por el proxy (HTTPS_PROXY) con su
# certificado. No apaga ninguna verificación de certificados.
# Uso, desde video/:  CHROME=$PWD/scripts/chrome-nube.sh npm run inspeccionar -- <id>
#                     npx remotion render <id> salida.mp4 --browser-executable=$PWD/scripts/chrome-nube.sh
for arg do
  shift
  case $arg in
  --no-proxy-server | --proxy-server=* | --proxy-bypass-list=*) ;;
  *) set -- "$@" "$arg" ;;
  esac
done
exec "${CHROME_REAL:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}" "$@"
