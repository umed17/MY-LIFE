@echo off
chcp 65001 >nul
echo MY LIFE — оғоз...
start "MY LIFE API" cmd /k "cd /d "%~dp0backend" && npm run dev"
timeout /t 2 /nobreak >nul
start "MY LIFE Web" cmd /k "cd /d "%~dp0frontend" && npm run dev"
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173/"
echo Браузер кушода шуд: http://localhost:5173/
echo Файли index.html-ро мустақиман кушо НАКУНЕД.
pause