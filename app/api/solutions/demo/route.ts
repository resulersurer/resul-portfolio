import { parseDemoLead, saveDemoLead } from '@/lib/save-demo-lead'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (typeof body?.website === 'string' && body.website.trim()) return Response.json({ success: true })
  const lead = parseDemoLead(body)
  if (!lead?.email) {
    return Response.json({ error: 'Adınızı, şirketinizi ve geçerli bir iş e-postasını girin.' }, { status: 400 })
  }

  try {
    await saveDemoLead(lead, 'Web formu')
    return Response.json({ success: true }, { status: 201 })
  } catch {
    return Response.json({ error: 'Talep kaydedilemedi. Tekrar deneyin.' }, { status: 503 })
  }
}
