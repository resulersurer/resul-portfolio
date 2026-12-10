'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, AudioLines, BarChart3, CalendarDays, Headphones, Layers3, UsersRound, Workflow } from 'lucide-react'
import Image from 'next/image'
import { getProductCover, sharedCatalogCover } from '@/lib/product-cover'

interface Project {
  id: string
  title: string
  category: string
  description: string
  tech: string
  image: string
}

const PRODUCT_ORDER = [
  'Canlı Konum Takip',
  'TurTakip',
  'CoreDesk',
  'StudioFlow',
  'Founder Website Kit',
  'Crypto MA100 Scanner',
  'Trend Scanner',
]

const productVisuals = new Map([
  ['Sesli yapay zekâ', { Icon: AudioLines, accent: '#8fc5ff' }],
  ['Satış operasyonu', { Icon: UsersRound, accent: '#91e6d7' }],
  ['Süreç otomasyonu', { Icon: Workflow, accent: '#c1b0ff' }],
  ['Müşteri hizmetleri', { Icon: Headphones, accent: '#f2b8a5' }],
  ['İş zekâsı', { Icon: BarChart3, accent: '#96c9ee' }],
  ['Müşteri operasyonu', { Icon: CalendarDays, accent: '#f1d293' }],
])

function ProductVisual({ project }: { project: Project }) {
  const cover = getProductCover(project.id, project.image)
  if (cover !== sharedCatalogCover) {
    return (
      <div className="relative aspect-[3/2] overflow-hidden bg-[#10203a]">
        <Image
          src={cover}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          unoptimized={cover.startsWith('data:')}
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
    )
  }

  const { Icon, accent } = productVisuals.get(project.category) ?? { Icon: Layers3, accent: '#aacaff' }

  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[3/2] items-center justify-center overflow-hidden bg-[#0b1628]"
      style={{
        color: accent,
        backgroundImage: `radial-gradient(ellipse at 50% 85%, ${accent}30, transparent 68%), linear-gradient(90deg, ${accent}18 1px, transparent 1px), linear-gradient(${accent}18 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 26px 26px, 26px 26px',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute aspect-square w-[36%] rounded-full border border-current opacity-20" />
      <div className="absolute aspect-square w-[47%] rounded-full border border-current opacity-10" />
      <div className="relative grid h-16 w-16 place-items-center rounded-[18px] border bg-[#10203a] sm:h-[76px] sm:w-[76px]" style={{ borderColor: `${accent}55`, boxShadow: `0 12px 34px #02061780, inset 0 1px ${accent}30` }}>
        <Icon className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={1.6} />
      </div>
    </div>
  )
}

function ProductCard({ project }: { project: Project }) {
  const technologies = [...new Set(project.tech.split(',').map(value => value.trim()).filter(Boolean))]

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-blue-300 motion-safe:transition-colors">
      <ProductVisual project={project} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="mb-2 text-xs font-semibold text-blue-800">{project.category}</p>
        <h3 className="break-words text-xl font-semibold leading-snug tracking-tight text-[#10203a]">
          {project.title}
        </h3>
        <p className="mt-3 break-words text-sm leading-6 text-[#475569]">{project.description}</p>
        {technologies.length > 0 && (
          <ul aria-label="Teknolojiler" className="mt-4 flex flex-wrap gap-1.5">
            {technologies.map(technology => <li key={technology} className="max-w-full break-words rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-[#334155]">{technology}</li>)}
          </ul>
        )}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm font-semibold">
            <a
              href={`/projects/${project.id}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#10203a] px-3.5 py-2 text-[#fff] hover:bg-[#1d3557]"
            >
              Ürünü inceleyin <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="sr-only"> · {project.title}</span>
            </a>
            <a href={`/iletisim?service=${encodeURIComponent(project.title)}`} className="inline-flex min-h-10 items-center gap-1 text-blue-800 hover:underline">
              Teklif alın <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="sr-only"> · {project.title}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProjects() {
      try {
        const response = await fetch('/api/projects', { cache: 'no-store', signal: controller.signal })
        if (!response.ok) throw new Error('Ürünler yüklenemedi')
        const data = await response.json()
        if (!Array.isArray(data.projects)) throw new Error('Ürün listesi alınamadı')
        if (!controller.signal.aborted) {
          setProjects(data.projects)
          setStatus('ready')
        }
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }

    void loadProjects()
    return () => controller.abort()
  }, [])

  const sortedProjects = [...projects].sort((a, b) => {
    const aIndex = PRODUCT_ORDER.indexOf(a.title)
    const bIndex = PRODUCT_ORDER.indexOf(b.title)

    return (aIndex < 0 ? PRODUCT_ORDER.length : aIndex) - (bIndex < 0 ? PRODUCT_ORDER.length : bIndex)
  })

  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="scroll-mt-20 border-y border-slate-200 bg-[#f8fafc] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="mb-8 max-w-2xl">
          <h2 id="portfolio-title" className="text-3xl font-semibold tracking-tight text-[#10203a] sm:text-4xl">Hazır Kurulabilir Yazılım Ürünleri</h2>
          <p className="mt-3 leading-7 text-[#475569]">
            İşletmenizin süreçlerine uyarlanabilen ürünleri inceleyin ve kurulum için teklif alın.
          </p>
        </header>
        {status === 'loading' && <p role="status" className="text-sm text-[#475569]">Ürünler yükleniyor…</p>}
        {status === 'error' && <p role="status" className="text-sm text-[#475569]">Ürünler şu anda yüklenemiyor.</p>}
        {status === 'ready' && projects.length === 0 && <p className="text-sm text-[#475569]">Henüz yayınlanmış ürün bulunmuyor.</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedProjects.map(project => <ProductCard key={project.id} project={project} />)}
        </div>
      </div>
    </section>
  )
}
