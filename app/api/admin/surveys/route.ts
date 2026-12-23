import { NextRequest, NextResponse } from 'next/server'
import type { SatisfactionSurvey } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { isAuthenticated } from '@/lib/auth'
import { invitationSubject, invitationText } from '@/lib/surveys'

export const dynamic = 'force-dynamic'

function invitation({ token, ...survey }: SatisfactionSurvey) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ersurer.com'
  return { ...survey, url: new URL(`/anket/${token}`, base).href }
}

export async function GET(request: NextRequest) {
  const error = await isAuthenticated(request)
  if (error) return error

  const surveys = await prisma.satisfactionSurvey.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({
    surveys: surveys.map(invitation),
    emailEnabled: Boolean(process.env.RESEND_API_KEY),
  }, { headers: { 'Cache-Control': 'private, no-store' } })
}

async function sendInvitation(survey: SatisfactionSurvey) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return survey
  try {
    const { url } = invitation(survey)
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(7000),
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'Ersürer Yazılım ve Teknoloji <anket@ersurer.com>',
        to: survey.customerEmail,
        subject: invitationSubject,
        text: invitationText(survey, url),
      }),
    })
    if (!response.ok) return survey
    return await prisma.satisfactionSurvey.update({ where: { id: survey.id }, data: { sentAt: new Date() } })
  } catch {
    // Keep the original invitation available for manual delivery.
    return survey
  }
}

export async function POST(request: NextRequest) {
  const error = await isAuthenticated(request)
  if (error) return error

  const body = await request.json().catch(() => null)
  const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : ''
  const customerEmail = typeof body?.customerEmail === 'string' ? body.customerEmail.trim() : ''
  const projectName = typeof body?.projectName === 'string' ? body.projectName.trim() : ''
  if (!customerName || customerName.length > 100 || !projectName || projectName.length > 150 ||
      /[\r\n]/.test(customerName + projectName) || customerEmail.length > 254 ||
      !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(customerEmail)) {
    return NextResponse.json({ error: 'Müşteri adını, e-posta adresini ve proje adını kontrol edin.' }, { status: 400 })
  }

  const survey = await prisma.satisfactionSurvey.create({ data: { customerName, customerEmail, projectName } })
  const created = invitation(await sendInvitation(survey))
  return NextResponse.json({ survey: created, url: created.url, emailSent: Boolean(created.sentAt) }, { status: 201 })
}
