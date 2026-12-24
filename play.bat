@echo off
title Jingle Spells - keep this window open while you play
if not exist "%~dp0game\index.html" goto notunzipped
if not exist "%~dp0windows\serve.ps1" goto notunzipped
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\serve.ps1"
if errorlevel 1 pause
exit /b

:notunzipped
echo.
echo  The game files are missing. Most likely the zip has not been unzipped yet.
echo.
echo  Close this window, right-click the zip file, choose "Extract All",
echo  then open the new folder and double-click "play" there.
echo.
pause
