'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Copy, X } from 'lucide-react'
import type { Message, Service } from '@/types/admin'
import { findServiceOffer, formatServicePrice } from '@/lib/service-offerings'

type QuoteService = Pick<Service, 'id' | 'title' | 'description' | 'price' | 'priceUnit'>

const field = 'mt-1.5 block w-full min-w-0 border px-3 py-2.5 text-sm'
const label = 'block min-w-0 text-sm font-medium text-[#10203a]'

function startingValues(service?: QuoteService) {
  return {
    title: service?.title ?? '',
    scope: service?.description ?? '',
    setup: service?.price ? String(service.price) : '',
    monthly: '',
    setupCost: '',
    monthlyCost: '',
    supportScope: '',
  }
}

function percentage(value: number) {
  return value.toLocaleString('tr-TR', { style: 'percent', maximumFractionDigits: 1 })
}

export default function ServiceQuote({ services, initialService, message, onClose }: {
  services: QuoteService[]
  initialService?: QuoteService
  message?: Message
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const preview = useRef<HTMLTextAreaElement>(null)
  const matchingService = [message?.subject, message?.projectType].flatMap(reference => {
    if (!reference) return []
    const exact = services.find(service => service.title === reference)
    if (exact) return [exact]
    const offer = findServiceOffer(reference)
    return offer ? services.filter(service => findServiceOffer(service.title) === offer) : []
  })[0]
  const defaultService = initialService ?? matchingService
  const [serviceId, setServiceId] = useState(defaultService?.id ?? '')
  const [quote, setQuote] = useState(() => startingValues(defaultService))
  const [recipient, setRecipient] = useState(message?.name ?? '')
  const [depositShare, setDepositShare] = useState('50')
  const [copyStatus, setCopyStatus] = useState('')
  const unit = services.find(service => service.id === serviceId)?.priceUnit ?? initialService?.priceUnit ?? 'TL'
  const money = (value: number) => formatServicePrice(value, unit)
  const setup = Number(quote.setup || 0)
  const monthly = Number(quote.monthly || 0)
  const deposit = Math.round(setup * Number(depositShare || 0)) / 100
  const setupCost = quote.setupCost === '' ? null : Number(quote.setupCost)
  const monthlyCost = quote.monthlyCost === '' ? null : Number(quote.monthlyCost)
  const firstYear = setup + 12 * monthly
  const contribution = (setup === 0 || setupCost !== null) && (monthly === 0 || monthlyCost !== null)
    ? firstYear - (setupCost ?? 0) - (monthly > 0 ? 12 * (monthlyCost ?? 0) : 0)
    : null

  const title = quote.title.trim()
  const text = [
    'Ersürer Yazılım ve Teknoloji',
    title && `Hizmet teklifi · ${title}`,
    recipient.trim() && `Hazırlanan kişi veya kurum: ${recipient.trim()}`,
    quote.scope.trim() && `Teslim kapsamı\n${quote.scope.trim()}`,
    setup > 0 && `Kurulum bedeli: ${money(setup)}`,
    deposit > 0 && `Başlangıç ödemesi: ${money(deposit)}`,
    setup > deposit && `Teslimde ödenecek tutar: ${money(setup - deposit)}`,
    monthly > 0 && `İsteğe bağlı aylık destek: ${money(monthly)} / ay${quote.supportScope.trim() ? `\n${quote.supportScope.trim()}` : ''}`,
    (setup > 0 || monthly > 0) && 'Bedeller KDV hariçtir. Üçüncü taraf lisansları ve kullanım ücretleri ayrıca belirtilir.',
  ].filter(Boolean).join('\n\n')

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  function update(fieldName: keyof typeof quote, value: string) {
    setQuote(current => ({ ...current, [fieldName]: value }))
    setCopyStatus('')
  }

  async function copyQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title || !quote.scope.trim() || !Number.isFinite(firstYear) || firstYear <= 0) {
      setCopyStatus('Hizmet adı, kapsam ve en az bir teklif bedeli girin.')
      return
    }
    if (monthly > 0 && !quote.supportScope.trim()) {
      setCopyStatus('Aylık destek kapsamını belirtin.')
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('Teklif metni kopyalandı.')
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setCopyStatus('Teklif metni seçildi. Kopyalama kısayolunu kullanabilirsiniz.')
    }
  }

  return (
    <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="service-quote-title" className="fixed inset-0 m-auto h-fit max-h-[92dvh] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-2xl border border-slate-200 bg-white p-5 backdrop:bg-[#0b1628]/70 sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 id="service-quote-title" className="text-2xl font-semibold tracking-tight text-[#10203a]">Hizmet teklifi hazırla</h2>
          <p className="mt-1 text-sm leading-6 text-[#475569]">Kurulum ve aylık desteği ayrı fiyatlandırın, müşteriye ileteceğiniz metni kopyalayın.</p>
        </div>
        <button type="button" aria-label="Teklif formunu kapat" onClick={onClose} className="rounded-lg border border-slate-200 p-2 text-[#475569]"><X className="h-5 w-5" /></button>
      </div>

      <form onSubmit={copyQuote} className="grid gap-4 sm:grid-cols-2">
        {services.length > 0 && <label className={label}>Katalog hizmeti
          <select className={field} value={serviceId} onChange={event => {
            const id = event.target.value
            setServiceId(id)
            setQuote(startingValues(services.find(service => service.id === id)))
            setCopyStatus('')
          }}>
            <option value="">Özel teklif</option>
            {services.map(service => <option key={service.id} value={service.id}>{service.title}</option>)}
          </select>
        </label>}
        <label className={label}>Müşteri veya kurum
          <input className={field} value={recipient} onChange={event => { setRecipient(event.target.value); setCopyStatus('') }} />
        </label>
        <label className={`${label} sm:col-span-2`}>Teklif başlığı
          <input className={field} value={quote.title} onChange={event => update('title', event.target.value)} required />
        </label>
        <label className={`${label} sm:col-span-2`}>Teslim kapsamı
          <textarea className={field} value={quote.scope} onChange={event => update('scope', event.target.value)} rows={3} required />
        </label>
        <label className={label}>Kurulum bedeli ({unit})
          <input type="number" min={0} max={1_000_000_000} step="0.01" className={field} value={quote.setup} onChange={event => update('setup', event.target.value)} />
        </label>
        <label className={label}>Kurulumda başlangıç ödemesi (%)
          <input type="number" min={0} max={100} step={1} className={field} value={depositShare} onChange={event => { setDepositShare(event.target.value); setCopyStatus('') }} />
        </label>
        <label className={label}>Aylık destek bedeli ({unit})
          <input type="number" min={0} max={1_000_000_000} step="0.01" className={field} value={quote.monthly} onChange={event => update('monthly', event.target.value)} />
        </label>
        <label className={label}>Aylık destek kapsamı
          <input className={field} value={quote.supportScope} onChange={event => update('supportScope', event.target.value)} placeholder="Örn. ayda 2 saat bakım ve destek" required={monthly > 0} />
        </label>
        <fieldset className="grid min-w-0 gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:col-span-2 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-[#10203a]">Kârlılık hesabı</legend>
          <label className={label}>Doğrudan kurulum gideri ({unit})
            <input type="number" min={0} max={1_000_000_000} step="0.01" className={field} value={quote.setupCost} onChange={event => update('setupCost', event.target.value)} />
          </label>
          <label className={label}>Doğrudan aylık gider ({unit})
            <input type="number" min={0} max={1_000_000_000} step="0.01" className={field} value={quote.monthlyCost} onChange={event => update('monthlyCost', event.target.value)} />
          </label>
          <div className="space-y-1 text-sm text-[#334155] sm:col-span-2">
            <p>Başlangıç ödemesi <strong>{money(deposit)}</strong> · Teslimde <strong>{money(setup - deposit)}</strong></p>
            <p>{monthly > 0 ? '12 ay destek dahil teklif toplamı' : 'Kurulum teklif toplamı'} <strong>{money(firstYear)}</strong></p>
            {contribution !== null && firstYear > 0 && <p className={`font-semibold ${contribution < 0 ? 'text-red-800' : 'text-[#10203a]'}`}>
              Tahmini brüt katkı {money(contribution)} · Brüt marj {percentage(contribution / firstYear)}
            </p>}
            {setupCost !== null && <p>%40 marj için kurulum fiyatı {money(Math.ceil(setupCost / 0.6))}{monthlyCost !== null && ` · Aylık destek fiyatı ${money(Math.ceil(monthlyCost / 0.6))}`}</p>}
          </div>
        </fieldset>
        <label className={`${label} sm:col-span-2`}>Müşteriye gönderilecek teklif
          <textarea ref={preview} className={field} value={text} readOnly rows={5} />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2.5 text-sm font-semibold text-[#fff] hover:bg-[#143e88]"><Copy aria-hidden="true" className="h-4 w-4" /> Teklifi kopyala</button>
          {copyStatus && <p role="status" className="text-sm text-[#334155]">{copyStatus}</p>}
        </div>
      </form>
    </dialog>
  )
}
