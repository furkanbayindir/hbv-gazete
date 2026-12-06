import { z } from 'zod'
import { completeJson, getUserId, jsonError, withCredits } from '@/lib/ai-tool'
import { INFOGRAPHIC_ICONS, type InfographicSpec } from '@/lib/tool-types'

const inputSchema = z.object({
  content: z.string().trim().min(50, 'Metin en az 50 karakter olmalı').max(12000, 'Metin çok uzun (en fazla 12.000 karakter)'),
  focus: z.string().trim().max(300).optional(),
})

const SYSTEM = `Sen bir haber infografiği editörüsün. Verilen metinden tek sayfalık, okunaklı bir infografik içeriği çıkarırsın.
Kurallar:
- Türkçe yaz. SADECE metindeki bilgileri kullan; rakam uydurma.
- "stats": metindeki en çarpıcı 3-6 rakam. "value" kısa olsun (ör. "%42", "1,2 milyon", "3 kat"). "label" en fazla 8 kelime.
- "icon" alanı için yalnızca şu değerlerden birini kullan: ${INFOGRAPHIC_ICONS.join(', ')}.
- "points": 3-5 kısa madde (her biri en fazla 18 kelime).
- Metinde tarihli olaylar varsa "timeline" (en fazla 5 öğe), yoksa boş dizi.
- Metinde doğrudan bir alıntı varsa "quote", yoksa null.
- "source": metinde belirtilen kaynak; yoksa "Kaynak belirtilmemiş".

Sadece şu JSON yapısını döndür:
{
  "title": "En fazla 8 kelimelik başlık",
  "subtitle": "Bir cümlelik açıklama",
  "stats": [{"value": "%42", "label": "Açıklama", "icon": "percent"}],
  "points": ["Madde 1"],
  "timeline": [{"date": "2024", "event": "Olay"}],
  "quote": {"text": "Alıntı", "author": "Kişi, unvan"},
  "source": "Kaynak"
}`

function sanitize(spec: InfographicSpec): InfographicSpec {
  if (!spec.title || !Array.isArray(spec.stats)) throw new Error('İnfografik içeriği oluşturulamadı')
  spec.stats = spec.stats.slice(0, 6).map((s) => ({
    ...s,
    icon: (INFOGRAPHIC_ICONS as readonly string[]).includes(s.icon) ? s.icon : 'news',
  }))
  spec.points = (spec.points ?? []).slice(0, 5)
  spec.timeline = (spec.timeline ?? []).slice(0, 5)
  if (spec.quote && !spec.quote.text) spec.quote = undefined
  return spec
}

export async function POST(req: Request) {
  const userId = await getUserId()
  if (!userId) return jsonError('Oturum bulunamadı', 401)

  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return jsonError(parsed.error.issues[0].message)
  const { content, focus } = parsed.data

  const prompt = `${focus ? `ODAK: ${focus}\n\n` : ''}METİN:\n${content}`

  return withCredits(userId, 'infographic', async () => {
    const { data: spec, tokens } = await completeJson<InfographicSpec>(SYSTEM, prompt, 0.4)
    return { data: sanitize(spec), tokens }
  })
}
