# ⚡ Hızlı Başlangıç

## 🚀 Tek Komut İle Başlat

```powershell
.\start-dev.ps1
```

Bu kadar! 🎉

---

## 📝 Detaylı Adımlar

### 1. PowerShell'i Aç

- Proje klasöründe `Shift + Sağ Tık`
- "PowerShell penceresini burada aç" seçin

### 2. Komutu Çalıştır

```powershell
.\start-dev.ps1
```

### 3. Tarayıcıda Aç

- **Uygulama:** http://localhost:3000
- **Veritabanı:** http://localhost:5555

---

## ❌ Script Çalışmazsa

### İki Terminal Açın

**Terminal 1:**
```powershell
npm run db:studio
```

**Terminal 2:**
```powershell
npm run dev
```

---

## 🔧 İlk Kez Çalıştırıyorsanız

```powershell
npm install
npx prisma generate
.\start-dev.ps1
```

---

## 🛑 Nasıl Durdururum?

- Her iki terminal'de de `Ctrl+C`
- Veya pencereyi kapat

---

## 📚 Daha Fazla Bilgi

- Detaylı: `NASIL_CALISTIRILIR.md`
- Sorun giderme: `LOGIN_FIX.md`
- Kurulum: `README_SETUP.md`

---

**İyi kodlamalar! 💻**


