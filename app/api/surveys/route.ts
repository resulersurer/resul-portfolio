import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const surveys = await prisma.satisfactionSurvey.findMany({ where: { isPublished: true, rating: { not: null }, comment: { not: null } }, orderBy: { completedAt: 'desc' }, take: 12 })
  return NextResponse.json({ surveys })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const survey = await prisma.satisfactionSurvey.findUnique({ where: { token: body.token } })
  if (!survey) return NextResponse.json({ error: 'Anket bağlantısı geçersiz.' }, { status: 404 })
  const rating = Number(body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: '1-5 arası puan seçin.' }, { status: 400 })
  const updated = await prisma.satisfactionSurvey.update({ where: { id: survey.id }, data: { rating, comment: String(body.comment || '').slice(0, 1000), allowPublish: Boolean(body.allowPublish), completedAt: new Date(), isPublished: Boolean(body.allowPublish) } })
  return NextResponse.json({ survey: updated })
}
