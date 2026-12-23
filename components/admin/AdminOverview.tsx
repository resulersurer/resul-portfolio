import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Mail, Mic, Package, Wallet } from 'lucide-react'
import { assistantName } from '@/lib/assistant-conversation'
import { adminViews } from '@/lib/admin-navigation'
import type { AdminView } from '@/lib/admin-navigation'

const workflow: { label: string; description: string; views: AdminView[] }[] = [
  { label: 'Müşteri kazanımı', description: 'Kampanyaların kanallarını, bütçelerini ve durumlarını planlayın.', views: ['campaigns'] },
  { label: 'Talep, takip ve teklif', description: 'Talepleri inceleyin, teklif hazırlayın ve firma görüşmelerini takip edin.', views: ['messages', 'leads', 'chats'] },
  { label: 'Hizmet ve teslimat', description: 'Hizmetleri ve ürünleri yönetin, teslim sonrası anket gönderin.', views: ['services', 'projects', 'surveys'] },
  { label: 'Ödeme kontrolü', description: 'Gelen ödeme bildirimlerini inceleyin ve durumlarını güncelleyin.', views: ['payments'] },
]

export default function AdminOverview({ unread, pending, published, loading }: {
  unread: number
  pending: number
  published: number
  loading: boolean
}) {
  const queue = [
    { label: 'Okunmamış talepler', count: unread, href: '/admin?view=messages&filter=unread', Icon: Mail },
    { label: 'Bekleyen ödeme bildirimleri', count: pending, href: '/admin?view=payments&filter=pending', Icon: Wallet },
    { label: 'Yayındaki hizmetler', count: published, href: '/admin?view=services', Icon: Package },
  ]

  return (
    <section aria-labelledby="admin-overview-title" className="space-y-6">
      <header className="rounded-2xl border border-[#263854] bg-[#0b1628] p-6 sm:p-8">
        <h1 id="admin-overview-title" className="text-3xl font-semibold tracking-tight text-[#fff]">Operasyon Merkezi</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#becce0]">Yeni talepleri karşılayın, teklifleri hazırlayın ve ödeme bildirimlerini takip edin.</p>
        <Link href={adminViews.assistant.href} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#224579] px-3 py-2 text-sm font-semibold text-[#fff] hover:bg-[#2e5691]">
          <Mic aria-hidden="true" className="h-4 w-4" /> {assistantName} ile konuş
        </Link>
      </header>
      <div>
        <h2 className="mb-3 text-xl font-semibold tracking-tight text-[#10203a]">Durum özeti</h2>
        <div className="grid gap-3 sm:grid-cols-3" aria-busy={loading}>
          {queue.map(({ label, count, href, Icon }) => (
            <Link key={href} href={href} className="flex min-w-0 flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 sm:p-5">
              <span className="flex items-center justify-between gap-2">
                <Icon aria-hidden="true" className="h-5 w-5 text-blue-800" />
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-[#475569]" />
              </span>
              <span className="text-3xl font-semibold tabular-nums text-[#10203a]">{loading ? '—' : count}</span>
              <span className="text-sm font-medium leading-5 text-[#475569]">{label}</span>
            </Link>
          ))}
        </div>
      </div>
      <div>
        <h2 className="mb-3 text-xl font-semibold tracking-tight text-[#10203a]">Günlük iş akışı</h2>
        <ol className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {workflow.map(({ label, description, views }, index) => (
            <li key={label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 p-4 sm:p-5 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:items-center">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-800">{index + 1}</span>
              <div>
                <h3 className="font-semibold text-[#10203a]">{label}</h3>
                <p className="mt-0.5 text-sm leading-6 text-[#475569]">{description}</p>
              </div>
              <div className="col-start-2 flex flex-wrap gap-x-4 gap-y-1 xl:col-start-3">
                {views.map(view => (
                  <Link key={view} href={adminViews[view].href} className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-blue-800 hover:underline">
                    {adminViews[view].label} <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
