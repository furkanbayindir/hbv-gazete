# 📚 Döküman Listesi

Projedeki tüm dökümanların hızlı referansı.

---

## 🚀 Başlangıç ve Kullanım

### ⚡ [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md)
**En kısa ve öz talimatlar**
- Tek komut ile başlatma
- İlk kez çalıştırma
- Sorun giderme
- **Önce bunu okuyun!**

### 📖 [`NASIL_CALISTIRILIR.md`](./NASIL_CALISTIRILIR.md)
**Detaylı kullanım kılavuzu**
- Adım adım talimatlar
- Her gün yapılacaklar
- Alternatif başlatma yöntemleri
- VS Code entegrasyonu
- Yaygın sorunlar ve çözümleri

### 📝 [`KOMUTLAR.md`](./KOMUTLAR.md)
**Tüm komutların listesi**
- Başlatma komutları
- Veritabanı işlemleri
- Build ve deploy
- Sorun giderme komutları
- Hızlı referans

---

## 🔧 Kurulum ve Yapılandırma

### 📋 [`README.md`](./README.md)
**Ana proje dökümanı**
- Proje özeti
- Özellikler
- Hızlı başlangıç
- Teknoloji stack'i
- Katkıda bulunma

### 🔨 [`README_SETUP.md`](./README_SETUP.md)
**İlk kurulum kılavuzu**
- Gereksinimler
- Adım adım kurulum
- MongoDB Atlas kurulumu
- Çevre değişkenleri
- İlk çalıştırma

### 🌍 [`ENV_SETUP.md`](./ENV_SETUP.md)
**Çevre değişkenleri detayları**
- `.env` dosyası yapılandırması
- MongoDB bağlantı string'i
- API key'leri
- Güvenlik notları
- Troubleshooting

---

## 🐛 Sorun Giderme

### 🔓 [`LOGIN_FIX.md`](./LOGIN_FIX.md)
**Login sorunu çözümü**
- Sorunun detaylı analizi
- Prisma schema düzeltmeleri
- Model isimlendirme convention'ları
- Test adımları
- Debug API'ları

### 🎨 [`UI_UX_IYILESTIRMELER.md`](./UI_UX_IYILESTIRMELER.md)
**UI/UX geliştirmeleri**
- Toast notification sistemi
- Empty state'ler
- Loading skeleton'ları
- Hover animasyonları
- Hata mesajları

---

## 📊 Proje Yönetimi

### 📄 [`PROJECT_SUMMARY.md`](./PROJECT_SUMMARY.md)
**Proje özeti**
- Genel bakış
- Özellikler
- Teknik detaylar
- Yapılacaklar
- Technical debt

---

## 🔗 Hızlı Linkler

| Döküman | Ne Zaman Kullanılır | Okuma Süresi |
|---------|---------------------|--------------|
| [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md) | Her gün başlarken | 1 dk |
| [`NASIL_CALISTIRILIR.md`](./NASIL_CALISTIRILIR.md) | Detaylı bilgi için | 5 dk |
| [`KOMUTLAR.md`](./KOMUTLAR.md) | Komut ararken | 2 dk |
| [`README_SETUP.md`](./README_SETUP.md) | İlk kurulumda | 15 dk |
| [`ENV_SETUP.md`](./ENV_SETUP.md) | Çevre değişkeni sorunlarında | 10 dk |
| [`LOGIN_FIX.md`](./LOGIN_FIX.md) | Login çalışmıyorsa | 5 dk |
| [`UI_UX_IYILESTIRMELER.md`](./UI_UX_IYILESTIRMELER.md) | UI/UX geliştirirken | 10 dk |

---

## 🎯 Senaryoya Göre Dökümanlar

### 🆕 "Yeni projeye başlıyorum"
1. [`README.md`](./README.md) - Genel bakış
2. [`README_SETUP.md`](./README_SETUP.md) - Kurulum
3. [`ENV_SETUP.md`](./ENV_SETUP.md) - Yapılandırma
4. [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md) - İlk çalıştırma

### 📅 "Her gün çalışıyorum"
1. [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md) - Başlat
2. [`KOMUTLAR.md`](./KOMUTLAR.md) - Komut referansı

### 🐛 "Sorun yaşıyorum"
1. [`NASIL_CALISTIRILIR.md`](./NASIL_CALISTIRILIR.md) - Sorun giderme bölümü
2. [`LOGIN_FIX.md`](./LOGIN_FIX.md) - Login sorunları
3. [`ENV_SETUP.md`](./ENV_SETUP.md) - Bağlantı sorunları

### 🎨 "UI/UX geliştiriyorum"
1. [`UI_UX_IYILESTIRMELER.md`](./UI_UX_IYILESTIRMELER.md) - Best practices
2. Component'lerdeki örneklere bakın

---

## 📂 Script Dosyaları

### [`start-dev.ps1`](./start-dev.ps1)
**Ana başlatma scripti**
```powershell
.\start-dev.ps1
```
Hem dev server hem Prisma Studio'yu başlatır.

### `.vscode/tasks.json`
**VS Code task yapılandırması**
- `Ctrl+Shift+B` ile çalıştır
- Otomatik task'ler

---

## 🔍 Arama İpuçları

Windows'ta dosyalarda arama yapmak için:

```powershell
# Tüm MD dosyalarında arama
Select-String -Path *.md -Pattern "aranacak-kelime"

# Belirli bir dosyada arama
Select-String -Path README.md -Pattern "MongoDB"
```

VS Code'da:
- `Ctrl+Shift+F` - Tüm dosyalarda ara
- `Ctrl+P` - Dosya ara
- `Ctrl+F` - Dosya içinde ara

---

## 📝 Notlar

- Tüm dökümanlar **Türkçe** yazılmıştır
- Markdown formatında `.md` uzantılıdır
- GitHub'da ve yerel editörlerde okunabilir
- VS Code'da `Ctrl+Shift+V` ile preview

---

## 🆘 Yardıma İhtiyacınız Var mı?

1. **İlk bakış:** [`HIZLI_BASLANGIC.md`](./HIZLI_BASLANGIC.md)
2. **Detaylı bilgi:** [`NASIL_CALISTIRILIR.md`](./NASIL_CALISTIRILIR.md)
3. **Komut arıyorum:** [`KOMUTLAR.md`](./KOMUTLAR.md)
4. **Sorun giderme:** İlgili dökümanın "Sorun Giderme" bölümü

---

**Dökümanları düzenli güncel tutuyoruz! 📚**


