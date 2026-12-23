'use client'

import { useState } from 'react'
import { Check, Copy, Eye, EyeOff, Mail, Star } from 'lucide-react'
import { invitationSubject, invitationText } from '@/lib/surveys'
import type { AdminSurvey } from '@/lib/surveys'

const action = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#334155] hover:border-blue-300 disabled:opacity-50'
const date = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })

function InvitationActions({ survey }: { survey: AdminSurvey }) {
  const [copy, setCopy] = useState<'idle' | 'success' | 'manual'>('idle')
  const recipient = encodeURIComponent(survey.customerEmail).replace('%40', '@')
  const draft = `mailto:${recipient}?subject=${encodeURIComponent(invitationSubject)}&body=${encodeURIComponent(invitationText(survey, survey.url))}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(survey.url)
      setCopy('success')
    } catch {
      setCopy('manual')
    }
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <a href={draft} className={action}><Mail aria-hidden="true" className="h-4 w-4" /> E-posta hazırla</a>
      <button type="button" onClick={copyLink} className={action}>
        {copy === 'success'
          ? <><Check aria-hidden="true" className="h-4 w-4 text-emerald-700" /> Kopyalandı</>
          : <><Copy aria-hidden="true" className="h-4 w-4" /> Bağlantıyı kopyala</>}
      </button>
      {copy === 'manual' && (
        <label className="w-full text-sm">Bağlantıyı seçip kopyalayın
          <input readOnly onFocus={event => event.target.select()} value={survey.url} className="mt-1 w-full border p-2" />
        </label>
      )}
    </div>
  )
}

export default function SurveyRecord({ survey, onUpdate }: {
  survey: AdminSurvey
  onUpdate: (updated: AdminSurvey) => void
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const published = survey.isPublished && survey.allowPublish
  const status = !survey.completedAt ? 'Yanıt bekleniyor' : !survey.allowPublish ? 'Yayın izni yok' : published ? 'Yayında' : 'Yayından kaldırıldı'

  async function toggle() {
    setError('')
    setSaving(true)
    try {
      const response = await fetch(`/api/admin/surveys/${survey.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !published }),
      })
      if (!response.ok) throw new Error()
      onUpdate({ ...survey, isPublished: !published })
    } catch {
      setError('Yayın durumu değiştirilemedi. Listeyi yenileyip tekrar deneyin.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="min-w-0 break-words rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold">{survey.projectName}</h3>
          <p className="mt-1 text-sm text-[#475569]">{survey.customerName} · {survey.customerEmail}</p>
        </div>
        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${published
          ? 'bg-emerald-50 text-emerald-800' : survey.completedAt ? 'bg-slate-100 text-[#475569]' : 'bg-blue-50 text-blue-800'}`}>{status}</span>
      </div>
      {survey.completedAt && (
        <div className="mt-4 flex items-start gap-3">
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-800">
            <Star aria-hidden="true" className="h-4 w-4 fill-current" /> {survey.rating}/5
          </span>
          <p className="min-w-0 whitespace-pre-line text-sm leading-6 text-[#334155]">{survey.comment}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <p className="text-xs leading-5 text-[#475569]">
          {survey.completedAt ? 'Yanıtlandı' : survey.sentAt ? 'E-posta gönderildi' : 'Bağlantı oluşturuldu'} · {date.format(new Date(survey.completedAt || survey.sentAt || survey.createdAt))}
        </p>
        {!survey.completedAt && <InvitationActions survey={survey} />}
        {survey.completedAt && survey.allowPublish && (
          <button type="button" onClick={toggle} disabled={saving} className={action}>
            {published ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
            {saving ? 'Kaydediliyor…' : published ? 'Yayından kaldır' : 'Ana sayfada yayımla'}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </li>
  )
}
