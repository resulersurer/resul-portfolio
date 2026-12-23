import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAuthenticated } from '@/lib/auth'

type Context = { params: { id: string } }

export async function PATCH(request: NextRequest, { params }: Context) {
  const error = await isAuthenticated(request)
  if (error) return error

  const body = await request.json().catch(() => null)
  if (typeof body?.isPublished !== 'boolean') {
    return NextResponse.json({ error: 'Geçersiz yayın durumu.' }, { status: 400 })
  }

  const result = await prisma.satisfactionSurvey.updateMany({
    where: {
      id: params.id,
      ...(body.isPublished && {
        allowPublish: true,
        completedAt: { not: null },
        rating: { not: null },
        comment: { not: '' },
      }),
    },
    data: { isPublished: body.isPublished },
  })
  if (!result.count) {
    return NextResponse.json({ error: 'Yalnızca müşterinin izin verdiği yanıtlar yayımlanabilir.' }, { status: 409 })
  }
  return NextResponse.json({ id: params.id, isPublished: body.isPublished })
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const error = await isAuthenticated(request)
  if (error) return error

  await prisma.satisfactionSurvey.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
