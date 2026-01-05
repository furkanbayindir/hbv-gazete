// Enum tipleri string olarak tanımlandı (MongoDB'de enum kullanılmıyor)
export type Role = 'student' | 'instructor' | 'admin'
export type LearningStyle = 'visual' | 'auditory' | 'reading' | 'kinesthetic'
export type ArticleStatus = 'draft' | 'published' | 'archived'

// NextAuth type extensions
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      semester: number
      credits: number
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: string
    semester: number
    credits: number
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    semester: number
    credits: number
  }
}

// Onboarding ve Profil Tipleri
export interface OnboardingData {
  step: number
  completed: boolean
  data: {
    interests: string[]
    goals: Goal[]
    learningStyleAnswers: LearningStyleAnswer[]
    preferences: UserPreferences
  }
}

export interface Goal {
  type: 'internship' | 'skill' | 'portfolio' | 'grade' | 'other'
  description: string
  deadline?: string
  priority?: 'low' | 'medium' | 'high'
}

export interface LearningStyleAnswer {
  questionId: number
  answer: string
  score: number
}

export interface UserPreferences {
  visual: boolean
  auditory: boolean
  practical: boolean
  theoretical: boolean
}

// İlgi Alanları
export const JOURNALISM_INTERESTS = [
  'Siyasi Habercilik',
  'Ekonomi Haberciliği',
  'Spor Haberciliği',
  'Kültür-Sanat Haberciliği',
  'Teknoloji Haberciliği',
  'Araştırmacı Gazetecilik',
  'Görsel Gazetecilik',
  'Dijital Medya',
  'Veri Gazeteciliği',
  'Röportaj ve Mülakat',
  'Fotoğraf Gazeteciliği',
  'Video Prodüksiyonu',
] as const

export type JournalismInterest = (typeof JOURNALISM_INTERESTS)[number]

// Öğrenme Stili Soruları
export interface LearningStyleQuestion {
  id: number
  question: string
  options: {
    text: string
    value: 'visual' | 'auditory' | 'kinesthetic' | 'theoretical' | 'practical'
    score: number
  }[]
}

// AI Analiz Sonuçları
export interface AIProfileAnalysis {
  strengths: string[]
  weaknesses: string[]
  learningPath: {
    step: number
    title: string
    description: string
    tools: string[]
    estimatedDuration: string
  }[]
  priorityTools: string[]
  recommendations: string[]
}

// Portfolio
export interface PortfolioWork {
  id: string
  title: string
  description: string
  type: 'article' | 'photo' | 'video' | 'project' | 'other'
  url?: string
  imageUrl?: string
  date: string
  tags: string[]
  metrics?: {
    views?: number
    likes?: number
    shares?: number
  }
}

export interface Achievement {
  id: string
  title: string
  description: string
  date: string
  badge: string
  category: 'skill' | 'milestone' | 'award' | 'completion'
}

export interface Skill {
  name: string
  level: number // 1-10
  category: 'writing' | 'research' | 'visual' | 'technical' | 'soft-skill'
  earnedDate: string
}

// Analytics
export interface ToolUsage {
  toolName: string
  usageCount: number
  totalTokens: number
  averageScore?: number
  lastUsed: string
}

export interface UserAnalytics {
  totalArticles: number
  averageScore: number
  creditsUsed: number
  creditsRemaining: number
  toolUsage: ToolUsage[]
  weeklyProgress: {
    date: string
    articlesWritten: number
    creditsUsed: number
  }[]
}
