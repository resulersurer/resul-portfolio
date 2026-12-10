import Image from 'next/image'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

export default function Hero() {
  return (
    <section className="bg-[#0b1628] pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
            Ersürer Yazılım ve Teknoloji
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-[#f8fafc] sm:text-5xl xl:text-6xl">
            Her sektör için <span className="text-[#88b9ff]">yazılım ve teknoloji</span> çözümleri
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#becce0] sm:text-lg sm:leading-8">
            Kurumsal web sitelerinden operasyon panellerine, bulut altyapısından yapay zekâ otomasyonuna kadar işletmenizin ihtiyaçlarına uygun sistemler geliştiriyoruz.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/iletisim" className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-3 text-sm font-semibold text-[#fff] hover:bg-[#1d4ed8]">
              Projenizi Konuşalım <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a href="/hizmetler" className="inline-flex items-center gap-2 rounded-lg border border-[#51617a] px-5 py-3 text-sm font-semibold text-[#f8fafc] hover:bg-[#192a43]">
              Hizmetleri İnceleyin <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-[#34445d] bg-[#14233c]">
          <Image
            src="/images/enterprise-technology.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 590px, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
