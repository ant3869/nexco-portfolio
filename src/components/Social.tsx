import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Expand,
  Github,
  Instagram,
  Layers,
  Play,
  Tv,
  CircuitBoard,
  X,
  Youtube,
} from 'lucide-react'
import { channels, collections, filters, type Filter, type Post } from '../data/social'
import { CodeFeed, PopularUploads, RedditFeed } from './SocialFeeds'

const logos = {
  TikTok:
    'M15.3 2c.2 2.9 1.8 5 5.7 5.5v3.8a10 10 0 0 1-5.7-1.9v6.1a6.7 6.7 0 1 1-7-6.7v3.9a2.9 2.9 0 1 0 3.1 2.8V2z',
  DeviantArt: 'M15 1h5v4l-5.2 9H20v4h-7.6L9.5 23H4v-4l5.2-9H4V6h7.7z',
  Reddit:
    'M20.9 10.2a2.4 2.4 0 0 0-2 .4A13 13 0 0 0 13 8.7l1.1-5 3.4.7a1.9 1.9 0 1 0 .3-1.2L13.7 2a.7.7 0 0 0-.8.5l-1.4 6.2c-2.5.1-4.7.8-6.4 1.9a2.5 2.5 0 1 0-3 4 4 4 0 0 0-.1.9C2 19 6.5 22 12 22s10-3 10-6.5a4 4 0 0 0-.1-.9 2.5 2.5 0 0 0-1-4.4ZM6.3 14.3a1.7 1.7 0 1 1 3.4 0 1.7 1.7 0 0 1-3.4 0Zm9.5 4.2a6.6 6.6 0 0 1-7.6 0 .6.6 0 0 1 .8-.9 5.5 5.5 0 0 0 6 0 .6.6 0 0 1 .8.9Zm.2-2.5a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Z',
}

function Mark({ name, size = 18 }: { name: Filter; size?: number }) {
  if (name === 'TikTok' || name === 'Reddit' || name === 'DeviantArt')
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
        <path d={logos[name]} />
      </svg>
    )
  const Icon = { Featured: Layers, YouTube: Youtube, Instagram, GitHub: Github }[name]
  return <Icon size={size} aria-hidden="true" />
}

function Cover({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false)
  if (!post.image || failed) {
    const Icon = post.title.includes('TV')
      ? Tv
      : post.network === 'Instagram'
        ? CircuitBoard
        : Youtube
    return (
      <span className="cover-icon">
        <Icon size={30} />
      </span>
    )
  }
  return (
    <img alt="" src={post.image} loading="lazy" decoding="async" onError={() => setFailed(true)} />
  )
}

function PostLink({
  post,
  lead,
  open,
}: {
  post: Post
  lead?: boolean
  open: (post: Post) => void
}) {
  const Action = post.player ? Play : post.artwork ? Expand : ArrowUpRight
  const action = post.player ? 'Play' : post.artwork ? 'Enlarge' : 'Open'
  const inner = (
    <>
      <span className="post-cover">
        <Cover key={post.url} post={post} />
      </span>
      <span className="post-copy">
        <span className="post-network">
          <Mark name={post.network} size={16} />
          {post.network}
          {lead && <span>{post.kind}</span>}
        </span>
        <strong>{post.title}</strong>
      </span>
      <span className="post-action">
        <Action size={lead ? 21 : 17} fill={post.player ? 'currentColor' : 'none'} />
      </span>
    </>
  )
  const props = {
    className: lead ? 'post-lead' : 'post-row',
    'aria-label': `${action} ${post.title} · ${post.network}`,
    'data-channel': post.network,
  }
  return post.player || post.artwork ? (
    <button {...props} type="button" onClick={() => open(post)}>
      {inner}
    </button>
  ) : (
    <a {...props} href={post.url} target="_blank" rel="noreferrer">
      {inner}
    </a>
  )
}

