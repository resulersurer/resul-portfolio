'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import { formatServicePrice } from '@/lib/service-offerings'
import type { ServiceInput } from '@/lib/service-offerings'

const iconOptions = [
  ['Code2', 'Yazılım'], ['Globe', 'Web'], ['Bot', 'Yapay zekâ'], ['LayoutDashboard', 'Yönetim paneli'],
  ['Rocket', 'Ürün geliştirme'], ['Server', 'Bulut'], ['Settings', 'Kurulum'],
]
const field = 'mt-1.5 block w-full min-w-0 border px-3 py-2.5 text-sm'
const label = 'block min-w-0 text-sm font-medium text-[#10203a]'

interface ServiceModalProps {
  initial?: Partial<ServiceInput>
  editing: boolean
  onClose: () => void
  onSubmit: (data: ServiceInput) => Promise<void>
}

export default function ServiceModal({ initial, editing, onClose, onSubmit }: ServiceModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [cost, setCost] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const priceUnit = initial?.priceUnit && initial.priceUnit !== 'USDT' ? initial.priceUnit : 'TL'
  const icon = initial?.icon || 'Code2'
  const validCost = cost !== '' && Number.isFinite(Number(cost)) && Number(cost) >= 0
  const margin = validCost && Number(price) > 0 ? (Number(price) - Number(cost)) / Number(price) : null

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      await onSubmit({
        title: String(form.get('title')).trim(),
        description: String(form.get('description')).trim(),
        price: Number(price || 0),
        priceUnit,
        icon: String(form.get('icon')),
        order: Number(form.get('order') || 0),
        isActive: form.get('isActive') === 'on',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hizmet kaydedilemedi.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!saving) onClose() }} aria-labelledby="service-editor-title" className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 backdrop:bg-[#0b1628]/70 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="service-editor-title" className="text-xl font-semibold text-[#10203a]">{editing ? 'Hizmeti düzenle' : 'Yeni hizmet'}</h2>
        <button type="button" aria-label="Hizmet formunu kapat" onClick={onClose} disabled={saving} className="rounded-lg border border-slate-200 p-2 text-[#475569]"><X className="h-5 w-5" /></button>
      </div>
      <form onSubmit={submit} aria-busy={saving}>
        <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>Hizmet adı
            <input name="title" defaultValue={initial?.title} maxLength={160} required className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>Müşteriye gösterilen kapsam
            <textarea name="description" defaultValue={initial?.description} maxLength={2500} rows={3} required className={field} />
          </label>
          <label className={label}>Başlangıç fiyatı ({priceUnit})
            <input name="price" type="number" min={0} max={1_000_000_000} step="0.01" value={price} onChange={event => setPrice(event.target.value)} placeholder="Kapsama göre teklif" className={field} />
          </label>
          <label className={label}>Doğrudan proje gideri ({priceUnit})
            <input name="cost" type="number" min={0} step="0.01" value={cost} onChange={event => setCost(event.target.value)} placeholder="Marj hesabı için" className={field} />
          </label>
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-[#334155] sm:col-span-2">
            <p>Fiyat boş veya 0 ise kartta kapsam bazlı teklif gösterilir. Gider yalnızca bu hesapta kullanılır.</p>
            {validCost && <p className="mt-1 font-medium">%40 hedef marj için örnek fiyat {formatServicePrice(Math.ceil(Number(cost) / 0.6), priceUnit)}</p>}
            {margin !== null && <p role="status" className="mt-1 font-semibold">Tahmini brüt marj {margin.toLocaleString('tr-TR', { style: 'percent', maximumFractionDigits: 1 })} · {formatServicePrice(Number(price) - Number(cost), priceUnit)} brüt katkı</p>}
          </div>
          <label className={label}>Hizmet simgesi
            <select name="icon" defaultValue={icon} className={field}>
              {!iconOptions.some(([value]) => value === icon) && <option value={icon}>Mevcut simge</option>}
              {iconOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
          <label className={label}>Ana sayfa sırası
            <input name="order" type="number" defaultValue={initial?.order ?? 0} className={field} />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-[#10203a] sm:col-span-2">
            <input name="isActive" type="checkbox" defaultChecked={initial?.isActive ?? false} className="h-4 w-4 accent-blue-700" />
            Ana sayfada yayımla
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" className="rounded-lg bg-[#184ca8] px-4 py-2.5 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-60">{saving ? 'Kaydediliyor…' : 'Hizmeti kaydet'}</button>
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#334155]">Vazgeç</button>
          </div>
        </fieldset>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      </form>
    </dialog>
  )
}
