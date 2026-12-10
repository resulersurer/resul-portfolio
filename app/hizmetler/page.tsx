import type { Metadata } from 'next'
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
    </CompanyPage>
  )
}
