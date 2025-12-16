@echo off
set GIT_PATH="C:\Program Files\Git\cmd\git.exe"

echo Initializing Git repository...
%GIT_PATH% init
%GIT_PATH% add .
%GIT_PATH% commit -m "Initial commit: Keyboard Ninja MVP"
%GIT_PATH% branch -M main
echo Adding remote origin...
%GIT_PATH% remote add origin https://github.com/Serospapay/Keyboard-Ninja.git
echo Pushing to GitHub...
%GIT_PATH% push -u origin main
echo Done!
pause
