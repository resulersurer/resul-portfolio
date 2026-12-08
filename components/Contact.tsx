'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react'
import { findServiceOffer } from '@/lib/service-offerings'

const PROJECT_TYPES = [
  { value: 'Next.js İşletme Web Sitesi', label: 'Kurumsal web sitesi' },
  { value: 'SaaS MVP Geliştirme', label: 'Özel yazılım ve SaaS' },
  { value: 'Admin Panel / Dashboard', label: 'Yönetim paneli' },
  { value: 'AI Otomasyon Sistemi', label: 'Yapay zekâ ve otomasyon' },
  { value: 'Vercel Danışmanlık', label: 'Bulut ve yayın altyapısı' },
  { value: 'Hazır SaaS Ürünleri', label: 'Hazır yazılım ürünü' },
  { value: 'Diğer', label: 'Diğer' },
]

const BUDGET_OPTIONS = ['25.000 TL altında', '25.000–49.999 TL', '50.000–99.999 TL', '100.000–249.999 TL', '250.000 TL ve üzeri']
const TIMELINE_OPTIONS = ['1 aydan kısa', '1–3 ay', '3–6 ay', 'Esnek']

const SERVICE_TYPE_ALIASES = new Map([
  ['AI Otomasyon Sistemleri', 'AI Otomasyon Sistemi'],
  ['Admin Panel & Dashboard', 'Admin Panel / Dashboard'],
  ['Ürün Özelleştirme & Kurulum', 'Hazır SaaS Ürünleri'],
  ['İşletme Web Sitesi', 'Next.js İşletme Web Sitesi'],
])

const emptyForm = {
  name: '',
  company: '',
  email: '',
  phone: '',
  projectType: '',
  budget: '',
  timeline: '',
  message: '',
  product: '',
  service: '',
}

const channels = [
  { Icon: Mail, label: 'E-posta', value: 'resul.ersurer@icloud.com', href: 'mailto:resul.ersurer@icloud.com' },
  { Icon: MessageCircle, label: 'WhatsApp', value: '+90 538 778 17 98', href: 'https://wa.me/905387781798' },
]

