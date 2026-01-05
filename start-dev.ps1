# HBV Gazetecilik Platformu - Development Başlatma Scripti
# Bu script hem dev server'ı hem de Prisma Studio'yu başlatır

Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     HBV Gazetecilik Platformu - Development Mod    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "Baslatiyor..." -ForegroundColor Yellow

# Prisma Studio'yu arka planda başlat
Write-Host "`n[1/2] Prisma Studio baslatiliyor (localhost:5555)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run db:studio" -WindowStyle Normal

# 3 saniye bekle ki Prisma Studio başlasın
Start-Sleep -Seconds 3

# Dev server'ı başlat
Write-Host "[2/2] Dev Server baslatiliyor (localhost:3000)...`n" -ForegroundColor Green

Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                  HAZIR!                             ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`nURL'ler:" -ForegroundColor Cyan
Write-Host "  - Uygulama:  http://localhost:3000" -ForegroundColor White
Write-Host "  - Veritabani: http://localhost:5555" -ForegroundColor White

Write-Host "`nNot: Prisma Studio ayri bir pencerede acildi." -ForegroundColor Yellow
Write-Host "Her iki pencereyi de acik tutun.`n" -ForegroundColor Yellow

# Dev server'ı bu pencerede çalıştır
npm run dev


