@echo off
setlocal
cd /d "%~dp0"
set "RUNTIME="
for %%F in (node.exe) do set "RUNTIME=%%~$PATH:F"
if not defined RUNTIME for /d %%D in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%D\dependencies\node\bin\node.exe" set "RUNTIME=%%D\dependencies\node\bin\node.exe"
if not defined RUNTIME (
 echo Install Node.js 20 or newer from https://nodejs.org/
 pause
 exit /b 1
)
if not defined PORT set "PORT=3129"
echo Open http://127.0.0.1:%PORT% in your browser. Keep this window open.
"%RUNTIME%" server.js
pause
