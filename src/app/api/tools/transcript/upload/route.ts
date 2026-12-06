import { NextResponse } from 'next/server'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { getUserId } from '@/lib/ai-tool'
import { MAX_AUDIO_BYTES } from '@/lib/tool-types'

/**
 * Büyük ses/video dosyaları (4 MB üstü) için tarayıcıdan Vercel Blob'a
 * doğrudan yükleme token'ı üretir. Dosya özel (private) olarak saklanır ve
 * transkript sonrası silinir.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const userId = await getUserId()
        if (!userId) throw new Error('Oturum bulunamadı')
        if (!pathname.startsWith(`transcripts/${userId}/`)) throw new Error('Geçersiz dosya yolu')
        return {
          allowedContentTypes: ['audio/*', 'video/*'],
          maximumSizeInBytes: MAX_AUDIO_BYTES,
          addRandomSuffix: true,
        }
      },
    })
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Yükleme başarısız'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
