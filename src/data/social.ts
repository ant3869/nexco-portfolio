export const channels = [
  { name: 'YouTube', handle: '@nexcomedia1697', url: 'https://www.youtube.com/@nexcomedia1697' },
  { name: 'Instagram', handle: '@nexcomedia', url: 'https://www.instagram.com/nexcomedia/' },
  { name: 'TikTok', handle: '@nexcomedia', url: 'https://www.tiktok.com/@nexcomedia' },
  { name: 'DeviantArt', handle: 'ant3869', url: 'https://www.deviantart.com/ant3869' },
  { name: 'GitHub', handle: 'ant3869', url: 'https://github.com/ant3869' },
  {
    name: 'Reddit',
    handle: 'u/SuperHands3869',
    url: 'https://www.reddit.com/user/SuperHands3869/',
  },
] as const

export type Network = (typeof channels)[number]['name']
export type Filter = 'Featured' | Network
export const filters: Filter[] = ['Featured', ...channels.map((c) => c.name)]

export interface Post {
  network: Network
  title: string
  kind: string
  url: string
  image?: string
  backup?: string
  player?: string
  artwork?: boolean
  views?: number
  icon?: 'eye' | 'tv' | 'circuit'
}

export function video(id: string, title: string): Post {
  return {
    title,
    network: 'YouTube',
    kind: 'After Effects',
    url: `https://www.youtube.com/watch?v=${id}`,
    image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    player: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
  }
}

const beam = { ...video('tJ2tKEvZGIw', 'Ghostbusters proton beam'), backup: '/images/pack2.jpg' }
const vegeta = video('WZGYdTfGNgQ', 'Planet Vegeta mockup')
const earth = { ...video('OwWkHsjrHbk', 'Planet Earth'), image: '/images/art-1.jpg' }
const tracking = video('-A7nD_mlL9w', 'Motion-tracked face test')

function reel(id: string, title: string, image?: string): Post {
  return {
    network: 'Instagram',
    kind: 'Reel',
    title,
    image,
    url: `https://www.instagram.com/nexcomedia/reel/${id}/`,
  }
}
export const pack = reel('DPhFv8QDkUl', 'Proton pack in action', '/images/pack1.jpg')
const test = reel('DGIiKWEoYkj', 'PKE meter field test', '/images/pke1.png')
const wiring: Post = { ...reel('C2V8YiFu9du', 'Inside the PKE meter'), icon: 'circuit' }
const tinyTV: Post = { ...reel('DSNoFnAjtMe', 'My YouTube channel on a tiny TV'), icon: 'tv' }

const pke: Post = {
  title: 'PKE meter demo',
  network: 'TikTok',
  kind: 'Prop build',
  image: '/images/pke1.png',
  url: 'https://www.tiktok.com/@nexcomedia/video/7345535167726947630',
  player: 'https://www.tiktok.com/player/v1/7345535167726947630?autoplay=1',
}

// TikTok's Popular tab and YouTube's public feed, checked December 16, 2026.
export const viewDate = 'Dec 16, 2026'
function clip(id: string, title: string, views: number, image?: string): Post {
  return {
    title,
    network: 'TikTok',
    kind: 'Video',
    views,
    image,
    url: `https://www.tiktok.com/@nexcomedia/video/${id}`,
    player: `https://www.tiktok.com/player/v1/${id}?autoplay=1`,
  }
}

const popularClips: Post[] = [
  clip('7016670670801145093', 'Earth orbit', 4207, earth.image),
  { ...clip('7016469944229465350', 'Eye effect showcase', 4486), icon: 'eye' },
  clip('7337244902201380142', 'PKE meter with EMF detection', 3905, pke.image),
  {
    ...clip('7021238864824126726', 'Ghostbusters ballroom effect', 1695, beam.image),
    backup: beam.backup,
  },
]

export const savedUploads: Post[] = [
  { ...beam, views: 5268 },
  { ...vegeta, views: 908 },
  { ...earth, views: 157 },
]

