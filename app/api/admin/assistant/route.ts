import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { assistantHistoryLimit, assistantName, assistantTurnLimit } from '@/lib/assistant-conversation'
import type { AssistantMessage } from '@/lib/assistant-conversation'

const instructions = [
  `Adın ${assistantName}. Ersürer Yazılım ve Teknoloji yöneticisinin yapay zekâ sohbet ve iş geliştirme asistanısın.`,
  'Türkçe konuş. Kullanıcı başka bir dil isterse o dile geç.',
  'Konuşma dilinde sıcak, sakin ve doğrudan yanıt ver. Her turda kendini yeniden tanıtma. Kullanıcının son cümlesine doğal biçimde karşılık ver ve önceki turları gerektiğinde kullan.',
  'İş, teknoloji ve gündelik hayat dahil çeşitli konulara açık ol. Sesli sohbet için yanıtı genellikle birkaç cümlede tut. Kullanıcı ayrıntı istediğinde konuyu genişlet.',
  'İş kararlarında varsayımları ve belirsizlikleri açıkla. Yalnızca görüşmeyi ilerletecekse bir takip sorusu sor. Uygun olduğunda uygulanabilir bir sonraki adım öner.',
  'Kullanıcı söylemedikçe şirket adına veri, gelir, müşteri veya karar uydurma. Canlı verilere veya işletme kayıtlarına eriştiğini ima etme.',
].join(' ')

function getMessages(value: unknown): AssistantMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > assistantHistoryLimit) return null
  const messages: AssistantMessage[] = []
  for (const item of value) {
    if (!item || (item.role !== 'user' && item.role !== 'assistant') ||
        typeof item.content !== 'string' || item.content.length > assistantTurnLimit || !item.content.trim()) {
      return null
    }
    messages.push({ role: item.role, content: item.content.trim() })
  }
  return messages[0].role === 'user' && messages[messages.length - 1].role === 'user' ? messages : null
}

export async function POST(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => null)
  const messages = getMessages(body?.messages)
  if (!messages) return NextResponse.json({ error: 'Geçerli ve boş olmayan bir mesaj gönderin.' }, { status: 400 })

  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) return NextResponse.json({ error: 'Yapay zekâ bağlantısı henüz yapılandırılmadı.' }, { status: 503 })
  const model = process.env.ADMIN_ASSISTANT_MODEL?.trim() || 'gemini-3.5-flash-lite'

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: messages.map(message => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: message.content }],
        })),
        generationConfig: { maxOutputTokens: 1000 },
      }),
    })
    if (!response.ok) {
      const error = response.status === 429
        ? 'Modelin kullanım sınırına ulaşıldı. Biraz sonra tekrar deneyin.'
        : 'Yapay zekâ sağlayıcısına ulaşılamadı. Bağlantı ayarlarını kontrol edin.'
      return NextResponse.json({ error }, { status: response.status === 429 ? 429 : 502 })
    }

    const result = await response.json()
    const parts = result.candidates?.[0]?.content?.parts
    const reply = Array.isArray(parts)
      ? parts.filter(part => !part.thought && typeof part.text === 'string').map(part => part.text).join('').trim()
      : ''
    if (!reply) return NextResponse.json({ error: 'Asistan bu istek için bir yanıt üretemedi.' }, { status: 502 })
    return NextResponse.json({ reply: reply.slice(0, assistantTurnLimit) })
  } catch {
    return NextResponse.json({ error: 'Asistan bağlantısı tamamlanamadı. Tekrar deneyin.' }, { status: 502 })
  }
}
