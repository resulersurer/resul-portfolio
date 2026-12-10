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
        title="İş akışlarına göre örnek uygulamalar"
        items={[
          { title: "Ajans ve profesyonel ekipler", description: "Müşteri onaylarını, görevleri ve proje durumunu tek yönetim panelinde takip edin.", href: "/sektorler/ajans-yonetim-paneli" },
          { title: "Restoran ve kafeler", description: "Menüyü ve fiyatları güncelleyin, müşterilerin mobil cihazdan menüye ulaşmasını sağlayın.", href: "/sektorler/restoran-qr-menu-sistemi" },
          { title: "Küçük işletmeler", description: "Hizmetlerinizi tanıtan, iletişim ve teklif taleplerini toplayan kurumsal bir site planlayın.", href: "/sektorler/kucuk-isletme-web-sitesi" },
        ]}
        action={{ label: "Sektörünüzü ve ihtiyacınızı paylaşın", href: "/iletisim" }}
      />
    </CompanyPage>
  )
}
