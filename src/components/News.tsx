import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import type { Story } from '../../functions/api/news'

const refresh = 120_000

function elapsed(time: number) {
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000))
  if (minutes === 0) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1440)}d ago`
}

export default function News() {
  const [stories, setStories] = useState<Story[]>([])
  const [selected, setSelected] = useState('')
  const [failed, setFailed] = useState(false)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const reading = focused || hovered
  const [visible, setVisible] = useState(true)
  const retry = useRef<() => void>(() => {})
  const ticker = useRef<HTMLElement>(null)
  const index = Math.max(
    0,
    stories.findIndex((s) => s.url === selected),
  )
  const item = stories[index]
  const current = useRef<Story | undefined>()
  useEffect(() => {
    current.current = reading || paused ? item : undefined
  }, [item, reading, paused])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    if (ticker.current) observer.observe(ticker.current)
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const reduce = () => {
      if (preference.matches) setPaused(true)
    }
    preference.addEventListener('change', reduce)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', reduce)
    }
  }, [])

  useEffect(() => {
    const abort = new AbortController()
    let last = 0
    async function update() {
      if (document.hidden || Date.now() - last < refresh) return
      last = Date.now()
      try {
        const res = await fetch('/api/news', {
          signal: AbortSignal.any([abort.signal, AbortSignal.timeout(7500)]),
        })
        if (!res.ok) throw new Error()
        const data = await res.json()
        if (!Array.isArray(data.stories) || !data.stories.length) throw new Error()
        if (abort.signal.aborted) return
        const next: Story[] = data.stories
        const pinned = current.current
        if (pinned) {
          setSelected(pinned.url)
          if (!next.some((s) => s.url === pinned.url)) next.unshift(pinned)
        }
        setStories(next)
        setFailed(false)
      } catch {
        if (!abort.signal.aborted) setFailed(true)
      }
    }
    retry.current = () => {
      last = 0
      setFailed(false)
      void update()
    }
    void update()
    const timer = setInterval(update, refresh)
    document.addEventListener('visibilitychange', update)
    return () => {
      abort.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (paused || reading || !visible || stories.length < 2) return
    const timer = setTimeout(() => setSelected(stories[(index + 1) % stories.length].url), 8500)
    return () => clearTimeout(timer)
  }, [index, stories, paused, reading, visible])

  function step(delta: number) {
    setSelected(stories[(index + stories.length + delta) % stories.length].url)
  }
  return (
    <aside ref={ticker} className="news" aria-label="Technology news">
      <div className="shell news-strip">
        <span className="news-name">Tech news</span>
        {item ? (
          <>
            <a
              className="headline"
              data-reading={reading}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            >
              <span className="byline">
                {item.source}{' '}
                <time dateTime={new Date(item.time).toISOString()}>{elapsed(item.time)}</time>
                {failed ? ' · saved' : ''}
              </span>
              <span key={item.url} title={item.title}>
                {item.title}
              </span>
            </a>
            {stories.length > 1 && (
              <div className="news-controls">
                <button type="button" aria-label="Previous headline" onClick={() => step(-1)}>
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  aria-label={paused ? 'Play news ticker' : 'Pause news ticker'}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? (
                    <Play fill="currentColor" size={13} />
                  ) : (
                    <Pause fill="currentColor" size={13} />
                  )}
                </button>
                <button type="button" aria-label="Next headline" onClick={() => step(1)}>
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="news-fallback">
            {failed ? (
              <>
                <a href="https://news.ycombinator.com/" rel="noreferrer" target="_blank">
                  Open Hacker News ↗
                </a>
                <button type="button" onClick={() => retry.current()}>
                  Retry feed
                </button>
              </>
            ) : (
              'Loading headlines…'
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
