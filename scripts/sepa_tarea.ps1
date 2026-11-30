# Crea (o rehace) la tarea programada de Windows que captura SEPA todos los días desde la computadora del autor (30 de noviembre de 2026).
# Por qué en la computadora y no en GitHub: el portal de SEPA contesta 403 a las máquinas de GitHub Actions (docs/roadmap/SEPA.md).
# Se corre una sola vez, desde la raíz del repositorio:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sepa_tarea.ps1            (la rama main)
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sepa_tarea.ps1 -Rama claude/sepa-captura
# Qué deja:
# - C:\Users\<usuario>\datina-sepa\repo: una copia mínima del repositorio (solo los programas de la captura y el mapa de departamentos)
# - rama.txt: la rama que usa esa copia (si la rama deja de existir, usa main)
# - la tarea "Datina - captura de SEPA": todos los días a las 21, y apenas se prende la computadora si a esa hora estaba apagada. Corre
#   pythonw (sin ventana) con scripts\sepa_local.py --actualizar --registro, que pone al día la copia, baja los días que faltan, los sube
#   a las releases sepa-AAAA-Www y anota todo en datina-sepa\registros\
# Solo para el usuario actual y mientras tiene la sesión abierta: no pide permisos de administrador ni contraseña.
# Para sacarla: Unregister-ScheduledTask -TaskName "Datina - captura de SEPA"
param([string]$Rama = "main", [string]$Hora = "21:00")
$ErrorActionPreference = "Stop"
$carpeta = Join-Path $HOME "datina-sepa"
$repo = Join-Path $carpeta "repo"
New-Item -ItemType Directory -Force $carpeta | Out-Null
if (-not (Test-Path (Join-Path $repo ".git"))) {
    git clone --depth 1 --filter=blob:none --sparse --branch $Rama "https://github.com/germanargsmart/datina.git" $repo
    if ($LASTEXITCODE -ne 0) { throw "No se pudo clonar el repositorio" }
}
git -C $repo sparse-checkout set --no-cone /scripts/sepa_captura.py /scripts/sepa_local.py /sitio/datos/departamentos.topo.json
git -C $repo fetch --depth 1 origin $Rama
git -C $repo checkout --force FETCH_HEAD
Set-Content -Path (Join-Path $carpeta "rama.txt") -Value $Rama -Encoding ascii
$python = (Get-Command python).Source
$pythonw = Join-Path (Split-Path $python) "pythonw.exe"
if (-not (Test-Path $pythonw)) { $pythonw = $python }
$programa = Join-Path $repo "scripts\sepa_local.py"
$accion = New-ScheduledTaskAction -Execute $pythonw -Argument "`"$programa`" --carpeta `"$carpeta`" --actualizar --registro" -WorkingDirectory $carpeta
# desde mañana: si la primera hora ya pasó hoy, Windows la correría apenas se crea la tarea
$cuando = New-ScheduledTaskTrigger -Daily -At ([datetime]::Today.AddDays(1) + [timespan]::Parse($Hora))
$opciones = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
    -ExecutionTimeLimit (New-TimeSpan -Hours 3) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "Datina - captura de SEPA" -Action $accion -Trigger $cuando -Settings $opciones -Force `
    -Description "Baja los precios de SEPA (Precios Claros) que faltan y los sube a las releases de germanargsmart/datina. Ver docs/roadmap/SEPA.md." | Out-Null
Write-Output "Tarea creada: todos los días a las $Hora, con la rama $Rama. Copia en $repo, registros en $carpeta\registros"
