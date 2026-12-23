import type { Metadata } from 'next'
import Link from 'next/link'
import { LockKeyhole, Mail } from 'lucide-react'
import CompanyPage from '@/components/CompanyPage'
import SurveyForm from '@/components/SurveyForm'
import { prisma } from '@/lib/prisma'
import { surveyToken } from '@/lib/surveys'

export const dynamic = 'force-dynamic'

const title = 'Müşteri memnuniyeti anketi'

export const metadata: Metadata = {
  title: { absolute: `${title} | Ersürer Yazılım ve Teknoloji` },
  description: 'Proje teslimi sonrası hizmet deneyiminizi değerlendirin.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  alternates: null,
}

export default async function SurveyPage({ params }: { params: { token: string } }) {
  const survey = surveyToken.test(params.token)
    ? await prisma.satisfactionSurvey.findUnique({
        where: { token: params.token },
        select: { projectName: true, completedAt: true },
      })
    : null

  if (!survey || survey.completedAt) {
    return (
      <CompanyPage
        title={survey ? 'Değerlendirmenizi aldık' : 'Anket bağlantısı geçersiz'}
        description={survey
          ? 'Bu anketi daha önce yanıtladınız. Zaman ayırdığınız için teşekkür ederiz.'
          : 'Lütfen e-postanızdaki bağlantıyı kontrol edin. Yeni bir bağlantı için bizimle iletişime geçebilirsiniz.'}
      >
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <Link href={survey ? '/' : '/iletisim'} className="font-semibold text-blue-800 hover:underline">
            {survey ? 'Ana sayfaya dön' : 'İletişime geçin'}
          </Link>
        </div>
      </CompanyPage>
    )
  }

  return (
    <CompanyPage title={title} description="Projenin teslim sürecini ve aldığınız hizmeti değerlendirmenizi rica ediyoruz.">
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <aside className="min-w-0 text-[#10203a]">
          <p className="text-sm font-semibold text-blue-800">Değerlendirdiğiniz proje</p>
          <h2 className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">{survey.projectName}</h2>
          <div className="mt-6 flex gap-3 border-t border-slate-200 pt-5 text-sm leading-6 text-[#475569]">
            <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
            <p>Bu bağlantı size özeldir ve tek yanıt kabul eder. Yayın izni vermediğiniz sürece yanıtınızı yalnızca ekibimiz görür.</p>
          </div>
          <Link href="/iletisim" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:underline">
            <Mail aria-hidden="true" className="h-4 w-4" /> Destek için bize ulaşın
          </Link>
        </aside>
        <SurveyForm token={params.token} />
      </div>
    </CompanyPage>
  )
}
