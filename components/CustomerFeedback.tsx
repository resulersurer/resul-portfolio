'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, MessagesSquare, Star } from 'lucide-react'
import { pageSize } from '@/lib/surveys'
import type { ReviewPage } from '@/lib/surveys'

const month = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })
const requestSubject = encodeURIComponent('Projem için memnuniyet anketi bağlantısı talebi')
const pageButton = 'grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white hover:border-blue-300 disabled:opacity-40'

export default function CustomerFeedback() {
  const [page, setPage] = useState(1)
  const [reviews, setReviews] = useState<(ReviewPage & { page: number }) | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setFailed(false)
      try {
        const response = await fetch(`/api/surveys?page=${page}`, { cache: 'no-store', signal: controller.signal })
        if (!response.ok) throw new Error()
        const data: ReviewPage = await response.json()
        if (controller.signal.aborted) return
        if (!data.surveys.length && page > 1) setPage(1)
        else setReviews({ ...data, page })
      } catch {
        if (!controller.signal.aborted) {
          setReviews(null)
          setFailed(true)
        }
      }
    }
    void load()
    return () => controller.abort()
  }, [page, retry])

  const hasReviews = Boolean(reviews?.surveys.length)
  const changingPage = reviews?.page !== page

  function changePage(next: number) {
    setPage(next)
    document.getElementById('musteri-memnuniyeti')?.scrollIntoView({ block: 'start' })
  }
  return (
    <section id="musteri-memnuniyeti" aria-labelledby="feedback-heading" className="scroll-mt-20 bg-[#f8fafc] py-16 text-[#10203a] sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
          <header>
            <h2 id="feedback-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Müşteri memnuniyeti</h2>
            <p className="mt-3 max-w-2xl leading-7 text-[#475569]">
              Proje tesliminden sonra size özel bir anket bağlantısı gönderiyoruz. Puanınızı ve yorumunuzu yalnızca izninizle burada paylaşıyoruz.
            </p>
            <a href={`mailto:resul.ersurer@icloud.com?subject=${requestSubject}`} className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-blue-800 hover:underline">
              Anket bağlantısı isteyin <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </header>

          <div role="status" className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            {hasReviews && reviews?.average != null ? (
              <>
                <div className="shrink-0 border-r border-slate-200 pr-4 sm:pr-6">
                  <span className="text-3xl font-semibold tabular-nums">{reviews.average.toFixed(1).replace('.', ',')}</span>
                  <span className="text-sm text-[#475569]"> / 5</span>
                </div>
                <div>
                  <h3 className="font-semibold">Ortalama puan</h3>
                  <p className="mt-1 text-sm text-[#475569]">Yayımlanan {reviews.total} müşteri yorumu</p>
                </div>
              </>
            ) : (
              <>
                <MessagesSquare aria-hidden="true" className="h-6 w-6 shrink-0 text-blue-700" />
                <div>
                  <h3 className="font-semibold">Müşteri yorumları</h3>
                  <p className="mt-1 text-sm leading-6 text-[#475569]">
                    {failed ? 'Yorumlar şu anda yüklenemiyor.' : reviews ? 'Henüz yayımlanmış bir yorum yok.' : 'Yorumlar yükleniyor…'}
                  </p>
                  {failed && <button onClick={() => setRetry(value => value + 1)} className="mt-2 text-sm font-semibold text-blue-800 hover:underline">Tekrar dene</button>}
                </div>
              </>
            )}
          </div>
        </div>

        {hasReviews && reviews && (
          <div className="mt-8">
            <ul aria-label="Müşteri yorumları" aria-busy={changingPage} className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
              {reviews.surveys.map(review => (
                <li key={review.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex gap-1" role="img" aria-label={`5 üzerinden ${review.rating} yıldız`}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <Star key={n} aria-hidden="true" className={`h-4 w-4 ${n <= review.rating ? 'fill-current text-[#184ca8]' : 'text-[#94a3b8]'}`} />
                      ))}
                    </span>
                    <time dateTime={review.completedAt} className="text-xs text-[#475569]">{month.format(new Date(review.completedAt))}</time>
                  </div>
                  <blockquote className="my-5 max-w-3xl flex-1 whitespace-pre-line break-words leading-7 text-[#334155]">“{review.comment}”</blockquote>
                  <div className="break-words border-t border-slate-200 pt-4 text-sm">
                    <p className="font-semibold">{review.customerName}</p>
                    <p className="mt-1 text-[#475569]">{review.projectName}</p>
                  </div>
                </li>
              ))}
            </ul>
            {reviews.total > pageSize && (
              <nav aria-label="Yorum sayfaları" className="mt-5 flex items-center justify-center gap-4 text-sm sm:justify-start">
                <button className={pageButton} disabled={changingPage || page === 1} onClick={() => changePage(page - 1)} aria-label="Önceki yorumlar"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
                <span aria-live="polite">{reviews.page} / {Math.ceil(reviews.total / pageSize)}</span>
                <button className={pageButton} disabled={changingPage || page * pageSize >= reviews.total} onClick={() => changePage(page + 1)} aria-label="Sonraki yorumlar"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
