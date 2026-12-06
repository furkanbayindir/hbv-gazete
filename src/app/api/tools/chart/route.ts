import { z } from 'zod'
import { completeJson, getUserId, jsonError, withCredits } from '@/lib/ai-tool'
import { CHART_TYPES, type ChartSpec } from '@/lib/tool-types'

const inputSchema = z.object({
  data: z.string().trim().min(5, 'Veri girin').max(15000, 'Veri çok uzun (en fazla 15.000 karakter)'),
  goal: z.string().trim().max(300).optional(),
})

const SYSTEM = `Sen bir veri gazetecisisin. Kullanıcının verdiği tabloyu haber grafiğine dönüştürürsün.
Kurallar:
- SADECE verilen verideki değerleri kullan. Değer uydurma, tahmin etme, yuvarlama yapma.
- Sayıları sayı (number) olarak yaz; binlik ayırıcı, birim veya % işareti koyma (birimi "unit" alanına yaz). Türkçe ondalık virgülü noktaya çevir.
- En uygun grafik türünü seç: zaman serisi → line veya area, kategori karşılaştırma → bar, bir bütünün parçaları (en fazla 6 dilim) → pie.
- Pie için tek seri kullan.
- En fazla 4 seri, en fazla 60 satır.
- Başlık kısa ve haber dilinde olsun; "insight" grafiğin gösterdiği en önemli bulguyu tek cümleyle versin.

Sadece şu JSON yapısını döndür:
{
  "title": "Grafik başlığı",
  "subtitle": "Kısa açıklama",
  "chartType": "bar",
  "xKey": "kategori",
  "series": [{"key": "deger", "label": "Okunur seri adı"}],
  "data": [{"kategori": "2020", "deger": 100}],
  "unit": "kişi",
  "source": "Veride kaynak belirtilmişse, yoksa boş",
  "insight": "Tek cümlelik ana bulgu",
  "alternatives": ["line"]
}`

/** AI çıktısını grafik çizilebilir hale getirir; bozuksa hata fırlatır (kredi iade edilir). */
function sanitize(spec: ChartSpec): ChartSpec {
  if (!(CHART_TYPES as readonly string[]).includes(spec.chartType)) spec.chartType = 'bar'
  if (!spec.xKey || !Array.isArray(spec.series) || !Array.isArray(spec.data) || spec.data.length === 0) {
    throw new Error('Grafik verisi oluşturulamadı')
  }
  spec.series = spec.series.slice(0, 4)
  spec.data = spec.data.slice(0, 60).map((row) => {
    const clean: Record<string, string | number> = { [spec.xKey]: String(row[spec.xKey] ?? '') }
    for (const s of spec.series) {
      const raw = row[s.key]
      const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(',', '.'))
      clean[s.key] = Number.isFinite(n) ? n : 0
    }
    return clean
  })
  spec.alternatives = (spec.alternatives ?? []).filter((t) => (CHART_TYPES as readonly string[]).includes(t))
  return spec
}

export async function POST(req: Request) {
  const userId = await getUserId()
  if (!userId) return jsonError('Oturum bulunamadı', 401)

  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return jsonError(parsed.error.issues[0].message)
  const { data, goal } = parsed.data

  const prompt = `${goal ? `GRAFİKLE ANLATILMAK İSTENEN: ${goal}\n\n` : ''}VERİ:\n${data}`

  return withCredits(userId, 'chart', async () => {
    const { data: spec, tokens } = await completeJson<ChartSpec>(SYSTEM, prompt, 0.2)
    return { data: sanitize(spec), tokens }
  })
}
