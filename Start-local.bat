@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 10
findstr /C:"DESIGN PREVIEW 10" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 10 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8773/?preview=10"
python -m http.server 8773 --bind 127.0.0.1
pause
