/**
 * Mevcut kullanıcıların kredisini hedef seviyeye tamamlar.
 *
 * Varsayılan olarak sadece raporlar (dry-run). Gerçekten güncellemek için:
 *   npx tsx scripts/topup-credits.ts --apply
 *
 * Hedef seviye değiştirilebilir:
 *   npx tsx scripts/topup-credits.ts --target=500 --apply
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const apply = process.argv.includes('--apply')
  const targetArg = process.argv.find((a) => a.startsWith('--target='))
  const target = BigInt(targetArg ? Number(targetArg.split('=')[1]) : 500)

  const total = await prisma.users.count()
  const below = await prisma.users.findMany({
    where: { credits: { lt: target } },
    select: { credits: true },
  })

  console.log(`Toplam kullanıcı: ${total}`)
  console.log(`Kredisi ${target} altında olan: ${below.length}`)
  if (below.length > 0) {
    const values = below.map((u) => Number(u.credits))
    console.log(`  En düşük: ${Math.min(...values)}, en yüksek: ${Math.max(...values)}`)
  }

  if (!apply) {
    console.log('\nDry-run: hiçbir şey değiştirilmedi. Uygulamak için --apply ekleyin.')
    return
  }

  const result = await prisma.users.updateMany({
    where: { credits: { lt: target } },
    data: { credits: target },
  })
  console.log(`\n${result.count} kullanıcının kredisi ${target} olarak güncellendi.`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
