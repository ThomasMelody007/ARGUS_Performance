@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 13
findstr /C:"DESIGN PREVIEW 13" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 13 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8776/?preview=13"
python -m http.server 8776 --bind 127.0.0.1
pause
