import { onRequestGet as reddit } from './reddit.ts'

type Context = Parameters<typeof reddit>[0]
export interface Story {
  source: string
  title: string
  url: string
  time: number
}
type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object'
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

const forumPrompt = /^(?:ask|show|launch|tell|thank|poll)\s+hn\b/i
const explicit =
  /\b(?:(?:bull|horse|bat)?shit(?:ty|s|ting)?|(?:mother)?fuck(?:ing|ed|er|ers|s)?|assholes?|nsfw|porn(?:ography)?)\b/i

export function isHeadline(title: string) {
  const text = title.normalize('NFKC').trim()
  return text.length > 0 && text.length <= 250 && !forumPrompt.test(text) && !explicit.test(text)
}

function collect(
  source: string,
  articles: Row[],
  link: (a: Row) => unknown,
  date: (a: Row) => unknown,
): Story[] {
  return articles
    .flatMap((article) => {
      const url = link(article)
      const raw = date(article)
      const time = typeof raw === 'number' ? raw * 1000 : Date.parse(String(raw))
      if (typeof article.title !== 'string' || typeof url !== 'string' || !URL.canParse(url))
        return []
      const target = new URL(url)
      if (target.protocol !== 'https:' || target.username || target.password) return []
      const title = article.title.replace(/\s+/g, ' ').trim()
      if (
        !isHeadline(title) ||
        !Number.isFinite(time) ||
        time > Date.now() ||
        time < Date.now() - 7 * 86400000
      )
        return []
      return [{ source, title, url: target.href, time }]
    })
    .slice(0, 5)
}

export function combine(groups: Story[][]) {
  const used = new Set<string>()
  return groups
    .flat()
    .sort((a, b) => b.time - a.time)
    .filter(({ url, title }) => {
      const key = title.toLowerCase()
      if (used.has(key) || used.has(url)) return false
      used.add(key)
      used.add(url)
      return true
    })
}

async function json(url: string): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(3200),
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error('Feed unavailable')
  return response.json()
}

async function feeds(context: Context) {
  const hn = json(
    'https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points%3E20&hitsPerPage=20',
  ).then((data) =>
    collect(
      'Hacker News',
      rows(isRow(data) && data.hits),
      (a) =>
        /^\d+$/.test(String(a.objectID))
          ? `https://news.ycombinator.com/item?id=${a.objectID}`
          : null,
      (a) => a.created_at,
    ),
  )
  const dev = json('https://dev.to/api/articles?per_page=5&tag=technology').then((data) =>
    collect(
      'DEV',
      rows(data),
      (a) => a.url,
      (a) => a.published_at,
    ),
  )
  const verge = json(
    'https://api.rss2json.com/v1/api.json?rss_url=https://www.theverge.com/rss/index.xml',
  ).then((data) =>
    collect(
      'The Verge',
      rows(isRow(data) && data.items),
      (a) => a.link,
      (a) => `${String(a.pubDate).replace(' ', 'T')}Z`,
    ),
  )
  const space = json('https://api.spaceflightnewsapi.net/v4/articles/?limit=5').then((data) =>
    collect(
      'Spaceflight News',
      rows(isRow(data) && data.results),
      (a) => a.url,
      (a) => a.published_at,
    ),
  )
  const tech = reddit({
    ...context,
    request: new Request(new URL('/api/reddit?feed=technology', context.request.url)),
  }).then(async (response) => {
    if (!response.ok) return []
    const body = await response.json()
    const posts = rows(body?.data?.children)
      .map((p) => p.data)
      .filter(isRow)
      .filter((p) => !p.over_18 && String(p.permalink).startsWith('/r/technology/'))
    return collect(
      'r/technology',
      posts,
      (a) => `https://www.reddit.com${a.permalink}`,
      (a) => a.created_utc,
    )
  })
  let timeout: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<Story[]>((resolve) => {
    timeout = setTimeout(() => resolve([]), 3400)
  })
  const groups = await Promise.allSettled([hn, dev, verge, space, Promise.race([tech, deadline])])
  clearTimeout(timeout)
  return combine(groups.flatMap((group) => (group.status === 'fulfilled' ? [group.value] : [])))
}

export async function onRequestGet(context: Context) {
  const cache = (caches as CacheStorage & { default: Cache }).default
  const key = new Request(new URL('/api/news?format=2', context.request.url))
  const cached = await cache.match(key)
  if (cached) return cached
  const stories = await feeds(context)
  if (!stories.length)
    return Response.json({ stories }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  const response = Response.json(
    { stories },
    { headers: { 'Cache-Control': 'public, max-age=120' } },
  )
  context.waitUntil(cache.put(key, response.clone()))
  return response
}
