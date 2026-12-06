import { toFile } from 'openai'
import type { TranscriptionDiarized } from 'openai/resources/audio/transcriptions'
import { del, get } from '@vercel/blob'
import { openai } from '@/lib/openai'
import { completeJson, getUserId, jsonError, withCredits } from '@/lib/ai-tool'
import {
  AUDIO_EXTENSIONS,
  DIRECT_UPLOAD_LIMIT,
  MAX_AUDIO_BYTES,
  type TranscriptResult,
  type TranscriptSegment,
} from '@/lib/tool-types'

export const maxDuration = 300

const ANALYSIS_SYSTEM = `Sen bir haber editörüsün. Verilen röportaj/konuşma dökümünü gazeteci için analiz edersin.
Türkçe yaz, dökümde olmayan bilgi ekleme. Alıntıları dökümden kelimesi kelimesine al.
Sadece şu JSON yapısını döndür:
{
  "summary": "3-5 cümlelik özet",
  "keyQuotes": [{"quote": "Birebir alıntı", "speaker": "Konuşmacı (biliniyorsa)", "why": "Neden haber değeri taşıyor"}],
  "topics": ["Ana konu 1"],
  "followUpQuestions": ["Takip sorusu 1"],
  "factCheckItems": ["Doğrulanması gereken iddia 1"]
}`

interface AudioInput {
  buffer: Buffer
  fileName: string
  blobPathname?: string
  analyze: boolean
  diarize: boolean
}

function extensionOk(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return AUDIO_EXTENSIONS.includes(ext)
}

/** Multipart (küçük dosya) veya JSON + Blob yolu (büyük dosya) girdisini okur. */
async function readInput(req: Request, userId: string): Promise<AudioInput | Response> {
  const contentType = req.headers.get('content-type') ?? ''

  if (contentType.includes('multipart/form-data')) {
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return jsonError('Dosya bulunamadı')
    if (file.size > DIRECT_UPLOAD_LIMIT) return jsonError('Dosya çok büyük, lütfen tekrar deneyin')
    return {
      buffer: Buffer.from(await file.arrayBuffer()),
      fileName: file.name,
      analyze: form.get('analyze') === 'true',
      diarize: form.get('diarize') === 'true',
    }
  }

  const body = await req.json().catch(() => null)
  const pathname = typeof body?.pathname === 'string' ? body.pathname : ''
  if (!pathname.startsWith(`transcripts/${userId}/`)) return jsonError('Geçersiz dosya')

  const blob = await get(pathname, { access: 'private', useCache: false })
  if (!blob || blob.statusCode !== 200) return jsonError('Yüklenen dosya bulunamadı', 404)
  if (blob.blob.size > MAX_AUDIO_BYTES) {
    await del(pathname).catch(() => {})
    return jsonError('Dosya 25 MB sınırını aşıyor')
  }
  return {
    buffer: Buffer.from(await new Response(blob.stream).arrayBuffer()),
    fileName: typeof body.fileName === 'string' ? body.fileName : pathname.split('/').pop()!,
    blobPathname: pathname,
    analyze: body.analyze === true,
    diarize: body.diarize === true,
  }
}

async function transcribe(input: AudioInput): Promise<{ data: TranscriptResult; tokens: number }> {
  const file = await toFile(input.buffer, input.fileName)

  let result: TranscriptResult
  if (input.diarize) {
    // SDK aşırı yüklemesi diarized_json dönüş tipini çözmüyor; tip açıkça belirtiliyor.
    const res = (await openai.audio.transcriptions.create({
      file,
      model: 'gpt-4o-transcribe-diarize',
      response_format: 'diarized_json',
      chunking_strategy: 'auto',
      language: 'tr',
    })) as unknown as TranscriptionDiarized
    result = {
      text: res.text,
      durationSeconds: res.duration,
      segments: res.segments.map(
        (s): TranscriptSegment => ({ speaker: s.speaker, start: s.start, end: s.end, text: s.text.trim() })
      ),
    }
  } else {
    const res = await openai.audio.transcriptions.create({
      file,
      model: 'gpt-4o-transcribe',
      response_format: 'json',
      language: 'tr',
    })
    result = { text: res.text, segments: [] }
  }

  let tokens = 0
  if (input.analyze && result.text.trim().length > 40) {
    const analysis = await completeJson<NonNullable<TranscriptResult['analysis']>>(
      ANALYSIS_SYSTEM,
      result.segments.length
        ? result.segments.map((s) => `${s.speaker}: ${s.text}`).join('\n')
        : result.text,
      0.3
    )
    result.analysis = analysis.data
    tokens = analysis.tokens
  }

  return { data: result, tokens }
}

export async function POST(req: Request) {
  const userId = await getUserId()
  if (!userId) return jsonError('Oturum bulunamadı', 401)

  const input = await readInput(req, userId)
  if (input instanceof Response) return input

  try {
    if (!extensionOk(input.fileName)) {
      return jsonError(`Desteklenmeyen dosya türü. Desteklenenler: ${AUDIO_EXTENSIONS.join(', ')}`)
    }
    return await withCredits(userId, 'transcript', () => transcribe(input))
  } finally {
    if (input.blobPathname) await del(input.blobPathname).catch(() => {})
  }
}
