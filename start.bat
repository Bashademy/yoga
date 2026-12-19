@echo off
rem Starts the app on this computer and opens it in your browser.
cd /d "%~dp0"
set URL=http://localhost:8000
py -3 --version >nul 2>&1 && (start "" %URL% & py -3 -m http.server 8000 --bind 127.0.0.1 & goto :end)
python --version >nul 2>&1 && (start "" %URL% & python -m http.server 8000 --bind 127.0.0.1 & goto :end)
node --version >nul 2>&1 && (start "" %URL% & npx --yes serve -l 8000 . & goto :end)
echo This needs Python or Node.js. Install Python from https://www.python.org/downloads/ and run this again.
:end
pause
