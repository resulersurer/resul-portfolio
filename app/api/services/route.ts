import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })

    const normalizedServices = services.map((service) => ({
      ...service,
      priceUnit: service.priceUnit === 'USDT' ? 'TL' : service.priceUnit || 'TL',
    }))

    return NextResponse.json({ services: normalizedServices })
  } catch (error) {
    console.error('Error fetching public services:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}
