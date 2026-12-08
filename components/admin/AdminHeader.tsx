import { RefreshCw, Search } from 'lucide-react'

interface AdminHeaderProps {
  activeTab: 'messages' | 'payments' | 'projects' | 'chats'
  searchQuery: string
  setSearchQuery: (query: string) => void
  loading: boolean
  onRefresh: () => void
  sortOrder: 'newest' | 'oldest'
  setSortOrder: (order: 'newest' | 'oldest') => void
}

const searchLabels = {
  projects: 'Portföy kayıtlarında ara',
  messages: 'Taleplerde ara',
  payments: 'Ödeme bildirimlerinde ara',
  chats: 'Sohbetlerde ara',
}

export default function AdminHeader({ activeTab, searchQuery, setSearchQuery, loading, onRefresh, sortOrder, setSortOrder }: AdminHeaderProps) {
  const searchLabel = searchLabels[activeTab]

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <label className="relative min-w-[min(100%,12rem)] flex-1">
        <span className="sr-only">{searchLabel}</span>
        <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
        <input type="search" placeholder={searchLabel} value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="w-full border py-2.5 pl-9 pr-3 text-sm" />
      </label>
      <select aria-label="Sıralama" value={sortOrder} onChange={event => setSortOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')} className="border px-3 py-2.5 text-sm">
        <option value="newest">En yeni</option>
        <option value="oldest">En eski</option>
      </select>
      <button type="button" onClick={onRefresh} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#334155] hover:border-blue-300 disabled:opacity-50">
        <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Yenile
      </button>
    </div>
  )
}
