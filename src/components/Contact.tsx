import { useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react'

const address = 'anthon3869@gmail.com'

export default function Contact() {
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent' | 'error'>('ready')
  const [copied, setCopied] = useState('')
  const [draft, setDraft] = useState('')
  const email = useRef<HTMLAnchorElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied('Copied')
    } catch {
      if (email.current) window.getSelection()?.selectAllChildren(email.current)
      setCopied('Address selected. Copy it from the link.')
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form)) as Record<string, string>
    const body = `${payload.message}\n\n${payload.name} <${payload.email}>`
    const link = `mailto:${address}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(body)}`
    if (location.protocol === 'file:') {
      location.href = link
      return
    }
    setDraft(link)
    setStatus('sending')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Submission failed')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      clearTimeout(timeout)
    }
  }

  return (
    <section
      className="shell contact grid-sheen"
      id="contact"
      aria-labelledby="contact-title"
      data-reveal
    >
      <div>
        <h2 id="contact-title">Get in touch</h2>
        <p>Have a project in mind or a question about a build?</p>
        <div className="flex gap-3 items-center">
          <a href={`mailto:${address}`} className="line-link font-mono" ref={email}>
            {address}
          </a>
          <button
            type="button"
            className="icon border border-white/15"
            onClick={copy}
            aria-label="Copy email address"
          >
            {copied === 'Copied' ? <Check size={18} className="text-neon" /> : <Copy size={17} />}
          </button>
        </div>
        <div role="status" className="mt-2 min-h-5 text-xs text-muted">
          {copied}
        </div>
      </div>
      <div className="panel">
        <div className="terminal">
          <Terminal className="text-neon" size={21} />
          contact.ts
        </div>
        <form
          onSubmit={send}
          onChange={() => {
            if (status !== 'sending') setStatus('ready')
          }}
        >
          <fieldset disabled={status === 'sending'} className="grid sm:grid-cols-2 gap-5">
            <label>
              Name
              <input
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
                maxLength={100}
                pattern=".*\S.*"
              />
            </label>
            <label>
              Email
              <input
                name="email"
                autoComplete="email"
                type="email"
                placeholder="Your email"
                required
                maxLength={254}
                pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
              />
            </label>
            <label className="sm:col-span-2">
              Subject
              <input
                name="subject"
                placeholder="Project, inquiry, or build"
                required
                maxLength={200}
                pattern=".*\S.*"
              />
            </label>
            <label className="sm:col-span-2">
              Message
              <textarea
                required
                rows={5}
                name="message"
                maxLength={5000}
                placeholder="Write your message here…"
                onInput={(e) =>
                  e.currentTarget.setCustomValidity(
                    e.currentTarget.value.trim() ? '' : 'Please enter a message.',
                  )
                }
              />
            </label>
          </fieldset>
          <button
            type="submit"
            className="btn primary mt-6"
            disabled={status === 'sending'}
            data-magnet
          >
            {location.protocol === 'file:'
              ? 'Open in email'
              : status === 'sending'
                ? 'Sending…'
                : 'Send message'}{' '}
            <ArrowUpRight size={17} />
          </button>
          <div role="status">
            {status === 'sent' && (
              <p className="text-neon mt-4">Message sent. Thanks for reaching out.</p>
            )}
            {status === 'error' && (
              <p className="mt-4">
                Delivery couldn’t be confirmed. Your draft is still here.{' '}
                <a className="text-neon underline" href={draft}>
                  Open in email
                </a>
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
