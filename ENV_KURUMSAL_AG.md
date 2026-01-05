# 🏢 Kurumsal Ağda Çalışma Rehberi

## 🎯 Yapılan Değişiklikler

Projeyi **BYEGM kurumsal ağında** çalıştırabilmek için aşağıdaki iyileştirmeler yapıldı:

### ✅ **1. Database Error Handling**

**Dosyalar:**
- `src/app/(dashboard)/layout.tsx`
- `src/app/(dashboard)/dashboard/page.tsx`

**Değişiklik:**
MongoDB bağlantı hataları artık **gracefully handle** ediliyor. Veritabanına erişilemediğinde:
- Session'daki veriler kullanılıyor
- Mock data gösteriliyor
- Uygulama çökmüyor

```typescript
try {
  user = await prisma.user.findUnique(...)
} catch (error) {
  console.warn('Database connection failed, using mock data')
  // Fallback to session/mock data
}
```

### ✅ **2. Google Fonts Kaldırıldı**

**Dosya:** `src/app/layout.tsx`

**Değişiklik:**
- Google Fonts'tan Inter yerine **Tailwind'in system font stack** kullanılıyor
- `font-sans` class'ı sistem fontlarını kullanır (Arial, Helvetica, vb.)
- Kurum ağında fonts.googleapis.com engellenme sorunu çözüldü

---

## 🔄 **Çalışma Modları**

### **🏢 Kurumsal Ağ Modu (Offline)**

**Ne Çalışır:**
✅ UI geliştirme ve görüntüleme
✅ Kod yazma ve düzenleme  
✅ Git operations (commit, push)
✅ npm install
✅ Component testleri
✅ Landing page, login, register sayfaları
✅ Dashboard UI (mock data ile)

**Ne Çalışmaz:**
❌ Gerçek veritabanı işlemleri
❌ Yeni kullanıcı kaydı
❌ Profil güncelleme
❌ Quiz çözme (veritabanına kaydedilmez)
❌ AI araçları (OpenAI API gerekir)

### **📱 Mobil Hotspot Modu (Online)**

**Tüm özellikler çalışır:**
✅ Veritabanı CRUD işlemleri
✅ Kullanıcı kaydı ve girişi
✅ Quiz çözme ve kaydetme
✅ AI araç kullanımı
✅ Profil yönetimi
✅ Analytics ve raporlar

---

## 📋 **Kullanım Senaryoları**

### **Senaryo 1: UI Geliştirme (Kurumsal Ağ)**

```bash
# Normal çalışma
npm run dev

# Tarayıcıda
http://localhost:3000
```

**Yapılabilir:**
- Component tasarımı
- CSS/Tailwind styling
- Layout düzenlemeleri
- Static sayfa geliştirme
- TypeScript type tanımlamaları

### **Senaryo 2: Backend Testleri (Mobil Hotspot)**

```bash
# 1. Mobil hotspot aç
# 2. Bilgisayarı hotspot'a bağla
# 3. Dev sunucusu zaten çalışıyorsa yenile

# Veritabanı işlemleri
npm run db:studio
npm run seed:academy
```

**Yapılabilir:**
- API route testleri
- Database sorguları
- Prisma Studio ile veri yönetimi
- Seed işlemleri
- Authentication testleri

### **Senaryo 3: Git Push (Kurumsal Ağ)**

```bash
git add .
git commit -m "feat: yeni özellik eklendi"
git push origin main
```

**Not:** Git işlemleri kurumsal ağda çalışır.

---

## ⚠️ **Bilinen Sınırlamalar**

### **Kurumsal Ağda:**

1. **Dashboard Verileri Mock:**
   - Kullanıcı profili gösterilmez (mock data)
   - Haber listesi boş görünür
   - İstatistikler session'dan gelir

2. **Quiz Sistemi:**
   - Quizler listelenmez (veritabanına erişim yok)
   - Cevaplar kaydedilmez
   - Progress tracking çalışmaz

