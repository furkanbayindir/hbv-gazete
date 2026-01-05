# 🚀 Projeyi Nasıl Çalıştırırım?

## ⚡ Hızlı Başlangıç (TEK KOMUT)

### Yöntem 1: PowerShell Script (ÖNERİLEN) ✨

Proje klasöründe PowerShell'i açın ve:

```powershell
.\start-dev.ps1
```

Bu komut:
- ✅ Prisma Studio'yu otomatik başlatır (localhost:5555)
- ✅ Dev server'ı başlatır (localhost:3000)
- ✅ Her ikisi de aynı anda çalışır!

---

### Yöntem 2: İki Ayrı Terminal

Eğer script çalışmazsa, manuel olarak:

#### Terminal 1 (Prisma Studio):
```powershell
npm run db:studio
```
Prisma Studio açılacak: http://localhost:5555

#### Terminal 2 (Dev Server):
```powershell
npm run dev
```
Uygulama açılacak: http://localhost:3000

---

## 📋 Her Gün Yapmanız Gerekenler

### 1. Bilgisayarı Açtıktan Sonra

```powershell
# Proje klasörüne gidin
cd C:\Users\tugkan.turk\Desktop\hbvu-journalism

# Start script'i çalıştırın
.\start-dev.ps1
```

### 2. Tarayıcıda Açın

- **Uygulama:** http://localhost:3000
- **Veritabanı:** http://localhost:5555

### 3. İşiniz Bitince

Her iki terminal penceresini de kapatın (Ctrl+C veya pencereyi kapatın)

---

## 🔧 İlk Kurulum (Sadece İlk Kez)

Eğer projeyi yeni klonladıysanız veya `node_modules` yoksa:

```powershell
# 1. Bağımlılıkları yükle
npm install

# 2. Prisma Client'ı generate et
npx prisma generate

# 3. Şimdi normal şekilde başlatabilirsiniz
.\start-dev.ps1
```

---

## 🛠️ Yararlı Komutlar

### Veritabanı Komutları

```powershell
# Veritabanını görüntüle (Prisma Studio)
npm run db:studio

# Schema'yı veritabanına push et
npm run db:push

# Prisma Client'ı yeniden generate et
npm run db:generate

# Veritabanından schema'yı çek
npm run db:pull
```

### Geliştirme Komutları

```powershell
# Development server (sadece uygulama)
npm run dev

# Production build
npm run build

# Production server'ı başlat
npm start

# Linting
npm run lint
```

### Akademi Modülü

```powershell
# Akademi veritabanını seed et (ilk kez)
npm run seed:academy
```

---

## 🐛 Sorun Giderme

### Prisma Studio açılmıyor

```powershell
# Port'u kontrol et (5555 kullanımda olabilir)
netstat -ano | findstr :5555

# Eğer kullanımdaysa, process'i öldür
taskkill /PID <PID_NUMARASI> /F

# Tekrar dene
npm run db:studio
```

### Dev Server açılmıyor

```powershell
# Port'u kontrol et (3000 kullanımda olabilir)
netstat -ano | findstr :3000

# Eğer kullanımdaysa, process'i öldür
taskkill /PID <PID_NUMARASI> /F

# Veya tüm node process'lerini öldür
taskkill /F /IM node.exe

# Tekrar dene
npm run dev
```

### "Module not found" hatası

```powershell
# node_modules'ü sil ve yeniden yükle
Remove-Item -Recurse -Force node_modules
npm install
```

### Prisma hatası

```powershell
# Prisma Client'ı yeniden generate et
npx prisma generate

# Schema'yı push et
npx prisma db push
```

### MongoDB bağlantı hatası

1. `.env` dosyasını kontrol edin
2. `DATABASE_URL` doğru mu?
3. MongoDB Atlas'ta IP whitelisting yapıldı mı?
4. Kurum ağındaysanız, mobil hotspot deneyin

---

## 📁 Proje Yapısı

```
hbvu-journalism/
├── start-dev.ps1          ← Başlatma scripti (TEK KOMUT!)
├── package.json           ← NPM scripts
├── .env                   ← Çevre değişkenleri (DATABASE_URL)
├── prisma/
│   └── schema.prisma      ← Veritabanı şeması
├── src/
│   ├── app/               ← Next.js pages
│   ├── components/        ← React componentleri
│   └── lib/               ← Utility functions
└── public/                ← Static dosyalar
```

---

## ⚙️ VS Code İçinden Çalıştırma

### Task.json ile Otomatik Başlatma

`.vscode/tasks.json` oluşturun:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start Dev + DB",
      "type": "shell",
      "command": ".\\start-dev.ps1",
      "problemMatcher": [],
      "group": {
        "kind": "build",
        "isDefault": true
      }
    }
  ]
}
```

Sonra: `Ctrl+Shift+B` → Her şey başlar!

---

## 🎯 Özet: Her Gün Ne Yapmalıyım?

1. **Proje klasörünü aç**
   ```powershell
   cd C:\Users\tugkan.turk\Desktop\hbvu-journalism
   ```

2. **Start script'i çalıştır**
   ```powershell
   .\start-dev.ps1
   ```

3. **Tarayıcıda aç**
   - http://localhost:3000 (Uygulama)
   - http://localhost:5555 (Veritabanı)

4. **İşiniz bitince:**
   - Terminal'leri kapat (Ctrl+C)

---

## 📞 Yardım

Sorun yaşıyorsanız:

1. Bu dosyayı okuyun: `NASIL_CALISTIRILIR.md`
2. Hata çözümleri: `LOGIN_FIX.md`
3. Kurulum: `README_SETUP.md`
4. Çevre değişkenleri: `ENV_SETUP.md`

---

**Hazır! Artık projeyi kolayca çalıştırabilirsiniz! 🚀**


