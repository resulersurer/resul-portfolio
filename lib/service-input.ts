import type { ServiceInput } from '@/lib/service-offerings'

export function parseServiceInput(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null

  const body = value as Record<string, unknown>
  const data: Partial<ServiceInput> & { color?: string } = {}

  for (const field of ['title', 'description', 'priceUnit', 'icon', 'color'] as const) {
    if (!(field in body)) continue
    const raw = body[field]
    if (typeof raw !== 'string') return null
    const text = raw.trim()
    const limit = field === 'description' ? 2500 : 160
    if (text.length > limit || ((field === 'title' || field === 'description') && !text)) return null
    data[field] = field === 'priceUnit' && (!text || text === 'USDT') ? 'TL' : text
  }

  if ('price' in body) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0 || body.price > 1_000_000_000) return null
    data.price = body.price
  }
  if ('order' in body) {
    if (typeof body.order !== 'number' || !Number.isInteger(body.order) || Math.abs(body.order) > 2_147_483_647) return null
    data.order = body.order
  }
  if ('isActive' in body) {
    if (typeof body.isActive !== 'boolean') return null
    data.isActive = body.isActive
  }
  return data
}
