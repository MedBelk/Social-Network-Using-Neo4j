# Quick Start - Docker Development

Write-Host "🚀 Starting Social Network Application with Docker..." -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "Checking Docker status..." -ForegroundColor Yellow
docker info 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker is not running. Please start Docker Desktop and try again." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker is running" -ForegroundColor Green
Write-Host ""

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found. Creating from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created. Please update it with your credentials if needed." -ForegroundColor Green
    Write-Host ""
}

# Stop any existing containers
Write-Host "Stopping any existing containers..." -ForegroundColor Yellow
docker-compose down 2>&1 | Out-Null
Write-Host "✅ Cleaned up existing containers" -ForegroundColor Green
Write-Host ""

# Build and start containers
Write-Host "Building and starting containers (this may take a few minutes)..." -ForegroundColor Yellow
Write-Host ""
docker-compose up --build -d

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Application started successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📱 Access your application:" -ForegroundColor Cyan
    Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
    Write-Host "   Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host ""
    Write-Host "📊 View logs:" -ForegroundColor Cyan
    Write-Host "   docker-compose logs -f" -ForegroundColor White
    Write-Host ""
    Write-Host "🛑 Stop application:" -ForegroundColor Cyan
    Write-Host "   docker-compose down" -ForegroundColor White
    Write-Host ""
    
    # Wait a moment for services to start
    Start-Sleep -Seconds 3
    
    # Show container status
    Write-Host "Container Status:" -ForegroundColor Cyan
    docker-compose ps
    
}
else {
    Write-Host ""
    Write-Host "❌ Failed to start application. Check the logs above for errors." -ForegroundColor Red
    Write-Host ""
    Write-Host "View detailed logs with:" -ForegroundColor Yellow
    Write-Host "   docker-compose logs" -ForegroundColor White
}
