import { createHash } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { demoLeadType } from '@/lib/demo-leads'
import { sendTelegramLeadNotification } from '@/lib/notifications'

export function parseDemoLead(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const data = body as Record<string, unknown>
  const fields = ['name', 'company', 'email', 'phone', 'useCase', 'message'] as const
  if (fields.some(key => data[key] !== undefined && typeof data[key] !== 'string')) return null
  const [name, company, email, phone, useCase, message] = fields.map(key => String(data[key] ?? '').trim())
  const digits = phone.replace(/\D/g, '')
  if (name.length < 2 || name.length > 120 || company.length < 2 || company.length > 160 ||
      (!email && !phone) || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      phone.length > 30 || (phone && (!/^\+?[0-9 ()-]+$/.test(phone) || digits.length < 10 || digits.length > 15)) ||
      useCase.length > 120 || message.length > 2000) return null

  return { name, company, email, phone, useCase, message }
}

export async function saveDemoLead(lead: NonNullable<ReturnType<typeof parseDemoLead>>, source: 'Web formu' | 'Entegrasyon', key?: string) {
  const data = {
    name: lead.name,
    email: lead.email || null,
    phone: lead.phone || null,
    projectType: demoLeadType,
    subject: lead.useCase || demoLeadType,
    message: [`Şirket: ${lead.company}`, `Kaynak: ${source}`, lead.message].filter(Boolean).join('\n\n'),
  }
  const notificationSource = source === 'Web formu' ? 'Çözümler demo formu' : 'Lead entegrasyonu'
  const notification = { ...lead, subject: lead.useCase, projectType: demoLeadType }
  if (!key) {
    const { id } = await prisma.contactMessage.create({ data, select: { id: true } })
    await sendTelegramLeadNotification(notificationSource, { ...notification, id })
    return id
  }

  const id = createHash('sha256').update(`ersurer-demo:${key}`).digest('hex')
  const { count } = await prisma.contactMessage.createMany({ data: [{ ...data, id }], skipDuplicates: true })
  if (count > 0) await sendTelegramLeadNotification(notificationSource, { ...notification, id })
  return id
}
