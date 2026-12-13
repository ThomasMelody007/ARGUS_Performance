@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 14
findstr /C:"DESIGN PREVIEW 14" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 14 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8777/?preview=14"
python -m http.server 8777 --bind 127.0.0.1
pause
