# Automated Deployment Script for GCP VM
# Usage: .\deploy.ps1 -GcpIp "YOUR_GCP_VM_IP" -User "YOUR_USERNAME"

param (
    [string]$GcpIp = "",
    [string]$User = "",
    [string]$ProjectPath = "~/seglko-new"
)

if (-not $GcpIp -or -not $User) {
    Write-Host "Please provide GCP IP and Username:" -ForegroundColor Yellow
    Write-Host "Example: .\deploy.ps1 -GcpIp 34.xxx.xxx.xxx -User ubuntu" -ForegroundColor Cyan
    exit 1
}

Write-Host "🚀 Connecting to GCP VM ($User@$GcpIp) and deploying..." -ForegroundColor Green

$remoteCommands = @"
cd $ProjectPath
git pull origin main
docker compose down
docker compose up -d --build
docker image prune -f
docker ps
"@

ssh "$User@$GcpIp" $remoteCommands

Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
