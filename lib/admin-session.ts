const encoder = new TextEncoder()
export const adminSessionLifetime = 24 * 60 * 60

async function sessionKey(password: string) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`admin-session:${password}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export async function createAdminSession(password: string) {
  const expiresAt = String(Date.now() + adminSessionLifetime * 1000)
  const signature = await crypto.subtle.sign('HMAC', await sessionKey(password), encoder.encode(expiresAt))
  return `${expiresAt}.${btoa(String.fromCharCode(...new Uint8Array(signature)))}`
}

export async function hasAdminSession(session?: string) {
  const password = process.env.ADMIN_PASSWORD
  if (!password || !session) return false

  const [expiresAt, signature, extra] = session.split('.')
  if (extra !== undefined || !/^\d{13}$/.test(expiresAt) || !signature || Number(expiresAt) <= Date.now()) {
    return false
  }

  try {
    return await crypto.subtle.verify(
      'HMAC',
      await sessionKey(password),
      Uint8Array.from(atob(signature), char => char.charCodeAt(0)),
      encoder.encode(expiresAt)
    )
  } catch {
    return false
  }
}
