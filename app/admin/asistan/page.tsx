import type { Metadata } from 'next'
import AdminShell from '@/components/admin/AdminShell'
import VoiceAssistant from '@/components/admin/VoiceAssistant'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sesli Asistan | Ersürer Yazılım ve Teknoloji',
  robots: { index: false, follow: false },
}

export default function AdminAssistantPage() {
  return (
    <AdminShell activeView="assistant">
      <VoiceAssistant configured={Boolean(process.env.GEMINI_API_KEY?.trim())} />
    </AdminShell>
  )
}
