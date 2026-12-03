@echo off
title Server Perkopian (Laravel + Next.js)

set "PHP_EXE=php"
for /d %%D in ("C:\laragon\bin\php\php-8.4*") do (
    if exist "%%D\php.exe" set "PHP_EXE=%%D\php.exe"
)

start "Backend Laravel (Port 8000)" cmd /k "cd /d D:\perkopian\backend-laravel && "%PHP_EXE%" artisan serve"
start "Frontend Next.js (Port 3000)" cmd /k "cd /d D:\perkopian\frontend-nextjs && npm run dev"

timeout /t 3 /nobreak > nul
start http://localhost:3000