export default function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    let scrollTimer: number | undefined

    function selectService(service: string, isService = false) {
      const offer = isService ? findServiceOffer(service) : undefined
      const reference = offer?.aliases[0] ?? service
      const normalized = SERVICE_TYPE_ALIASES.get(reference) ?? reference
      const known = PROJECT_TYPES.some(option => option.value === normalized)
      setForm(current => ({
        ...current,
        projectType: known ? normalized : isService ? 'Diğer' : 'Hazır SaaS Ürünleri',
        product: known || isService ? '' : service,
        service: isService ? offer?.title ?? service : '',
      }))
      setStatus(current => current === 'submitting' ? current : 'idle')
    }

    function scrollToContact() {
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView()
      }, 100)
    }

    function readSelection() {
      const hashQuery = window.location.hash.split('?')[1]
      const search = new URLSearchParams(hashQuery ?? window.location.search)
      const service = search.get('service')?.trim()
      if (service) selectService(service, search.get('request') === 'service')
      if (window.location.hash.startsWith('#contact')) scrollToContact()
    }

    function handleServiceSelected(event: Event) {
      const service = (event as CustomEvent<string>).detail
      if (typeof service !== 'string' || !service.trim()) return
      selectService(service.trim())
      scrollToContact()
    }

    readSelection()
    window.addEventListener('hashchange', readSelection)
    window.addEventListener('popstate', readSelection)
    window.addEventListener('service-selected', handleServiceSelected)
    return () => {
      window.clearTimeout(scrollTimer)
      window.removeEventListener('hashchange', readSelection)
      window.removeEventListener('popstate', readSelection)
      window.removeEventListener('service-selected', handleServiceSelected)
    }
  }, [])

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm(current => ({
      ...current,
      [field]: value,
      product: field === 'projectType' && value !== 'Hazır SaaS Ürünleri' ? '' : field === 'product' ? value : current.product,
      service: field === 'projectType' ? '' : field === 'service' ? value : current.service,
    }))
    if (status === 'success' || status === 'error') setStatus('idle')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'submitting') return

    const { name, company, email, phone, projectType, budget, timeline, message, product, service } = form
    if (![name, email, phone, projectType, message].every(value => value.trim())) {
      setError('Lütfen zorunlu alanları doldurun.')
      setStatus('error')
      return
    }

    const details = [
      company.trim() && `Şirket: ${company.trim()}`,
      product && `İlgilenilen ürün: ${product}`,
      service && `İlgilenilen hizmet: ${service}`,
      message.trim(),
    ].filter(Boolean).join('\n\n')

    setStatus('submitting')
    setError('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: service || projectType,
          projectType,
          budget: budget || null,
          timeline: timeline || null,
          message: details,
        }),
      })
      if (!response.ok) throw new Error('Gönderim başarısız')
      setForm(emptyForm)
      setStatus('success')
    } catch {
      setError('Talebiniz gönderilemedi. Bilgileriniz formda duruyor, tekrar deneyebilirsiniz.')
      setStatus('error')
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 bg-[#f1f5f9] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid overflow-hidden rounded-[24px] border border-slate-200 bg-white lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="min-w-0 bg-[#0b1628] p-6 text-[#f8fafc] sm:p-9 lg:p-10">
            <p className="mb-4 text-sm font-semibold text-[#a8caff]">Ersürer Yazılım ve Teknoloji</p>
            <h2 id="contact-title" className="max-w-md text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Projenizi birlikte planlayalım
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#becce0] sm:text-base">
              Hedefinizi ve ihtiyaçlarınızı paylaşın. Projenizin kapsamını, bütçesini ve teslim planını birlikte değerlendirelim.
            </p>
            <div className="mt-8 border-t border-[#34445d] pt-5 sm:mt-10">
              <h3 className="text-sm font-semibold text-[#a8caff]">Doğrudan iletişim</h3>
              <address className="mt-3 grid gap-2 not-italic">
                {channels.map(({ Icon, label, value, href }) => (
                  <a key={href} href={href} className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#34445d] px-3 py-3 hover:border-[#7093c4] hover:bg-[#192a43] sm:px-4">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-[#a8caff]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-[#becce0]">{label}</span>
                      <span className="block break-words text-sm font-medium">{value}</span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#a8caff]" />
                  </a>
                ))}
              </address>
            </div>
          </div>

          <div className="min-w-0 p-6 sm:p-9 lg:p-10">
            <h3 className="text-2xl font-semibold tracking-tight text-[#10203a]">Proje ve teklif talebi</h3>
            <p className="mt-2 text-sm text-[#475569]">Yıldızlı (*) alanlar zorunludur.</p>
            <form onSubmit={handleSubmit} className="mt-6" aria-busy={status === 'submitting'}>
              <fieldset disabled={status === 'submitting'} className="grid min-w-0 gap-x-5 gap-y-4 sm:grid-cols-2">
                <label className="contact-label">
                  Ad Soyad *
                  <input className="contact-field" name="name" autoComplete="name" value={form.name} onChange={event => updateField('name', event.target.value)} required />
                </label>
                <label className="contact-label">
                  Şirket veya kurum
                  <input className="contact-field" name="company" autoComplete="organization" value={form.company} onChange={event => updateField('company', event.target.value)} />
                </label>
                <label className="contact-label">
                  E-posta *
                  <input className="contact-field" name="email" type="email" autoComplete="email" value={form.email} onChange={event => updateField('email', event.target.value)} required />
                </label>
                <label className="contact-label">
                  Telefon *
                  <input className="contact-field" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={event => updateField('phone', event.target.value)} required />
                </label>
                <label className="contact-label sm:col-span-2">
                  İlgilendiğiniz hizmet *
                  <select className="contact-field" name="projectType" value={form.projectType} onChange={event => updateField('projectType', event.target.value)} required>
                    <option value="" disabled>Hizmet seçin</option>
                    {PROJECT_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                {(form.product || form.service) && (
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-[#10203a] sm:col-span-2">
                    <p className="min-w-0 break-words"><strong>{form.product ? 'Seçilen ürün' : 'Seçilen hizmet'}</strong> {form.product || form.service}</p>
                    <button type="button" className="text-xs font-semibold text-blue-800 hover:underline" onClick={() => updateField(form.product ? 'product' : 'service', '')}>Seçimi kaldır</button>
                  </div>
                )}
                <label className="contact-label">
                  Tahmini bütçe
                  <select className="contact-field" name="budget" value={form.budget} onChange={event => updateField('budget', event.target.value)}>
                    <option value="">Henüz belirlenmedi</option>
                    {BUDGET_OPTIONS.map(option => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <label className="contact-label">
                  Hedef teslim süresi
                  <select className="contact-field" name="timeline" value={form.timeline} onChange={event => updateField('timeline', event.target.value)}>
                    <option value="">Henüz belirlenmedi</option>
                    {TIMELINE_OPTIONS.map(option => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <label className="contact-label sm:col-span-2">
                  Proje özeti *
                  <textarea className="contact-field min-h-24 resize-y" name="message" rows={3} value={form.message} onChange={event => updateField('message', event.target.value)} placeholder="Projenin amacı, ihtiyaç duyduğunuz işlevler ve varsa mevcut sistemleriniz." required />
                </label>
                <div className="sm:col-span-2">
                  <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#184ca8] px-5 py-3 text-sm font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-60 sm:w-auto">
                    {status === 'submitting' ? 'Gönderiliyor…' : 'Talebi gönder'}
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </fieldset>
              {status === 'success' && <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">Talebinizi aldık. Paylaştığınız iletişim bilgileri üzerinden size dönüş yapacağız.</p>}
              {status === 'error' && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-900">{error}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