function Viewer({ post, close }: { post: Post; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      className="media-viewer"
      ref={ref}
      aria-labelledby="media-name"
      data-portrait={post.network === 'TikTok'}
      onClose={close}
    >
      <div className="flex items-center gap-3 px-4 py-2">
        <Mark name={post.network} />
        <strong id="media-name">{post.title}</strong>
        <button
          type="button"
          className="icon ml-auto"
          aria-label="Close preview"
          onClick={() => ref.current?.close()}
        >
          <X size={21} />
        </button>
      </div>
      {post.player ? (
        <iframe
          title={post.title}
          src={post.player}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <img src={post.image} alt={post.title} />
      )}
      <a className="line-link mx-4 my-3" href={post.url} target="_blank" rel="noreferrer">
        {post.artwork ? 'Open original image' : `Watch on ${post.network}`}
        <ArrowUpRight size={16} />
      </a>
    </dialog>
  )
}

const creator = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:16px system-ui;color:white}a{color:#00f0ff}</style>
<blockquote class="tiktok-embed" cite="https://www.tiktok.com/@nexcomedia" data-unique-id="nexcomedia" data-embed-type="creator"><section><a href="https://www.tiktok.com/@nexcomedia" target="_blank" rel="noreferrer">Watch @nexcomedia on TikTok ↗</a></section></blockquote>
<script async src="https://www.tiktok.com/embed.js"></script>`

function TikTokChannel() {
  const [show, setShow] = useState(false)
  return (
    <div className="creator">
      {show ? (
        <iframe
          title="More videos from @nexcomedia"
          srcDoc={creator}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-presentation"
        />
      ) : (
        <>
          <Mark name="TikTok" size={32} />
          <h3>@nexcomedia</h3>
          <button className="btn" type="button" onClick={() => setShow(true)}>
            Load recent videos <Play size={15} />
          </button>
        </>
      )}
      <a
        className="line-link"
        href="https://www.tiktok.com/@nexcomedia"
        target="_blank"
        rel="noreferrer"
      >
        Visit TikTok <ArrowUpRight size={16} />
      </a>
    </div>
  )
}

export default function Social() {
  const [active, setActive] = useState<Filter>('Featured')
  const [post, setPost] = useState<Post | null>(null)
  const channel = channels.find((c) => c.name === active)
  const posts = active === 'GitHub' || active === 'Reddit' ? null : collections[active]
  return (
    <section className="shell social" id="social" aria-labelledby="social-heading" data-reveal>
      <div className="social-heading">
        <h2 id="social-heading">Social highlights</h2>
        {channel && (
          <a href={channel.url} className="line-link" target="_blank" rel="noreferrer">
            <Mark name={channel.name} />
            {channel.handle}
            <ArrowUpRight size={16} />
          </a>
        )}
      </div>
      <fieldset className="channel-list" aria-label="Filter social highlights">
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={name === active}
            aria-controls="social-content"
            onClick={() => setActive(name)}
            type="button"
            aria-label={name}
            title={name}
          >
            <Mark name={name} />
            <span>{name}</span>
          </button>
        ))}
      </fieldset>
      <section
        className="social-content"
        key={active}
        id="social-content"
        aria-label={`${active} highlights`}
      >
        {active === 'GitHub' ? (
          <CodeFeed />
        ) : active === 'Reddit' ? (
          <RedditFeed />
        ) : (
          posts && (
            <div className="post-grid">
              <PostLink post={posts[0]} lead open={setPost} />
              {active === 'TikTok' ? (
                <TikTokChannel />
              ) : (
                <div className="post-list">
                  {posts.slice(1).map((item) => (
                    <PostLink key={item.url} post={item} open={setPost} />
                  ))}
                </div>
              )}
            </div>
          )
        )}
        {active === 'YouTube' && <PopularUploads open={setPost} />}
      </section>
      {post && <Viewer post={post} close={() => setPost(null)} />}
    </section>
  )
}
