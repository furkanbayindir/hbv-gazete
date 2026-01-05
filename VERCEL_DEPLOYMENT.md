# Vercel Deployment Kılavuzu

Bu dokümanda projenin Vercel'e nasıl deploy edileceği ve veritabanı kurulumunun nasıl yapılacağı anlatılmaktadır.

## 1. Vercel Postgres Ekleme

### Adım 1: Vercel Dashboard'a Git
1. [Vercel Dashboard](https://vercel.com/dashboard) adresine giriş yapın
2. Projenizi seçin (`hbv-gaz` veya projenizin adı)

### Adım 2: Storage Ekle
1. Proje sayfasında **"Storage"** sekmesine tıklayın
2. **"Create Database"** butonuna tıklayın
3. **"Postgres"** seçeneğini seçin
4. Veritabanı adı girin (örn: `hbvu-journalism-db`)
5. Region seçin (tercihen kullanıcılarınıza en yakın: Frankfurt, Istanbul yok ise Amsterdam)
6. **"Create"** butonuna tıklayın

### Adım 3: Environment Variables Otomatik Ekleme
Vercel, PostgreSQL veritabanı oluşturduğunuzda aşağıdaki environment variable'ları otomatik olarak ekler:
- `POSTGRES_URL`
- `POSTGRES_URL_NON_POOLING`
- `POSTGRES_PRISMA_URL`
- `POSTGRES_URL_NO_SSL`
- `POSTGRES_USER`
- `POSTGRES_HOST`
- `POSTGRES_PASSWORD`
- `POSTGRES_DATABASE`

Bu variable'lar projenizin tüm environment'larına (Production, Preview, Development) otomatik eklenir.

## 2. Database URL Değişikliği

Projenizde `DATABASE_URL` için Prisma'nın önerdiği `POSTGRES_PRISMA_URL` kullanılmalıdır:

### Vercel Dashboard'da:
1. **Settings** > **Environment Variables** bölümüne gidin
2. Yeni bir environment variable ekleyin:
   - **Key:** `DATABASE_URL`
   - **Value:** `POSTGRES_PRISMA_URL` değerinin kopyasını yapıştırın
   - **Environments:** Production, Preview, Development (hepsini seçin)
3. **Save** butonuna tıklayın

**ÖNEMLİ:** `POSTGRES_PRISMA_URL` zaten otomatik eklendi ama Prisma `DATABASE_URL` ismini aradığı için bu mapping gereklidir.

Ya da daha kolay yolu: `.env.production` dosyasında:
```bash
DATABASE_URL=$POSTGRES_PRISMA_URL
```

## 3. Diğer Environment Variables

Aşağıdaki environment variable'ları da Vercel Dashboard'a eklemeniz gerekiyor:

### NextAuth
```bash
NEXTAUTH_SECRET=<random-secret-key-generate-etmelisiniz>
NEXTAUTH_URL=https://your-app.vercel.app
```

**NEXTAUTH_SECRET oluşturmak için:**
```bash
openssl rand -base64 32
```

### OpenAI API Key
```bash
OPENAI_API_KEY=sk-proj-...
```

### Node Environment
```bash
NODE_ENV=production
```

## 4. Database Migration

Vercel'de ilk deployment'tan sonra database migration çalıştırmanız gerekir.

### Seçenek A: Build Command'a Ekleme (Otomatik)
`package.json` dosyasında build script'ini güncelleyin:

```json
{
  "scripts": {
    "build": "prisma generate && prisma migrate deploy && next build",
    "vercel-build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

### Seçenek B: Vercel CLI ile Manuel (İlk Sefer İçin)
```bash
# Vercel'e login ol
vercel login

# Vercel environment'ı bağla
vercel link

# Production environment variable'ları çek
vercel env pull .env.production

# Migration çalıştır
npx prisma migrate deploy

# Prisma Client oluştur
npx prisma generate
```

## 5. Seed Data Yükleme

Quiz sorularını production veritabanına yüklemek için:

```bash
# Production environment'ı kullan
DATABASE_URL=<vercel-postgres-url> npx tsx scripts/seed-quiz-bolumler.ts
```

**ÖNEMLİ:** `<vercel-postgres-url>` değerini Vercel Dashboard'dan alın.

## 6. Deployment

Artık deploy edebilirsiniz:

```bash
# Git push ile otomatik deploy
git push origin main

# Veya Vercel CLI ile
vercel --prod
```

## 7. Deployment Sonrası Kontroller

1. **Database Bağlantısı:** https://your-app.vercel.app sayfasına gidin, giriş yapın
2. **Quiz Modülü:** `/dashboard/academy` sayfasına gidin, quiz'leri kontrol edin
3. **Logs:** Vercel Dashboard > Logs bölümünden hataları kontrol edin

## Troubleshooting

### "Prisma Client not generated" Hatası
```bash
# package.json'da postinstall ekleyin
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

### Database Connection Pool Timeout
PostgreSQL connection limit'e ulaştıysanız, connection pooling kullanın:
- `POSTGRES_PRISMA_URL` otomatik olarak PgBouncer pooling kullanır
- Direct connection için `POSTGRES_URL_NON_POOLING` kullanın (migrations için)

### Migration Hatası
Migration'lar production'da otomatik çalışmıyorsa:
1. Vercel Dashboard > Functions > Deployments
2. Son deployment'ı seçin
3. Build Logs'u kontrol edin
4. Migration hatalarını görün

## Faydalı Linkler

- [Vercel Postgres Docs](https://vercel.com/docs/storage/vercel-postgres)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

## Güvenlik Notları

1. **API Keys:** Tüm API key'leri environment variables olarak saklayın, asla koda yazmayın
2. **NEXTAUTH_SECRET:** Her environment için farklı secret kullanın
3. **Database URL:** Database URL'lerini asla public repository'ye pushlayamayın
4. **.env dosyaları:** `.env.local`, `.env.production` dosyalarını `.gitignore`'a ekleyin

---

**Son Güncelleme:** 2025-11-03
