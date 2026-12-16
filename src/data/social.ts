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
  player?: string
  artwork?: boolean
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

const beam = video('tJ2tKEvZGIw', 'Ghostbusters proton beam')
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
const pack = reel('DPhFv8QDkUl', 'Proton pack in action', '/images/pack1.jpg')
const test = reel('DGIiKWEoYkj', 'PKE meter field test', '/images/pke1.png')
const wiring = reel('C2V8YiFu9du', 'Inside the PKE meter')
const tinyTV = reel('DSNoFnAjtMe', 'My YouTube channel on a tiny TV')

const pke: Post = {
  title: 'PKE meter demo',
  network: 'TikTok',
  kind: 'Prop build',
  image: '/images/pke1.png',
  url: 'https://www.tiktok.com/@nexcomedia/video/7345535167726947630',
  player: 'https://www.tiktok.com/player/v1/7345535167726947630?autoplay=1',
}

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
const props: Post = {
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
  TikTok: [pke],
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
