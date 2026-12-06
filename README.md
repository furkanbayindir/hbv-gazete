# 🎓 HBVÜ Gazetecilik Platformu

**Hacı Bayram Veli Üniversitesi Gazetecilik Bölümü** için geliştirilmiş AI destekli eğitim ve mesleki gelişim platformu.

![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6.16-2D3748?logo=prisma)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?logo=openai)

---

## 🌟 Özellikler

### 🤖 AI Destekli Araçlar
- **Haber Editörü**: 8 kritere göre haber analizi ve HBV Özet Haber Yazım Kılavuzu'na uygunluk kontrolü
- **Fact-Checker**: İddia doğrulama ve kaynak önerileri
- **Röportaj Asistanı**: Soru önerisi ve arka plan araştırması
- **Hukuki Tarayıcı**: Basın hukuku ve etik kontrolü
- **Fotoğraf Eleştirisi**: Kompozisyon ve görsel analiz
- **Veri Analizi**: Araştırmacı gazetecilik için veri yorumlama

### 🎓 Akademi Sistemi
- Haftalık ders quizleri
- Çoktan seçmeli, doğru-yanlış, boşluk doldurma ve açık uçlu sorular
- AI tabanlı açık uçlu soru değerlendirmesi
- İlerleme takibi ve başarı rozetleri

### 👤 Kişiselleştirilmiş Deneyim
- Onboarding süreci ile ilgi alanları belirleme
- Öğrenme stili testi
- AI profil analizi
- Kişiye özel içerik önerileri

### 📊 Portfolio & Analitik
- Çalışmaları sergileme
- Başarı takibi
- Kullanım istatistikleri
- Kredi yönetim sistemi

---

## 🚀 Hızlı Başlangıç

### ⚡ Her Gün Çalıştırmak İçin

**TEK KOMUT:**
```powershell
.\start-dev.ps1
```

Bu komut hem uygulamayı (localhost:3000) hem de veritabanı görüntüleyiciyi (localhost:5555) başlatır!

**Detaylı talimatlar:** [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md) veya [`NASIL_CALISTIRILIR.md`](./NASIL_CALISTIRILIR.md)

---

### 🔧 İlk Kurulum (Sadece İlk Kez)

#### Gereksinimler
- Node.js 18+
- MongoDB Atlas hesabı (ücretsiz)
- OpenAI API key

#### Kurulum Adımları

1. **Projeyi klonlayın:**
```bash
git clone <repository-url>
cd hbvu-journalism
```

2. **Bağımlılıkları yükleyin:**
```bash
npm install
```

3. **Environment variables ayarlayın:**

`.env` dosyası oluşturun ve gerekli değişkenleri ekleyin. Detaylı rehber için [`ENV_SETUP.md`](./ENV_SETUP.md) dosyasına bakın.

```env
DATABASE_URL="mongodb+srv://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="sk-proj-..."
NODE_ENV="development"
```

4. **Veritabanını kurun:**
```bash
npm run db:push
```

5. **Quiz sorularını yükleyin:**
```bash
npm run seed:academy
```

6. **Geliştirme sunucusunu başlatın:**
```bash
npm run dev
```

Tarayıcınızda `http://localhost:3000` adresini açın.

---

## 📁 Proje Yapısı

```
hbvu-journalism/
├── prisma/
│   ├── schema.prisma          # Veritabanı şeması
│   └── seed-academy.ts        # Quiz seed dosyası
├── src/
│   ├── app/
│   │   ├── (auth)/           # Authentication sayfaları
│   │   ├── (dashboard)/      # Dashboard ve araçlar
│   │   ├── api/              # API routes
│   │   └── page.tsx          # Landing page
│   ├── components/
│   │   ├── ui/               # shadcn/ui bileşenleri
│   │   ├── dashboard/        # Dashboard bileşenleri
│   │   └── providers/        # Context providers
│   ├── lib/
│   │   ├── auth.ts           # NextAuth config
│   │   ├── prisma.ts         # Prisma client
│   │   └── openai.ts         # OpenAI integration
│   └── types/
│       └── index.ts          # TypeScript types
├── ENV_SETUP.md              # Environment kurulum rehberi
└── package.json
```

