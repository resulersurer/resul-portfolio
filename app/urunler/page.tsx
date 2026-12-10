import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import CompanyPage from '@/components/CompanyPage'
import Portfolio from '@/components/Portfolio'

const title = 'Ürünler'
const description = 'Ürünlerin özelliklerini inceleyin, işletmenize uygun seçenek için kurulum ve özelleştirme teklifi alın.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/urunler' },
  openGraph: { title, description, url: '/urunler', type: 'website', locale: 'tr_TR' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return (
    <CompanyPage title="Kuruluma hazır yazılım ürünleri" description={description}>
      <Portfolio />
<PageDetails
        title="Hazır yazılımı işinizde nasıl kullanırsınız?"
        introduction="Hazır yazılım ürünü, müşteri takibi, randevu veya destek gibi belirli bir iş için geliştirilmiş temel bir sistemdir. Ürün seçerken ekibin günlük işini hangi özelliklerin karşılayacağına, hangi bağlantıların ve uyarlamaların kurulumda gerekeceğine bakın."
        scenario={{
          title: 'Teklif dosyalarından satış takibine',
          situation: 'Bir satış ekibi teklifleri ayrı dosyalarda tutuyor. Hafta sonunda yönetici hangi teklifin yanıt beklediğini öğrenmek için ekipteki herkese tek tek soruyor.',
          outcome: 'Hazır bir CRM ve teklif sistemiyle her fırsat, sorumlusu ve sonraki adımıyla birlikte tek yerde izlenebilir. Teklif isterken kaç kişinin sistemi kullanacağını, mevcut kayıtların nerede olduğunu ve kimlerin fiyatları görebileceğini belirtmek kurulum kapsamını netleştirir.',
        }}
        items={[
          { title: "İş akışınıza uygun ürünü seçin", description: "Temel özellikleri karşılaştırın ve ekibinizin günlük kullanımına uygun ürünü belirleyin." },
          { title: "Kurulum kapsamını netleştirin", description: "Kullanıcı rolleri, marka uyarlaması, veri aktarımı ve entegrasyon ihtiyaçlarını görüşelim." },
          { title: "Kullanıma geçişi planlayın", description: "İlk kullanıcıları, kabul senaryolarını ve yayına geçiş adımlarını proje kapsamına ekleyelim." },
        ]}
        questions={[
          { question: "Hazır ürün özelleştirilebilir mi?", answer: "Ürün ve ihtiyaç özelinde değerlendirilir. İş akışı değişiklikleri ve entegrasyonlar teklif kapsamına ayrıca alınabilir." },
          { question: "Ürün teklifi nasıl istenir?", answer: "İlgilendiğiniz ürünün kartındaki “Teklif alın” bağlantısını kullanın. Ürün seçimi iletişim formuna aktarılır." },
        ]}
      />
    </CompanyPage>
  )
}
