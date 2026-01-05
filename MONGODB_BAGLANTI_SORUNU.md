# 🔧 MongoDB Atlas Bağlantı Sorunu Çözümü

## ❌ Hata Mesajı

```
Server selection timeout: No available servers
I/O error: timed out
```

Bu hata, MongoDB Atlas veritabanına bağlanılamadığını gösterir.

---

## 🔍 Olası Sebepler

### 1. **IP Whitelist Sorunu** (En Yaygın)
MongoDB Atlas varsayılan olarak sadece izin verilen IP adreslerinden gelen bağlantıları kabul eder.

### 2. **Kurumsal/Üniversite Ağ Kısıtlaması**
Üniversite ve kurumsal ağlar genellikle 27017 portunu (MongoDB) engelliyor.

### 3. **VPN Sorunu**
VPN kullanıyorsanız, bağlantıyı engelliyor olabilir.

### 4. **İnternet Bağlantısı**
Yavaş veya kesintili internet bağlantısı.

---

## ✅ Çözüm Adımları

### Adım 1: MongoDB Atlas'ta IP Whitelist Ayarı

1. **MongoDB Atlas'a giriş yapın:**
   - https://cloud.mongodb.com adresine gidin
   - Hesabınızla giriş yapın

2. **Projenizi seçin:**
   - Sol üstten projenizi seçin (hbvu-journalism-cluster)

3. **Network Access'e gidin:**
   - Sol menüden **"Security"** altında **"Network Access"** tıklayın

4. **IP Adresi ekleyin:**
   - **"+ ADD IP ADDRESS"** butonuna tıklayın
   - **"Allow Access from Anywhere"** seçeneğini seçin
   - Bu, `0.0.0.0/0` CIDR bloğunu ekler
   - **"Confirm"** ile kaydedin

5. **Bekleyin:**
   - Değişikliğin aktif olması 1-2 dakika sürebilir

### Adım 2: Bağlantıyı Test Edin

```bash
npx tsx scripts/test-db-connection.ts
```

---

## 🏠 Farklı Ağ Deneyin

Eğer kurumsal/üniversite ağındaysanız:

1. **Mobil Hotspot kullanın:**
   - Telefonunuzun internet paylaşımını açın
   - Bilgisayarınızı hotspot'a bağlayın
   - Uygulamayı tekrar çalıştırın

2. **Ev ağınızdan deneyin:**
   - Üniversite dışında bir ağdan bağlanın

3. **VPN kapatın:**
   - Aktif VPN varsa kapatın

---

## 🔐 Güvenlik Notu

**"Allow Access from Anywhere" (0.0.0.0/0)** geliştirme için uygundur ancak:

- Production'da sadece sunucunuzun IP'sini ekleyin
- Vercel deployment için Vercel'in IP aralıklarını ekleyin
- Güçlü bir veritabanı şifresi kullanın

---

## 📊 Bağlantı Durumu Kontrolü

### Terminal'de test:

```bash
# Bağlantı testi
npx tsx scripts/test-db-connection.ts

# Prisma Studio (veritabanı görüntüleyici)
npm run db:studio
```

### Başarılı bağlantı çıktısı:

```
✅ Prisma $connect başarılı!
✅ Veritabanı sorgusu başarılı! Toplam kullanıcı: X
🎉 MongoDB Atlas bağlantısı BAŞARILI!
```

---

## 🆘 Hala Çalışmıyor mu?

1. **MongoDB Atlas Dashboard'u kontrol edin:**
   - Cluster'ın "Active" durumda olduğundan emin olun
   - Free tier limitlerini kontrol edin

2. **Connection String'i kontrol edin:**
   - `.env` dosyasındaki `DATABASE_URL` doğru mu?
   - Şifrede özel karakterler varsa URL encode edilmiş mi?

3. **DNS Sorunu:**
   - Bazı ağlarda MongoDB Atlas DNS'i çözümlenemiyor
   - Google DNS (8.8.8.8) kullanmayı deneyin

---

## 📞 Destek

Sorun devam ederse:
- MongoDB Atlas Status: https://status.mongodb.com
- Prisma Discord: https://discord.gg/prisma

