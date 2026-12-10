import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import CompanyPage from '@/components/CompanyPage'
import About from '@/components/About'

const title = 'Kurumsal'
const description = 'İşletmelerin dijital ihtiyaçları için yazılım geliştiriyor, projeleri ihtiyaç analizinden yayına kadar yürütüyoruz.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/kurumsal' },
  openGraph: { title, description, url: '/kurumsal', type: 'website', locale: 'tr_TR' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return (
    <CompanyPage title="Ersürer Yazılım ve Teknoloji" description={description}>
      <About />
<PageDetails
        title="Bir yazılım projesinde nasıl çalışıyoruz?"
        introduction="Ersürer Yazılım ve Teknoloji, işletmeler için web siteleri, yönetim panelleri ve otomasyon çözümleri geliştirir. Görüşmelerde önce ekibin bugün işi nasıl yürüttüğünü dinleriz. Ardından ilk sürümün hangi sorunu çözeceğini ve teslimde bunu nasıl kontrol edeceğimizi belirleriz."
        scenario={{
          title: 'Yeni bir müşteri portalının ilk sürümü',
          situation: 'Bir hizmet şirketi müşterilerine belgelerini görebilecekleri, destek talebi açabilecekleri ve ödeme durumunu izleyebilecekleri bir portal sunmak istiyor. Görüşmede ekibin en çok zamanını durum güncellemesi için gelen e-postaların aldığı ortaya çıkıyor.',
          outcome: 'İlk sürümde müşterinin talep durumunu görmesi ve ekibin panelden güncelleme yapması ele alınabilir. Pilot kullanımda erişim yetkileri ve bildirim senaryoları kontrol edilir. Belge ve ödeme modülleri, ilk sürüm kullanıldıktan sonra yeniden önceliklendirilebilir.',
        }}
        items={[
          { title: "Kapsamı yazılı hale getiririz", description: "Proje hedeflerini, ilk sürümün kapsamını ve teslim ölçütlerini işe başlamadan netleştiririz." },
          { title: "Kararları iş akışına göre veririz", description: "Teknoloji ve entegrasyon seçimlerini ekibinizin kullanım şekli, mevcut altyapı ve bakım ihtiyaçlarına göre değerlendiririz." },
          { title: "Yayına geçişi planlarız", description: "Test senaryolarını ve kullanıcı erişimlerini netleştirir, teslimde kurulum ve kullanım bilgilerini paylaşırız." },
        ]}
        action={{ label: "Birlikte çalışmayı konuşalım", href: "/iletisim" }}
      />
    </CompanyPage>
  )
}
