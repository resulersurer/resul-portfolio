import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import CompanyPage from '@/components/CompanyPage'
import Services from '@/components/Services'

const title = 'Hizmetler'
const description = 'Kurumsal web, özel yazılım, yönetim panelleri, bulut altyapısı ve yapay zekâ otomasyonu için hizmetlerimizi inceleyin.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/hizmetler' },
  openGraph: { title, description, url: '/hizmetler', type: 'website', locale: 'tr_TR' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return (
    <CompanyPage title="İşletmeler için teknoloji hizmetleri" description={description}>
      <Services />
      <PageDetails
        title="Projenin kapsamını nasıl belirliyoruz?"
        items={[
          { title: "İhtiyaçları ve öncelikleri çıkarıyoruz", description: "Mevcut iş akışını inceliyor, hangi süreçlerin ilk sürümde ele alınacağını beraber belirliyoruz." },
          { title: "Entegrasyonları değerlendiriyoruz", description: "Kullanılan CRM, ödeme, e-posta ve raporlama araçlarının yeni sistemle nasıl çalışacağını planlıyoruz." },
          { title: "Teslimat aşamalarını planlıyoruz", description: "Geliştirme, kullanıcı testi ve yayına geçiş adımlarını teklif kapsamında tanımlıyoruz." },
        ]}
        questions={[
          { question: "Mevcut yazılımımızla çalışabilir misiniz?", answer: "Önce sistemin API, veri aktarımı ve erişim seçeneklerini inceliyoruz. Entegrasyon kapsamı bu incelemenin sonucuna göre belirleniyor." },
          { question: "Teklif için hangi bilgiler gerekiyor?", answer: "Çözmek istediğiniz sorun, kullanıcı grupları, mevcut araçlar ve hedef teslim tarihi ilk değerlendirme için yeterli." },
        ]}
        action={{ label: "Projenizi anlatın", href: "/iletisim" }}
      />
    </CompanyPage>
  )
}
