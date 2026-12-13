@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 18
findstr /C:"DESIGN PREVIEW 18" index.html >nul || (echo ERROR: Wrong folder. Extract the latest ZIP. & pause & exit /b 1)
python -c "import socket; s=socket.socket(); s.bind(('127.0.0.1',8781)); s.close()" 2>nul
if errorlevel 1 (echo ERROR: Port 8781 is already in use. Close the previous ARGUS server and try again. & pause & exit /b 1)
echo Serving Preview 18 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8781/?preview=18-refresh"
python -m http.server 8781 --bind 127.0.0.1
pause
