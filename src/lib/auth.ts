import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email ve şifre gerekli')
        }

        try {
          // Timeout ile veritabanı sorgusu (10 saniye)
          const user = await Promise.race([
            prisma.users.findUnique({
              where: { email: credentials.email },
              include: {
                profile: true,
                pattern: true,
              },
            }),
            new Promise<null>((_, reject) =>
              setTimeout(() => reject(new Error('Veritabanı bağlantı zaman aşımı. Lütfen internet bağlantınızı kontrol edin veya daha sonra tekrar deneyin.')), 10000)
            ),
          ])

          if (!user) {
            console.error('Login failed: User not found', credentials.email)
            throw new Error('Kullanıcı bulunamadı')
          }

          if (!user.password) {
            console.error('Login failed: User has no password', credentials.email)
            throw new Error('Kullanıcı şifresi bulunamadı')
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid) {
            console.error('Login failed: Invalid password', credentials.email)
            throw new Error('Geçersiz şifre')
          }

          console.log('Login successful:', credentials.email)

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            semester: Number(user.semester),
            credits: Number(user.credits),
          }
        } catch (error: any) {
          console.error('Auth error:', error)
          // Daha anlaşılır hata mesajları
          if (error.message?.includes('timeout') || error.message?.includes('zaman aşımı')) {
            throw new Error('Veritabanı bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.')
          }
          if (error.code === 'P2010' || error.message?.includes('Server selection')) {
            throw new Error('MongoDB Atlas\'a bağlanılamıyor. Ağ ayarlarınızı kontrol edin.')
          }
          throw error
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    signOut: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.semester = user.semester
        token.credits = user.credits
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.semester = token.semester as number
        session.user.credits = token.credits as number
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
}
