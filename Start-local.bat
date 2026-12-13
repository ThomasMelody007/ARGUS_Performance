@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 17
findstr /C:"DESIGN PREVIEW 17" index.html >nul || (echo ERROR: Wrong folder. Extract the latest ZIP. & pause & exit /b 1)
python -c "import socket; s=socket.socket(); s.bind(('127.0.0.1',8780)); s.close()" 2>nul
if errorlevel 1 (echo ERROR: Port 8780 is already in use. Close the previous ARGUS server and try again. & pause & exit /b 1)
echo Serving Preview 17 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8780/?preview=17-refresh"
python -m http.server 8780 --bind 127.0.0.1
pause
