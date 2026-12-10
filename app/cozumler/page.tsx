import type { Metadata } from 'next'
import PageDetails from '@/components/PageDetails'
import Image from 'next/image'
import { CalendarDays, PhoneIncoming, Workflow } from 'lucide-react'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import SolutionDemoForm from '@/components/SolutionDemoForm'
import { demoSolutions } from '@/lib/demo-leads'

export const metadata: Metadata = {
  title: 'Çözümler · Yapay Zekâ Çağrı Merkezi',
  description: 'Sesli yapay zekâ ile çağrı karşılama, randevu ve müşteri destek otomasyonu. İşletmenize özel demo talep edin.',
  alternates: { canonical: '/cozumler' },
}

const icons = [PhoneIncoming, CalendarDays, Workflow]

export default function SolutionsPage() {
  return (
    <>
      <Navigation />
      <main>
        <section className="bg-[#0b1628] pb-12 pt-28 text-[#f8fafc] sm:pb-16 sm:pt-32">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Yapay zekâ destekli çağrı merkezi</h1>
              <p className="mt-4 max-w-lg leading-7 text-[#becce0]">İşletmenize özel sesli asistanla çağrıları karşılayın, randevu taleplerini alın ve gerektiğinde görüşmeyi ekibinize aktarın.</p>
              <div className="relative mt-6 aspect-[3/2] max-w-md overflow-hidden rounded-xl border border-[#34445d]">
                <Image src="/images/products/ai-voice.webp" alt="" fill sizes="(max-width: 500px) 90vw, 448px" priority className="object-cover" />
              </div>
            </div>
            <SolutionDemoForm />
          </div>
        </section>
        <section className="bg-[#f8fafc] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="mb-6 text-3xl font-semibold tracking-tight text-[#10203a]">Çağrı merkezi çözümleri</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {demoSolutions.map(({title, description}, index) => {
                const Icon = icons[index]
                return <article key={title} className="rounded-xl border border-slate-200 bg-white p-5"><Icon aria-hidden="true" className="mb-3 h-5 w-5 text-blue-800" /><h3 className="font-semibold text-[#10203a]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#475569]">{description}</p></article>
              })}
            </div>
          </div>
        </section>
<PageDetails
          title="Sesli yapay zekâ çağrı merkezinde nasıl çalışır?"
          introduction="Sesli asistan, telefonda söylenen talebi anlayıp işletmenizin tanımladığı kurallara göre yanıt veren bir sistemdir. Sık sorulan soruları karşılayabilir, randevu isteğini kaydedebilir veya ekip müdahalesi gereken görüşmeyi aktarabilir. Hangi adımların otomatik yürütüleceği çağrı senaryosuna ve kullanılan sistemlere bağlıdır."
          scenario={{
            title: 'Mesai dışında gelen teknik servis araması',
            situation: 'Bir müşteri akşam saatlerinde ekipman arızasını bildirmek için arıyor. Asistan işletmeyi tanıtıyor, arıza konusunu ve geri dönüş için gerekli bilgileri alıyor.',
            outcome: 'Tanımlı bir acil durum kuralı varsa aramayı nöbetçi ekibe aktarabiliyor. Diğer talepler geri arama listesine alınabiliyor. Demo görüşmesinde bu akışı örnek bir aramayla deneyebilir, hangi bilgilerin alınacağını ve ekibin hangi noktada devreye gireceğini belirleyebilirsiniz.',
          }}
          items={[
            { title: "Aramayı karşılayın", description: "Asistan işletmenizi tanıtır ve arayan kişinin randevu, bilgi veya destek talebini belirler." },
            { title: "Talebi işleyin", description: "Tanımladığınız senaryoya göre soruyu yanıtlar veya ekibin dönüş yapabilmesi için talebi kaydeder." },
            { title: "Gerektiğinde ekibe aktarın", description: "Belirlenen konularda görüşmeyi ilgili ekibe yönlendirir veya geri arama talebi alır." },
          ]}
          questions={[
            { question: "Demo görüşmesinde neyi değerlendirebiliriz?", answer: "İşletmenizden örnek bir çağrı üzerinden karşılama, bilgi toplama ve insana aktarım adımlarını değerlendirebiliriz." },
            { question: "Mevcut takvim veya CRM ile çalışır mı?", answer: "Entegrasyon imkânı kullandığınız sistemin API ve erişim seçeneklerine göre değerlendirilir." },
          ]}
          action={{ label: "Demo talep edin", href: "#demo" }}
        />
      </main>
      <Footer />
    </>
  )
}
