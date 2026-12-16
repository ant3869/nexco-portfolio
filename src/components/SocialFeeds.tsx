import { useEffect, useState } from 'react'
import { ArrowUpRight, ArrowBigUp, GitFork, MessageCircle, Star } from 'lucide-react'
import {
  rankedVideos,
  savedUploads,
  youtubeGallery,
  redditTop,
  repoFeed,
  reposFrom,
  savedRepos,
  threadsFrom,
} from '../data/social'

function useList<T>(url: string | null, parse: (input: unknown) => T[]) {
  const [rows, setRows] = useState<T[] | null>(null)
  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => controller.abort(), 6500)
    fetch(url, { signal: controller.signal, credentials: 'omit' })
      .then((response) => (response.ok ? response.json() : null))
      .then(parse)
      .catch(() => [])
      .then((items) => {
        if (active) setRows(items)
      })
      .finally(() => clearTimeout(timer))
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [url, parse])
  return rows
}

export function useYouTube(enabled: boolean) {
  const rows = useList(enabled ? '/api/youtube' : null, rankedVideos)
  const fresh = !!rows?.length
  return { fresh, posts: youtubeGallery(fresh ? rows : savedUploads) }
}

function contributions(data: unknown) {
  const { contributions } = (data ?? {}) as { contributions?: unknown }
  if (!Array.isArray(contributions)) return []
  return contributions
    .filter(
      (day) =>
        day &&
        Number.isInteger(day.count) &&
        day.count >= 0 &&
        [0, 1, 2, 3, 4].includes(day.level) &&
        typeof day.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(day.date),
    )
    .slice(-364) as { date: string; count: number; level: number }[]
}

export function CodeFeed() {
  const repos = useList(repoFeed, reposFrom)
  const days = useList(
    'https://github-contributions-api.jogruber.de/v4/ant3869?y=last',
    contributions,
  )
  return (
    <div className="feed-view">
      <div className="feed-caption">
        <h3>Most starred repositories</h3>
        <span role="status">
          {repos === null ? 'Updating…' : repos.length ? 'Sorted by stars' : 'Saved Dec 16, 2026'}
        </span>
      </div>
      <div className="repo-grid">
        {(repos?.length ? repos : savedRepos).map((repo) => (
          <a
            key={repo.name}
            href={`https://github.com/ant3869/${repo.name}`}
            target="_blank"
            rel="noreferrer"
          >
            <div className="flex justify-between gap-2">
              <strong>{repo.name}</strong>
              <ArrowUpRight size={17} />
            </div>
            <div className="feed-stats">
              <span className="mr-auto">{repo.language}</span>
              <Star size={14} aria-label="Stars" />
              {repo.stars}
              <GitFork size={14} aria-label="Forks" />
              {repo.forks}
            </div>
          </a>
        ))}
      </div>
      {days?.length === 364 && (
        <a
          href="https://github.com/ant3869#contributions"
          className="activity"
          target="_blank"
          rel="noreferrer"
        >
          <div className="feed-caption">
            <span>
              {days.reduce((sum, d) => sum + d.count, 0).toLocaleString('en-US')} contributions in
              52 weeks
            </span>
            <ArrowUpRight size={16} />
          </div>
          <div className="activity-grid" aria-hidden="true">
            {days.map((day) => (
              <i
                key={day.date}
                title={`${day.date} · ${day.count} contributions`}
                data-level={day.level}
              />
            ))}
          </div>
        </a>
      )}
    </div>
  )
}

export function RedditFeed() {
  const posts = useList('/api/reddit?feed=top', threadsFrom)
  if (!posts?.length)
    return (
      <div className="reddit-links" aria-busy={posts === null}>
        <div>
          <h3>Reddit discussions</h3>
          <p role="status">
            {posts === null ? 'Checking for top posts…' : 'Browse posts directly on Reddit.'}
          </p>
        </div>
        <a className="btn" href={redditTop} target="_blank" rel="noreferrer">
          Top posts <ArrowUpRight size={16} />
        </a>
        <a
          className="line-link"
          href="https://www.reddit.com/user/SuperHands3869/submitted/?sort=new"
          target="_blank"
          rel="noreferrer"
        >
          Latest posts <ArrowUpRight size={16} />
        </a>
      </div>
    )
  return (
    <div className="feed-view">
      <div className="feed-caption">
        <h3>Top Reddit posts</h3>
        <a href={redditTop} target="_blank" rel="noreferrer" className="line-link">
          See all on Reddit <ArrowUpRight size={16} />
        </a>
      </div>
      {posts.map((post) => (
        <a className="thread" key={post.url} href={post.url} target="_blank" rel="noreferrer">
          <div>
            <div className="feed-stats mb-2">
              {post.community}
              <ArrowBigUp size={16} aria-label="Score" />
              {post.score}
              <MessageCircle size={14} aria-label="Comments" />
              {post.comments}
            </div>
            <strong>{post.title}</strong>
          </div>
          <ArrowUpRight size={19} />
        </a>
      ))}
    </div>
  )
}
