import { z } from 'zod'
import { completeJson, getUserId, jsonError, withCredits } from '@/lib/ai-tool'
import type { VideoScript } from '@/lib/tool-types'

const inputSchema = z.object({
  content: z.string().trim().min(50, 'Haber metni en az 50 karakter olmalı').max(12000, 'Metin çok uzun (en fazla 12.000 karakter)'),
  durationSeconds: z.coerce.number().int().min(15).max(600).default(90),
  format: z.enum(['yatay', 'dikey', 'kare']).default('yatay'),
  platform: z.string().trim().max(60).optional(),
})

const SYSTEM = `Sen deneyimli bir video haber yapımcısı ve gazetecilik eğitmenisin.
Verilen haber metninden çekilebilir, gerçekçi bir video haber senaryosu (storyboard) hazırlarsın.
Kurallar:
- Türkçe yaz. Dış ses metinleri kısa, konuşma diline uygun ve okunduğunda sahne süresine sığacak uzunlukta olsun (yaklaşık saniyede 2 kelime).
- Sahne sürelerinin toplamı hedef süreye yakın olsun.
- Haberde olmayan bilgi uydurma; eksik bilgi gerekiyorsa sahnede "[doğrulanmalı]" diye işaretle.
- Dikey formatta yakın plan ve büyük ekran yazısı, yatayda daha geniş planlar öner.

Sadece şu JSON yapısını döndür:
{
  "title": "Video başlığı",
  "logline": "Tek cümlelik özet",
  "totalDurationSeconds": 90,
  "scenes": [
    {"number": 1, "durationSeconds": 8, "shotType": "Geniş plan / Yakın plan / Drone / Röportaj vb.",
     "visual": "Ekranda ne görünüyor", "voiceover": "Dış ses metni",
     "onScreenText": "Ekran yazısı (yoksa boş)", "sound": "Ortam sesi / müzik notu"}
  ],
  "shotList": ["Çekilmesi gereken görüntü 1", "..."],
  "bRoll": ["Ara görüntü önerisi 1", "..."],
  "interviewSuggestions": ["Kiminle, hangi soru", "..."],
  "ethicsNotes": ["Mahremiyet, telif, rıza vb. dikkat noktaları"]
}`

export async function POST(req: Request) {
  const userId = await getUserId()
  if (!userId) return jsonError('Oturum bulunamadı', 401)

  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return jsonError(parsed.error.issues[0].message)
  const { content, durationSeconds, format, platform } = parsed.data

  const prompt = `HEDEF SÜRE: ${durationSeconds} saniye
FORMAT: ${format}${platform ? `\nPLATFORM: ${platform}` : ''}

HABER METNİ:
${content}`

  return withCredits(userId, 'video-script', () => completeJson<VideoScript>(SYSTEM, prompt, 0.7))
}
