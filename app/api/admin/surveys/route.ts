import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAuthenticated } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const error = await isAuthenticated(request); if (error) return error
  return NextResponse.json({ surveys: await prisma.satisfactionSurvey.findMany({ orderBy: { createdAt: 'desc' } }) })
}

export async function POST(request: NextRequest) {
  const error = await isAuthenticated(request); if (error) return error
  const { customerName, customerEmail, projectName } = await request.json()
  if (!customerName || !customerEmail || !projectName) return NextResponse.json({ error: 'Müşteri, e-posta ve proje adı zorunludur.' }, { status: 400 })
  const survey = await prisma.satisfactionSurvey.create({ data: { customerName, customerEmail, projectName } })
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/anket/${survey.token}`
  let emailSent = false
  if (process.env.RESEND_API_KEY) {
    const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL || 'anket@ersurer.com', to: customerEmail, subject: 'Projeniz için kısa bir memnuniyet anketi', html: `<p>Merhaba ${customerName},</p><p>${projectName} projesi için görüşünüz bizim için değerli.</p><p><a href="${url}">Anketi doldurmak için tıklayın</a></p>` }) })
    emailSent = response.ok
    if (emailSent) await prisma.satisfactionSurvey.update({ where: { id: survey.id }, data: { sentAt: new Date() } })
  }
  return NextResponse.json({ survey, url, emailSent }, { status: 201 })
}
