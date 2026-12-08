import type { ChatSession, Message, Payment, Project } from '@/types/admin'

interface StatCardsProps {
  activeTab: 'messages' | 'payments' | 'projects' | 'chats'
  messages: Message[]
  payments: Payment[]
  projects: Project[]
  chats: ChatSession[]
  unreadCount: number
  pendingPayments: number
  loading: boolean
}

const calendarDay = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'short' })

export default function StatCards({ activeTab, messages, payments, projects, chats, unreadCount, pendingPayments, loading }: StatCardsProps) {
  const today = calendarDay.format(new Date())
  const cards = {
    messages: [
      ['Toplam talep', messages.length],
      ['Okunmamış', unreadCount],
      ['Okunmuş', messages.length - unreadCount],
    ],
    payments: [
      ['Toplam bildirim', payments.length],
      ['Bekleyen', pendingPayments],
      ['Onaylanan', payments.filter(payment => payment.status === 'verified').length],
    ],
    projects: [
      ['Toplam proje', projects.length],
      ['Yayında', projects.filter(project => project.isActive).length],
      ['Taslak', projects.filter(project => !project.isActive).length],
    ],
    chats: [
      ['Toplam sohbet', chats.length],
      ['Bugün güncellenen', chats.filter(chat => {
        const updatedAt = new Date(chat.updatedAt)
        return !Number.isNaN(updatedAt.getTime()) && calendarDay.format(updatedAt) === today
      }).length],
    ],
  }[activeTab]

  return (
    <dl aria-label="Ekran özeti" aria-busy={loading} className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {cards.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm font-medium text-[#475569]">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums text-[#10203a]">{loading ? '—' : value}</dd>
        </div>
      ))}
    </dl>
  )
}
