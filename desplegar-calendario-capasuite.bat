@echo off
cd /d "%~dp0"
set NODE_USE_SYSTEM_CA=1
echo Desplegando syncCapaSuiteCalendar...
call firebase deploy --only functions:syncCapaSuiteCalendar --project gest-grupos-hotel
echo.
echo Terminado. Avisa a Claude.
pause
