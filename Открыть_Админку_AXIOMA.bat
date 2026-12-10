@echo off
chcp 65001 >nul
title Админка сайта AXIOMA
cd /d "%~dp0"

echo.
echo  =====================================================
echo     Бухгалтерская фирма «Аксиома» — Админка сайта
echo  =====================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo  [!] Не найден Node.js. Установите его с https://nodejs.org/
  pause
  exit /b 1
)

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:5174/api/admin/status' -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if errorlevel 1 (
  echo  [*] Запускаем локальный сервер админки AXIOMA...
  start "Сервер Админки AXIOMA (не закрывайте во время работы)" /min cmd /k "cd /d "%~dp0" && node serve.mjs"
  ping -n 3 127.0.0.1 >nul
) else (
  echo  [OK] Сервер админки уже запущен!
)

echo  [OK] Открываем Админку в браузере: http://127.0.0.1:5174/admin/
start "" "http://127.0.0.1:5174/admin/"
timeout /t 2 /nobreak >nul
exit /b 0
