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
        title="Projelerde çalışma ilkelerimiz"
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
