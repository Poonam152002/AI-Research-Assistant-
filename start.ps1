# ==============================================================
# start.ps1 – Windows PowerShell convenience startup script
# ==============================================================
# Usage: .\start.ps1
# Starts the backend and frontend in separate terminal windows.

param(
    [switch]$BackendOnly,
    [switch]$FrontendOnly
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Definition

function Start-Backend {
    Write-Host "Starting backend..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList @(
        "-NoExit",
        "-Command",
        "cd '$Root\backend'; " +
        "if (!(Test-Path .venv)) { python -m venv .venv }; " +
        ".venv\Scripts\Activate.ps1; " +
        "pip install -r requirements.txt -q; " +
        "uvicorn main:app --reload --host 0.0.0.0 --port 8000"
    )
}

function Start-Frontend {
    Write-Host "Starting frontend..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList @(
        "-NoExit",
        "-Command",
        "cd '$Root\frontend'; " +
        "npm install; " +
        "npm run dev"
    )
}

if (!$FrontendOnly) { Start-Backend }
if (!$BackendOnly)  { Start-Frontend }

Write-Host ""
Write-Host "Backend  → http://localhost:8000" -ForegroundColor Green
Write-Host "API Docs → http://localhost:8000/docs" -ForegroundColor Green
Write-Host "Frontend → http://localhost:5173" -ForegroundColor Green
