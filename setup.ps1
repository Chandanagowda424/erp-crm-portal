# setup.ps1
Write-Host "🚀 Starting Mini ERP + CRM Project Setup..." -ForegroundColor Cyan

# 1. Setup Backend
Write-Host "`n📦 Setting up Backend..." -ForegroundColor Yellow
cd backend
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "Backend npm install failed"; exit }

Write-Host "🔄 Running database migrations and seeding..." -ForegroundColor Yellow
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
if ($LASTEXITCODE -ne 0) { Write-Error "Database push or seed failed"; exit }

# 2. Setup Frontend
Write-Host "`n📦 Setting up Frontend..." -ForegroundColor Yellow
cd ../frontend
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "Frontend npm install failed"; exit }

# 3. Launch both servers
Write-Host "`n🚀 Launching Servers..." -ForegroundColor Green
Write-Host "Backend will run on http://localhost:3000" -ForegroundColor Gray
Write-Host "Frontend will run on http://localhost:5173" -ForegroundColor Gray

# Start backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ../backend; npm run dev"

# Start frontend in current window
npm run dev -- --port 5173
