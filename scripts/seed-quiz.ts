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

async function main() {
  console.log('🎓 Quiz Modülüne Soru Ekleme')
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
          description: 'Gazetecilik tarihi, basın araştırmaları ve metodoloji dersi. 262 soru ile kapsamlı değerlendirme.',
          order: 1,
          isActive: true
        }
      })
      console.log(`✓ Kurs oluşturuldu: ${course.title}`)
    } else {
      console.log(`\n✓ Kurs bulundu: ${course.title}`)
    }

    // Quiz varsa sil, yeniden oluştur
    const existingQuiz = await prisma.quizzes.findFirst({
      where: {
        courseId: course.id,
        title: 'Kapsamlı Değerlendirme'
      }
    })

    if (existingQuiz) {
      console.log('\n🗑️  Eski quiz siliniyor...')
      await prisma.quizzes.delete({ where: { id: existingQuiz.id } })
    }

    // Quiz oluştur
    console.log('\n📝 Quiz oluşturuluyor...')
    const quiz = await prisma.quizzes.create({
      data: {
        courseId: course.id,
        title: 'Kapsamlı Değerlendirme',
        description: 'Ders notlarından üretilmiş 262 soru ile kapsamlı değerlendirme',
        order: 1,
        isActive: true
      }
    })

    console.log(`✓ Quiz oluşturuldu: ${quiz.title}`)

    // Soruları ekle
    console.log('\n➕ Sorular ekleniyor...')
    let eklenenSayisi = 0

    for (let i = 0; i < tumSorular.length; i++) {
      const soru = tumSorular[i]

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
            order: i + 1
          }
        })

        eklenenSayisi++

        if (eklenenSayisi % 50 === 0) {
          console.log(`  ✓ ${eklenenSayisi} soru eklendi...`)
        }
      } catch (error) {
        console.error(`  ✗ Soru ${i + 1} eklenemedi:`, error)
      }
    }

    console.log(`\n✅ Toplam ${eklenenSayisi} soru başarıyla eklendi!`)

    // İstatistikler
    const sorular = await prisma.questions.findMany({
      where: { quizId: quiz.id }
    })

    const tipDagilimi: Record<string, number> = {}
    sorular.forEach(s => {
      tipDagilimi[s.type] = (tipDagilimi[s.type] || 0) + 1
    })

    console.log('\n📊 Soru Dağılımı:')
    Object.entries(tipDagilimi).forEach(([tip, sayi]) => {
      console.log(`   • ${tip}: ${sayi} adet`)
    })

    console.log('\n' + '='.repeat(60))
    console.log('✅ TAMAMLANDI!')
    console.log(`\n🎯 Kurs: ${course.title}`)
    console.log(`📝 Quiz: ${quiz.title}`)
    console.log(`❓ Toplam Soru: ${eklenenSayisi}`)
    console.log('\n💡 Quiz\'i görmek için: http://localhost:3003/dashboard/academy/' + course.slug + '/' + quiz.id)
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
