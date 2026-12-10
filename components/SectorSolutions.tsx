import Link from 'next/link'
import { ArrowUpRight, Briefcase, Building2, Factory, HeartPulse, Hotel, ShoppingBag } from 'lucide-react'

const sectors = [
  { name: 'Üretim ve lojistik', description: 'Envanter, iş emri ve sevkiyat takibi', Icon: Factory },
  { name: 'Perakende ve e-ticaret', description: 'Ürün, sipariş ve müşteri yönetimi', Icon: ShoppingBag },
  { name: 'Turizm ve konaklama', description: 'Rezervasyon ve operasyon yönetimi', Icon: Hotel, href: '/sektorler/turizm-sirketleri-yazilim' },
  { name: 'Sağlık ve klinikler', description: 'Randevu ve günlük iş akışı yönetimi', Icon: HeartPulse },
  { name: 'Gayrimenkul ve inşaat', description: 'Portföy, proje ve talep takibi', Icon: Building2, href: '/sektorler/emlak-ofisi-yazilimi' },
  { name: 'Profesyonel hizmetler', description: 'Müşteri, teklif ve proje takibi', Icon: Briefcase, href: '/sektorler/danisman-web-sitesi' },
]

export default function SectorSolutions() {
  return (
    <section id="sectors" className="scroll-mt-20 border-y border-slate-200 bg-[#f1f5f9] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Sektörlere göre çözümler</h2>
          <p className="mt-3 leading-7 text-[#475569]">İş akışınıza uygun yazılımı birlikte planlayalım. Aşağıda farklı sektörlerden uygulama örneklerini görebilirsiniz.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map(({ name, description, Icon, href }) => (
            <li key={name} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">{name}</h3>
                <p className="mt-1 text-sm leading-6 text-[#475569]">{description}</p>
                {href && <Link href={href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                  Çözümü inceleyin <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only"> — {name}</span>
                </Link>}
              </div>
            </li>
          ))}
        </ul>
        <a href="/iletisim" className="mt-6 inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
          Sektörünüzü ve ihtiyacınızı bize anlatın <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