---

## 🛠️ Komutlar

```bash
# Geliştirme
npm run dev              # Geliştirme sunucusu (Turbopack ile)
npm run build            # Production build
npm start                # Production sunucu

# Veritabanı
npm run db:studio        # Prisma Studio (http://localhost:5555)
npm run db:push          # Schema değişikliklerini veritabanına push et
npm run db:pull          # Veritabanından schema çek
npm run db:generate      # Prisma client'ı generate et

# Seed
npm run seed:academy     # Quiz sorularını yükle

# Diğer
npm run lint             # ESLint kontrolü
```

---

## 🔐 Güvenlik

- Tüm şifreler bcryptjs ile hashlenmiş
- NextAuth.js ile JWT tabanlı session yönetimi
- Prisma ile SQL injection koruması
- Environment variables ile hassas bilgi koruması
- API rate limiting (yakında)

---

## 📊 Teknoloji Stack

### Frontend
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (Radix UI)
- **Framer Motion**

### Backend
- **Next.js API Routes**
- **Prisma ORM**
- **MongoDB Atlas**
- **NextAuth.js**

### AI & Services
- **OpenAI GPT-4o**
- **Vercel Analytics** (yakında)

---

## 📖 Dokümantasyon

- [Environment Kurulumu](./ENV_SETUP.md) - Detaylı .env ayarları
- [Vercel Deployment](./VERCEL_DEPLOYMENT.md) - Production deployment rehberi
- [Proje Özeti](./PROJECT_SUMMARY.md) - Tamamlanan işler ve roadmap

---

## 🎯 Kullanıcı Akışı

### Yeni Kullanıcı
1. Landing page → "Hemen Başla"
2. Kayıt ol (email, isim, öğrenci no)
3. Onboarding süreci:
   - İlgi alanları seçimi (12 alan, 3-8 seçim)
   - Kariyer hedefleri belirleme
   - Öğrenme stili testi (5 soru)
4. Dashboard → AI önerileri ve araçlar

### AI Araç Kullanımı
1. Dashboard'dan araç seçimi
2. İçerik girişi (haber metni, fotoğraf, vb.)
3. AI analizi (3-10 kredi)
4. Detaylı geri bildirim ve öneriler
5. İlerleme kaydı

---

## 💰 Kredi Sistemi

Her öğrenci **500 kredi** ile başlar:
- **Haber Editörü**: 3 kredi
- **Fact-Checker**: 1 kredi
- **Röportaj Asistanı**: 2 kredi
- **Hukuki Tarayıcı**: 2 kredi
- **Fotoğraf Eleştirisi**: 2 kredi
- **Veri Analizi**: 2 kredi
- **Video Haber Senaryosu**: 2 kredi
- **İnfografik**: 2 kredi
- **Grafik Oluşturucu**: 1 kredi
- **Transkript**: 3 kredi (4 MB üstü dosyalar Vercel Blob üzerinden yüklenir, en fazla 25 MB)

Mevcut kullanıcıların kredisini tamamlamak için: `npx tsx scripts/topup-credits.ts` (önce deneme çalışır, uygulamak için `--apply`).

---

## 🚀 Deployment

### Vercel (Önerilen)

1. Vercel'e GitHub repoyu bağlayın
2. Environment variables ekleyin
3. MongoDB Atlas bağlantısını kurun
4. Deploy!

Detaylı rehber: [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)

---

## 🤝 Katkıda Bulunma

Bu proje HBVÜ Gazetecilik Bölümü için geliştirilmektedir. Katkılarınızı bekliyoruz!

---

## 📝 Lisans

MIT License - HBVÜ Gazetecilik © 2025

---

## 📞 İletişim

Sorularınız için issue açabilir veya pull request gönderebilirsiniz.

---

**Geliştirici Notu**: Detaylı kurulum ve yapılandırma için [`ENV_SETUP.md`](./ENV_SETUP.md) dosyasını mutlaka okuyun.
# hbv-gazete
