import { ArrowUp, ArrowUpRight, Github, Linkedin, Mail, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { serviceOffers } from '@/lib/service-offerings'

const navigation = [
  { label: 'Yazılım ürünleri', href: '/urunler' },
  { label: 'Çağrı merkezi çözümleri', href: '/cozumler' },
  { label: 'Sektörel çözümler', href: '/sektorler' },
  { label: 'Kurumsal', href: '/kurumsal' },
  { label: 'Müşteri memnuniyeti', href: '/#musteri-memnuniyeti' },
  { label: 'Teknoloji Blogu', href: '/blog' },
  { label: 'İletişim formu', href: '/iletisim' },
]

const profiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/resulersurer/', Icon: Linkedin },
  { label: 'GitHub', href: 'https://github.com/resulersurer', Icon: Github },
]

const channels = [
  { label: 'E-posta', value: 'resul.ersurer@icloud.com', href: 'mailto:resul.ersurer@icloud.com', Icon: Mail },
  { label: 'WhatsApp', value: '+90 538 778 17 98', href: 'https://wa.me/905387781798', Icon: MessageCircle },
]

const footerLink = 'inline-block py-1.5 text-sm leading-5 text-[#becce0] hover:text-[#fff] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8caff]'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[#263854] bg-[#0b1628] text-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-x-8 gap-y-8 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <Link href="/" className="inline-flex items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8caff]">
              <Image src="/images/logo2.png" alt="" width={38} height={38} className="h-[38px] w-[38px] rounded-lg object-contain" />
              <span className="text-base font-semibold leading-tight">
                Ersürer
                <span className="block text-xs font-medium text-[#becce0]">Yazılım ve Teknoloji</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#becce0]">İşletmeler için özel yazılım, web, bulut altyapısı ve otomasyon çözümleri.</p>
            <ul aria-label="Profesyonel profiller" className="mt-5 flex flex-wrap gap-2">
              {profiles.map(({ label, href, Icon }) => (
                <li key={href}>
                  <a href={href} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#34445d] px-3 text-xs font-semibold text-[#dbe7fa] hover:border-[#88a8d5] hover:bg-[#192a43]">
                    <Icon aria-hidden="true" className="h-4 w-4" /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Altbilgi hizmetleri" className="min-w-0">
            <h2 className="mb-2 font-semibold">Hizmetler</h2>
            <ul>
              {serviceOffers.map(({ title, path }) => (
                <li key={path}><Link href={path} className={footerLink}>{title}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Altbilgi site bağlantıları" className="min-w-0">
            <h2 className="mb-2 font-semibold">Site bağlantıları</h2>
            <ul>
              {navigation.map(({ label, href }) => (
                <li key={href}><Link href={href} className={footerLink}>{label}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <h2 className="mb-3 font-semibold">İletişim</h2>
            <address className="space-y-3 not-italic">
              {channels.map(({ label, value, href, Icon }) => (
                <a key={href} href={href} className="flex min-w-0 items-start gap-2.5 rounded-sm text-[#dbe7fa] hover:text-[#fff] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8caff]">
                  <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#a8caff]" />
                  <span className="min-w-0">
                    <span className="block text-xs text-[#becce0]">{label}</span>
                    <span className="block break-words text-sm">{value}</span>
                  </span>
                </a>
              ))}
            </address>
            <Link href="/iletisim" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#224579] px-3.5 text-sm font-semibold text-[#fff] hover:bg-[#2e5691]">
              Teklif talebi oluştur <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#34445d] py-4">
          <p className="text-sm leading-6 text-[#becce0]">© {year} Ersürer Yazılım ve Teknoloji. Tüm hakları saklıdır.</p>
          <a href="#top" className="inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-[#dbe7fa] hover:text-[#fff] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8caff]">
            Başa dön <ArrowUp aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  )
}
