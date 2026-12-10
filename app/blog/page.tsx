import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import BlogArchive from '@/components/BlogArchive'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { getAllBlogs } from '@/lib/mdx'

const title = 'Teknoloji Blogu | Ersürer Yazılım ve Teknoloji'
const description = 'Yazılım geliştirme, web ve bulut altyapısı, yapay zekâ ve işletme otomasyonu üzerine rehberler ve teknik yazılar.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/blog' },
  openGraph: {
    title,
    description,
    type: 'website',
    url: '/blog',
    siteName: 'Ersürer Yazılım ve Teknoloji',
    images: ['/images/logo2.png'],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/images/logo2.png'] },
}

function getCategory(slug: string) {
  if (slug.includes('ai-otomasyon')) return 'Yapay zekâ ve otomasyon'
  if (slug.includes('saas-mvp') || slug.includes('startup')) return 'SaaS ve ürün geliştirme'
  if (slug.includes('admin-panel') || slug.includes('operasyon-paneli')) return 'Yönetim ve operasyon'
  if (slug.includes('nextjs') || slug.includes('vercel')) return 'Web ve bulut'
  return 'Yazılım mimarisi'
}

export default function BlogIndex() {
  const posts = getAllBlogs().map(({ slug, title, description, date, readingTime }) => ({
    slug,
    title,
    description,
    date,
    readingTime: readingTime.replace(/^(\d+) min read$/, '$1 dk okuma'),
    category: getCategory(slug),
  }))

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-[#f8fafc] pt-[72px]">
        <header className="bg-[#0b1628] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h1 className="text-4xl font-semibold tracking-tight text-[#f8fafc] sm:text-6xl">Teknoloji Blogu</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#becce0] sm:text-lg">
              Yazılım yatırımlarını planlayan işletmeler ve sistem geliştiren ekipler için rehberler ve teknik yazılar.
            </p>
          </div>
        </header>
        <BlogArchive posts={posts} />
        <PageDetails
          title="Konuya göre başlangıç rehberleri"
          items={[
            { title: "Yeni bir yazılım ürünü planlıyorum", description: "İlk sürümün kapsamını belirleyin ve temel özellikleri önceliklendirin.", href: "/blog/saas-mvp-nedir-ilk-surumde-neler-olmali" },
            { title: "Operasyonumu otomatikleştirmek istiyorum", description: "Tekrarlanan işlerde yapay zekâ ve otomasyonun nerede kullanılabileceğini değerlendirin.", href: "/blog/ai-otomasyon-ile-hangi-isler-otomatiklesir" },
            { title: "Yönetim paneli kurmayı düşünüyorum", description: "Geliştirmeye başlamadan önce kullanıcıları, yetkileri ve takip edilecek verileri planlayın.", href: "/blog/admin-panel-gelistirmeden-once-bilmeniz-gerekenler" },
          ]}
        />
      </main>
      <Footer />
    </>
  )
}
