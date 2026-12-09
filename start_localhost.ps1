# Launch MY JOURNEY locally (FastAPI AI Gateway + Flutter Web Frontend)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting MY JOURNEY FastAPI AI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Cyan
$backendProcess = Start-Process -FilePath "python" -ArgumentList "-m uvicorn main:app --host 127.0.0.1 --port 8000" -WorkingDirectory "$root\backend" -PassThru

Write-Host "Starting MY JOURNEY Web Frontend on http://127.0.0.1:8080 ..." -ForegroundColor Green
$webDir = "$root\build\web"
if (-Not (Test-Path $webDir)) {
    Write-Host "Web build not found. Building Flutter Web first..." -ForegroundColor Yellow
    Push-Location $root
    flutter build web
    Pop-Location
}

$frontendProcess = Start-Process -FilePath "python" -ArgumentList "-m http.server 8080 --bind 127.0.0.1 --directory `"$webDir`"" -PassThru

Write-Host "`nMY JOURNEY is live!" -ForegroundColor Green
Write-Host "  Frontend: http://127.0.0.1:8080"
Write-Host "  Backend API Docs: http://127.0.0.1:8000/docs"
Write-Host "`nPress Enter to stop both servers..." -ForegroundColor Gray
Read-Host

Stop-Process -Id $backendProcess.Id -ErrorAction SilentlyContinue
Stop-Process -Id $frontendProcess.Id -ErrorAction SilentlyContinue
