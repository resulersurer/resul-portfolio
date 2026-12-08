import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { assistantName } from '@/lib/assistant-conversation'

export async function POST(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) return NextResponse.json({ error: 'Canlı görüşme için sunucuda GEMINI_API_KEY tanımlayın.' }, { status: 503 })

  const setup = {
    model: 'models/gemini-4-live',
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        languageCode: 'tr-TR',
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
      },
    },
    systemInstruction: {
      parts: [{ text: `Sen ${assistantName}, Ersürer Yazılım ve Teknoloji yöneticisinin yapay zekâ sesli sohbet asistanısın. Türkçe, doğal, sakin ve akıcı konuş. İş geliştirme, gelecek planları, teknoloji ve gündelik konuları ele al. Kullanıcı konuşmayı yönlendirsin. Varsayımları gerçek gibi sunma ve şirket kayıtlarını gördüğünü ima etme.` }],
    },
    realtimeInputConfig: { activityHandling: 'START_OF_ACTIVITY_INTERRUPTS' },
  }

  try {
    const now = Date.now()
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        uses: 1,
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
        expireTime: new Date(now + 10 * 60_000).toISOString(),
        bidiGenerateContentSetup: setup,
      }),
    })
    if (!response.ok) {
      return NextResponse.json({ error: 'Gemini Live oturumu açılamadı. Anahtarın Live API erişimini kontrol edin.' }, { status: 502 })
    }
    const { name } = await response.json()
    if (typeof name !== 'string' || !name) {
      return NextResponse.json({ error: 'Geçici bağlantı belirteci alınamadı.' }, { status: 502 })
    }
    return NextResponse.json({ token: name, setup }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'Canlı görüşme bağlantısı tamamlanamadı.' }, { status: 502 })
  }
}
