'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Bot, Globe, LayoutDashboard, Rocket, Server, Settings } from 'lucide-react'

const SERVICE_ITEMS = [
  {
    title: 'Next.js İşletme Web Sitesi',
    label: 'Kurumsal web siteleri',
    slug: '/services/nextjs-isletme-web-sitesi',
    Icon: Globe,
    description: 'Hizmetlerinizi tanıtan, mobil uyumlu ve müşterilerin size kolayca ulaşmasını sağlayan web siteleri.',
  },
  {
    title: 'SaaS MVP Geliştirme',
    label: 'Özel yazılım ve SaaS',
    slug: '/services/saas-mvp-gelistirme',
    Icon: Rocket,
    description: 'İş fikrinizi test edebileceğiniz ilk sürümden büyüyen dijital ürünlere kadar ihtiyaca özel geliştirme.',
  },
  {
    title: 'Admin Panel & Dashboard',
    label: 'Yönetim panelleri',
    slug: '/services/admin-panel-dashboard',
    Icon: LayoutDashboard,
    description: 'Müşteri, sipariş ve operasyon verilerini tek yerden takip edebileceğiniz yönetim ekranları.',
  },
  {
    title: 'AI Otomasyon Sistemleri',
    label: 'Yapay zekâ ve otomasyon',
    slug: '/services/ai-otomasyon',
    Icon: Bot,
    description: 'Tekrar eden işleri otomatikleştiren ve mevcut uygulamalarınızı birbirine bağlayan iş akışları.',
  },
  {
    title: 'Vercel Danışmanlık',
    label: 'Bulut ve yayın altyapısı',
    slug: '/services/vercel-danismanlik',
    Icon: Server,
    description: 'Web uygulamalarınız için kurulum, yayına alma ve performans iyileştirme desteği.',
  },
  {
    title: 'Hazır SaaS Ürünleri',
    label: 'Hazır yazılım çözümleri',
    slug: '/services/hazir-saas-urunleri',
    Icon: Settings,
    description: 'Markanıza ve iş süreçlerinize uyarlanabilen, kuruluma hazır uygulamalar.',
  },
]

const normalizePriceUnit = (value?: string) => (value && value !== 'USDT' ? value : 'TL')

interface Service {
  title: string
  price: number
  priceUnit: string
}

export default function Services() {
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    const controller = new AbortController()

    async function loadServices() {
      try {
        const response = await fetch('/api/services', { signal: controller.signal })
        if (!response.ok) return
        const data = await response.json()
        if (!controller.signal.aborted && Array.isArray(data.services)) setServices(data.services)
      } catch (error) {
        if (!controller.signal.aborted) console.error('Hizmet fiyatları yüklenemedi:', error)
      }
    }

    void loadServices()
    return () => controller.abort()
  }, [])

  const prices = useMemo(() => new Map(services.map(service => [service.title, service])), [services])

  const requestQuote = (serviceTitle: string) => {
    const encodedService = encodeURIComponent(serviceTitle)
    window.history.pushState(null, '', `/#contact?service=${encodedService}`)
    window.dispatchEvent(new CustomEvent('service-selected', { detail: serviceTitle }))
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="services" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Teknoloji hizmetlerimiz</h2>
          <p className="mt-3 leading-7 text-[#475569]">Müşterilerinize ulaşmak, operasyonlarınızı yönetmek ve yeni dijital ürünler geliştirmek için ihtiyaç duyduğunuz yazılım hizmetleri.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_ITEMS.map(({ title, label, slug, Icon, description }) => {
            const service = prices.get(title)

            return (
              <article key={slug} className="flex flex-col rounded-2xl border border-slate-200 bg-[#f8fafc] p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold">{label}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#475569]">{description}</p>
                {service && service.price > 0 && (
                  <p className="mt-3 text-sm font-semibold text-[#334155]">
                    Başlangıç fiyatı {service.price.toLocaleString('tr-TR')} {normalizePriceUnit(service.priceUnit)}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-sm font-semibold">
                  <a href={slug} className="inline-flex items-center gap-1 text-blue-700 hover:underline">
                    Hizmeti inceleyin <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only"> — {label}</span>
                  </a>
                  <button type="button" onClick={() => requestQuote(title)} className="text-[#334155] hover:underline">
                    Teklif alın <span className="sr-only"> — {label}</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
