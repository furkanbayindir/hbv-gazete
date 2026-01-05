/**
 * MongoDB Atlas Bağlantı Test Scripti
 * Kullanım: npx tsx scripts/test-db-connection.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})

async function testConnection() {
  console.log('🔄 MongoDB Atlas bağlantısı test ediliyor...\n')
  console.log('DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'))
  console.log('')

  const startTime = Date.now()

  try {
    // Basit bir sorgu ile bağlantıyı test et
    await prisma.$connect()
    console.log('✅ Prisma $connect başarılı!')

    // Kullanıcı sayısını kontrol et
    const userCount = await prisma.users.count()
    console.log(`✅ Veritabanı sorgusu başarılı! Toplam kullanıcı: ${userCount}`)

    // Kurs sayısını kontrol et
    const courseCount = await prisma.courses.count()
    console.log(`✅ Toplam kurs: ${courseCount}`)

    const elapsed = Date.now() - startTime
    console.log(`\n⏱️  Toplam süre: ${elapsed}ms`)
    console.log('\n🎉 MongoDB Atlas bağlantısı BAŞARILI!')

  } catch (error: any) {
    const elapsed = Date.now() - startTime
    console.error(`\n❌ Bağlantı BAŞARISIZ! (${elapsed}ms sonra)`)
    console.error('\nHata detayı:')
    console.error('  Kod:', error.code)
    console.error('  Mesaj:', error.message)

    if (error.message?.includes('Server selection timeout')) {
      console.error('\n🔍 OLASI SEBEPLER:')
      console.error('  1. MongoDB Atlas IP Whitelist\'te IP adresiniz yok')
      console.error('  2. Kurumsal/Üniversite ağı MongoDB portlarını engelliyor (27017)')
      console.error('  3. VPN kullanıyorsanız bağlantıyı engelliyor olabilir')
      console.error('  4. İnternet bağlantısı yok veya çok yavaş')
      console.error('\n💡 ÇÖZÜM ÖNERİLERİ:')
      console.error('  1. MongoDB Atlas → Network Access → "Allow Access from Anywhere" (0.0.0.0/0)')
      console.error('  2. Farklı bir ağa bağlanın (mobil hotspot deneyin)')
      console.error('  3. VPN kapatın veya farklı bir VPN sunucusu deneyin')
    }

  } finally {
    await prisma.$disconnect()
  }
}

testConnection()

