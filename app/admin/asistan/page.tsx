import type { Metadata } from 'next'
import { assistantName } from '@/lib/assistant-conversation'
import AdminShell from '@/components/admin/AdminShell'
import LiveAssistant from '@/components/admin/LiveAssistant'
import TextAssistant from '@/components/admin/TextAssistant'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: `${assistantName} · Sesli Asistan | Ersürer Yazılım ve Teknoloji`,
  robots: { index: false, follow: false },
}

export default function AdminAssistantPage() {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim())
  return (
    <AdminShell activeView="assistant">
      <div className="space-y-4">
        <LiveAssistant configured={configured} />
        <TextAssistant configured={configured} />
      </div>
    </AdminShell>
  )
}
