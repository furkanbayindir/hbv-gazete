# 📝 Komut Listesi - Hızlı Referans

## 🚀 Başlatma Komutları

### Ana Komut (ÖNERİLEN)
```powershell
.\start-dev.ps1
```
✅ Hem uygulamayı hem veritabanını başlatır

### Ayrı Ayrı Başlatma
```powershell
# Sadece uygulama
npm run dev

# Sadece veritabanı görüntüleyici
npm run db:studio
```

---

## 🗄️ Veritabanı Komutları

```powershell
# Prisma Studio'yu aç (localhost:5555)
npm run db:studio

# Schema'yı veritabanına push et
npm run db:push

# Veritabanından schema'yı çek
npm run db:pull

# Prisma Client'ı yeniden generate et
npm run db:generate
npx prisma generate

# Schema'yı format et
npx prisma format
```

---

## 🏗️ Build Komutları

```powershell
# Development server (localhost:3000)
npm run dev

# Production build oluştur
npm run build

# Production server'ı başlat (build sonrası)
npm start
```

---

## 🧹 Temizlik Komutları

```powershell
# node_modules'ü sil ve yeniden yükle
Remove-Item -Recurse -Force node_modules
npm install

# .next cache'i temizle
Remove-Item -Recurse -Force .next

# Prisma Client'ı yeniden oluştur
Remove-Item -Recurse -Force node_modules/.prisma
Remove-Item -Recurse -Force node_modules/@prisma
npm install
npx prisma generate
```

---

## 🛑 Process Durdurma

```powershell
# Tüm Node process'lerini durdur
taskkill /F /IM node.exe

# Port 3000'i kullanan process'i durdur
$processId = (Get-NetTCPConnection -LocalPort 3000).OwningProcess
Stop-Process -Id $processId -Force

# Port 5555'i kullanan process'i durdur
$processId = (Get-NetTCPConnection -LocalPort 5555).OwningProcess
Stop-Process -Id $processId -Force
```

---

## 🎓 Akademi Modülü

```powershell
# Akademi veritabanını seed et
npm run seed:academy
```

---

## 🔍 Debug Komutları

```powershell
# Tüm kullanıcıları görüntüle
# Tarayıcıda: http://localhost:3000/api/debug/users

# Login test et
$body = @{ 
  email = "test@example.com"
  password = "123456" 
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/debug/test-login" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"
```

---

## 🔧 Sorun Giderme

### Port Kullanımda Hatası

```powershell
# Port 3000'i kontrol et
netstat -ano | findstr :3000

# Port 5555'i kontrol et
netstat -ano | findstr :5555

# Tüm Node process'lerini öldür
taskkill /F /IM node.exe
```

### Module Not Found Hatası

```powershell
# Temiz kurulum
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json -ErrorAction SilentlyContinue
npm install
```

### Prisma Hatası

```powershell
# Prisma'yı sıfırla
npx prisma generate
npx prisma db push
```

---

## 📦 Paket Yönetimi

```powershell
# Yeni paket ekle
npm install <paket-adi>

# Dev dependency ekle
npm install -D <paket-adi>

# Paket kaldır
npm uninstall <paket-adi>

# Tüm paketleri güncelle
npm update

# Güvenlik açıklarını kontrol et
npm audit

# Güvenlik açıklarını düzelt
npm audit fix
```

---

## 🔐 Çevre Değişkenleri

```powershell
# .env dosyasını düzenle
notepad .env

# Gerekli değişkenler:
# DATABASE_URL=mongodb+srv://...
# NEXTAUTH_SECRET=...
# NEXTAUTH_URL=http://localhost:3000
# OPENAI_API_KEY=sk-...
```

---

## 🧪 Test ve Lint

```powershell
# Linting
npm run lint

# Linting + auto-fix
npm run lint -- --fix
```

---

## 🎨 VS Code Kısayolları

- **Ctrl+Shift+B** → Default build task çalıştır (Start Dev + Database)
- **Ctrl+Shift+P** → "Tasks: Run Task" → İstediğiniz task'ı seçin

---

## 📊 Yararlı Bilgiler

### URL'ler
- **Uygulama:** http://localhost:3000
- **Prisma Studio:** http://localhost:5555
- **Debug API:** http://localhost:3000/api/debug/users

### Klasörler
- **Source:** `src/`
- **Components:** `src/components/`
- **API Routes:** `src/app/api/`
- **Prisma:** `prisma/`
- **Public:** `public/`

### Önemli Dosyalar
- **Schema:** `prisma/schema.prisma`
- **Environment:** `.env`
- **Config:** `next.config.ts`
- **Package:** `package.json`

---

## 🆘 Acil Durum

### Her Şeyi Sıfırla

```powershell
# 1. Tüm process'leri durdur
taskkill /F /IM node.exe

# 2. Cache'leri temizle
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .next

# 3. Yeniden başlat
npm install
npx prisma generate
.\start-dev.ps1
```

---

**Bu dosyayı hızlı referans için kullanın! 📌**


