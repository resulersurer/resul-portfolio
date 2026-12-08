'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, LogOut, Menu } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import AdminSidebar from '@/components/admin/AdminSidebar'
import { adminGroups, adminViews } from '@/lib/admin-navigation'
import type { AdminView } from '@/lib/admin-navigation'

export default function AdminShell({ activeView, counts, children }: {
  activeView: AdminView
  counts?: Partial<Record<AdminView, number>>
  children: ReactNode
}) {
  const router = useRouter()
  const mobileMenu = useRef<HTMLDetailsElement>(null)
  const content = useRef<HTMLElement>(null)
  const [leaving, setLeaving] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const group = adminGroups.find(({ views }) => (views as readonly AdminView[]).includes(activeView))

  function closeMenu() {
    if (mobileMenu.current) mobileMenu.current.open = false
  }

  useEffect(() => {
    content.current?.scrollTo({ top: 0, behavior: 'instant' })
    if (mobileMenu.current) mobileMenu.current.open = false
  }, [activeView])

  async function logout() {
    setLeaving(true)
    setLogoutError('')
    try {
      const response = await fetch('/api/admin/logout', { method: 'POST' })
      if (!response.ok) throw new Error()
      router.replace('/admin/login')
      router.refresh()
    } catch {
      setLogoutError('Oturum kapatılamadı. Tekrar deneyin.')
      setLeaving(false)
    }
  }

  const menu = <AdminSidebar activeView={activeView} counts={counts} onNavigate={closeMenu} />
  const account = (
    <div className="space-y-2 border-t border-[#34445d] pt-3">
      <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#ced9eb] hover:bg-[#192a43]"><ArrowUpRight aria-hidden="true" className="h-4 w-4" /> Siteyi görüntüle</Link>
      <button type="button" onClick={() => void logout()} disabled={leaving} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#ced9eb] hover:bg-[#192a43] disabled:opacity-50">
        <LogOut aria-hidden="true" className="h-4 w-4" /> {leaving ? 'Oturum kapatılıyor…' : 'Çıkış yap'}
      </button>
      {logoutError && <p role="alert" className="px-3 text-xs text-[#fecaca]">{logoutError}</p>}
    </div>
  )

  return (
    <div className="flex h-[100dvh] min-w-0 overflow-hidden bg-[#f1f5f9] text-[#10203a]">
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-[#263854] bg-[#0b1628] px-4 py-5 lg:flex">
        <Link href="/admin" className="mb-6 flex items-center gap-3 rounded-lg px-2 py-1 text-[#fff]">
          <Image src="/images/logo2.png" alt="" width={34} height={34} className="rounded-md" />
          <span className="text-sm font-semibold leading-tight">Ersürer<span className="block text-xs font-medium text-[#becce0]">Yazılım ve Teknoloji</span></span>
        </Link>
        {menu}
        <div className="mt-auto pt-5">{account}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-30 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <details ref={mobileMenu} className="lg:hidden" onKeyDown={event => {
              if (event.key === 'Escape' && mobileMenu.current?.open) {
                closeMenu()
                mobileMenu.current?.querySelector('summary')?.focus()
              }
            }}>
              <summary aria-label="Yönetim menüsü" className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-slate-200 bg-white [&::-webkit-details-marker]:hidden">
                <Menu aria-hidden="true" className="h-5 w-5" />
              </summary>
              <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#34445d] bg-[#0b1628] p-4 shadow-md">
                {menu}
                <div className="mt-4">{account}</div>
              </div>
            </details>
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-medium text-[#475569]">{group?.label ?? 'Yönetim Paneli'}</p>
              <p className="text-sm font-semibold text-[#10203a]">{adminViews[activeView].label}</p>
            </div>
          </div>
          <span className="hidden text-sm font-semibold text-[#475569] sm:block">Ersürer Yazılım ve Teknoloji</span>
        </header>
        <main ref={content} id="admin-content" className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">{children}</div>
        </main>
      </div>
    </div>
  )
}
