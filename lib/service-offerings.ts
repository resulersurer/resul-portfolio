import type { Service } from '@/types/admin'

export type ServiceInput = Pick<Service, 'title' | 'description' | 'price' | 'priceUnit' | 'icon' | 'isActive' | 'order'>

export const serviceOffers = [
  {
    title: 'Kurumsal Web Sitesi',
    aliases: ['Next.js İşletme Web Sitesi', 'İşletme Web Sitesi'],
    path: '/services/nextjs-isletme-web-sitesi',
    icon: 'Globe',
    description: 'Teklif toplamaya odaklanan mobil uyumlu bir kurumsal site. Başlangıç paketi 5 sayfa, iletişim formu ve temel arama motoru ayarlarını kapsar.',
    price: 24900,
  },
  {
    title: 'Yapay Zekâ ve İş Süreci Otomasyonu',
    aliases: ['AI Otomasyon Sistemleri', 'AI Otomasyon Sistemi'],
    path: '/services/ai-otomasyon',
    icon: 'Bot',
    description: 'Bir iş akışını otomatikleştirin. Pilot kapsamına süreç analizi, bir sistem bağlantısı, hata bildirimleri ve ekip teslimi dahildir.',
    price: 44900,
  },
  {
    title: 'Operasyon ve Yönetim Paneli',
    aliases: ['Admin Panel & Dashboard', 'Admin Panel / Dashboard', 'Admin Panel ve Dashboard Geliştirme'],
    path: '/services/admin-panel-dashboard',
    icon: 'LayoutDashboard',
    description: 'Sipariş, müşteri veya iç operasyonları tek yerden yönetin. Başlangıç paketi iki rol, bir takip ekranı ve temel raporlamayı kapsar.',
    price: 39900,
  },
  {
    title: 'Özel Yazılım ve SaaS Pilot Projesi',
    aliases: ['SaaS MVP Geliştirme'],
    path: '/services/saas-mvp-gelistirme',
    icon: 'Rocket',
    description: 'İş fikrinizi çalışan bir ilk sürümle doğrulayın. Pilot, bir temel kullanıcı akışı, giriş ekranı ve test ortamı kurulumunu kapsar.',
    price: 74900,
  },
  {
    title: 'Bulut Kurulumu ve Yayına Alma',
    aliases: ['Vercel Danışmanlık'],
    path: '/services/vercel-danismanlik',
    icon: 'Server',
    description: 'Bir uygulamanın yayın ortamını kurun. Alan adı bağlantısı, ortam ayarları, yayın akışı ve teslim dokümantasyonu dahildir.',
    price: 19900,
  },
  {
    title: 'Hazır Yazılım Kurulumu',
    aliases: ['Hazır SaaS Ürünleri', 'Ürün Özelleştirme & Kurulum'],
    path: '/services/hazir-saas-urunleri',
    icon: 'Settings',
    description: 'Katalogdan seçilen bir ürünü markanıza ve iş akışınıza uyarlayın. İlk kurulum, erişim ayarları ve ekip eğitimi dahildir.',
    price: 24900,
  },
]

export function findServiceOffer(title: string) {
  const normalized = title.trim().toLocaleLowerCase('tr-TR')
  return serviceOffers.find(offer => [offer.title, ...offer.aliases].some(name => name.toLocaleLowerCase('tr-TR') === normalized))
}

export function formatServicePrice(price: number, unit: string) {
  return `${price.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${unit && unit !== 'USDT' ? unit : 'TL'}`
}
