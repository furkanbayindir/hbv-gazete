/**
 * Bir hesabı yönetici yapar (veya --revoke ile geri alır).
 *
 *   npx tsx scripts/set-admin.ts --email=ornek@hbv.edu.tr            # sadece gösterir
 *   npx tsx scripts/set-admin.ts --email=ornek@hbv.edu.tr --apply    # uygular
 *   npx tsx scripts/set-admin.ts --email=ornek@hbv.edu.tr --revoke --apply
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const emailArg = process.argv.find((a) => a.startsWith('--email='))
  if (!emailArg) throw new Error('--email=... gerekli')
  const email = emailArg.split('=')[1].trim().toLowerCase()
  const apply = process.argv.includes('--apply')
  const role = process.argv.includes('--revoke') ? 'student' : 'admin'

  const user = await prisma.users.findUnique({ where: { email }, select: { id: true, name: true, role: true } })
  if (!user) throw new Error(`Kullanıcı bulunamadı: ${email}`)

  console.log(`${user.name} <${email}>: rol ${user.role} → ${role}`)
  if (!apply) {
    console.log('Dry-run: değişiklik yapılmadı. Uygulamak için --apply ekleyin.')
    return
  }
  await prisma.users.update({ where: { id: user.id }, data: { role } })
  console.log('Güncellendi.')
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
