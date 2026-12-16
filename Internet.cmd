@echo off
setlocal
cd /d "%~dp0"
set "SHARE=1"
set "HOST=127.0.0.1"
set "PORT=3129"
where ssh.exe >nul 2>nul || (echo Install Windows OpenSSH Client first. & pause & exit /b 1)
call start.cmd
