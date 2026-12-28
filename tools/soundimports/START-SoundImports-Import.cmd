@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  echo Python 3.10 oder neuer ist erforderlich. https://www.python.org/downloads/windows/
  pause
  exit /b 1
)
if "%~1"=="" (
  py -3 "%~dp0SoundImports-Import.py" --live --out "%~dp0SoundImports-Daten"
) else (
  py -3 "%~dp0SoundImports-Import.py" --live --base "%~1" --out "%~dp0SoundImports-Daten"
)
echo.
echo Status und Importdateien siehe SoundImports-Daten. Bei Status 2 wurde der Vollkatalog noch nicht bestaetigt.
pause
