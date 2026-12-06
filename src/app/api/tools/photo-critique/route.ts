import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

const CREDIT_COST = 2

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { imageUrl, description } = await req.json()

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Fotoğraf URL gerekli' },
        { status: 400 }
      )
    }

    // Kredi kontrolü
    const user = await prisma.users.findUnique({
      where: { id: session.user.id },
      select: { credits: true },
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
        credits: { gte: CREDIT_COST }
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

    try {
      // OpenAI Vision API ile fotoğraf analizi
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Sen Hacı Bayram Veli Üniversitesi Gazetecilik Bölümü fotoğraf editörü ve basın etiği uzmanısın. Gazetecilik fotoğraflarını profesyonel standartlara göre analiz ediyorsun.

**GAZETECİLİK FOTOĞRAF ANALİZ KRİTERLERİ:**

📸 GÖRSEL DETAYLAR:
Fotoğraftaki her öğeyi detaylıca incele:
- Konu/Konular: Kim, ne, nerede görünüyor?
- Bağlam: Fotoğraf ne anlatıyor?
- Duygusal ton: Hangi duyguyu uyandırıyor?
- Zaman/Mekan ipuçları

📐 ANALİZ KRİTERLERİ (her biri 0-100 puan):

1. **KOMPOZİSYON**
   - Üçte bir kuralı uygulanmış mı?
   - Kadraj dengeli mi?
   - Görsel akış doğal mı?
   - Ana konu net vurgulanmış mı?
   - Arka plan dikkati dağıtıyor mu?

2. **IŞIK VE RENK**
   - Aydınlatma dengeli mi?
   - Kontrast uygun mu?
   - Renk uyumu var mı?
   - Pozlama (exposure) doğru mu?
   - Gölge/ışık dengesi

3. **ODAK VE NETLİK**
   - Ana konu keskin mi?
   - Derinlik algısı var mı?
   - Teknik kalite yeterli mi?
   - Hareket bulanıklığı var mı?
   - Çözünürlük uygun mu?

4. **GAZETECİLİK ETİĞİ**
   - Manipülasyon belirtisi var mı?
   - Kişilik hakları korunmuş mu?
   - Objektif mi, yönlendirici mi?
   - Çocuk/kırılgan gruplar korunmuş mu?
   - Sahnelenme var mı?
   - Bağlam doğru aktarılmış mı?

5. **HABER DEĞERİ VE ETKİ**
   - Hikaye anlatım gücü
   - Duygusal rezonans
   - Aktarım netliği
   - Güçlü bir "an" yakalanmış mı?
   - Haberi destekliyor mu?

Her kriter için:
- **score**: 0-100 arası puan
- **comment**: Detaylı açıklama (2-3 cümle)
- **strengths**: Güçlü yönler (dizi)
- **improvements**: Gelişim alanları (dizi)

**FOTOĞRAFIN DETAYLI AÇIKLAMASI:**
Fotoğrafta gördüklerini ayrıntılı şekilde açıkla (2-3 paragraf):
- Ne görüyorsun?
- Ana konu nedir?
- Bağlam nedir?
- Duygusal ton nedir?

**ETİK UYARILAR:**
Eğer varsa, etik sorunları işaretle:
- Mahremiyet ihlali
- Manipülasyon
- Yanıltıcı bağlam
- Kırılgan grup gösterimi

**ÖNERİLER:**
- Kompozisyon iyileştirmeleri (alternatif kadraja örnekler)
- Işık/pozlama önerileri
- Etik dikkat noktaları

JSON formatı:
{
  "visualDescription": "Fotoğrafın detaylı açıklaması...",
  "overallScore": 0-100,
  "criteria": {
    "kompozisyon": {"name": "Kompozisyon", "score": 0-100, "comment": "...", "strengths": [], "improvements": []},
    "isikVeRenk": {"name": "Işık ve Renk", "score": 0-100, "comment": "...", "strengths": [], "improvements": []},
    "odakVeNetlik": {"name": "Odak ve Netlik", "score": 0-100, "comment": "...", "strengths": [], "improvements": []},
    "etik": {"name": "Gazetecilik Etiği", "score": 0-100, "comment": "...", "strengths": [], "improvements": []},
    "haberDegeri": {"name": "Haber Değeri ve Etki", "score": 0-100, "comment": "...", "strengths": [], "improvements": []}
  },
  "strengths": ["Güçlü yönler listesi"],
  "improvements": ["Gelişim alanları listesi"],
  "ethicalWarnings": [],
  "recommendations": [],
  "summary": "Genel değerlendirme özeti"
}`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `FOTOĞRAF ANALİZİ\n${description ? `Açıklama: ${description}` : 'Fotoğrafı detaylıca analiz et.'}`
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              }
            ],
          },
        ],
        temperature: 0.5,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      // Analytics
      await prisma.analytics.create({
        data: {
          userId: session.user.id,
          toolName: 'photo-critique',
          tokensUsed: completion.usage?.total_tokens || 0,
          cost: ((completion.usage?.total_tokens || 0) * 0.00002),
        },
      })

      return NextResponse.json({
        success: true,
        analysis,
        creditsRemaining: Number(updatedUser.credits),
      })
    } catch (aiError: any) {
      // OpenAI hatası - Krediyi iade et
      console.error('OpenAI hatası, kredi iade ediliyor:', aiError)
      await prisma.users.update({
        where: { id: session.user.id },
        data: { credits: { increment: CREDIT_COST } }
      })

      // Daha açıklayıcı hata mesajları
      const errorMessage = aiError?.message || ''
      if (errorMessage.includes('Could not process image') || errorMessage.includes('Invalid image')) {
        return NextResponse.json(
          { error: 'Fotoğraf işlenemedi. Lütfen geçerli ve erişilebilir bir URL girin (JPEG, PNG, GIF veya WebP formatında).' },
          { status: 400 }
        )
      }
      if (errorMessage.includes('URL') || errorMessage.includes('fetch')) {
        return NextResponse.json(
          { error: 'Fotoğraf URL\'sine erişilemedi. URL\'nin herkese açık ve doğrudan resim linki olduğundan emin olun.' },
          { status: 400 }
        )
      }
      throw aiError
    }
  } catch (error: any) {
    console.error('Fotoğraf analiz hatası:', error)
    const errorMessage = error?.message || 'Bilinmeyen hata'
    return NextResponse.json(
      { error: `Analiz başarısız oldu: ${errorMessage}` },
      { status: 500 }
    )
  }
}
