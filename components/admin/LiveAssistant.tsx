'use client'

import { useEffect, useRef, useState } from 'react'
import { AudioLines, Mic, MicOff, Phone, PhoneOff } from 'lucide-react'
import { assistantName } from '@/lib/assistant-conversation'
import { createLiveVoiceSession } from '@/lib/live-voice'

const statuses = {
  idle: 'Görüşmeye hazır',
  connecting: 'Bağlanıyor…',
  listening: 'Atlas dinliyor',
  speaking: 'Atlas konuşuyor',
}

export default function LiveAssistant({ configured }: { configured: boolean }) {
  const [state, setState] = useState<keyof typeof statuses>('idle')
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')
  const session = useRef<ReturnType<typeof createLiveVoiceSession> | null>(null)

  useEffect(() => {
    function pauseWhenHidden() {
      if (!document.hidden || !session.current) return
      session.current.close()
      session.current = null
      setState('idle')
      setMuted(false)
    }

    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      session.current?.close()
      session.current = null
    }
  }, [])

  function toggleCall() {
    if (session.current) {
      session.current.close()
      session.current = null
      setState('idle')
      setMuted(false)
      return
    }
    if (!configured) return

    setError('')
    try {
      const connection = createLiveVoiceSession(setState, message => {
        session.current = null
        setState('idle')
        setMuted(false)
        setError(message)
      })
      session.current = connection
      void connection.start()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Canlı görüşme başlatılamadı.')
    }
  }

  function toggleMute() {
    if (!session.current) return
    session.current.setMuted(!muted)
    setMuted(!muted)
  }

  const active = state !== 'idle'
  const orbColor = state === 'speaking' ? '#8adced' : '#9fbcff'

  return (
    <section aria-labelledby="atlas-live-title" className="overflow-hidden rounded-2xl border border-[#263854] bg-[#0b1628] text-[#f8fafc]">
      <div className="relative isolate flex min-h-[430px] flex-col items-center justify-center overflow-hidden px-5 py-8 text-center sm:min-h-[490px] sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(ellipse_at_50%_45%,#14335b_0%,transparent_57%),linear-gradient(#759ada12_1px,transparent_1px),linear-gradient(90deg,#759ada12_1px,transparent_1px)] [background-position:center] [background-size:100%_100%,32px_32px,32px_32px]" />

        <h1 id="atlas-live-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">{assistantName}</h1>
        <p className="mt-2 text-sm font-medium text-[#becce0]">Canlı sesli görüşme</p>

        <div aria-hidden="true" className="relative my-7 grid h-36 w-36 place-items-center sm:h-44 sm:w-44" style={{ color: orbColor }}>
          <span className={`absolute inset-0 rounded-full border border-current opacity-30 ${state === 'speaking' ? 'motion-safe:animate-pulse' : ''}`} />
          <span className="absolute inset-3 rounded-full border border-current opacity-40" />
          <div className="grid h-24 w-24 place-items-center rounded-full border border-current bg-[#122846] sm:h-28 sm:w-28" style={{ boxShadow: `0 0 45px ${orbColor}45, inset 0 0 30px ${orbColor}20` }}>
            <AudioLines className={`h-11 w-11 ${state === 'speaking' ? 'motion-safe:animate-pulse' : ''}`} strokeWidth={1.3} />
          </div>
        </div>

        <p role="status" className="min-h-6 text-sm font-semibold text-[#dbeaff]">
          {!configured ? 'Model bağlantısı bekleniyor' : muted && state === 'listening' ? 'Mikrofon kapalı' : statuses[state]}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={toggleCall} disabled={!configured} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-[#fff] disabled:opacity-50 ${active ? 'bg-[#9f2436] hover:bg-[#831a29]' : 'bg-[#2454a3] hover:bg-[#2c65bf]'}`}>
            {active ? <PhoneOff aria-hidden="true" className="h-4 w-4" /> : <Phone aria-hidden="true" className="h-4 w-4" />}
            {active ? 'Görüşmeyi bitir' : 'Atlas ile konuş'}
          </button>
          {(state === 'listening' || state === 'speaking') && (
            <button type="button" aria-pressed={muted} onClick={toggleMute} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#547095] bg-[#122846] px-4 text-sm font-semibold text-[#eff6ff] hover:bg-[#224579]">
              {muted ? <MicOff aria-hidden="true" className="h-4 w-4" /> : <Mic aria-hidden="true" className="h-4 w-4" />}
              {muted ? 'Mikrofonu aç' : 'Mikrofonu kapat'}
            </button>
          )}
        </div>
        {error && <p role="alert" className="mt-4 max-w-md text-sm leading-6 text-[#fecaca]">{error}</p>}
        {!configured && <p className="mt-4 max-w-sm text-sm leading-6 text-[#becce0]">Sunucuda <code className="font-semibold">GEMINI_API_KEY</code> tanımlandığında görüşmeyi başlatabilirsin.</p>}
      </div>
      <p className="border-t border-[#34445d] px-5 py-3 text-center text-xs leading-5 text-[#becce0]">Canlı görüşmede mikrofon sesi Gemini Live’a iletilir. Sekmeden ayrıldığında görüşme kapanır.</p>
    </section>
  )
}
