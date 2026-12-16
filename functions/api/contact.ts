// Cloudflare Pages Function: POST /api/contact
// Sends the contact form via Resend (https://resend.com).
// Requires environment variables set in the Pages project settings:
//   RESEND_API_KEY - API key from Resend
//   CONTACT_EMAIL  - where submissions are delivered (defaults below)

interface Env {
  RESEND_API_KEY?: string
  CONTACT_EMAIL?: string
  CONTACT_FROM?: string
}

interface ContactPayload {
  name?: string
  email?: string
  subject?: string
  message?: string
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

// Origins allowed to submit the form (production + Pages previews)
const isAllowedOrigin = (origin: string | null, destination: string): boolean => {
  if (!origin) return false
  try {
    const host = new URL(origin).hostname
    return (
      host === 'nexcomedia.com' ||
      host.endsWith('.nexcomedia.com') ||
      (host.endsWith('.pages.dev') && new URL(destination).origin === origin) ||
      host === 'localhost' ||
      host === '127.0.0.1'
    )
  } catch {
    return false
  }
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context

  if (!isAllowedOrigin(request.headers.get('Origin'), request.url)) {
    return json({ error: 'Forbidden.' }, 403)
  }

  let payload: ContactPayload
  try {
    payload = await request.json()
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400)
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    ![payload.name, payload.email, payload.subject, payload.message].every(
      (value) => typeof value === 'string',
    )
  ) {
    return json({ error: 'All fields must be text.' }, 400)
  }

  const name = payload.name?.trim() ?? ''
  const email = payload.email?.trim() ?? ''
  const subject = payload.subject?.trim() ?? ''
  const message = payload.message?.trim() ?? ''

  if (!name || !email || !subject || !message) {
    return json({ error: 'All fields are required.' }, 400)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: 'Invalid email address.' }, 400)
  }
  if (/[\r\n]/.test(subject + name) || email.length > 254) {
    return json({ error: 'Invalid contact details.' }, 400)
  }
  if (message.length > 5000 || subject.length > 200 || name.length > 100) {
    return json({ error: 'Message too long.' }, 400)
  }

  if (!env.RESEND_API_KEY) {
    return json({ error: 'Contact form is not configured yet. Please email directly.' }, 503)
  }

  const to = env.CONTACT_EMAIL || 'anthon3869@gmail.com'
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM || 'Portfolio Contact <onboarding@resend.dev>',
      to: [to],
      reply_to: email,
      subject: `[nexcomedia.com] ${subject}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null)

  if (!res?.ok) {
    return json({ error: 'Failed to send message. Please email directly.' }, 502)
  }

  return json({ ok: true })
}
