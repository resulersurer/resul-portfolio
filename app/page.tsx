import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import SectorSolutions from '@/components/SectorSolutions'
import Portfolio from '@/components/Portfolio'
import Navigation from '@/components/Navigation'
import About from '@/components/About'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import CustomerFeedback from '@/components/CustomerFeedback'

const brand = 'Ersürer Yazılım ve Teknoloji'
const title = `${brand} | Kurumsal Teknoloji Çözümleri`
const description = 'Her sektörden işletme için kurumsal web siteleri, özel yazılım, yönetim panelleri, bulut altyapısı ve yapay zekâ otomasyonu.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, siteName: brand, url: '/', locale: 'tr_TR', type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images: ['/images/logo2.png'] },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.ersurer.com/#organization',
      name: brand,
      url: 'https://www.ersurer.com',
      logo: 'https://www.ersurer.com/images/logo2.png',
    },
    {
      '@type': 'Person',
      '@id': 'https://www.ersurer.com/#person',
      name: 'Resul Ersürer',
      sameAs: ['https://github.com/resulersurer', 'https://linkedin.com/in/resulersurer'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://www.ersurer.com/#website',
      url: 'https://www.ersurer.com',
      name: brand,
      description,
      publisher: { '@id': 'https://www.ersurer.com/#organization' },
    },
  ],
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navigation />
      <main className="min-h-screen bg-[#f8fafc]">
        <Hero />
        <Services />
        <SectorSolutions />
        <Portfolio />
        <About />
        <CustomerFeedback />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
