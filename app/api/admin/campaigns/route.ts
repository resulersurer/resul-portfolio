import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { campaignChannels, campaignStatuses } from '@/types/admin/campaign'

export async function GET(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(campaigns)
}

export async function POST(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => null)
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const { channel, budget } = body ?? {}

  if (!name || name.length > 120 || !campaignChannels.includes(channel) ||
      !Number.isInteger(budget) || budget < 0 || budget > 2_147_483_647) {
    return NextResponse.json({ error: 'Kampanya bilgilerini kontrol edin.' }, { status: 400 })
  }

  const campaign = await prisma.campaign.create({ data: { name, channel, budget } })
  return NextResponse.json(campaign, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => null)
  const { id, status } = body ?? {}
  if (typeof id !== 'string' || !id || typeof status !== 'string' ||
      !Object.prototype.hasOwnProperty.call(campaignStatuses, status)) {
    return NextResponse.json({ error: 'Geçersiz kampanya veya durum.' }, { status: 400 })
  }

  const result = await prisma.campaign.updateMany({ where: { id }, data: { status } })
  if (!result.count) {
    return NextResponse.json({ error: 'Kampanya bulunamadı.' }, { status: 404 })
  }
  return NextResponse.json({ id, status })
}
