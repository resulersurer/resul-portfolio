import { assistantName } from '@/lib/assistant-conversation'
import { Bot, ClipboardList, LayoutDashboard, Mail, Megaphone, MessageSquareText, Mic, Package, Settings2, Wallet } from 'lucide-react'

export const adminViews = {
  overview: { label: 'Genel Bakış', href: '/admin', Icon: LayoutDashboard },
  assistant: { label: `${assistantName} · Sesli Asistan`, href: '/admin/asistan', Icon: Mic },
  campaigns: { label: 'Reklam ve Pazarlama', href: '/admin?view=campaigns', Icon: Megaphone },
  messages: { label: 'Gelen Talepler', href: '/admin?view=messages', Icon: Mail },
  leads: { label: 'Firma Takibi', href: '/admin/firmalar', Icon: ClipboardList },
  chats: { label: 'AI Sohbetleri', href: '/admin?view=chats', Icon: Bot },
  services: { label: 'Hizmet Yönetimi', href: '/admin?view=services', Icon: Settings2 },
  projects: { label: 'Ürünler ve Projeler', href: '/admin?view=projects', Icon: Package },
  surveys: { label: 'Müşteri Anketleri', href: '/admin/anketler', Icon: MessageSquareText },
  payments: { label: 'Ödeme Bildirimleri', href: '/admin?view=payments', Icon: Wallet },
}

export type AdminView = keyof typeof adminViews
export type AdminTab = Exclude<AdminView, 'leads' | 'assistant' | 'surveys'>

export const adminGroups = [
  { label: 'Müşteri Kazanımı', views: ['campaigns'] },
  { label: 'Satış ve Takip', views: ['messages', 'leads', 'chats'] },
  { label: 'Hizmet ve Teslimat', views: ['services', 'projects', 'surveys'] },
  { label: 'Finans', views: ['payments'] },
  { label: 'Yönetim Araçları', views: ['assistant'] },
] as const

export function getAdminTab(value: string | null): AdminTab {
  if (!value || value === 'leads' || value === 'assistant' || value === 'surveys' || !Object.prototype.hasOwnProperty.call(adminViews, value)) return 'overview'
  return value as AdminTab
}
