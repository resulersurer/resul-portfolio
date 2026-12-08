'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AudioLines, Mic, Plus, Send, Square, Volume2 } from 'lucide-react'
import { assistantHistoryLimit, assistantName, assistantTurnLimit } from '@/lib/assistant-conversation'
import type { AssistantMessage } from '@/lib/assistant-conversation'

interface RecognitionResult {
  readonly isFinal: boolean
  readonly 0: { transcript: string }
}

interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: { results: ArrayLike<RecognitionResult> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}

const starters = [
  { label: 'İlk müşteriler', prompt: 'Ersürer Yazılım ve Teknoloji için ilk 5 müşteriyi edinme planı oluşturalım.' },
  { label: 'Hizmet fiyatları', prompt: 'Hizmetlerimi kurulum ve aylık destek olarak nasıl paketleyebilirim?' },
  { label: '90 günlük plan', prompt: 'İşimi büyütmek için ölçülebilir hedeflerle 90 günlük bir yol haritası hazırlayalım.' },
  { label: 'Serbest sohbet', prompt: 'Biraz sohbet edelim. Bugün aklımdaki bir konuyu seninle düşünmek istiyorum.' },
]

export default function VoiceAssistant({ configured }: { configured: boolean }) {
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [draft, setDraft] = useState('')
  const [speechAvailable, setSpeechAvailable] = useState(false)
  const [speakerAvailable, setSpeakerAvailable] = useState(false)
  const [listening, setListening] = useState(false)
  const [pending, setPending] = useState(false)
  const [handsFree, setHandsFree] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [autoRead, setAutoRead] = useState(true)
  const [autoSend, setAutoSend] = useState(false)
  const [error, setError] = useState('')
  const recognition = useRef<Recognition | null>(null)
  const request = useRef<AbortController | null>(null)
  const voiceMode = useRef(false)
  const playback = useRef<SpeechSynthesisUtterance | null>(null)
  const resumeTimer = useRef<number>()
  const composer = useRef<HTMLTextAreaElement>(null)
  const conversation = useRef<HTMLDivElement>(null)

  const stopVoice = useCallback(() => {
    voiceMode.current = false
    window.clearTimeout(resumeTimer.current)
    const session = recognition.current
    recognition.current = null
    session?.abort()
    playback.current = null
    window.speechSynthesis?.cancel()
    setHandsFree(false)
    setListening(false)
    setSpeaking(false)
  }, [])

  useEffect(() => {
    const speech = window as SpeechWindow
    setSpeechAvailable(Boolean(speech.SpeechRecognition || speech.webkitSpeechRecognition))
    setSpeakerAvailable('speechSynthesis' in window)

    function pauseWhenHidden() {
      if (document.hidden) stopVoice()
    }

    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      voiceMode.current = false
      window.clearTimeout(resumeTimer.current)
      request.current?.abort()
      const current = recognition.current
      recognition.current = null
      current?.abort()
      playback.current = null
      window.speechSynthesis?.cancel()
    }
  }, [stopVoice])

  useEffect(() => {
    const panel = conversation.current
    if (panel) panel.scrollTop = panel.scrollHeight
  }, [messages, pending])

  function speak(text: string, onComplete?: () => void) {
    if (!('speechSynthesis' in window)) {
      if (onComplete) stopVoice()
      return
    }

    playback.current = null
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, ''))
    utterance.lang = 'tr-TR'
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('tr'))
    if (voice) utterance.voice = voice

    utterance.onend = () => {
      if (playback.current !== utterance) return
      playback.current = null
      setSpeaking(false)
      onComplete?.()
    }
    utterance.onerror = () => {
      if (playback.current !== utterance) return
      stopVoice()
      setError('Ses oynatılamadı. Atlas’ın yanıtını metin olarak okuyabilirsiniz.')
    }

    playback.current = utterance
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  async function send(text: string, history = messages, liveTurn = false) {
    const clean = text.trim()
    if (!configured || !clean || request.current || recognition.current) return
    if (liveTurn && !voiceMode.current) return

    const controller = new AbortController()
    request.current = controller
    playback.current = null
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    setPending(true)
    setError('')

    try {
      const next: AssistantMessage[] = [...history, { role: 'user', content: clean }]
      const recent = next.slice(-assistantHistoryLimit)
      if (recent[0].role === 'assistant') recent.shift()
      const response = await fetch('/api/admin/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ messages: recent }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || typeof result?.reply !== 'string' || !result.reply.trim()) {
        throw new Error(response.status === 401 ? 'Oturumunuz sona erdi. Yeniden giriş yapın.' : result?.error || 'Yanıt alınamadı.')
      }
      if (controller.signal.aborted) return

      const updated: AssistantMessage[] = [...next, { role: 'assistant', content: result.reply }]
      setMessages(updated)
      setDraft('')

      if (liveTurn && voiceMode.current) {
        speak(result.reply, () => {
          resumeTimer.current = window.setTimeout(() => {
            if (voiceMode.current && !document.hidden) startListening('', updated, true)
          }, 250)
        })
      } else if (!liveTurn && autoRead) {
        speak(result.reply)
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        if (liveTurn) stopVoice()
        setError(err instanceof Error ? err.message : 'Yanıt alınamadı.')
      }
    } finally {
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  function startListening(input = draft, history = messages, liveTurn = false) {
    const speech = window as SpeechWindow
    const RecognitionClass = speech.SpeechRecognition || speech.webkitSpeechRecognition
    if (!RecognitionClass || request.current || recognition.current) return

    playback.current = null
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    const session = new RecognitionClass()
    const prefix = input.trim()
    let finalText = ''
    session.lang = 'tr-TR'
    session.interimResults = true
    session.continuous = false
    session.onresult = event => {
      if (recognition.current !== session) return
      const results = Array.from(event.results)
      finalText = results.filter(result => result.isFinal).map(result => result[0].transcript).join(' ').trim()
      const interimText = results.filter(result => !result.isFinal).map(result => result[0].transcript).join(' ').trim()
      setDraft([prefix, finalText, interimText].filter(Boolean).join(' ').slice(0, assistantTurnLimit))
    }
    session.onerror = event => {
      if (recognition.current !== session) return
      stopVoice()
      setError(event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Mikrofon izni verilemedi. Tarayıcı izinlerini kontrol edin veya mesajınızı yazın.'
        : 'Konuşma algılanamadı. Yeniden başlatabilir veya mesajınızı yazabilirsiniz.')
    }
    session.onend = () => {
      if (recognition.current !== session) return
      recognition.current = null
      setListening(false)
      const text = [prefix, finalText].filter(Boolean).join(' ').slice(0, assistantTurnLimit)
      setDraft(text)
      if (finalText && (liveTurn || autoSend)) void send(text, history, liveTurn)
      else if (liveTurn) stopVoice()
    }

    setError('')
    try {
      recognition.current = session
      session.start()
      setListening(true)
    } catch {
      recognition.current = null
      stopVoice()
      setError('Mikrofon başlatılamadı. Mesajınızı yazabilirsiniz.')
    }
  }

  function toggleHandsFree() {
    if (voiceMode.current) {
      stopVoice()
      return
    }
    if (!configured || !speechAvailable || !speakerAvailable || request.current || recognition.current) return
    voiceMode.current = true
    setHandsFree(true)
    startListening(draft, messages, true)
  }

  function resetConversation() {
    stopVoice()
    request.current?.abort()
    request.current = null
    setMessages([])
    setDraft('')
    setError('')
    setPending(false)
    composer.current?.focus()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send(draft)
  }

  return (
    <section aria-labelledby="voice-assistant-title" className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#263854] bg-[#0b1628] p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#224579] text-[#dbeaff]"><AudioLines aria-hidden="true" className="h-6 w-6" /></div>
          <div>
            <h1 id="voice-assistant-title" className="text-2xl font-semibold tracking-tight text-[#fff] sm:text-3xl">{assistantName}</h1>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-[#becce0]">İş geliştirme, gelecek planları ve aklındaki her konu için sesli sohbet.</p>
          </div>
        </div>
        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${configured ? 'bg-[#d1fae5] text-[#065f46]' : 'bg-[#fef3c7] text-[#92400e]'}`}>
          {configured ? 'Model yapılandırıldı' : 'Model bağlantısı bekleniyor'}
        </span>
      </header>

      {!configured && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Yanıt alabilmek için sunucuda <code className="font-semibold">GEMINI_API_KEY</code> tanımlayın. Mikrofonla metin oluşturma ve yazma kullanılabilir.
      </p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <h2 className="font-semibold text-[#10203a]">Görüşme</h2>
          <button type="button" onClick={resetConversation} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-[#334155] hover:border-blue-300">
            <Plus aria-hidden="true" className="h-4 w-4" /> Yeni konuşma
          </button>
        </div>
        <div ref={conversation} role="log" aria-label="Görüşme mesajları" className="min-h-52 max-h-[48dvh] space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 && !pending && (
            <div className="space-y-3">
              <p className="text-sm text-[#475569]">Merhaba, ben {assistantName}. Bugün neyi konuşalım?</p>
              <div className="flex flex-wrap gap-2">
                {starters.map(({ label, prompt }) => (
                  <button key={label} type="button" disabled={listening || handsFree} onClick={() => { setDraft(prompt); composer.current?.focus() }} className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800 hover:border-blue-300 disabled:opacity-50">{label}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map(({ role, content }, index) => (
            <article key={index} className={`max-w-3xl rounded-xl px-4 py-3 ${role === 'user' ? 'ml-auto w-fit bg-[#eaf2ff]' : 'border border-slate-200 bg-[#f8fafc]'}`}>
              <p className="mb-1 text-xs font-semibold text-[#475569]">{role === 'user' ? 'Siz' : assistantName}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#10203a]">{content}</p>
              {role === 'assistant' && speakerAvailable && <button type="button" onClick={() => speak(content)} disabled={handsFree || pending || listening} className="mt-2 disabled:opacity-50 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800 hover:underline"><Volume2 aria-hidden="true" className="h-4 w-4" /> Sesli dinle</button>}
            </article>
          ))}
          {pending && <p role="status" className="text-sm text-[#475569]">{assistantName} yanıt hazırlıyor…</p>}
        </div>

        <form onSubmit={submit} className="space-y-3 border-t border-slate-200 bg-[#f8fafc] p-4 sm:p-6">
          <label className="block text-sm font-semibold text-[#10203a]">
            Mesajınız
            <textarea ref={composer} value={draft} onChange={event => setDraft(event.target.value)} readOnly={listening || pending || handsFree} maxLength={assistantTurnLimit} rows={3} placeholder="Bir soru yazın veya mikrofonu kullanın." className="mt-1.5 w-full resize-y border px-3 py-2.5 text-sm" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {speechAvailable && speakerAvailable && (
              <button type="button" onClick={toggleHandsFree} disabled={!handsFree && (!configured || pending || listening)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#10203a] px-3 py-2 text-sm font-semibold text-[#fff] hover:bg-[#224579] disabled:opacity-50">
                {handsFree ? <Square aria-hidden="true" className="h-4 w-4" /> : <AudioLines aria-hidden="true" className="h-4 w-4" />}
                {handsFree ? 'Sohbeti durdur' : 'Sesli sohbete başla'}
              </button>
            )}
            <button type="button" onClick={() => listening ? recognition.current?.stop() : startListening()} disabled={!speechAvailable || pending || handsFree} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#334155] hover:border-blue-300 disabled:opacity-50">
              {listening ? <Square aria-hidden="true" className="h-4 w-4" /> : <Mic aria-hidden="true" className="h-4 w-4" />}
              {listening ? 'Dinlemeyi bitir' : 'Konuş'}
            </button>
            <button type="submit" disabled={!configured || !draft.trim() || listening || pending || handsFree} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-50">
              Gönder <Send aria-hidden="true" className="h-4 w-4" />
            </button>
            {speaking && !handsFree && <button type="button" onClick={stopVoice} className="px-2 py-2 text-xs font-semibold text-blue-800 hover:underline">Sesi durdur</button>}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#475569]">
            {speakerAvailable && <label className="flex items-center gap-2"><input type="checkbox" checked={autoRead} disabled={handsFree} onChange={event => setAutoRead(event.target.checked)} className="h-4 w-4 accent-blue-700" /> Yanıtları sesli oku</label>}
            {speechAvailable && <label className="flex items-center gap-2"><input type="checkbox" checked={autoSend} disabled={!configured || listening || handsFree} onChange={event => setAutoSend(event.target.checked)} className="h-4 w-4 accent-blue-700" /> Konuşma bitince gönder</label>}
          </div>
          {listening && <p role="status" className="text-sm text-blue-800">Mikrofon dinliyor…</p>}
          {speaking && <p role="status" className="text-sm text-blue-800">{assistantName} konuşuyor…</p>}
          {!speechAvailable && <p className="text-xs text-[#475569]">Bu tarayıcı sesli girişi desteklemiyor. Mesajınızı yazabilirsiniz.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        </form>
      </div>
      <p className="text-xs leading-5 text-[#475569]">Ses, tarayıcınızın konuşma tanıma özelliğiyle işlenir. Gönderdiğiniz metin model sağlayıcısına iletilir. Sesli sohbet başka bir sekmeye geçtiğinizde durur. Görüşme geçmişi bu sayfada tutulur.</p>
    </section>
  )
}
