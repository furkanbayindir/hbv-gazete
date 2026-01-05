import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// AI Analiz fonksiyonları
export async function analyzeUserProfile(profileData: {
  interests: string[]
  goals: Array<{ type: string; description: string; deadline?: string }>
  learningStyle: string
  preferences: {
    visual: boolean
    auditory: boolean
    practical: boolean
    theoretical: boolean
  }
}) {
  const prompt = `Sen bir eğitim danışmanısın. Aşağıdaki öğrenci profil bilgilerine göre kişiselleştirilmiş bir öğrenme örüntüsü oluştur:

İlgi Alanları: ${profileData.interests.join(', ')}
Hedefler: ${JSON.stringify(profileData.goals)}
Öğrenme Stili: ${profileData.learningStyle}
Tercihler: ${JSON.stringify(profileData.preferences)}

Lütfen aşağıdaki formatta bir analiz oluştur:
1. Güçlü Yönler (3-5 madde)
2. Gelişim Alanları (3-5 madde)
3. Önerilen Öğrenme Yolu (adım adım plan)
4. Öncelikli Araçlar (platformdaki hangi AI araçlarını kullanmalı)

JSON formatında döndür.`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'Sen gazetecilik eğitimi konusunda uzman bir AI danışmansın. Öğrenci profillerini analiz edip kişiselleştirilmiş öğrenme planları oluşturuyorsun.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  })

  return JSON.parse(completion.choices[0].message.content || '{}')
}

export async function generateLearningRecommendations(
  userId: string,
  recentActivities: Array<Record<string, unknown>>
) {
  const prompt = `Öğrencinin son aktivitelerine göre öneriler oluştur:
${JSON.stringify(recentActivities, null, 2)}

3-5 adet öneri döndür (kısa ve eyleme dönük).`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'Sen öğrenci gelişimini takip eden bir AI asistansın.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8,
  })

  return completion.choices[0].message.content
}
