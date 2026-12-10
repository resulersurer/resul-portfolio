import { timingSafeEqual } from 'node:crypto'
import { parseDemoLead, saveDemoLead } from '@/lib/save-demo-lead'

export async function POST(request: Request) {
  const token = process.env.LEAD_API_TOKEN?.trim()
  const actual = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${token ?? ''}`)
  if (!token || token.length < 24 || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const lead = parseDemoLead(body?.args ?? body)
  if (!lead) return Response.json({ error: 'Invalid lead' }, { status: 400 })

  const key = request.headers.get('idempotency-key')
  if (key && key.length > 200) return Response.json({ error: 'Invalid idempotency key' }, { status: 400 })
  const callId = body?.call?.call_id
  const requestKey = key ? `api:${key}` :
    body?.args && typeof callId === 'string' && callId && callId.length <= 200 ? `retell:${callId}` : undefined

  try {
    const id = await saveDemoLead(lead, 'Entegrasyon', requestKey)
    return Response.json({ id, success: true }, { status: 201 })
  } catch {
    return Response.json({ error: 'Lead could not be saved' }, { status: 503 })
  }
}
