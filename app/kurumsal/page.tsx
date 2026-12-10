import type { Metadata } from 'next'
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
    </CompanyPage>
  )
}
