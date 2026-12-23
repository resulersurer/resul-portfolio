'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Link2, RefreshCw, Send } from 'lucide-react'
import AdminShell from '@/components/admin/AdminShell'
import SurveyRecord from '@/components/admin/SurveyRecord'
import type { AdminSurvey } from '@/lib/surveys'

const endpoint = '/api/admin/surveys'

export default function SurveysAdmin() {
  const [items, setItems] = useState<AdminSurvey[]>([])
  const [emailEnabled, setEmailEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setLoadError(false)
      try {
        const response = await fetch(endpoint, { cache: 'no-store', signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (controller.signal.aborted) return
        setItems(data.surveys)
        setEmailEnabled(data.emailEnabled)
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [refresh])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setSaving(true)
    setNotice('')
    setError('')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Davet oluşturulamadı.')
        return
      }
      setItems(current => [result.survey, ...current])
      setSearch('')
      setFilter('all')
      form.reset()
      if (result.emailSent) setNotice('Anket daveti e-posta ile gönderildi.')
      else if (emailEnabled) setError('Anket kaydedildi ancak e-posta gönderimi doğrulanamadı. Aşağıdaki bağlantıyı paylaşabilirsiniz.')
      else setNotice('Anket hazır. Aşağıdaki kayıttan e-posta hazırlayabilir veya bağlantıyı kopyalayabilirsiniz.')
    } catch {
      setError('İşlem doğrulanamadı. Yeniden oluşturmadan önce listeyi yenileyin.')
    } finally {
      setSaving(false)
    }
  }

  const query = search.trim().toLocaleLowerCase('tr-TR')
  const records = items.filter(item => {
    if (filter === 'pending' && item.completedAt) return false
    if (filter === 'answered' && !item.completedAt) return false
    if (filter === 'published' && !(item.isPublished && item.allowPublish)) return false
    return `${item.customerName} ${item.customerEmail} ${item.projectName}`.toLocaleLowerCase('tr-TR').includes(query)
  })
  const answered = items.filter(item => item.completedAt).length
  const published = items.filter(item => item.isPublished && item.allowPublish).length

  return (
    <AdminShell activeView="surveys">
      <div className="space-y-5">
        <header className="rounded-2xl border border-[#233a5c] bg-[#0b1628] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#fff] sm:text-3xl">Müşteri Anketleri</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#becce0]">Teslim edilen projeler için anket gönderin ve müşteri izniyle yayımlanan yorumları yönetin.</p>
            </div>
            <Link href="/#musteri-memnuniyeti" className="inline-flex items-center gap-2 rounded-lg bg-[#224579] px-3 py-2 text-sm font-semibold text-[#fff] hover:bg-[#2e5691]">
              Sitede görüntüle <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#34445d] pt-4 text-sm text-[#becce0]">
            {Object.entries({ Toplam: items.length, 'Yanıt bekleyen': items.length - answered, Yanıtlanan: answered, Yayında: published }).map(([label, count]) => (
              <div key={label} className="flex gap-2"><dt>{label}</dt><dd className="font-semibold text-[#fff]">{loading || loadError ? '—' : count}</dd></div>
            ))}
          </dl>
        </header>

        <form onSubmit={create} className="survey-form rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Yeni anket daveti</h2>
          <fieldset disabled={loading || saving || loadError} className="mt-4 grid min-w-0 gap-4 md:grid-cols-3">
            <label className="contact-label">Müşteri adı
              <input required name="customerName" maxLength={100} className="contact-field" />
            </label>
            <label className="contact-label">E-posta adresi
              <input required name="customerEmail" type="email" maxLength={254} className="contact-field" />
            </label>
            <label className="contact-label">Proje adı
              <input required name="projectName" maxLength={150} className="contact-field" />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-3">
              <p className="max-w-xl text-sm leading-6 text-[#475569]">{!loading && !loadError && (emailEnabled
                ? 'Müşteriye tek kullanımlık anket bağlantısı e-posta ile gönderilir.'
                : 'Otomatik gönderim kapalı. Daveti oluşturduktan sonra kendi e-posta uygulamanızdan gönderebilirsiniz.')}</p>
              <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-60">
                {emailEnabled ? <Send aria-hidden="true" className="h-4 w-4" /> : <Link2 aria-hidden="true" className="h-4 w-4" />}
                {saving ? 'Hazırlanıyor…' : emailEnabled ? 'Anketi gönder' : 'Bağlantı oluştur'}
              </button>
            </div>
          </fieldset>
          {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        </form>

        <section aria-labelledby="survey-records" className="space-y-4">
          <h2 id="survey-records" className="text-xl font-semibold tracking-tight">Davetler ve yanıtlar</h2>
          <div className="flex flex-wrap gap-3">
            <input type="search" className="min-w-[min(100%,14rem)] flex-1 border px-4 py-2.5 text-sm" aria-label="Müşteri veya projede ara" placeholder="Müşteri, e-posta veya proje ara" value={search} onChange={event => setSearch(event.target.value)} />
            <select className="border px-3 py-2.5 text-sm" aria-label="Anket durumu" value={filter} onChange={event => setFilter(event.target.value)}>
              <option value="all">Tüm durumlar</option>
              <option value="pending">Yanıt bekleyen</option>
              <option value="answered">Yanıtlanan</option>
              <option value="published">Yayında</option>
            </select>
            <button type="button" disabled={loading || saving} onClick={() => { setNotice(''); setRefresh(value => value + 1) }} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#334155] hover:border-blue-300 disabled:opacity-50">
              <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Yenile
            </button>
          </div>
          {loading && <p role="status" className="text-sm text-[#475569]">Anketler yükleniyor…</p>}
          {loadError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">Anketler alınamadı. Listeyi yenileyip tekrar deneyin.</p>}
          {!loading && !loadError && (records.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-[#475569]">
              {items.length ? 'Aramanıza uygun anket bulunamadı.' : 'Henüz davet oluşturulmadı. İlk davetinizi yukarıdaki formdan oluşturabilirsiniz.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {records.map(survey => (
                <SurveyRecord key={survey.id} survey={survey} onUpdate={updated =>
                  setItems(current => current.map(item => item.id === updated.id ? updated : item))
                } />
              ))}
            </ul>
          ))}
        </section>
      </div>
    </AdminShell>
  )
}
