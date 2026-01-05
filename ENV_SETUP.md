# 🔐 Environment Variables Kurulum Rehberi

## 📋 Gerekli Değişkenler

Projenin çalışması için aşağıdaki environment variable'lara ihtiyaç vardır. 

Projenizin root dizininde `.env` dosyası oluşturun ve aşağıdaki değerleri doldurun:

```env
# Database - MongoDB Atlas
DATABASE_URL="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hbvu-journalism?retryWrites=true&w=majority"

# NextAuth.js
NEXTAUTH_SECRET="your-super-secret-key-here-replace-this"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI API
OPENAI_API_KEY="sk-proj-your-api-key-here"

# Node Environment
NODE_ENV="development"
```

---

## 🗄️ MongoDB Atlas Kurulumu (Ücretsiz)

### 1. Hesap Oluşturma
- https://www.mongodb.com/cloud/atlas/register adresinden ücretsiz hesap açın

### 2. Cluster Oluşturma
1. "Build a Database" butonuna tıklayın
2. **FREE (M0)** planını seçin
3. **Cloud Provider**: AWS
4. **Region**: Frankfurt (eu-central-1) - Türkiye'ye en yakın
5. **Cluster Name**: `hbvu-journalism-cluster`
6. "Create" butonuna tıklayın

### 3. Database User Oluşturma
1. Sol menüden **Security → Database Access** seçin
2. "Add New Database User" butonuna tıklayın
3. **Authentication Method**: Password
4. **Username**: Örnek: `hbvuadmin`
5. **Password**: Güçlü bir şifre oluşturun (şifreyi kaydedin!)
6. **Database User Privileges**: `Read and write to any database`
7. "Add User" butonuna tıklayın

### 4. Network Access (IP Whitelist)
1. Sol menüden **Security → Network Access** seçin
2. "Add IP Address" butonuna tıklayın
3. **Geliştirme için**: "Allow Access from Anywhere" (0.0.0.0/0)
   - ⚠️ Production'da spesifik IP kullanın!
4. "Confirm" butonuna tıklayın

### 5. Connection String Alma
1. Sol menüden **Database** seçin
2. Cluster'ınızın yanındaki "Connect" butonuna tıklayın
3. "Connect your application" seçeneğini seçin
4. **Driver**: Node.js
5. **Version**: 5.5 or later
6. Connection string'i kopyalayın:
   ```
   mongodb+srv://hbvuadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. `<password>` kısmını kendi şifrenizle değiştirin
8. Database adını ekleyin: `/hbvu-journalism` 
   ```
   mongodb+srv://hbvuadmin:MyPassword123@cluster0.wuxkwcs.mongodb.net/hbvu-journalism?retryWrites=true&w=majority
   ```

### 6. `.env` Dosyasına Ekleme
`.env` dosyanızı açın ve `DATABASE_URL` değerini güncelleyin:
```env
DATABASE_URL="mongodb+srv://hbvuadmin:MyPassword123@cluster0.wuxkwcs.mongodb.net/hbvu-journalism?retryWrites=true&w=majority"
```

⚠️ **ÖNEMLİ**: Şifrenizde özel karakterler varsa URL encode edin:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`

---

## 🔑 NextAuth Secret Oluşturma

Terminal'de şu komutu çalıştırın:

```bash
# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Linux/Mac
openssl rand -base64 32
```

Çıkan değeri `.env` dosyasındaki `NEXTAUTH_SECRET` kısmına yapıştırın.

---

## 🤖 OpenAI API Key Alma

1. https://platform.openai.com/signup adresinden hesap açın
2. Billing bilgilerini ekleyin (minimum $5 yükleme)
3. https://platform.openai.com/api-keys adresine gidin
4. "Create new secret key" butonuna tıklayın
5. Key'i kopyalayın ve `.env` dosyasındaki `OPENAI_API_KEY` kısmına yapıştırın

⚠️ **UYARI**: API key'inizi asla GitHub'a pushlamamayın!

---

## ✅ Kurulum Testi

`.env` dosyanızı oluşturduktan sonra bağlantıyı test edin:

```bash
# Prisma client'ı generate et
npx prisma generate

# Veritabanı şemasını push et
npx prisma db push

# Bağlantıyı test et
npx prisma studio
```

Prisma Studio açılırsa bağlantı başarılı demektir! 🎉

---

## 🚀 Production (.env.production)

Production ortamında `.env.production` dosyası oluşturun:

```env
DATABASE_URL="mongodb+srv://production-user:strong-password@production-cluster.mongodb.net/hbvu-journalism-prod?retryWrites=true&w=majority"
NEXTAUTH_SECRET="production-secret-key-different-from-dev"
NEXTAUTH_URL="https://hbvu-journalism.vercel.app"
OPENAI_API_KEY="sk-proj-production-key"
NODE_ENV="production"
```

---

## 📝 Notlar

- `.env` dosyası `.gitignore`'da olduğu için GitHub'a pushlammaz
- Her geliştirici kendi `.env` dosyasını oluşturmalı
- Production ve development için farklı credential'lar kullanın
- API key'lerinizi düzenli olarak rotate edin

---

## 🆘 Sorun Giderme

### Bağlantı Hatası: "DNS resolution error"
- İnternet bağlantınızı kontrol edin
- MongoDB Atlas'ta IP whitelist kontrolü yapın
- Cluster'ın active durumda olduğunu kontrol edin

### "Authentication failed"
- Username ve password'ü kontrol edin
- Şifredeki özel karakterleri URL encode ettiğinizden emin olun
- Database user'ın doğru privilege'lere sahip olduğunu kontrol edin

### "Database does not exist"
- Connection string'de database adını belirttiğinizden emin olun
- `npx prisma db push` komutunu çalıştırın

---

**Son Güncelleme**: 2025-12-16

