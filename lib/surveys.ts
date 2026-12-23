export const commentLimit = 1000
export const surveyToken = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
export const pageSize = 3

export interface Review {
  id: string
  customerName: string
  projectName: string
  rating: number
  comment: string
  completedAt: string
}

export interface ReviewPage {
  surveys: Review[]
  total: number
  average: number | null
}

export interface Invitation {
  customerName: string
  projectName: string
  customerEmail: string
}

export interface AdminSurvey extends Invitation {
  id: string
  url: string
  createdAt: string
  sentAt: string | null
  completedAt: string | null
  rating: number | null
  comment: string | null
  allowPublish: boolean
  isPublished: boolean
}

export const invitationSubject = 'Projenizi değerlendirin | Ersürer Yazılım ve Teknoloji'

export function invitationText({ customerName, projectName }: Invitation, url: string) {
  return `Merhaba ${customerName},

${projectName} projesini birlikte tamamladık. Teslim sürecini ve aldığınız hizmeti değerlendirmenizi rica ederiz.

Size özel anket bağlantısı
${url}

Puanınızı ve yorumunuzu yalnızca izninizle yayımlıyoruz. Lütfen bu bağlantıyı başkalarıyla paylaşmayın.

Teşekkür ederiz.
Ersürer Yazılım ve Teknoloji`
}
