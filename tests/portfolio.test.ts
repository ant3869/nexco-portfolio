import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { projects, findProjects, byId } from '../src/data/projects.ts'
import { sample, windowSeconds } from '../src/visual/geometry.ts'
import { onRequestPost } from '../functions/api/contact.ts'
import { onRequestGet } from '../functions/api/reddit.ts'

test('catalog IDs, media, links and internal project boundaries', () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, 16)
  assert.equal(projects.filter((p) => p.internal).length, 3)
  for (const p of projects) {
    assert.ok(p.description && p.tech.length)
    if (p.image) assert.ok(existsSync(`public${p.image}`), p.image)
    if (p.internal) assert.ok(!p.repoUrl && !p.demoUrl)
    for (const url of [p.repoUrl, p.demoUrl]) if (url) assert.equal(new URL(url).protocol, 'https:')
  }
  for (const id of ['mission-control', 'auraclean', 'llm-finetune-platform', 'pke-meter']) {
    const p = byId(id)
    assert.ok(p.image && p.repoUrl)
  }
})

test('search combines case-insensitive words with technology and category', () => {
  assert.equal(findProjects('  ', 'All').length, projects.length)
  assert.deepEqual(findProjects('  qlora LOCAL ', 'AI systems'), [byId('llm-finetune-platform')])
  assert.equal(findProjects('qlora', 'Hardware').length, 0)
  assert.equal(findProjects('impossible-query', 'All').length, 0)
})

test('the waveform frequency matches its time scale and stays inside the display', () => {
  for (const frequency of [100, 440, 950]) {
    const quarterCycle = 1 / (4 * windowSeconds * frequency)
    assert.equal(sample(0.5, frequency, 0, 0), 0)
    assert.ok(sample(0.5 + quarterCycle, frequency, 0, 0) > 0)
    assert.ok(Math.abs(sample(0.5 + quarterCycle * 2, frequency, 0, 0)) < 1e-10)
    for (let x = 0; x <= 1; x += 0.01)
      for (const offset of [0, 0.5, 1]) assert.ok(Math.abs(sample(x, frequency, 1, offset)) <= 1)
  }
})

const payload = {
  name: 'Alex',
  email: 'alex@example.com',
  subject: 'Project inquiry',
  message: 'Review the current build.',
}
const send = (body: unknown, env = {}, origin = 'https://nexcomedia.com') =>
  onRequestPost({
    request: new Request('https://nexcomedia.com/api/contact', {
      method: 'POST',
      headers: { Origin: origin },
      body: JSON.stringify(body),
    }),
    env,
  })

test('contact rejects invalid requests and reports missing configuration', async () => {
  assert.equal((await send(payload, {}, 'https://other.pages.dev')).status, 403)
  for (const body of [
    null,
    {},
    { ...payload, email: 'bad' },
    { ...payload, name: 23 },
    { ...payload, message: ' ' },
    { ...payload, subject: 'new\nheader' },
    { ...payload, message: 'a'.repeat(5001) },
  ]) {
    assert.equal((await send(body)).status, 400)
  }
  assert.equal((await send(payload)).status, 503)
})

test('contact forwards reply details, confirms success and handles provider outages', async (t) => {
  const env = { RESEND_API_KEY: 'local-test', CONTACT_EMAIL: 'inbox@example.com' }
  const stub = t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const message = JSON.parse(String(options.body))
    assert.equal(message.reply_to, payload.email)
    assert.deepEqual(message.to, [env.CONTACT_EMAIL])
    assert.ok(message.text.includes(payload.message))
    return Response.json({ id: 'test' })
  })
  assert.deepEqual(await (await send(payload, env)).json(), { ok: true })
  stub.mock.mockImplementation(async () => new Response('', { status: 403 }))
  assert.equal((await send(payload, env)).status, 502)
  stub.mock.mockImplementation(async () => {
    throw new Error('offline')
  })
  assert.equal((await send(payload, env)).status, 502)
})

test('Reddit proxy rejects unlisted feeds before accessing the edge cache', async () => {
  for (const feed of ['invalid', 'constructor', '__proto__']) {
    const request = new Request(`https://nexcomedia.com/api/reddit?feed=${feed}`)
    assert.equal((await onRequestGet({ request, env: {}, waitUntil: () => {} })).status, 400)
  }
})
