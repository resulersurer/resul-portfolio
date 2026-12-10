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
        title="İşinizdeki darboğazı doğru yazılımla çözün"
        introduction="Kurumsal web sitesi müşterinin sizi bulmasına ve teklif istemesine yardımcı olur. Özel yazılım, ekibinizin o talepleri yönetmesini sağlar. Otomasyon ise ekiplerin her gün tekrarladığı adımları devralabilir. Hangi hizmetle başlayacağımızı en çok zaman veya satış fırsatı kaybettiğiniz noktaya göre belirleriz."
        scenario={{
          title: 'E-postada bekleyen teklif talepleri',
          situation: 'Bir teknik servis şirketinde web sitesinden gelen talepler ortak posta kutusuna düşüyor. Müşteri aynı bilgileri telefonda yeniden veriyor, ekip ise hangi talebe kimin döneceğini e-posta zincirinden anlamaya çalışıyor.',
          outcome: 'Başvuru formu bir yönetim paneline bağlandığında talep doğrudan sorumlu ekibe atanabilir. Yönetici hangi tekliflerin beklediğini görebilir. Yatırımın etkisi ilk dönüş süresi ve açık talepler üzerinden izlenebilir.',
        }}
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
