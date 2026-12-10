'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

const links = [
  { label: 'Hizmetler', href: '/hizmetler' },
  { label: 'Çözümler', href: '/cozumler' },
  { label: 'Sektörler', href: '/sektorler' },
  { label: 'Ürünler', href: '/urunler' },
  { label: 'Kurumsal', href: '/kurumsal' },
  { label: 'Blog', href: '/blog' },
]

export default function Navigation() {
  const pathname = usePathname()
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const isOpen = menuPath === pathname
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
    || (href === '/hizmetler' && pathname.startsWith('/services/'))
    || (href === '/urunler' && pathname.startsWith('/projects/'))

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
        <Link href="/" onClick={() => setMenuPath(null)} className="inline-flex items-center gap-2.5 text-[#10203a]">
          <Image src="/images/logo2.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
          <span className="text-base font-bold leading-tight">
            Ersürer
            <span className="block text-[11px] font-medium text-[#475569]">Yazılım ve Teknoloji</span>
          </span>
        </Link>
        <nav aria-label="Ana menü" className="hidden items-center gap-5 lg:flex">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={isCurrent(href) ? 'page' : undefined} className="text-sm font-medium text-[#334155] hover:text-blue-700 aria-[current=page]:font-semibold aria-[current=page]:text-blue-800">{label}</Link>
          ))}
        </nav>
        <Link href="/iletisim" aria-current={isCurrent('/iletisim') ? 'page' : undefined} className="hidden items-center gap-2 rounded-lg bg-[#10203a] px-4 py-2.5 text-sm font-semibold text-[#fff] hover:bg-[#1d3557] aria-[current=page]:bg-blue-800 lg:inline-flex">
          İletişim <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-main-menu"
          aria-label={isOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={() => setMenuPath(isOpen ? null : pathname)}
          className="rounded-lg border border-slate-200 p-2 text-[#10203a] lg:hidden"
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav
          id="mobile-main-menu"
          aria-label="Mobil ana menü"
          hidden={!isOpen}
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-white px-5 py-3 lg:hidden"
        >
          {[...links, { label: 'İletişim', href: '/iletisim' }].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? 'page' : undefined}
              onClick={() => setMenuPath(null)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-slate-100 aria-[current=page]:bg-blue-50 aria-[current=page]:text-blue-800"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
