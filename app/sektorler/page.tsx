import type { Metadata } from 'next'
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
    </CompanyPage>
  )
}
