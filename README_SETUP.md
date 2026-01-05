# HBVÜ Gazetecilik Platformu - Kurulum Rehberi

## 🚀 Hızlı Başlangıç

### 1. Gereksinimler

- Node.js 18+
- PostgreSQL 14+
- OpenAI API Key

### 2. Projeyi Klonlayın

```bash
git clone <repository-url>
cd hbvu-journalism-platform
```

### 3. Bağımlılıkları Yükleyin

```bash
npm install
```

### 4. PostgreSQL Veritabanı Oluşturun

PostgreSQL'de yeni bir veritabanı oluşturun:

```sql
CREATE DATABASE hbvu_journalism;
```

### 5. Environment Variables

`.env` dosyasını düzenleyin:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hbvu_journalism?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-super-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI
OPENAI_API_KEY="sk-your-openai-api-key"

# App
NODE_ENV="development"
```

**Önemli:**
- PostgreSQL kullanıcı adı/şifrenizi güncelleyin
- `NEXTAUTH_SECRET` için güçlü bir secret oluşturun: `openssl rand -base64 32`
- OpenAI API key'inizi ekleyin

### 6. Veritabanı Migration

```bash
npx prisma generate
npx prisma db push
```

### 7. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Tarayıcınızda `http://localhost:3000` adresine gidin.

## 📋 Kullanıcı Akışı

### İlk Kullanım

1. **Ana Sayfa** - `http://localhost:3000`
2. **Kayıt Ol** - Temel bilgiler + öğrenci no
3. **Onboarding**:
   - İlgi alanları seçimi (min 3, max 8)
   - Kariyer hedefleri belirleme
   - Öğrenme stili testi (5 soru)
4. **Dashboard** - Kişiselleştirilmiş ana sayfa

### Özellikler

✅ **Tamamlanan:**
- Authentication (Login/Register)
- Onboarding süreci
- İlgi alanları seçimi
- Öğrenme stili testi
- AI profil analizi
- Dashboard layout
- Kredi sistemi
- Portfolio altyapısı

🚧 **Yapılacaklar:**
- AI Haber Editörü aracı
- Fact-Checker
- Röportaj Asistanı
- Hukuki Tarayıcı
- Fotoğraf Eleştirisi
- Veri Analizi
- Portfolio sayfası
- Analytics dashboard

## 🔧 Geliştirme

### Yeni AI Araç Eklemek

1. `src/app/(dashboard)/dashboard/tools/[tool-name]/page.tsx` oluştur
2. API route ekle: `src/app/api/tools/[tool-name]/route.ts`
3. OpenAI prompt'u `src/lib/openai.ts`'e ekle
4. Dashboard'a tool card ekle

### Veritabanı Şeması Değişikliği

```bash
# Schema değiştir: prisma/schema.prisma
npx prisma format
npx prisma generate
npx prisma db push
```

## 📊 Veritabanı Modelleri

- **User** - Kullanıcı bilgileri
- **UserProfile** - İlgi alanları, hedefler
- **LearningPattern** - AI öğrenme örüntüsü
- **NewsArticle** - Öğrenci haberleri
- **Portfolio** - Çalışma portfolyosu
- **Analytics** - Kullanım istatistikleri

## 🔐 Güvenlik

- NextAuth.js ile session yönetimi
- bcryptjs ile password hashing
- Zod ile input validation
- Prisma ORM ile SQL injection koruması
- Rate limiting (eklenecek)

## 🎨 UI Bileşenleri

shadcn/ui bileşenleri kullanılıyor:
- Button, Card, Input, Textarea
- Form, Select, Checkbox, RadioGroup
- Label

Yeni bileşen eklemek için:
```bash
npx shadcn@latest add [component-name]
```

## 🧪 Test Kullanıcısı

Geliştirme için test kullanıcısı oluşturun:

```bash
# Prisma Studio'yu açın
npx prisma studio
```

Ya da direkt kayıt ol sayfasından kayıt olun.

## 📝 Scripts

```json
"dev": "next dev",           // Geliştirme sunucusu
"build": "next build",       // Production build
"start": "next start",       // Production sunucu
"lint": "next lint",         // ESLint
"db:studio": "npx prisma studio",  // Veritabanı GUI
"db:push": "npx prisma db push",   // Schema push
"db:generate": "npx prisma generate" // Client generate
```

## 🚀 Production Deployment

### Vercel (Önerilen)

1. Vercel hesabı oluşturun
2. GitHub repo bağlayın
3. Environment variables ekleyin
4. Deploy!

### Environment Variables (Production)

```env
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://yourdomain.com
OPENAI_API_KEY=sk-...
NODE_ENV=production
```

## 📞 Destek

Sorun bildirmek için issue açın veya PR gönderin.

## 📄 Lisans

MIT License - HBVÜ Gazetecilik © 2025
