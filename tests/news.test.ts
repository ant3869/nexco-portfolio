import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isHeadline, onRequestGet } from '../functions/api/news.ts'

test('the public ticker excludes forum prompts and explicit headlines', () => {
  for (const title of [
    'Show HN: My app',
    '  ask HN: Advice',
    'Everything is shit now',
    'NSFW video',
    'ＳＨＩＴ',
  ]) {
    assert.equal(isHeadline(title), false)
  }
  assert.ok(isHeadline('New tools show how microcontrollers process sound'))
})

test('the original public résumé is a PDF', () => {
  const file = readFileSync('public/docs/Anthony_Clark_Resume.pdf')
  assert.equal(file.subarray(0, 5).toString(), '%PDF-')
  assert.ok(file.subarray(-1024).includes('%%EOF'))
})

test('tech feeds retain fresh, safe, unique items through a partial outage and cache the aggregate', async (t) => {
  const cached = new Map<string, Response>()
  const pending: Promise<unknown>[] = []
  const cache = {
    match: async (r: Request) => cached.get(r.url)?.clone(),
    put: async (r: Request, res: Response) => {
      cached.set(r.url, res)
    },
  }
  const ctx = {
    request: new Request('https://nexcomedia.com/api/news'),
    env: {},
    waitUntil: (p: Promise<unknown>) => pending.push(p),
  }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'caches')
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: { default: cache } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'caches', original)
    else Reflect.deleteProperty(globalThis, 'caches')
  })
  const ago = (seconds: number) => new Date(Date.now() - seconds * 1000).toISOString()
  const stub = t.mock.method(globalThis, 'fetch', async (url: string) => {
    switch (new URL(url).hostname) {
      case 'hn.algolia.com':
        return Response.json({
          hits: [{ title: 'Board design', objectID: '123', created_at: ago(60) }],
        })
      case 'www.reddit.com':
        return Response.json({
          data: {
            children: [
              {
                data: {
                  title: 'Private',
                  over_18: true,
                  permalink: '/r/technology/no',
                  created_utc: Date.now() / 1000,
                },
              },
              {
                data: {
                  title: 'Discussion',
                  permalink: '/r/technology/threads',
                  created_utc: Date.now() / 1000 - 140,
                },
              },
            ],
          },
        })
      case 'api.rss2json.com':
        return Response.json({
          items: [
            {
              title: 'Laptops',
              link: 'https://www.theverge.com/tech',
              pubDate: ago(120).slice(0, 19).replace('T', ' '),
            },
          ],
        })
      case 'dev.to':
        return Response.json([
          { title: ' board   DESIGN ', url: 'https://dev.to/duplicate', published_at: ago(600) },
          { title: 'Old', url: 'https://dev.to/old', published_at: ago(10 * 86400) },
          { title: 'Bad', url: 'javascript:void(0)', published_at: ago(61) },
          { title: 'Undated', url: 'https://dev.to/undated' },
          { title: 'Tutorial', url: 'https://dev.to/new', published_at: ago(5) },
        ])
      default:
        throw new Error('feed offline')
    }
  })
  const result = await onRequestGet(ctx)
  assert.equal(result.status, 200)
  const { stories } = await result.json()
  assert.deepEqual(
    stories.map((s: { title: string }) => s.title),
    ['Tutorial', 'Board design', 'Laptops', 'Discussion'],
  )
  assert.equal(stories[1].url, 'https://news.ycombinator.com/item?id=123')
  await Promise.all(pending)
  const hit = await onRequestGet(ctx)
  assert.deepEqual((await hit.json()).stories, stories)
  assert.equal(stub.mock.callCount(), 5)
  cached.clear()
  stub.mock.mockImplementation(async () => new Response(null, { status: 503 }))
  const failure = await onRequestGet(ctx)
  assert.equal(failure.status, 503)
  assert.deepEqual((await failure.json()).stories, [])
  assert.equal(cached.size, 0)
})
