import OpenAI from 'openai'
import fs from 'fs/promises'
import path from 'path'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

interface Soru {
  tip: 'coktan_secmeli' | 'dogru_yanlis' | 'acik_uclu'
  soru: string
  secenekler?: string[]
  dogru_cevap: string
  zorluk: 'kolay' | 'orta' | 'zor'
  konu?: string
}

async function soruUret(metin: string, soruSayisi: number = 50): Promise<Soru[]> {
  const prompt = `Aşağıdaki gazetecilik ve basın tarihi ders notlarından ${soruSayisi} adet soru üret.

SORU TÜRLERİ (eşit dağılımlı):
- Çoktan Seçmeli (4 şık: A, B, C, D)
- Doğru-Yanlış
- Açık Uçlu

DERS NOTLARI:
${metin.slice(0, 4000)}

KURALLAR:
- Sorular ders notlarındaki gerçek bilgilere dayanmalı
- Çoktan seçmelide yalnızca 1 doğru cevap olmalı
- Farklı zorluk seviyeleri olmalı

JSON formatı:
{
  "sorular": [
    {
      "tip": "coktan_secmeli" | "dogru_yanlis" | "acik_uclu",
      "soru": "Soru metni",
      "secenekler": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "dogru_cevap": "A" | "Doğru" | "Yanlış" | "açıklama",
      "zorluk": "kolay" | "orta" | "zor",
      "konu": "Konu başlığı"
    }
  ]
}`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Sen bir eğitim uzmanısın. Verilen ders notlarından kaliteli sorular üretiyorsun.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: 'json_object' }
    })

    const sonuc = JSON.parse(response.choices[0].message.content || '{}')
    return sonuc.sorular || []
  } catch (error) {
    console.error('❌ Hata:', error)
    return []
  }
}

async function main() {
  console.log('🎓 Ders Notlarından Soru Üretici')
  console.log('='.repeat(60))

  // Ders notlarını oku
  const dosyaYolu = path.join(__dirname, 'TUM_DERS_NOTLARI.txt')
  const icerik = await fs.readFile(dosyaYolu, 'utf-8')
  console.log(`\n✓ Ders notları okundu (${icerik.length} karakter)`)

  // 4 parçaya böl (daha uzun parçalar, daha fazla soru)
  const parcalar: string[] = []
  const parcaUzunlugu = Math.floor(icerik.length / 4)

  for (let i = 0; i < 4; i++) {
    const baslangic = i * parcaUzunlugu
    const bitis = i < 3 ? baslangic + parcaUzunlugu : icerik.length
    parcalar.push(icerik.slice(baslangic, bitis))
  }

  console.log(`✓ ${parcalar.length} parçaya bölündü\n`)

  const tumSorular: Soru[] = []

  for (let idx = 0; idx < parcalar.length; idx++) {
    console.log(`Parça ${idx + 1}/4 işleniyor...`)

    const sorular = await soruUret(parcalar[idx], 70)
    tumSorular.push(...sorular)

    console.log(`  ✓ ${sorular.length} soru üretildi (Toplam: ${tumSorular.length})`)
  }

  // Kaydet
  const ciktiDosyasi = path.join(__dirname, 'SORULAR.json')
  await fs.writeFile(
    ciktiDosyasi,
    JSON.stringify(
      {
        toplam_soru: tumSorular.length,
        sorular: tumSorular
      },
      null,
      2
    ),
    'utf-8'
  )

  // İstatistikler
  const tipDagilimi: Record<string, number> = {}
  const zorlukDagilimi: Record<string, number> = {}

  for (const soru of tumSorular) {
    tipDagilimi[soru.tip] = (tipDagilimi[soru.tip] || 0) + 1
    zorlukDagilimi[soru.zorluk] = (zorlukDagilimi[soru.zorluk] || 0) + 1
  }

  console.log('\n' + '='.repeat(60))
  console.log(`✅ TAMAMLANDI! Toplam ${tumSorular.length} soru üretildi`)
  console.log('\n📋 Soru Türleri:')
  for (const [tip, sayi] of Object.entries(tipDagilimi)) {
    console.log(`   • ${tip}: ${sayi} adet`)
  }
  console.log('\n🎯 Zorluk Seviyeleri:')
  for (const [zorluk, sayi] of Object.entries(zorlukDagilimi)) {
    console.log(`   • ${zorluk}: ${sayi} adet`)
  }
  console.log(`\n💾 Dosya: ${ciktiDosyasi}`)
  console.log('='.repeat(60))
}

main().catch(console.error)
