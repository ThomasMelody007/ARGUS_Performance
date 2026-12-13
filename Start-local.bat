@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 12
findstr /C:"DESIGN PREVIEW 12" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 12 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8775/?preview=12"
python -m http.server 8775 --bind 127.0.0.1
pause
