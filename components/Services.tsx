'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Bot, Code2, Globe, LayoutDashboard, Rocket, Server, Settings } from 'lucide-react'
import { findServiceOffer, formatServicePrice } from '@/lib/service-offerings'
import type { Service } from '@/types/admin'

const icons = new Map(Object.entries({ Bot, Code2, Globe, LayoutDashboard, Rocket, Server, Settings }))

export default function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const controller = new AbortController()
    async function loadServices() {
      try {
        const response = await fetch('/api/services', { cache: 'no-store', signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (!Array.isArray(data.services)) throw new Error()
        if (!controller.signal.aborted) {
          setServices(data.services)
          setStatus('ready')
        }
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }
    void loadServices()
    return () => controller.abort()
  }, [])

  return (
    <section id="services" aria-labelledby="technology-services" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 id="technology-services" className="text-3xl font-semibold tracking-tight text-[#10203a] sm:text-4xl">Teknoloji Hizmetlerimiz</h2>
            <p className="mt-3 leading-7 text-[#475569]">İşletmenize uygun hizmeti seçin, başlangıç kapsamını inceleyin ve projeniz için teklif alın.</p>
          </div>
          <a href="/iletisim" className="inline-flex items-center gap-1.5 font-semibold text-blue-800 hover:underline">Projenizi anlatın <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
        </header>

        {status === 'loading' && <p role="status" className="text-sm text-[#475569]">Hizmetler yükleniyor…</p>}
        {status === 'error' && <p role="status" className="text-sm text-[#475569]">Hizmet listesi şu anda yüklenemiyor. Projeniz için iletişim formunu kullanabilirsiniz.</p>}
        {status === 'ready' && services.length === 0 && <p className="text-sm text-[#475569]">Projenize uygun hizmeti belirlemek için iletişim formunu kullanabilirsiniz.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(service => {
            const offer = findServiceOffer(service.title)
            const title = offer?.title ?? service.title
            const Icon = icons.get(service.icon) ?? (offer ? icons.get(offer.icon) : undefined) ?? Code2

            return (
              <article key={service.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fafc] hover:border-blue-300">
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#10203a] text-[#b8d5ff]">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="break-words text-xl font-semibold tracking-tight text-[#10203a]">{title}</h3>
                  <p className="mt-3 flex-1 whitespace-pre-line break-words text-sm leading-6 text-[#475569]">{service.description}</p>
                  <div className="mt-5 border-t border-slate-200 pt-4">
                    {service.price > 0 ? (
                      <>
                        <p className="text-xs font-medium text-[#475569]">Başlangıç fiyatı</p>
                        <p className="mt-0.5 text-xl font-semibold text-[#10203a]">{formatServicePrice(service.price, service.priceUnit)}</p>
                      </>
                    ) : <p className="text-base font-semibold text-[#10203a]">Kapsama göre fiyatlandırılır</p>}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
                    <a href={`/iletisim?request=service&service=${encodeURIComponent(service.title)}`} className="inline-flex items-center gap-2 rounded-lg bg-[#184ca8] px-3.5 py-2.5 text-[#fff] hover:bg-[#143e88]">
                      Teklif alın <ArrowRight aria-hidden="true" className="h-4 w-4" /><span className="sr-only"> · {title}</span>
                    </a>
                    {offer && <a href={offer.path} className="inline-flex items-center gap-1 text-blue-800 hover:underline">Hizmeti inceleyin <ArrowUpRight aria-hidden="true" className="h-4 w-4" /><span className="sr-only"> · {title}</span></a>}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
