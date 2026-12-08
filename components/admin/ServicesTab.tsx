'use client'

import { useState } from 'react'
import { Eye, EyeOff, FileText, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import ServiceModal from '@/components/admin/ServiceModal'
import ServiceQuote from '@/components/admin/ServiceQuote'
import { findServiceOffer, formatServicePrice, serviceOffers } from '@/lib/service-offerings'
import type { ServiceInput } from '@/lib/service-offerings'
import type { Service } from '@/types/admin'

interface ServicesTabProps {
  services: Service[]
  loading: boolean
  loadError: string
  onRefresh: () => Promise<void>
  onSave: (data: Partial<ServiceInput>, id?: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const secondary = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#334155] hover:border-blue-300 disabled:opacity-50'
const primary = 'inline-flex items-center gap-1.5 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-50'

export default function ServicesTab({ services, loading, loadError, onRefresh, onSave, onDelete }: ServicesTabProps) {
  const [search, setSearch] = useState('')
  const [visibility, setVisibility] = useState('all')
  const [editor, setEditor] = useState<{ id?: string; initial?: Partial<ServiceInput> } | null>(null)
  const [quoteService, setQuoteService] = useState<Service | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const query = search.trim().toLocaleLowerCase('tr-TR')
  const records = services
    .filter(service => (visibility === 'all' || service.isActive === (visibility === 'published')) &&
      `${service.title} ${service.description}`.toLocaleLowerCase('tr-TR').includes(query))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'tr'))
  const published = services.filter(service => service.isActive).length

  async function changeRecord(change: () => Promise<void>, success: string) {
    setSaving(true)
    setNotice('')
    setError('')
    try {
      await change()
      setConfirmDelete(null)
      setNotice(success)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İşlem tamamlanamadı.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-labelledby="service-admin-title" className="space-y-5">
      <header className="rounded-2xl border border-[#233a5c] bg-[#0b1628] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 id="service-admin-title" className="text-2xl font-semibold tracking-tight text-[#fff] sm:text-3xl">Hizmet Yönetimi</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#becce0]">Hizmet kapsamını, başlangıç fiyatını ve ana sayfadaki görünürlüğünü yönetin.</p>
          </div>
          <button type="button" onClick={() => setEditor({})} disabled={loading || saving} className={primary}><Plus aria-hidden="true" className="h-4 w-4" /> Yeni hizmet</button>
        </div>
        <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#34445d] pt-4 text-sm text-[#becce0]">
          <div className="flex gap-2"><dt>Toplam</dt><dd className="font-semibold text-[#fff]">{services.length}</dd></div>
          <div className="flex gap-2"><dt>Yayında</dt><dd className="font-semibold text-[#fff]">{published}</dd></div>
          <div className="flex gap-2"><dt>Taslak</dt><dd className="font-semibold text-[#fff]">{services.length - published}</dd></div>
        </dl>
      </header>

      <details className="rounded-2xl border border-slate-200 bg-white p-5">
        <summary className="cursor-pointer font-semibold text-[#10203a]">Önerilen hizmet paketleri</summary>
        <p className="mt-2 text-sm text-[#475569]">Örnek başlangıç bedellerini ve teslim kapsamlarını inceleyip müşterinize göre düzenleyin.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {serviceOffers.map((offer, index) => {
            const existing = services.find(service => findServiceOffer(service.title) === offer)
            return (
              <article key={offer.title} className="flex flex-col rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                <h2 className="font-semibold text-[#10203a]">{offer.title}</h2>
                <p className="mt-1 text-sm font-semibold text-blue-800">{formatServicePrice(offer.price, 'TL')}</p>
                <p className="my-2 flex-1 text-sm leading-6 text-[#475569]">{offer.description}</p>
                <button type="button" disabled={loading || saving || Boolean(loadError)} className={`${secondary} w-fit`} onClick={() => setEditor({
                  id: existing?.id,
                  initial: { title: offer.title, description: offer.description, price: offer.price, priceUnit: 'TL', icon: offer.icon, isActive: existing?.isActive ?? false, order: existing?.order ?? index },
                })}>
                  {existing ? 'Mevcut hizmete uygula' : 'Paketi taslak olarak aç'}<span className="sr-only"> · {offer.title}</span>
                </button>
              </article>
            )
          })}
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-3">
        <input type="search" aria-label="Hizmetlerde ara" placeholder="Hizmetlerde ara" value={search} onChange={event => setSearch(event.target.value)} className="min-w-0 flex-1 border px-4 py-2.5 text-sm" />
        <select aria-label="Yayın durumuna göre filtrele" value={visibility} onChange={event => setVisibility(event.target.value)} className="border px-3 py-2.5 text-sm">
          <option value="all">Tüm durumlar</option><option value="published">Yayında</option><option value="draft">Taslak</option>
        </select>
        <button type="button" onClick={() => void onRefresh()} disabled={loading || saving} className={secondary}><RefreshCw aria-hidden="true" className="h-4 w-4" /> Yenile</button>
      </div>

      {loading && <p role="status" className="text-sm text-[#475569]">Hizmetler yükleniyor…</p>}
      {(error || loadError) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error || loadError}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
      {!loading && !loadError && records.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-[#475569]">{services.length ? 'Filtreye uygun hizmet bulunamadı.' : 'İlk hizmetinizi oluşturun veya önerilen paketlerden başlayın.'}</p>}
      {records.length > 0 && (
        <ul className="grid gap-3">
          {records.map(service => (
            <li key={service.id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 max-w-xl flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words font-semibold text-[#10203a]">{service.title}</h2>
                    <span className={`rounded-md px-2 py-1 text-xs font-medium ${service.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-[#475569]'}`}>{service.isActive ? 'Yayında' : 'Taslak'}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[#475569]">{service.description}</p>
                  <p className="mt-2 text-sm font-semibold text-[#10203a]">{service.price > 0 ? formatServicePrice(service.price, service.priceUnit) : 'Kapsam bazlı teklif'}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={saving || loading} onClick={() => setQuoteService(service)} className={primary}><FileText aria-hidden="true" className="h-4 w-4" /> Teklif hazırla<span className="sr-only"> · {service.title}</span></button>
                  <button type="button" disabled={saving || loading} onClick={() => setEditor({ id: service.id, initial: service })} className={secondary}><Pencil aria-hidden="true" className="h-4 w-4" /> Düzenle<span className="sr-only"> · {service.title}</span></button>
                  <button type="button" disabled={saving || loading} onClick={() => void changeRecord(() => onSave({ isActive: !service.isActive }, service.id), service.isActive ? 'Hizmet yayından kaldırıldı.' : 'Hizmet ana sayfada yayımlandı.')} className={secondary}>
                    {service.isActive ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                    {service.isActive ? 'Yayından kaldır' : 'Yayımla'}<span className="sr-only"> · {service.title}</span>
                  </button>
                  <button type="button" disabled={saving || loading} onClick={() => setConfirmDelete(service.id)} className={`${secondary} text-red-800`}><Trash2 aria-hidden="true" className="h-4 w-4" /> Sil<span className="sr-only"> · {service.title}</span></button>
                </div>
              </div>
              {confirmDelete === service.id && (
                <div role="group" aria-label="Hizmet silme onayı" className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-900">
                  <p className="mr-auto">Bu hizmet kalıcı olarak silinecek.</p>
                  <button type="button" disabled={saving} onClick={() => setConfirmDelete(null)} className={secondary}>Vazgeç</button>
                  <button type="button" disabled={saving} onClick={() => void changeRecord(() => onDelete(service.id), 'Hizmet silindi.')} className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-[#fff] disabled:opacity-50">Kalıcı olarak sil</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {quoteService && <ServiceQuote services={services} initialService={quoteService} onClose={() => setQuoteService(null)} />}
      {editor && <ServiceModal initial={editor.initial} editing={Boolean(editor.id)} onClose={() => setEditor(null)} onSubmit={async data => {
        await onSave(data, editor.id)
        setEditor(null)
        setError('')
        setNotice(data.isActive ? 'Hizmet kaydedildi ve ana sayfada yayında.' : 'Hizmet taslak olarak kaydedildi.')
      }} />}
    </section>
  )
}
