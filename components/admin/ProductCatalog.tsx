'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight, ClipboardCheck, Plus } from 'lucide-react'
import { catalogReviewedAt, productCatalog } from '@/lib/product-catalog'
import type { CatalogProduct } from '@/lib/product-catalog'
import type { Project } from '@/types/admin'
import { getProductCover } from '@/lib/product-cover'

const tl = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 })
const targetMargin = 0.4

function MarginEstimate({ label, salePrice }: { label: string; salePrice: number }) {
  const [cost, setCost] = useState('')
  const numericCost = Number(cost)
  const margin = cost !== '' && Number.isFinite(numericCost) && numericCost >= 0
    ? (salePrice - numericCost) / salePrice
    : null

  return (
    <div>
      <label className="block text-sm font-medium text-[#10203a]">
        {label}
        <input type="number" min="0" step="any" value={cost} onChange={event => setCost(event.target.value)} placeholder="TL" className="mt-1 w-full border px-3 py-2" />
      </label>
      <p className="mt-1 text-xs text-[#475569]">%40 marj için gider üst sınırı {tl.format(Math.floor(salePrice * (1 - targetMargin)))}</p>
      {margin !== null && <p aria-live="polite" className={`mt-2 text-sm font-semibold ${margin < targetMargin ? 'text-amber-800' : 'text-emerald-800'}`}>
        Brüt marj {percent.format(margin)} · {tl.format(salePrice - numericCost)} katkı
      </p>}
    </div>
  )
}

function ProductCard({ product, project, onAdd, onPublish, saving }: {
  product: CatalogProduct
  project?: Project
  onAdd: (id: string) => void
  onPublish: (project: Project) => void
  saving: boolean
}) {
  const cover = getProductCover(product.id, project?.image)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative aspect-[3/2] overflow-hidden bg-[#0b1628]">
        <Image
          src={cover}
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 500px"
          unoptimized={cover.startsWith('data:')}
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-lg bg-blue-50 px-2 py-1 text-blue-800">{product.category}</span>
          {project && <span className="rounded-lg bg-slate-100 px-2 py-1 text-[#475569]">{project.isActive ? 'Yayında' : 'Taslak kayıt var'}</span>}
        </div>
        <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#10203a]">{product.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-[#475569]">{product.description}</p>
        <p className="mt-3 text-xs leading-5 text-[#475569]"><strong>Örnek sektörler</strong> {product.sectors}</p>
        <dl className="my-4 grid grid-cols-2 gap-3 border-y border-slate-200 py-4">
          <div>
            <dt className="text-xs text-[#475569]">Kurulum</dt>
            <dd className="font-semibold text-[#10203a]">{tl.format(product.setupPrice)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#475569]">Aylık yönetim</dt>
            <dd className="font-semibold text-[#10203a]">{tl.format(product.monthlyPrice)}</dd>
          </div>
        </dl>
        <details className="text-sm text-[#334155]">
          <summary className="cursor-pointer font-semibold text-blue-800">Paket, fiyat kaynakları ve marj hesabı</summary>
          <div className="mt-3 space-y-3 leading-6">
            <p><strong>Pilot kapsamı</strong> {product.scope}</p>
            <p><strong>Maliyet kalemleri</strong> {product.additionalCosts}</p>
            <p><strong>Başarı ölçütü</strong> {product.successMetric}</p>
            <p><strong>Veri ve kullanım koşulları</strong> {product.compliance}</p>
            <ul className="space-y-1">
              {product.references.map(({ url, label }) => (
                <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue-800 hover:underline">
                  {label}<ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                </a></li>
              ))}
            </ul>
            <div className="grid gap-3 rounded-xl bg-[#f1f5f9] p-4 sm:grid-cols-2">
              <MarginEstimate label="Doğrudan kurulum gideri" salePrice={product.setupPrice} />
              <MarginEstimate label="Doğrudan aylık gider" salePrice={product.monthlyPrice} />
            </div>
          </div>
        </details>
        <div className="mt-4">
          {!project ? (
            <button type="button" onClick={() => onAdd(product.id)} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-50">
              <Plus aria-hidden="true" className="h-4 w-4" /> Taslak oluştur<span className="sr-only"> · {product.title}</span>
            </button>
          ) : project.isActive ? (
            <a href="/#portfolio" className="inline-flex items-center gap-1 py-2 text-sm font-semibold text-blue-800 hover:underline">
              Ana sayfada gör <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : (
            <button type="button" onClick={() => onPublish(project)} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#184ca8] px-3 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-50">
              Ana sayfada yayımla<span className="sr-only"> · {product.title}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default function ProductCatalog({ projects, onChange, onPublish }: {
  projects: Project[]
  onChange: () => Promise<void>
  onPublish: (project: Project) => Promise<Project>
}) {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const projectsById = new Map(projects.map(project => [project.id, project]))

  async function addDrafts(id: string) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const response = await fetch('/api/admin/projects/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Taslak kaydedilemedi.')
      setMessage(data.count ? `${data.count} ürün taslak olarak kaydedildi.` : 'Seçilen ürünler zaten kayıtlı.')
      await onChange()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Taslak kaydedilemedi.')
    } finally {
      setSaving(false)
    }
  }

  async function publishProject(project: Project) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const published = await onPublish(project)
      setMessage(`${published.title} ana sayfanın Ürünler bölümünde yayımlandı.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ürün yayımlanamadı.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-labelledby="product-catalog-title" className="mb-10">
      <div className="mb-5 rounded-2xl border border-blue-200 bg-[#edf4ff] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="product-catalog-title" className="text-xl font-semibold text-[#10203a]">Kurumsal ürün kataloğu</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#334155]">Önerilen başlangıç teklifleri KDV hariçtir. Tedarikçi fiyatları {catalogReviewedAt} tarihinde incelendi. İşçilik, lisans, kullanım ve destek giderlerini tekliften önce marj hesabına ekleyin.</p>
            <p className="mt-2 text-sm text-[#334155]">Taslak hazır olduğunda <strong>Ana sayfada yayımla</strong> düğmesiyle Ürünler bölümüne ekleyin.</p>
          </div>
          {productCatalog.some(product => !projectsById.has(product.id)) && (
            <button type="button" onClick={() => void addDrafts('all')} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-50">
              <ClipboardCheck aria-hidden="true" className="h-4 w-4" /> Tümünü taslağa ekle
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-blue-800">
          <a href="https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim" target="_blank" rel="noopener noreferrer" className="underline">KVKK · Yurt dışına aktarım</a>
          <a href="https://ticaret.gov.tr/ic-ticaret/sikca-sorulan-sorular/elektronik-ticaret" target="_blank" rel="noopener noreferrer" className="underline">Ticaret Bakanlığı · Ticari elektronik iletiler</a>
        </div>
        {message && <p role="status" className="mt-3 text-sm text-emerald-800">{message}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {productCatalog.map(product => <ProductCard key={product.id} product={product} project={projectsById.get(product.id)} onAdd={addDrafts} onPublish={publishProject} saving={saving} />)}
      </div>
    </section>
  )
}
