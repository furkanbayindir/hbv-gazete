import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { semesterLabel } from '@/lib/semester'
import { openai } from '@/lib/openai'

const CREDIT_COST = 3

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, category, spot, content } = await req.json()

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Başlık ve içerik gerekli' },
        { status: 400 }
      )
    }

    // Transaction ile atomik kredi kontrolü ve işlem
    const user = await prisma.users.findUnique({
      where: { id: session.user.id },
      select: { credits: true, semester: true },
    })

    const userCredits = Number(user?.credits || 0)
    if (!user || userCredits < CREDIT_COST) {
      return NextResponse.json(
        { error: `Yetersiz kredi. Bu araç ${CREDIT_COST} kredi tüketir.` },
        { status: 400 }
      )
    }

    // Önce krediyi düş (race condition'dan kaçınmak için)
    const updatedUser = await prisma.users.update({
      where: {
        id: session.user.id,
        credits: { gte: CREDIT_COST } // Sadece yeterli kredi varsa güncelle
      },
      data: { credits: { decrement: CREDIT_COST } },
      select: { credits: true }
    }).catch(() => null)

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'Yetersiz kredi veya güncelleme hatası.' },
        { status: 400 }
      )
    }

    let analysis, totalScore, article

    try {
      // OpenAI ile haber analizi
      const systemPrompt = `Sen Hacı Bayram Veli Üniversitesi Gazetecilik Bölümü eğitmenisin. HBV Özet Haber Yazım Kılavuzu'na göre öğrencilerin haberlerini analiz ediyorsun.

**HBV ÖZET HABER YAZIM KILAVUZU STANDARTLARI:**

📏 ZORUNLU KARAKTER SINIRLARI:
- Başlık: Maksimum 50 karakter
- Spot: Maksimum 100 karakter
- Giriş paragrafı: Maksimum 250 karakter
- Her paragraf: Maksimum 3-4 cümle
- Her cümle: Kısa ve öz

📍 ZORUNLU UNSURLAR:
- Mahreç (Yer bilgisi): Başta belirtilmeli (ANKARA, İSTANBUL vb.)
- Kurum Adı: Haber kaynağı açıkça belirtilmeli
- 5N+1K: Ne, Nerede, Ne zaman, Nasıl, Neden, Kim - MUTLAKA EKSİKSİZ
- Tarih/Saat: Olay zamanı net olmalı

📐 HABER YAPISI (Haberin türüne göre 4 alternatif):

1. **TERS PİRAMİT** (Geleneksel haber - Güncel, Siyaset, Sağlık vb.)
   - En önemli bilgi başta (Lede)
   - Detaylar ortada (Gelişme)
   - Arka plan sonda
   - Haber kesilebilir, sondan başa doğru önem azalır

2. **DÜZ PİRAMİT** (Röportaj haberleri)
   - Giriş: Röportaj yapılan kişi tanıtımı
   - Gelişme: Sorular ve cevaplar kronolojik sırada
   - Sonuç: En önemli/çarpıcı ifade sonda
   - Hikaye anlatımı gibi akar

3. **DÖRTGEN** (Ekonomi haberleri)
   - Tüm bilgiler eşit önemde
   - İstatistikler, rakamlar, veriler
   - Objektif sunum
   - Analitik yaklaşım

4. **KRONOLOJİK DİZİ** (Tören, etkinlik, spor haberleri)
   - Olaylar zaman sırasına göre
   - Başlangıç → Gelişme → Sonuç
   - Süreç odaklı anlatım
   - Tören/etkinlik akışı takip edilir

✍️ DİL VE ÜSLUP:
- Kısa, anlaşılır cümleler
- Aktif fiil tercihi
- Gereksiz sıfat/zarftan kaçınma
- Objektif ve tarafsız ton
- Gazetecilik dilinde profesyonellik

📋 ANALİZ KRİTERLERİ (her biri 0-100 puan):

1. HABER DEĞERİ: Güncellik, önem, toplumsal etki
2. 5N+1K KURALI: Tüm unsurlar eksiksiz ve açık mı?
3. LEDE (GİRİŞ): İlk 250 karakterde öz bilgi + mahreç var mı?
4. YAPI UYGUNLUĞU: Haber türüne uygun yapı kullanılmış mı? (Ters piramit/Düz piramit/Dörtgen/Kronolojik)
   - Kategoriyi kontrol et ve uygun yapıyı değerlendir
   - Güncel/Siyaset → Ters Piramit, Röportaj → Düz Piramit, Ekonomi → Dörtgen, Tören/Spor → Kronolojik
5. KAYNAK VE KURUM: Kaynak belirtilmiş mi? Güvenilir mi?
6. DİL VE ÜSLUP: Kısa cümle, aktif fiil, profesyonel dil
7. OBJEKTİFLİK: Tarafsız, dengeli, kişisel yorum yok
8. HUKUKİ RİSK: Hakaret, iftira, gizlilik ihlali kontrolü

Her kriter için:
- Puan (0-100)
- Güçlü yönler (2-3 somut madde)
- Gelişim alanları (2-3 somut madde)
- Düzeltme önerileri (uygulanabilir)
- Güncelleme önerileri: Her gelişim alanı için, o haberde NASIL bir değişiklik yapılacağını SOMUT olarak göster
  * Örnek: "Mahreç eksik" → "ANKARA (AA) - şeklinde başlayın"
  * Örnek: "Başlık uzun" → "'X Bakanı Y açıkladı' şeklinde kısaltılabilir"
  * Örnek: "5N1K'da 'neden' eksik" → "İkinci paragrafa 'Bu karar, ...' cümlesiyle neden bilgisi eklenebilir"

ÖĞRENCİ SEVİYESİ: ${semesterLabel(user.semester)}

ÖZEL KONTROLLER:
✓ Başlık 50 karakteri geçiyor mu? (Geçerse puan kır)
✓ Spot 100 karakteri geçiyor mu? (Geçerse puan kır)
✓ Giriş paragrafı 250 karakteri geçiyor mu? (Geçerse puan kır)
✓ Mahreç var mı? (ANKARA, İSTANBUL gibi)
✓ Kurum/Kaynak adı belirtilmiş mi?
✓ 5N+1K tam mı? (Her birini kontrol et)
✓ Paragraflar çok mu uzun? (3-4 cümleden fazla ise uyar)

JSON formatında döndür:
{
  "criteria": {
    "haberDegeri": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "5n1k": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "lede": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "yapiUygunlugu": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": [], "detectedStructure": "Ters Piramit/Düz Piramit/Dörtgen/Kronolojik"},
    "kaynak": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "dilUslup": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "objektivite": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []},
    "hukukiRisk": {"score": 0-100, "strengths": [], "improvements": [], "suggestions": [], "updateExamples": []}
  },
  "overallFeedback": "Genel değerlendirme",
  "priorityImprovements": ["En acil düzeltme 1", "En acil düzeltme 2"]
}

NOT: updateExamples dizisi, her gelişim alanı için "Şu anki hali: X → Önerilen hali: Y" formatında SOMUT güncelleme örnekleri içermeli.`

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `KATEGORİ: ${category || 'Belirtilmemiş'}

BAŞLIK: ${title}
(Karakter sayısı: ${title.length}/50)

SPOT: ${spot || 'Belirtilmemiş'}
${spot ? `(Karakter sayısı: ${spot.length}/100)` : ''}

İÇERİK:
${content}`,
          },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      })

      analysis = JSON.parse(completion.choices[0].message.content || '{}')

      // Genel skoru hesapla (8 kriterin ortalaması)
      const scores = (Object.values(analysis.criteria || {}) as Array<{ score?: number }>).map(c => c.score || 0)
      totalScore = Math.round(
        scores.reduce((a: number, b: number) => a + b, 0) / scores.length
      )

      // Haberi veritabanına kaydet
      article = await prisma.news_articles.create({
        data: {
          userId: session.user.id,
          title,
          content,
          aiScore: totalScore,
          feedback: JSON.stringify(analysis),
          creditsUsed: CREDIT_COST,
        },
      })

      // Analytics kaydı
      await prisma.analytics.create({
        data: {
          userId: session.user.id,
          toolName: 'news-editor',
          tokensUsed: completion.usage?.total_tokens || 0,
          cost: ((completion.usage?.total_tokens || 0) * 0.00002), // Yaklaşık maliyet
        },
      })

      return NextResponse.json({
        success: true,
        articleId: article.id,
        score: totalScore,
        analysis,
        creditsRemaining: Number(updatedUser.credits), // Güncel kredi bilgisi
      })
    } catch (aiError) {
      // OpenAI hatası - Krediyi iade et
      console.error('OpenAI hatası, kredi iade ediliyor:', aiError)
      await prisma.users.update({
        where: { id: session.user.id },
        data: { credits: { increment: CREDIT_COST } }
      })
      throw aiError
    }
  } catch (error) {
    console.error('Haber analiz hatası:', error)
    return NextResponse.json(
      { error: 'Haber analizi başarısız oldu' },
      { status: 500 }
    )
  }
}
