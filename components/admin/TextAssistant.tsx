'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Send } from 'lucide-react'
import { assistantHistoryLimit, assistantName, assistantTurnLimit } from '@/lib/assistant-conversation'
import type { AssistantMessage } from '@/lib/assistant-conversation'

export default function TextAssistant({ configured }: { configured: boolean }) {
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = draft.trim()
    if (!configured || !content || request.current) return

    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError('')
    try {
      const next: AssistantMessage[] = [...messages, { role: 'user', content }]
      const recent = next.slice(-assistantHistoryLimit)
      if (recent[0].role === 'assistant') recent.shift()
      const response = await fetch('/api/admin/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ messages: recent }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || typeof result?.reply !== 'string' || !result.reply.trim()) throw new Error(result?.error || 'Atlas’tan yanıt alınamadı.')
      if (!controller.signal.aborted) {
        setMessages([...next, { role: 'assistant', content: result.reply }])
        setDraft('')
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Atlas’tan yanıt alınamadı.')
    } finally {
      if (request.current === controller) request.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return (
    <details className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <summary className="cursor-pointer text-sm font-semibold text-[#10203a]">Yazılı sohbet</summary>
      <div role="log" aria-label="Yazılı sohbet mesajları" className="mt-4 space-y-3">
        {messages.map(({ role, content }, index) => (
          <div key={index} className={`rounded-lg px-3 py-2.5 text-sm ${role === 'user' ? 'bg-blue-50' : 'bg-slate-100'}`}>
            <p className="mb-1 text-xs font-semibold text-[#475569]">{role === 'user' ? 'Siz' : assistantName}</p>
            <p className="whitespace-pre-wrap break-words text-[#10203a]">{content}</p>
          </div>
        ))}
      </div>
      <form className="mt-3 space-y-3" onSubmit={submit}>
        <label className="block text-sm font-medium text-[#10203a]">Mesajınız
          <textarea rows={3} value={draft} readOnly={pending} maxLength={assistantTurnLimit} onChange={event => setDraft(event.target.value)} className="mt-1.5 block w-full resize-y border px-3 py-2.5 text-sm" />
        </label>
        <button type="submit" disabled={!configured || pending || !draft.trim()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-50">
          {pending ? 'Yanıt bekleniyor…' : 'Gönder'} <Send aria-hidden="true" className="h-4 w-4" />
        </button>
        {error && <p role="alert" className="text-sm text-red-900">{error}</p>}
      </form>
    </details>
  )
}
