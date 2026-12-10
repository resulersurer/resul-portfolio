import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import CompanyPage from '@/components/CompanyPage'
import Contact from '@/components/Contact'

const title = 'İletişim'
const description = 'Yeni bir yazılım projesi, ürün kurulumu veya mevcut sisteminizin geliştirilmesi için bize ulaşın.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/iletisim' },
  openGraph: { title, description, url: '/iletisim', type: 'website', locale: 'tr_TR' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return (
    <CompanyPage title="Projenizi konuşalım" description={description}>
      <Contact />
<PageDetails
        title="İlk görüşmeye hangi bilgilerle başlayabiliriz?"
        introduction="İletişim formunu yeni yazılım geliştirme, hazır ürün kurulumu veya mevcut sisteminizin iyileştirilmesi için kullanabilirsiniz. Günlük işten bir örnek, sürece dahil ekipler ve beklediğiniz değişim ilk değerlendirme için iyi bir başlangıç sağlar."
        scenario={{
          title: '“Bir yönetim paneli istiyoruz” talebini somutlaştırmak',
          situation: 'Bir operasyon sorumlusu farklı şubelerdeki siparişleri izlemek istiyor. Mesajında dört şubeden her gün ayrı tablo aldığını ve haftalık rapor için bu dosyaları birleştirdiğini anlatıyor.',
          outcome: 'Bu bilgiyle ilk görüşmede sipariş verisinin nerede tutulduğunu, şubelerin hangi kayıtları görmesi gerektiğini ve yöneticinin hangi rapora ihtiyaç duyduğunu konuşabiliriz. Bu ayrıntılar geliştirme ve entegrasyon teklifinin kapsamını belirlemeye yardım eder.',
        }}
        items={[
          { title: "İhtiyacı değerlendiriyoruz", description: "Paylaştığınız hedefi, kullandığınız araçları ve proje takvimini inceliyoruz." },
          { title: "Gerekirse ayrıntıları görüşüyoruz", description: "Kullanıcı sayısı, entegrasyonlar ve ilk sürüm öncelikleri için ek bilgi isteyebiliriz." },
          { title: "Kapsamı ve teklifi netleştiriyoruz", description: "İşin adımlarını, tahmini süreyi ve maliyeti değerlendirebilmeniz için teklif kapsamında ele alıyoruz." },
        ]}
        questions={[
          { question: "Bütçem henüz belli değil, formu gönderebilir miyim?", answer: "Evet. İhtiyacınızı ve önceliklerinizi paylaşabilirsiniz." },
          { question: "Demo ile proje teklifi arasındaki fark nedir?", answer: "Çağrı merkezi demosunda sesli asistanın örnek bir senaryosunu değerlendiririz. Proje teklifi kurulum veya geliştirme kapsamına göre hazırlanır." },
        ]}
        action={{ label: "Çağrı merkezi demosu isteyin", href: "/cozumler#demo" }}
      />
    </CompanyPage>
  )
}
