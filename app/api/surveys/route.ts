import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { commentLimit, pageSize, surveyToken } from '@/lib/surveys'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const page = Number(request.nextUrl.searchParams.get('page') ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > 1000000) {
    return NextResponse.json({ error: 'Geçersiz sayfa.' }, { status: 400 })
  }

  const where = {
    allowPublish: true,
    isPublished: true,
    completedAt: { not: null },
    rating: { not: null },
    comment: { not: '' },
  }
  const [surveys, summary] = await prisma.$transaction([
    prisma.satisfactionSurvey.findMany({
      where,
      select: { id: true, customerName: true, projectName: true, rating: true, comment: true, completedAt: true },
      orderBy: [{ completedAt: 'desc' }, { id: 'desc' }],
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.satisfactionSurvey.aggregate({ where, _count: true, _avg: { rating: true } }),
  ])
  return NextResponse.json({ surveys, total: summary._count, average: summary._avg.rating },
    { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const { token, rating, allowPublish } = body ?? {}
  const comment = typeof body?.comment === 'string' ? body.comment.trim() : ''
  if (typeof token !== 'string' || !surveyToken.test(token)) {
    return NextResponse.json({ error: 'Anket bağlantısı geçersiz.' }, { status: 400 })
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment ||
      comment.length > commentLimit || typeof allowPublish !== 'boolean') {
    return NextResponse.json({ error: 'Puanınızı ve yorumunuzu kontrol edin.' }, { status: 400 })
  }

  const result = await prisma.satisfactionSurvey.updateMany({
    where: { token, completedAt: null },
    data: { rating, comment, allowPublish, isPublished: allowPublish, completedAt: new Date() },
  })
  if (!result.count) {
    return NextResponse.json({ error: 'Bu anket daha önce yanıtlanmış veya bağlantı geçersiz.' }, { status: 409 })
  }
  return NextResponse.json({ ok: true })
}