const artBase = 'https://www.deviantart.com/ant3869/art/'
const earthStill: Post = {
  title: 'Earth render',
  network: 'DeviantArt',
  kind: 'Digital art',
  url: `${artBase}Earth-Render-%5BNexco-Media%5D-844790832`,
  image: '/images/art-1.jpg',
}
const layout: Post = {
  title: 'Purple Nexco layout',
  network: 'DeviantArt',
  kind: 'Brand design',
  url: '/images/art-2.jpg',
  image: '/images/art-2.jpg',
  artwork: true,
}
const titleArt: Post = {
  title: 'Age of the Saiyan',
  network: 'DeviantArt',
  kind: 'Title design',
  url: '/images/art-3.jpg',
  image: '/images/art-3.jpg',
  artwork: true,
}
export const props: Post = {
  title: 'Proton pack & ghost trap',
  network: 'DeviantArt',
  kind: 'Photography',
  image: '/images/trap1.jpg',
  url: `${artBase}Proton-Pack-%28GBII%29-and-Ghost-Trap-953227267`,
}
export const collections: Record<Exclude<Filter, 'GitHub' | 'Reddit'>, Post[]> = {
  Featured: [earth, pack, pke, layout],
  YouTube: [beam, vegeta, earth, tracking],
  Instagram: [pack, test, tinyTV, wiring],
  DeviantArt: [earthStill, props, layout, titleArt],
  TikTok: popularClips,
}

export function rankedVideos(input: unknown): Post[] {
  if (!Array.isArray(input)) return []
  const unique = new Map<string, Post>()
  for (const row of input) {
    const { id, title, views } = record(row)
    if (
      typeof id !== 'string' ||
      !/^[\w-]{11}$/.test(id) ||
      typeof title !== 'string' ||
      !title.trim() ||
      !count(views)
    )
      continue
    const item = video(id, title)
    const curated = collections.YouTube.find((p) => p.url === item.url)
    const existing = unique.get(item.url)
    if (!existing || (existing.views ?? 0) < views)
      unique.set(item.url, { ...(curated ?? item), views, kind: curated?.kind ?? 'Video' })
  }
  return [...unique.values()].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 3)
}

export function youtubeGallery(ranked: Post[]) {
  const seen = new Set(ranked.map((p) => p.url))
  return [...ranked, ...collections.YouTube.filter((item) => !seen.has(item.url))]
}

export interface Repo {
  name: string
  language: string
  stars: number
  forks: number
}

export const savedRepos: Repo[] = [
  { name: 'PKE-EMF-Meter-Teensy-4.0', language: 'C++', stars: 3, forks: 0 },
  { name: 'AgenticWorkflow', language: 'JavaScript', stars: 3, forks: 1 },
  { name: 'Age-of-the-Saiyan', language: 'GDScript', stars: 2, forks: 0 },
  { name: 'AuraClean', language: 'C#', stars: 1, forks: 0 },
  { name: 'AutoCorrectTextBox', language: 'C#', stars: 1, forks: 0 },
  { name: 'PKE_Meter_Pico_CircuitPython', language: 'Python', stars: 1, forks: 0 },
]

export const repoFeed =
  'https://api.github.com/search/repositories?q=user:ant3869+is:public+fork:false&sort=stars&order=desc&per_page=6'
export const redditTop = 'https://www.reddit.com/user/SuperHands3869/submitted/?sort=top&t=all'

function record(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
}
function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function reposFrom(input: unknown): Repo[] {
  const { items } = record(input)
  if (!Array.isArray(items)) return []
  return items
    .map(record)
    .flatMap((r) => {
      const { name, language, stargazers_count: stars, forks_count: forks } = r
      if (
        record(r.owner).login !== 'ant3869' ||
        r.private !== false ||
        r.fork !== false ||
        typeof name !== 'string' ||
        !/^[\w.-]+$/.test(name) ||
        /^\.{1,2}$/.test(name) ||
        !count(stars) ||
        !count(forks)
      )
        return []
      return [{ name, language: typeof language === 'string' ? language : '', stars, forks }]
    })
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 6)
}

export interface Thread {
  title: string
  url: string
  community: string
  score: number
  comments: number
}
export function threadsFrom(input: unknown): Thread[] {
  const { children } = record(record(input).data)
  if (!Array.isArray(children)) return []
  return children
    .map((child) => record(record(child).data))
    .flatMap((p) => {
      const { title, permalink, subreddit, score, num_comments: comments } = p
      if (
        p.author !== 'SuperHands3869' ||
        p.over_18 !== false ||
        p.spoiler ||
        p.removed_by_category ||
        typeof title !== 'string' ||
        !title.trim() ||
        typeof subreddit !== 'string' ||
        typeof permalink !== 'string' ||
        !/^\/r\/\w+\/comments\/[a-z0-9]+\//i.test(permalink) ||
        !count(score) ||
        !count(comments)
      )
        return []
      return [
        {
          title,
          url: `https://www.reddit.com${permalink}`,
          community: `r/${subreddit}`,
          score,
          comments,
        },
      ]
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
}
