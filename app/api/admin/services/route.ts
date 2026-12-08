import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAuthenticated } from '@/lib/auth'
import { parseServiceInput } from '@/lib/service-input'

// GET /api/admin/services - Get all services (admin only)
export async function GET(request: NextRequest) {
  const authError = await isAuthenticated(request)
  if (authError) return authError

  try {
    const services = await prisma.service.findMany({
      orderBy: { order: 'asc' },
    })

    const normalizedServices = services.map((service) => ({
      ...service,
      priceUnit: service.priceUnit === 'USDT' ? 'TL' : service.priceUnit || 'TL',
    }))

    return NextResponse.json({ services: normalizedServices })
  } catch (error) {
    console.error('Error fetching services:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}

// POST /api/admin/services - Create new service
export async function POST(request: NextRequest) {
  const authError = await isAuthenticated(request)
  if (authError) return authError

  try {
    const data = parseServiceInput(await request.json().catch(() => null))
    if (!data?.title || !data.description) {
      return NextResponse.json({ error: 'Hizmet adı, kapsamı ve fiyat bilgilerini kontrol edin.' }, { status: 400 })
    }

    const service = await prisma.service.create({
      data: { ...data, title: data.title, description: data.description },
    })

    return NextResponse.json({ success: true, service }, { status: 201 })
  } catch (error) {
    console.error('Error creating service:', error)
    return NextResponse.json(
      { error: 'Hizmet oluşturulamadı.' },
      { status: 500 }
    )
  }
}
