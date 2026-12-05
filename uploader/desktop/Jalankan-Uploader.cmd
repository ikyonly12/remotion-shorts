@echo off
rem Menjalankan Sosmed Uploader dari folder proyek (mode pengembangan).
rem Untuk aplikasi .exe mandiri jalankan:  npm run pack
cd /d "%~dp0"
if not exist "node_modules\electron\dist\electron.exe" (
  echo Pertama kali: memasang dependensi ^(npm install^) ...
  call npm install --no-audit --no-fund
)
start "" "node_modules\electron\dist\electron.exe" .
