import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Akademi veritabanı seed ediliyor...')

  // 1. İletişim Tarihi Dersi Oluştur
  const course = await prisma.courses.upsert({
    where: { slug: 'iletisim-tarihi' },
    update: {},
    create: {
      title: 'İletişim Tarihi',
      description: 'İnsanlığın iletişim serüvenini Paleolitik dönemden günümüze kadar inceleyen kapsamlı bir ders',
      slug: 'iletisim-tarihi',
      order: 1,
      isActive: true,
    },
  })

  console.log(`✅ Ders oluşturuldu: ${course.title}`)

  // 2. Quiz Oluştur - İlk olarak mevcut quiz'i kontrol et
  let quiz = await prisma.quizzes.findFirst({
    where: {
      courseId: course.id,
      title: 'Birinci Hafta - Paleolitik Dönem'
    }
  })

  if (!quiz) {
    quiz = await prisma.quizzes.create({
      data: {
        courseId: course.id,
        title: 'Birinci Hafta - Paleolitik Dönem',
        description: 'Antropoloji, Paleolitik dönem, ekstrasomatik bellek araçları',
        order: 1,
        isActive: true,
      },
    })
  }

  console.log(`✅ Quiz oluşturuldu: ${quiz.title}`)

  // 3. Soruları Oluştur
  const questions = [
    // ÇOKTAN SEÇMELİ SORULAR (15 Adet)
    {
      type: 'multiple_choice',
      question: 'Antropoloji bilim dalı aşağıdakilerden hangisi ile ilgilenmez?',
      options: JSON.stringify(['İnsanın bedensel evrimi', 'Toplumun kültürel gelişimi', 'Modern ticaret sistemleri', 'Tarih öncesi dönem']),
      correctAnswer: 'C',
      points: 3,
      order: 1,
    },
    {
      type: 'multiple_choice',
      question: 'İlk insan toplulukları kaç bin yıl önce mimikler, jestler ve gelişmekte olan konuşma dili ile iletişim kuruyordu?',
      options: JSON.stringify(['50 bin yıl önce', '100 bin yıl önce', '200 bin yıl önce', '500 bin yıl önce']),
      correctAnswer: 'C',
      points: 3,
      order: 2,
    },
    {
      type: 'multiple_choice',
      question: 'Aşağıdakilerden hangisi Paleolitik dönem ile ilgili doğru bir bilgidir?',
      options: JSON.stringify(['Matbaa icad edildi', 'Ekstrasomatik bellek araçları üretilmeye başlandı', 'Radyo iletişimi başladı', 'Yazı sistemleri geliştirildi']),
      correctAnswer: 'B',
      points: 3,
      order: 3,
    },
    {
      type: 'multiple_choice',
      question: '"Ekstrasomatik bellek" ne anlama gelir?',
      options: JSON.stringify(['İnsanın zihinsel kapasitesi', 'Bilgiyi bedenin dışında depolama sistemi', 'Bir hafıza hastalığı', 'Genetik aktarım']),
      correctAnswer: 'B',
      points: 3,
      order: 4,
    },
    {
      type: 'multiple_choice',
      question: 'Avrupa\'daki ilk insan topluluklarını ifade etmek için kullanılan ve "mağara insanı" anlamına gelen terim hangisidir?',
      options: JSON.stringify(['Homo Sapiens', 'Neanderthal', 'Cro-Magnon', 'Homo Erectus']),
      correctAnswer: 'C',
      points: 3,
      order: 5,
    },
    {
      type: 'multiple_choice',
      question: 'Neanderthal ırkının simgesel nesneler ürettiği dönem hangi yıllara tarihlenir?',
      options: JSON.stringify(['M.Ö. 10.000\'li yıllar', 'M.Ö. 25.000\'li yıllar', 'M.Ö. 50.000\'li yıllar', 'M.Ö. 100.000\'li yıllar']),
      correctAnswer: 'C',
      points: 3,
      order: 6,
    },
    {
      type: 'multiple_choice',
      question: 'Fransa\'da bulunan ve Paleolitik dönem mağara resimlerinin en ünlü örneklerinden biri olan mağara hangisidir?',
      options: JSON.stringify(['Altamira', 'Lascaux', 'Chauvet', 'Cosquer']),
      correctAnswer: 'B',
      points: 3,
      order: 7,
    },
    {
      type: 'multiple_choice',
      question: 'Willendorf Venüsü hangi yıla tarihlenmektedir?',
      options: JSON.stringify(['M.Ö. 10.000', 'M.Ö. 15.000', 'M.Ö. 25.000', 'M.Ö. 35.000']),
      correctAnswer: 'C',
      points: 3,
      order: 8,
    },
    {
      type: 'multiple_choice',
      question: 'Lebombo kemiği hangi amaçla kullanıldığı düşünülmektedir?',
      options: JSON.stringify(['Silah olarak', 'Müzik aleti olarak', 'Ay takvimi veya menstrüel takvim olarak', 'Süs eşyası olarak']),
      correctAnswer: 'C',
      points: 3,
      order: 9,
    },
    {
      type: 'multiple_choice',
      question: 'Lebombo kemiği üzerinde kaç adet çentik bulunmaktadır?',
      options: JSON.stringify(['15', '20', '29', '35']),
      correctAnswer: 'C',
      points: 3,
      order: 10,
    },
    {
      type: 'multiple_choice',
      question: 'Cro-Magnonlar ile Neanderthaller arasındaki temel fark nedir?',
      options: JSON.stringify(['Cro-Magnonlar daha karmaşık simgesel kültüre sahipti', 'Neanderthaller daha uzun yaşıyordu', 'Cro-Magnonlar daha küçük beyinliydi', 'Neanderthaller yazı biliyordu']),
      correctAnswer: 'A',
      points: 3,
      order: 11,
    },
    {
      type: 'multiple_choice',
      question: 'Paleolitik dönem imgelerinin bulunduğu yerler arasında aşağıdakilerden hangisi yoktur?',
      options: JSON.stringify(['Avrupa', 'Orta Doğu', 'Afrika', 'Antarktika']),
      correctAnswer: 'D',
      points: 3,
      order: 12,
    },
    {
      type: 'multiple_choice',
      question: 'Hayvan imgelerinin mağara duvarlarında hangi amaçla kullanıldığı düşünülmektedir?',
      options: JSON.stringify(['Dekorasyon için', 'Avdan önce simgesel öldürme ayininde büyü olarak', 'Hayvanları evcilleştirmek için', 'Çocuklara okuma yazmayı öğretmek için']),
      correctAnswer: 'B',
      points: 3,
      order: 13,
    },
    {
      type: 'multiple_choice',
      question: 'Çetele ile hesaptaşı arasındaki temel fark nedir?',
      options: JSON.stringify(['Çetele sadece niceliksel bilgi taşır, hesaptaşı hem niceliksel hem niteliksel bilgi taşır', 'Çetele metal, hesaptaşı taştandır', 'Çetele daha yeni dönemlere aittir', 'Aralarında fark yoktur']),
      correctAnswer: 'A',
      points: 3,
      order: 14,
    },
    {
      type: 'multiple_choice',
      question: 'Macaristan\'da bulunan ve M.Ö. 45.000 yılına ait simgesel nesne hangisidir?',
      options: JSON.stringify(['Vogelherd Atı', 'Tata Plakası', 'Lascaux İmgesi', 'Willendorf Venüsü']),
      correctAnswer: 'B',
      points: 3,
      order: 15,
    },

    // DOĞRU-YANLIŞ SORULARI (8 Adet)
    {
      type: 'true_false',
      question: 'Antropoloji sadece insanın biyolojik gelişimi ile ilgilenir.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Yanlış',
      exampleAnswer: 'YANLIŞ - Antropoloji aynı zamanda kültürel ve toplumsal gelişim ile de ilgilenir',
      points: 2,
      order: 16,
    },
    {
      type: 'true_false',
      question: 'İletişim tarihi sadece modern medya teknolojilerinin tarihinden ibarettir.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Yanlış',
      exampleAnswer: 'YANLIŞ - İletişim tarihi insanın yeryüzündeki varlığına içkindir',
      points: 2,
      order: 17,
    },
    {
      type: 'true_false',
      question: 'Paleolitik dönem imgeleri sadece Avrupa\'da bulunmaktadır.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Yanlış',
      exampleAnswer: 'YANLIŞ - Dünyanın farklı bölgelerinde benzer özellikler gösterir',
      points: 2,
      order: 18,
    },
    {
      type: 'true_false',
      question: 'Ekstrasomatik bellek, bilgiyi kodlama sistemi aracılığıyla bozulmadan tekrar anlaşılmasını sağlar.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Doğru',
      exampleAnswer: 'DOĞRU',
      points: 2,
      order: 19,
    },
    {
      type: 'true_false',
      question: 'Neanderthaller hiçbir simgesel nesne üretmemiştir.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Yanlış',
      exampleAnswer: 'YANLIŞ - M.Ö. 50.000\'li yıllarda simgesel nesneler üretmişlerdir',
      points: 2,
      order: 20,
    },
    {
      type: 'true_false',
      question: 'Lebombo kemiği bir maymun kaval kemiğidir.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Doğru',
      exampleAnswer: 'DOĞRU',
      points: 2,
      order: 21,
    },
    {
      type: 'true_false',
      question: 'Çeteleler sadece niceliksel bilginin kaydını tutar.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Doğru',
      exampleAnswer: 'DOĞRU',
      points: 2,
      order: 22,
    },
    {
      type: 'true_false',
      question: 'Hesaptaşları yazının atası sayılır.',
      options: JSON.stringify(['Doğru', 'Yanlış']),
      correctAnswer: 'Doğru',
      exampleAnswer: 'DOĞRU',
      points: 2,
      order: 23,
    },

    // BOŞLUK DOLDURMA SORULARI (4 Adet)
    {
      type: 'fill_in_blank',
      question: 'İnsanlık tarihindeki en büyük sıçrama, bilgiyi bedenin dışında depolayabilen __________ diye tanımlanan araçların üretilmesiyle başlamıştır.',
      options: null,
      correctAnswer: 'ekstrasomatik bellek',
      points: 3,
      order: 24,
    },
    {
      type: 'fill_in_blank',
      question: '__________ tanımı Avrupa\'daki ilk insan topluluklarını ifade eder ve "mağara insanı" olarak da çevrilebilir.',
      options: null,
      correctAnswer: 'Cro-Magnon',
      points: 3,
      order: 25,
    },
    {
      type: 'fill_in_blank',
      question: 'Paleolitik dönemin en ünlü mağara resimlerinden biri __________ mağarasında (Fransa) bulunmaktadır.',
      options: null,
      correctAnswer: 'Lascaux',
      points: 3,
      order: 26,
    },
    {
      type: 'fill_in_blank',
      question: '__________, muhtemelen günümüze ulaşan en eski matematiksel nesnedir ve yaklaşık olarak M.Ö. 35.000 yılına aittir.',
      options: null,
      correctAnswer: 'Lebombo Kemiği',
      points: 3,
      order: 27,
    },

    // AÇIK UÇLU SORULAR (3 Adet)
    {
      type: 'open_ended',
      question: 'Antropolojinin iletişim tarihi açısından önemi nedir? Açıklayınız.',
      options: null,
      correctAnswer: null,
      exampleAnswer: 'Antropoloji, kanıtlardan ve kalıntılardan yola çıkarak insanın bedensel evriminin yanı sıra tarih öncesi döneme ilişkin insanın ve toplumun kültürel gelişimini inceler. İletişim tarihi açısından antropoloji, insanlığın başlangıçtan günümüze kadar olan macerasını iletişim çerçevesinden anlamamızı sağlar. İnsanın çeşitli koşullara nasıl uyum sağladığını, bu uyarlanma biçimlerinin nasıl gelişip değiştiğini görmemize yardımcı olur.',
      points: 5,
      order: 28,
    },
    {
      type: 'open_ended',
      question: 'Paleolitik dönemde insanların ürettiği simgesel nesneler (mağara resimleri, Venüs heykelleri vb.) hakkında neler söylenebilir? Bu nesnelerin iletişim tarihi açısından önemi nedir?',
      options: null,
      correctAnswer: null,
      exampleAnswer: 'Paleolitik dönemde üretilen simgesel nesneler, ilk insanların kültürleşme sürecinin kanıtlarıdır. Mağara duvarlarına çizilmiş hayvan resimleri, Venüs heykelleri gibi nesneler, insanların düşüncelerini, inançlarını ve yaşam biçimlerini ifade etme araçlarıydı. Bu nesneler, bilgiyi görsel olarak saklama ve aktarma yeteneğinin geliştiğini gösterir. İletişim tarihi açısından, ekstrasomatik bellek sistemlerinin ilk örnekleri olarak büyük önem taşırlar.',
      points: 5,
      order: 29,
    },
    {
      type: 'open_ended',
      question: 'Çetele ile hesaptaşı arasındaki farkları açıklayarak, bu araçların toplumsal yaşamdaki dönüşümü nasıl yansıttığını tartışınız.',
      options: null,
      correctAnswer: null,
      exampleAnswer: 'Çetele, kemik üzerine yapılan çentiklerle sadece niceliksel bilginin (sayı) kaydını tutar ve Paleolitik/Mezolitik dönemde kullanılmıştır. Hesaptaşları ise hem niceliksel hem de niteliksel bilgiyi (hangi tür maldan ne kadar var) depolayabilir ve Neolitik dönemde ortaya çıkmıştır. Bu fark, toplumsal yaşamdaki dönüşümü yansıtır: avcı-toplayıcı kültürden tarım topluma geçiş. Hesaptaşlarının ekonomik verilerle ilgili olması, toplumun daha karmaşık bir örgütlenme yapısına ulaştığını gösterir. Hesaptaşları, yazının atası olarak kabul edilir.',
      points: 5,
      order: 30,
    },
  ]

  // Soruları tek tek oluştur
  for (const questionData of questions) {
    await prisma.questions.create({
      data: {
        quizId: quiz.id,
        ...questionData,
      },
    })
  }

  console.log(`✅ ${questions.length} soru oluşturuldu`)

  // Toplam puan hesapla
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
  console.log(`📊 Toplam Puan: ${totalPoints}`)

  console.log('\n🎉 Seed işlemi başarıyla tamamlandı!')
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
