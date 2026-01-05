import { PrismaClient } from '@prisma/client'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

interface Soru {
  tip: 'coktan_secmeli' | 'dogru_yanlis' | 'acik_uclu'
  soru: string
  secenekler?: string[]
  dogru_cevap: string
  zorluk: 'kolay' | 'orta' | 'zor'
  konu?: string
}

// Tip dönüşümü
function tipDonustur(tip: string): string {
  switch (tip) {
    case 'coktan_secmeli':
      return 'multiple_choice'
    case 'dogru_yanlis':
      return 'true_false'
    case 'acik_uclu':
      return 'open_ended'
    default:
      return 'multiple_choice'
  }
}

// Puan hesapla
function puanHesapla(zorluk: string): number {
  switch (zorluk) {
    case 'kolay':
      return 1
    case 'orta':
      return 2
    case 'zor':
      return 3
    default:
      return 1
  }
}

// Soruları 10'luk gruplara böl
function sorulariGrupla(sorular: Soru[], grupBasiSoru: number = 10) {
  const gruplar: Soru[][] = []

  for (let i = 0; i < sorular.length; i += grupBasiSoru) {
    gruplar.push(sorular.slice(i, i + grupBasiSoru))
  }

  return gruplar
}

async function main() {
  console.log('🎓 Quiz Modülü - Bölümlere Ayırma')
  console.log('='.repeat(60))

  try {
    // Soruları oku
    const dersNotlariPath = path.join(__dirname, '..', 'ders notları')
    const set1Path = path.join(dersNotlariPath, 'SORULAR_SET1.json')
    const set2Path = path.join(dersNotlariPath, 'SORULAR.json')

    const set1Data = JSON.parse(await fs.readFile(set1Path, 'utf-8'))
    const set2Data = JSON.parse(await fs.readFile(set2Path, 'utf-8'))

    const tumSorular: Soru[] = [
      ...set1Data.sorular,
      ...set2Data.sorular
    ]

    console.log(`\n✓ Toplam ${tumSorular.length} soru yüklendi`)

    // Course varsa getir, yoksa oluştur
    let course = await prisma.courses.findFirst({
      where: { slug: 'gazetecilik-ve-basin-tarihi' }
    })

    if (!course) {
      console.log('\n📚 Kurs oluşturuluyor...')
      course = await prisma.courses.create({
        data: {
          title: 'Gazetecilik ve Basın Tarihi',
          slug: 'gazetecilik-ve-basin-tarihi',
          description: 'Gazetecilik tarihi, basın araştırmaları ve metodoloji dersi.',
          order: 1,
          isActive: true
        }
      })
      console.log(`✓ Kurs oluşturuldu: ${course.title}`)
    } else {
      console.log(`\n✓ Kurs bulundu: ${course.title}`)
    }

    // Eski quiz'leri sil
    console.log('\n🗑️  Eski quiz\'ler siliniyor...')
    await prisma.quizzes.deleteMany({
      where: { courseId: course.id }
    })
    console.log('✓ Eski quiz\'ler silindi')

    // Soruları 10'luk gruplara böl
    const gruplar = sorulariGrupla(tumSorular, 10)
    console.log(`\n📦 ${gruplar.length} quiz oluşturulacak (her birinde maksimum 10 soru)`)

    let toplamEklenen = 0

    // Her grup için quiz oluştur
    for (let i = 0; i < gruplar.length; i++) {
      const grup = gruplar[i]
      const quizNo = i + 1

      console.log(`\n📝 Quiz ${quizNo}/${gruplar.length} oluşturuluyor...`)

      const quiz = await prisma.quizzes.create({
        data: {
          courseId: course.id,
          title: `Bölüm ${quizNo} - Değerlendirme`,
          description: `Gazetecilik ve Basın Tarihi - ${quizNo}. Bölüm (${grup.length} soru)`,
          order: quizNo,
          isActive: true
        }
      })

      // Soruları ekle
      for (let j = 0; j < grup.length; j++) {
        const soru = grup[j]

        try {
          await prisma.questions.create({
            data: {
              quizId: quiz.id,
              type: tipDonustur(soru.tip),
              question: soru.soru,
              options: soru.secenekler ? JSON.stringify(soru.secenekler) : null,
              correctAnswer: soru.dogru_cevap,
              exampleAnswer: soru.tip === 'acik_uclu' ? soru.dogru_cevap : null,
              points: puanHesapla(soru.zorluk),
              order: j + 1
            }
          })

          toplamEklenen++
        } catch (error) {
          console.error(`  ✗ Soru ${j + 1} eklenemedi:`, error)
        }
      }

      console.log(`  ✓ Quiz ${quizNo} tamamlandı (${grup.length} soru eklendi)`)
    }

    console.log('\n' + '='.repeat(60))
    console.log('✅ TAMAMLANDI!')
    console.log(`\n🎯 Kurs: ${course.title}`)
    console.log(`📝 Oluşturulan Quiz Sayısı: ${gruplar.length}`)
    console.log(`❓ Toplam Soru: ${toplamEklenen}`)
    console.log(`📊 Quiz Başına Ortalama: ${Math.round(toplamEklenen / gruplar.length)} soru`)
    console.log('\n💡 Quiz\'leri görmek için: http://localhost:3003/dashboard/academy/' + course.slug)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('\n❌ Hata:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
