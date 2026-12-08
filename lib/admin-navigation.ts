import { Bot, ClipboardList, LayoutDashboard, Mail, Megaphone, Package, Settings2, Wallet } from 'lucide-react'

export const adminViews = {
  overview: { label: 'Genel Bakış', href: '/admin', Icon: LayoutDashboard },
  campaigns: { label: 'Reklam ve Pazarlama', href: '/admin?view=campaigns', Icon: Megaphone },
  messages: { label: 'Gelen Talepler', href: '/admin?view=messages', Icon: Mail },
  leads: { label: 'Firma Takibi', href: '/admin/firmalar', Icon: ClipboardList },
  chats: { label: 'AI Sohbetleri', href: '/admin?view=chats', Icon: Bot },
  services: { label: 'Hizmet Yönetimi', href: '/admin?view=services', Icon: Settings2 },
  projects: { label: 'Ürünler ve Projeler', href: '/admin?view=projects', Icon: Package },
  payments: { label: 'Ödeme Bildirimleri', href: '/admin?view=payments', Icon: Wallet },
}

export type AdminView = keyof typeof adminViews
export type AdminTab = Exclude<AdminView, 'leads'>

export const adminGroups = [
  { label: 'Müşteri Kazanımı', views: ['campaigns'] },
  { label: 'Satış ve Takip', views: ['messages', 'leads', 'chats'] },
  { label: 'Hizmet ve Teslimat', views: ['services', 'projects'] },
  { label: 'Finans', views: ['payments'] },
] as const

export function getAdminTab(value: string | null): AdminTab {
  if (!value || value === 'leads' || !Object.prototype.hasOwnProperty.call(adminViews, value)) return 'overview'
  return value as AdminTab
}
