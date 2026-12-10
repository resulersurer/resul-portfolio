type ContactNotification = {
  name: string
  email?: string | null
  phone: string
  projectType?: string | null
  budget?: string | null
  timeline?: string | null
  message: string
}

export async function sendTelegramLeadNotification(source: string, topic?: string | null) {
  if (process.env.NOTIFICATION_CHANNEL !== 'telegram') return

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chatId) return

  const inbox = source === 'İletişim formu' ? '/admin?view=messages' : '/admin?view=messages&filter=demo'
  const text = [
    'Yeni müşteri talebi',
    `Kaynak: ${source}`,
    topic ? `Hizmet: ${topic.replace(/\s+/g, ' ').trim().slice(0, 120)}` : '',
    `https://www.ersurer.com${inbox}`,
  ].filter(Boolean).join('\n')

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(4000),
    })

    if (!response.ok) console.error('Telegram bildirimi gönderilemedi. HTTP', response.status)
  } catch {
    console.error('Telegram bildirim servisine ulaşılamadı.')
  }
}

const hasWhatsAppConfig = () =>
  Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.NOTIFICATION_PHONE
  )

const hasTwilioConfig = () =>
  Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER &&
      process.env.NOTIFICATION_PHONE
  )

const formatContactMessage = (contact: ContactNotification) => {
  const rows = [
    'Yeni iletisim formu',
    `Ad: ${contact.name}`,
    contact.email ? `E-posta: ${contact.email}` : null,
    `Telefon: ${contact.phone}`,
    contact.projectType ? `Proje tipi: ${contact.projectType}` : null,
    contact.budget ? `Butce: ${contact.budget}` : null,
    contact.timeline ? `Zaman: ${contact.timeline}` : null,
    '',
    contact.message,
  ]

  return rows.filter((row) => row !== null).join('\n')
}

const sendWhatsAppMessage = async (text: string) => {
  if (!hasWhatsAppConfig()) return

  const response = await fetch(
    `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: process.env.NOTIFICATION_PHONE,
        type: 'text',
        text: {
          preview_url: false,
          body: text,
        },
      }),
    }
  )

  if (!response.ok) {
    throw new Error(`WhatsApp bildirimi gonderilemedi: ${response.status}`)
  }
}

const sendSmsMessage = async (text: string) => {
  if (!hasTwilioConfig()) return

  const body = new URLSearchParams({
    From: process.env.TWILIO_FROM_NUMBER as string,
    To: process.env.NOTIFICATION_PHONE as string,
    Body: text,
  })

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
        ).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    }
  )

  if (!response.ok) {
    throw new Error(`SMS bildirimi gonderilemedi: ${response.status}`)
  }
}

export const sendContactNotification = async (contact: ContactNotification) => {
  if (process.env.NOTIFICATION_CHANNEL === 'telegram') {
    await sendTelegramLeadNotification('İletişim formu', contact.projectType)
    return
  }

  const text = formatContactMessage(contact)

  try {
    if (process.env.NOTIFICATION_CHANNEL === 'sms') {
      await sendSmsMessage(text)
      return
    }

    await sendWhatsAppMessage(text)
  } catch (error) {
    console.error('Telefon bildirimi gonderilemedi:', error)
  }
}
