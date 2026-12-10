import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import CompanyPage from '@/components/CompanyPage'
import SectorSolutions from '@/components/SectorSolutions'

const title = 'Sektörler'
const description = 'Üretimden turizme, perakendeden sağlığa farklı sektörlerde yazılımın hangi iş akışlarını desteklediğini inceleyin.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/sektorler' },
  openGraph: { title, description, url: '/sektorler', type: 'website', locale: 'tr_TR' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return (
    <CompanyPage title="Sektörünüze uygun yazılım" description={description}>
      <SectorSolutions />
<PageDetails
        title="Aynı teknoloji farklı sektörlerde hangi işi çözer?"
        introduction="Sektöre özel yazılım, işletmenizin günlük kararlarını destekleyen ekranlar ve iş kurallarıyla tasarlanır. Bir restoranda menünün güncel kalması, bir otelde rezervasyon değişikliklerinin ekibe ulaşması, bir ajansta ise müşteri onaylarının kayda girmesi öncelikli olabilir."
        scenario={{
          title: 'Rezervasyon değişikliği resepsiyondan operasyon ekibine nasıl ulaşır?',
          situation: 'Bir otelde erken giriş talepleri e-posta, telefon ve mesajlaşma uygulamalarından geliyor. Resepsiyon değişikliği kaydediyor ancak oda hazırlığı yapan ekip bilgiyi bazen vardiya değişiminde alıyor.',
          outcome: 'Ortak bir operasyon panelinde giriş tarihi değiştiğinde ilgili görev de güncellenebilir. Önceliği belirlemek için hangi bilginin kimden kime, hangi anda ulaşması gerektiğini birlikte çıkarırız.',
        }}
        items={[
          { title: "Ajans ve profesyonel ekipler", description: "Müşteri onaylarını, görevleri ve proje durumunu tek yönetim panelinde takip edin.", href: "/sektorler/ajans-yonetim-paneli", linkLabel: "Ajans panelini inceleyin" },
          { title: "Restoran ve kafeler", description: "Menüyü ve fiyatları güncelleyin, müşterilerin mobil cihazdan menüye ulaşmasını sağlayın.", href: "/sektorler/restoran-qr-menu-sistemi", linkLabel: "QR menü sistemini inceleyin" },
          { title: "Küçük işletmeler", description: "Hizmetlerinizi tanıtan, iletişim ve teklif taleplerini toplayan kurumsal bir site planlayın.", href: "/sektorler/kucuk-isletme-web-sitesi", linkLabel: "Kurumsal site çözümünü inceleyin" },
        ]}
        action={{ label: "Sektörünüzü ve ihtiyacınızı paylaşın", href: "/iletisim" }}
      />
    </CompanyPage>
  )
}
