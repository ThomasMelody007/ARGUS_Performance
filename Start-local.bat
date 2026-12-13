@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 03
findstr /C:"DESIGN PREVIEW 03" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 03 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8766/?preview=3"
python -m http.server 8766 --bind 127.0.0.1
pause
