@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 04
findstr /C:"DESIGN PREVIEW 04" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 04 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8767/?preview=4"
python -m http.server 8767 --bind 127.0.0.1
pause
