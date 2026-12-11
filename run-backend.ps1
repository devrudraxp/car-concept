# CAR CONCEPT backend launcher (Windows / XAMPP PHP)
# Usage:  powershell -ExecutionPolicy Bypass -File .\run-backend.ps1
$php = "C:\xampp\php\php.exe"
if (-not (Test-Path $php)) { $php = (Get-Command php -ErrorAction SilentlyContinue).Source }
if (-not $php) { throw "PHP not found. Install XAMPP or add php to PATH." }

Push-Location $PSScriptRoot
try {
    Write-Host "CAR CONCEPT PHP backend -> http://localhost:8000/api/health"
    & $php -S localhost:8000 -t backend backend/index.php
} finally {
    Pop-Location
}
