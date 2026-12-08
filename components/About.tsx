import { ClipboardList, Code2, Rocket } from 'lucide-react'

const steps = [
  { title: 'İhtiyaç analizi', description: 'İş akışınızı, hedeflerinizi ve mevcut araçlarınızı değerlendiriyoruz.', Icon: ClipboardList },
  { title: 'Tasarım ve geliştirme', description: 'Öncelikleri belirleyip çözümü aşamalı geliştiriyor ve geri bildiriminizle şekillendiriyoruz.', Icon: Code2 },
  { title: 'Yayına geçiş', description: 'Sistemi test ediyor, kurulumu tamamlıyor ve kullanım için gerekli bilgileri paylaşıyoruz.', Icon: Rocket },
]

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 border-y border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Ersürer Yazılım ve Teknoloji</h2>
          <p className="mt-4 max-w-xl leading-7 text-[#475569]">
            İşletmelerin müşterilerine çevrimiçi ulaşması, günlük operasyonlarını yönetmesi ve tekrar eden işleri otomatikleştirmesi için yazılım geliştiriyoruz. Projenin kapsamını mevcut sistemlerinize ve ihtiyaçlarınıza göre belirliyoruz.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Nasıl çalışıyoruz?</h3>
          <ol className="mt-5 grid gap-5">
            {steps.map(({ title, description, Icon }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                <div>
                  <h4 className="font-semibold">{title}</h4>
                  <p className="mt-1 text-sm leading-6 text-[#475569]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