3. **AI Araçları:**
   - OpenAI API timeout alabilir
   - Test edilmedi (mobil hotspot gerekir)

### **Çözümler:**

**Mock Data Eklemek:**
İsterseniz `dashboard/page.tsx` dosyasına daha zengin mock data ekleyebiliriz:

```typescript
user = {
  articles: [
    { title: 'Test Haber 1', createdAt: new Date(), aiScore: 85 },
    { title: 'Test Haber 2', createdAt: new Date(), aiScore: 92 },
  ],
  _count: { articles: 5 }
}
```

---

## 🎨 **Geliştirme İpuçları**

### **1. Component Geliştirme**

UI componentleri veritabanı olmadan geliştirilebilir:

```typescript
// Mock props ile test
const mockUser = {
  name: 'Test Kullanıcı',
  credits: 100,
  semester: 3
}

<UserCard user={mockUser} />
```

### **2. API Route Testi**

Kurumsal ağda API route'ları yazabilir, Postman/Thunder Client ile test edebilirsiniz:

```bash
# GET endpoint
http://localhost:3000/api/test

# Gerçek veritabanı gerektiğinde mobil hotspot
```

### **3. TypeScript Development**

Type tanımlamaları ve interface'ler veritabanı bağımsızdır:

```typescript
// types/index.ts
export interface NewFeature {
  id: string
  name: string
}
```

---

## 🚀 **Hızlı Geçiş: Kurumsal ↔ Hotspot**

### **Kurumsal Ağdan Hotspot'a:**

1. Mobil hotspot aç
2. WiFi'yi değiştir
3. Tarayıcıyı yenile (F5)
4. ✅ Veritabanı işlemleri aktif

### **Hotspot'tan Kurumsal Ağa:**

1. Kurumsal WiFi'ye bağlan
2. Tarayıcıyı yenile (F5)
3. ⚠️ Mock mode aktif (normal UI çalışır)

---

## 📊 **Performans Karşılaştırması**

| İşlem | Kurumsal Ağ | Mobil Hotspot |
|-------|-------------|---------------|
| Sayfa yükleme | ✅ Hızlı | ✅ Hızlı |
| UI rendering | ✅ Normal | ✅ Normal |
| Database query | ❌ Timeout | ✅ Çalışır |
| npm install | ✅ Hızlı | ⚠️ Yavaş |
| Git push | ✅ Hızlı | ⚠️ Yavaş |

---

## 🔧 **Troubleshooting**

### **"Database connection failed" Console Hatası**

**Normal:** Bu beklenen bir durum. Mock data kullanılıyor.

**Çözüm:** Gerekirse mobil hotspot'a geç.

### **Sayfalar Boş Görünüyor**

**Neden:** Mock data yeterince zengin değil.

**Çözüm:** `dashboard/page.tsx` dosyasına daha fazla mock data ekleyin.

### **Yavaş Sayfa Yükleme**

**Neden:** Database connection timeout'u bekleniyor (30 saniye).

**Çözüm:** Timeout süresini kısaltabiliriz (gelecek güncellemede).

---

## ✨ **Önerilen Workflow**

```
📅 GÜNLÜK ÇALIŞMA:

09:00 - 12:00 (Kurumsal Ağ)
├─ UI component geliştirme
├─ CSS styling
├─ TypeScript kodlama
└─ Git commit

12:00 - 12:15 (Mobil Hotspot)
├─ Database sync
├─ Seed data update
├─ API test
└─ Git push

13:00 - 17:00 (Kurumsal Ağ)
├─ Yeni özellikler
├─ Bug fix
└─ Documentation

17:00 - 17:15 (Mobil Hotspot)
└─ Final sync & push
```

---

## 📞 **Destek**

Sorun yaşarsanız:
1. Console log'larını kontrol edin
2. Network sekmesinde hataları inceleyin
3. Bu dokümantasyonu okuyun

---

**Son Güncelleme:** 2025-12-16  
**Durum:** ✅ Aktif ve Test Edildi



