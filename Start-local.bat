@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 08
findstr /C:"DESIGN PREVIEW 08" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 08 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8771/?preview=8"
python -m http.server 8771 --bind 127.0.0.1
pause
