import Link from 'next/link'
import { adminGroups, adminViews } from '@/lib/admin-navigation'
import type { AdminView } from '@/lib/admin-navigation'

export default function AdminSidebar({ activeView, counts, onNavigate }: {
  activeView: AdminView
  counts?: Partial<Record<AdminView, number>>
  onNavigate?: () => void
}) {
  function renderLink(view: AdminView) {
    const { label, href, Icon } = adminViews[view]
    const active = activeView === view
    const count = counts?.[view] ?? 0

    return (
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${active
          ? 'bg-[#224579] text-[#fff]'
          : 'text-[#ced9eb] hover:bg-[#192a43] hover:text-[#fff]'}`}
      >
        <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${active ? 'text-[#dbeaff]' : 'text-[#a8caff]'}`} />
        <span className="min-w-0 flex-1">{label}</span>
        {count > 0 && <span className="rounded-md bg-[#f0f6ff] px-1.5 py-0.5 text-xs font-semibold text-[#10203a]">{count}</span>}
      </Link>
    )
  }

  return (
    <nav aria-label="Yönetim menüsü" className="space-y-4">
      {renderLink('overview')}
      <Link href="/admin/anketler" onClick={onNavigate} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#ced9eb] hover:bg-[#192a43] hover:text-[#fff]">
        <span className="text-[#a8caff]">★</span>
        <span className="min-w-0 flex-1">Müşteri Anketleri</span>
      </Link>
      {adminGroups.map(group => (
        <div key={group.label}>
          <p className="mb-1 px-3 text-xs font-semibold text-[#9fb5d1]">{group.label}</p>
          <ul className="space-y-0.5">
            {group.views.map(view => <li key={view}>{renderLink(view)}</li>)}
          </ul>
        </div>
      ))}
    </nav>
  )
}
