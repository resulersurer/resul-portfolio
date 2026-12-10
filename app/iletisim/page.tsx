import type { Metadata } from 'next'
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
    </CompanyPage>
  )
}
