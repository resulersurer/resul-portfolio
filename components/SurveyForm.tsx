'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Star } from 'lucide-react'
import { commentLimit } from '@/lib/surveys'

const scores = ['Hiç memnun kalmadım', 'Memnun kalmadım', 'Kararsızım', 'Memnun kaldım', 'Çok memnun kaldım']
const panel = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 text-[#10203a] sm:p-8'

export default function SurveyForm({ token }: { token: string }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [allowPublish, setAllowPublish] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    if (!comment.trim()) {
      setError('Lütfen deneyiminizi birkaç cümleyle paylaşın.')
      return
    }

    setError('')
    setStatus('sending')
    try {
      const response = await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, rating, comment, allowPublish }),
      })
      if (response.ok) {
        setStatus('done')
        return
      }
      const data = await response.json()
      setError(data.error || 'Değerlendirmeniz gönderilemedi. Lütfen tekrar deneyin.')
    } catch {
      setError('Değerlendirmeniz gönderilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin.')
    }
    setStatus('idle')
  }

  if (status === 'done') {
    return (
      <div role="status" className={panel}>
        <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-emerald-700" />
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">Değerlendirmeniz için teşekkür ederiz.</h2>
        <p className="mt-3 leading-7 text-[#475569]">
          {allowPublish ? 'Puanınızı ve yorumunuzu ana sayfada paylaştık.' : 'Yanıtınızı aldık. Görüşünüz yalnızca ekibimizle paylaşıldı.'}
        </p>
        <Link href={allowPublish ? '/#musteri-memnuniyeti' : '/'} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:underline">
          {allowPublish ? 'Müşteri yorumlarına git' : 'Ana sayfaya dön'} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className={`survey-form ${panel}`} aria-busy={status === 'sending'}>
      <fieldset disabled={status === 'sending'} className="min-w-0">
        <legend className="text-xl font-semibold tracking-tight">Hizmetimizden ne kadar memnun kaldınız?</legend>
        <div className="mt-5 flex gap-1.5 sm:gap-2">
          {scores.map((description, index) => {
            const score = index + 1
            return (
              <label key={score} className="relative w-full max-w-14 cursor-pointer">
                <input type="radio" name="rating" value={score} required checked={rating === score}
                  onChange={() => setRating(score)} className="peer sr-only" aria-label={`${score} yıldız · ${description}`} />
                <span className={`grid h-12 place-items-center rounded-lg border peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2 ${score <= rating
                  ? 'border-blue-300 bg-blue-50 text-[#184ca8]' : 'border-slate-200 text-[#64748b] hover:border-blue-300'}`}>
                  <Star aria-hidden="true" className="h-6 w-6" fill={score <= rating ? 'currentColor' : 'none'} />
                </span>
              </label>
            )
          })}
        </div>
        <p aria-live="polite" className="mt-2 text-sm text-[#475569]">{rating ? `${rating} / 5 · ${scores[rating - 1]}` : '1 ile 5 arasında bir puan seçin.'}</p>
        <label className="contact-label mt-6">
          <span className="flex justify-between gap-2">Yorumunuz <span aria-hidden="true" className="text-xs font-normal tabular-nums text-[#475569]">{comment.length} / {commentLimit}</span></span>
          <textarea required rows={4} maxLength={commentLimit} value={comment} onChange={event => setComment(event.target.value)}
            placeholder="Nelerden memnun kaldınız? Hangi konularda gelişebiliriz?" className="contact-field resize-y" />
        </label>
        <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#334155]">
          <input type="checkbox" checked={allowPublish} onChange={event => setAllowPublish(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#184ca8]" />
          Puanımın ve yorumumun adım ve proje adıyla birlikte ana sayfada yayımlanmasına izin veriyorum. (İsteğe bağlı)
        </label>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <button className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#184ca8] px-5 py-3 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-60 sm:w-auto">
          {status === 'sending' ? 'Gönderiliyor…' : 'Değerlendirmeyi gönder'} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </fieldset>
    </form>
  )
}
