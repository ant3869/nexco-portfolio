// The channel linked from @nexcomedia's Instagram profile.
const channel = 'UCIVPok4QVfmvv-UqZo7RRhw'
const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

export function topUploads(xml: string) {
  const uploads = []
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    if (!entry.includes(`<yt:channelId>${channel}</yt:channelId>`)) continue
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1]
    const title = entry
      .match(/<title>([^<]+)<\/title>/)?.[1]
      .trim()
      .replace(/&(amp|lt|gt|quot|apos);/g, (_, entity: string) => entities[entity])
    const views = Number(entry.match(/<media:statistics\s+[^>]*?views="(\d+)"/)?.[1])
    if (id && title && Number.isSafeInteger(views)) uploads.push({ id, title, views })
  }
  return uploads.sort((a, b) => b.views - a.views).slice(0, 3)
}

interface Context {
  request: Request
  waitUntil: (job: Promise<unknown>) => void
}
export async function onRequestGet({ request, waitUntil }: Context) {
  const cache = (caches as CacheStorage & { default: Cache }).default
  const key = new Request(new URL('/api/youtube', request.url))
  const cached = await cache.match(key)
  if (cached) return cached
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`, {
      signal: AbortSignal.timeout(4500),
    })
    const rows = response.ok ? topUploads(await response.text()) : []
    if (rows.length) {
      const result = Response.json(rows, { headers: { 'Cache-Control': 'public, max-age=3600' } })
      waitUntil(cache.put(key, result.clone()))
      return result
    }
  } catch {
    // The gallery keeps its four handpicked videos when the feed is unavailable.
  }
  return Response.json([], { status: 502, headers: { 'Cache-Control': 'no-store' } })
}
