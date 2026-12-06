'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, CheckCircle, AlertTriangle, FileText, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function DocsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/tools/news-editor">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-lg">
              <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">HBV Özet Haber Yazım Kılavuzu</h1>
              <p className="text-muted-foreground">8 Analiz Kriteri - Detaylı Açıklamalar</p>
            </div>
          </div>
        </div>
      </div>

      {/* Giriş */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40">
        <CardContent className="pt-6">
          <p className="text-muted-foreground leading-relaxed">
            Bu kılavuz, <strong>Hacı Bayram Veli Üniversitesi Gazetecilik Bölümü</strong> tarafından
            geliştirilen özet haber yazım standartlarını içermektedir. AI haber editörü, haberlerinizi
            aşağıdaki 8 kriter üzerinden değerlendirerek profesyonel geri bildirim sağlar.
          </p>
        </CardContent>
      </Card>

      {/* Kriter 1: Haber Değeri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              1
            </span>
            Haber Değeri
          </CardTitle>
          <CardDescription>Güncellik, Önem ve Toplumsal Etki</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Ne Değerlendirilir?</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Güncellik:</strong> Haber ne kadar yeni ve zamanında?</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Önem:</strong> Konunun toplumsal, siyasi veya ekonomik önemi</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Etki:</strong> Okuyucu kitlesini ne kadar ilgilendiriyor?</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Yakınlık:</strong> Coğrafi veya duygusal yakınlık</span>
              </li>
            </ul>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <p className="text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 inline mr-1" />
              <strong>Dikkat:</strong> Eski veya önemsiz olaylar düşük puan alır.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 2: 5N+1K */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              2
            </span>
            5N+1K Kuralı
          </CardTitle>
          <CardDescription>Ne, Nerede, Ne Zaman, Nasıl, Neden, Kim</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Zorunlu Unsurlar:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">NE?</p>
                <p className="text-xs text-muted-foreground">Olayın kendisi nedir?</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">KİM?</p>
                <p className="text-xs text-muted-foreground">Olayın özneleri kimler?</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">NEREDE?</p>
                <p className="text-xs text-muted-foreground">Olay nerede gerçekleşti?</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">NE ZAMAN?</p>
                <p className="text-xs text-muted-foreground">Tam tarih ve saat</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">NASIL?</p>
                <p className="text-xs text-muted-foreground">Olayın gelişimi</p>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-semibold text-sm text-blue-700 dark:text-blue-300">NEDEN?</p>
                <p className="text-xs text-muted-foreground">Sebep ve arka plan</p>
              </div>
            </div>
          </div>
          <div className="bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg p-3">
            <p className="text-xs text-green-800 dark:text-green-200">
              <strong>İyi Örnek:</strong> &quot;İletişim Başkanlığı (Kim) bugün (Ne zaman) Ankara&apos;da (Nerede)
              yeni AI stratejisini (Ne) basın toplantısıyla (Nasıl) dijital dönüşüm için (Neden) açıkladı.&quot;
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 3: Lede (Giriş) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              3
            </span>
            Lede (Giriş Paragrafı)
          </CardTitle>
          <CardDescription>İlk 250 Karakter + Mahreç</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Standartlar:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Mahreç:</strong> BÜYÜK harfle şehir adı (ANKARA, İSTANBUL, LONDRA)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Uzunluk:</strong> Maksimum 250 karakter</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>İçerik:</strong> En önemli bilgi + 5N1K özeti</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Öz ve Net:</strong> Gereksiz detaydan kaçının</span>
              </li>
            </ul>
          </div>
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-2">Örnek Lede:</p>
            <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
              <strong>ANKARA</strong> - Cumhurbaşkanlığı İletişim Başkanlığı, yapay zeka destekli
              haber doğrulama sistemini bugün hayata geçirdi. Sistem, sosyal medyada yayılan
              dezenformasyonla mücadele edecek.
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Karakter: 187/250 ✓</p>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 4: Yapı Uygunluğu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              4
            </span>
            Yapı Uygunluğu
          </CardTitle>
          <CardDescription>Haber Türüne Göre 4 Farklı Yapı</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <p className="text-sm text-amber-900 dark:text-amber-100">
              <strong>Önemli:</strong> Her haber türü için farklı bir yapı kullanılır.
              Haberin kategorisine göre uygun yapıyı seçin.
            </p>
          </div>

          {/* 1. Ters Piramit */}
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-bold text-sm text-blue-700 dark:text-blue-300 mb-2">1️⃣ TERS PİRAMİT</h4>
            <p className="text-xs text-muted-foreground mb-2">Geleneksel haber formatı (Güncel, Siyaset, Sağlık, Eğitim)</p>
            <div className="bg-gradient-to-b from-red-50 dark:from-red-950/40 to-blue-50 dark:to-blue-950/40 p-3 rounded-lg space-y-2">
              <div className="bg-card p-2 rounded shadow-sm">
                <p className="text-xs font-bold text-red-700 dark:text-red-300">↓ En Önemli Bilgi (Lede)</p>
              </div>
              <div className="bg-card p-2 rounded shadow-sm ml-2">
                <p className="text-xs font-bold text-orange-700 dark:text-orange-300">↓ Detaylar (Gelişme)</p>
              </div>
              <div className="bg-card p-2 rounded shadow-sm ml-4">
                <p className="text-xs font-bold text-blue-700 dark:text-blue-300">↓ Arka Plan</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              ✓ Haber sondan kesilebilir • ✓ Önem azalan sırada
            </p>
          </div>

          {/* 2. Düz Piramit */}
          <div className="border-l-4 border-green-500 pl-4">
            <h4 className="font-bold text-sm text-green-700 dark:text-green-300 mb-2">2️⃣ DÜZ PİRAMİT</h4>
            <p className="text-xs text-muted-foreground mb-2">Röportaj haberleri için</p>
            <div className="bg-gradient-to-b from-blue-50 dark:from-blue-950/40 to-red-50 dark:to-red-950/40 p-3 rounded-lg space-y-2">
              <div className="bg-card p-2 rounded shadow-sm ml-4">
                <p className="text-xs font-bold text-blue-700 dark:text-blue-300">↓ Giriş: Kişi Tanıtımı</p>
              </div>
              <div className="bg-card p-2 rounded shadow-sm ml-2">
                <p className="text-xs font-bold text-orange-700 dark:text-orange-300">↓ Sorular ve Cevaplar</p>
              </div>
              <div className="bg-card p-2 rounded shadow-sm">
                <p className="text-xs font-bold text-red-700 dark:text-red-300">↓ En Çarpıcı İfade</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              ✓ Hikaye gibi akar • ✓ Final güçlü olmalı
            </p>
          </div>

          {/* 3. Dörtgen */}
          <div className="border-l-4 border-purple-500 pl-4">
            <h4 className="font-bold text-sm text-purple-700 dark:text-purple-300 mb-2">3️⃣ DÖRTGEN</h4>
            <p className="text-xs text-muted-foreground mb-2">Ekonomi haberleri için</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded shadow-sm">
                <p className="text-xs font-bold text-purple-700 dark:text-purple-300">Veri 1</p>
                <p className="text-xs text-muted-foreground">İstatistikler</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded shadow-sm">
                <p className="text-xs font-bold text-purple-700 dark:text-purple-300">Veri 2</p>
                <p className="text-xs text-muted-foreground">Rakamlar</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded shadow-sm">
                <p className="text-xs font-bold text-purple-700 dark:text-purple-300">Veri 3</p>
                <p className="text-xs text-muted-foreground">Analizler</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded shadow-sm">
                <p className="text-xs font-bold text-purple-700 dark:text-purple-300">Veri 4</p>
                <p className="text-xs text-muted-foreground">Karşılaştırmalar</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              ✓ Tüm bilgiler eşit önemde • ✓ Objektif sunum
            </p>
          </div>

          {/* 4. Kronolojik Dizi */}
          <div className="border-l-4 border-orange-500 pl-4">
            <h4 className="font-bold text-sm text-orange-700 dark:text-orange-300 mb-2">4️⃣ KRONOLOJİK DİZİ</h4>
            <p className="text-xs text-muted-foreground mb-2">Tören, etkinlik, spor haberleri için</p>
            <div className="bg-orange-50 dark:bg-orange-950/40 p-3 rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
                <p className="text-xs">Başlangıç → Açılış töreni</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
                <p className="text-xs">Gelişme → Ana etkinlikler</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
                <p className="text-xs">Sonuç → Kapanış ve değerlendirme</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              ✓ Zaman sırasına göre • ✓ Süreç odaklı anlatım
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 5: Kaynak ve Kurum */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              5
            </span>
            Kaynak ve Kurum Adı
          </CardTitle>
          <CardDescription>Güvenilir Kaynak Belirtimi</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Zorunlu Unsurlar:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Kurum Adı:</strong> Tam ve resmi isim kullanın</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Yetkili Kişi:</strong> İsim, unvan açıkça belirtilmeli</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Doğrulama:</strong> Kaynak doğrulanabilir olmalı</span>
              </li>
            </ul>
          </div>
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <p className="text-xs text-red-800 dark:text-red-200">
              <AlertTriangle className="h-4 w-4 inline mr-1" />
              <strong>Uyarı:</strong> &quot;Bir yetkili&quot;, &quot;kaynaklar&quot; gibi belirsiz ifadeler kullanmayın.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 6: Dil ve Üslup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              6
            </span>
            Dil ve Üslup
          </CardTitle>
          <CardDescription>Kısa Cümle, Aktif Fiil, Profesyonel Dil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-sm text-green-700 dark:text-green-300 mb-2">✓ İyi Örnekler</h4>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li className="bg-green-50 dark:bg-green-950/40 p-2 rounded">Başkan açıkladı (aktif)</li>
                <li className="bg-green-50 dark:bg-green-950/40 p-2 rounded">Kısa ve öz cümleler</li>
                <li className="bg-green-50 dark:bg-green-950/40 p-2 rounded">Anlaşılır kelimeler</li>
                <li className="bg-green-50 dark:bg-green-950/40 p-2 rounded">Profesyonel ton</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-red-700 dark:text-red-300 mb-2">✗ Kötü Örnekler</h4>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li className="bg-red-50 dark:bg-red-950/40 p-2 rounded">Açıklama yapıldı (pasif)</li>
                <li className="bg-red-50 dark:bg-red-950/40 p-2 rounded">Uzun, karmaşık cümleler</li>
                <li className="bg-red-50 dark:bg-red-950/40 p-2 rounded">Argo veya jargon</li>
                <li className="bg-red-50 dark:bg-red-950/40 p-2 rounded">Duygusal dil</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 7: Objektiflik */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              7
            </span>
            Objektiflik
          </CardTitle>
          <CardDescription>Tarafsız ve Dengeli Yaklaşım</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Temel İlkeler:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Tarafsızlık:</strong> Kişisel görüş ve yorum yok</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Denge:</strong> Farklı görüşlere yer verin</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Gerçek:</strong> Sadece doğrulanmış bilgiler</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <span><strong>Ayırma:</strong> Haber ile yorum ayrılmalı</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Kriter 8: Hukuki Risk */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
              8
            </span>
            Hukuki Risk
          </CardTitle>
          <CardDescription>Basın Kanunu ve Kişilik Hakları</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">Kontrol Edilenler:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <span><strong>Hakaret:</strong> Kişiliğe saldırı içeren ifadeler</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <span><strong>İftira:</strong> Asılsız suçlamalar</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <span><strong>Mahremiyet:</strong> Özel hayatın gizliliği</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <span><strong>Telif:</strong> Kaynak gösterimi zorunlu</span>
              </li>
            </ul>
          </div>
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <p className="text-xs text-red-800 dark:text-red-200">
              <strong>UYARI:</strong> Hukuki risk taşıyan ifadeler ciddi sonuçlar doğurabilir.
              Şüphe halinde hukuk danışmanına başvurun.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <Card className="border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 dark:from-blue-950/40 to-indigo-50 dark:to-indigo-950/40">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground space-y-2">
              <p>
                <strong>Hacı Bayram Veli Üniversitesi Gazetecilik Bölümü</strong>
              </p>
              <p>
                Bu kılavuz, profesyonel haber yazımı standartlarını öğrencilere aktarmak için
                hazırlanmıştır. AI editör, bu kriterlere göre haberlerinizi analiz eder ve
                gelişim alanlarınızı belirler.
              </p>
              <p className="text-xs text-muted-foreground">
                Son güncelleme: {new Date().toLocaleDateString('tr-TR')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Geri Dön Butonu */}
      <div className="flex justify-center">
        <Link href="/dashboard/tools/news-editor">
          <Button size="lg">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Haber Editörüne Dön
          </Button>
        </Link>
      </div>
    </div>
  )
}
