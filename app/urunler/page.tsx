import type { Metadata } from 'next'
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
    </CompanyPage>
  )
}
