import { PrismaClient } from '@prisma/client'

// Prisma, BigInt alanlarını (questions.points, order, analytics.tokensUsed vb.)
// JS BigInt olarak döndürür ve JSON.stringify bunları serileştiremez.
// Bu polyfill ile BigInt değerler JSON'a güvenle çevrilir (küçük sayılar olduğu için Number yeterli).
if (typeof (BigInt.prototype as unknown as { toJSON?: unknown }).toJSON !== 'function') {
  Object.defineProperty(BigInt.prototype, 'toJSON', {
    value: function () {
      return Number(this)
    },
    writable: true,
    configurable: true,
  })
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
