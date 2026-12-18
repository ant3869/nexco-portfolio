import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, GitFork, Search, Star, X } from 'lucide-react'
import {
  byId,
  categories,
  findProjects,
  projects,
  type Filter,
  type Project,
} from '../data/projects'

const selections = ['mission-control', 'auraclean', 'llm-finetune-platform', 'pke-meter'].map(byId)

function Tags({ tech }: { tech: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technology">
      {tech.map((item) => (
        <li className="tag" key={item}>
          {item}
        </li>
      ))}
    </ul>
  )
}

interface Stats {
  stars: number
  forks: number
  pushed: string
}
const stats = new Map<string, Stats>()

function RepositoryStats({ url }: { url: string }) {
  const [data, setData] = useState<Stats | null | undefined>(stats.get(url))
  useEffect(() => {
    if (stats.has(url)) return
    const abort = new AbortController()
    const timeout = setTimeout(() => abort.abort(), 6000)
    let current = true
    const path = new URL(url).pathname.split('/').slice(1, 3).join('/')
    fetch(`https://api.github.com/repos/${path}`, {
      signal: abort.signal,
      referrerPolicy: 'no-referrer',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const { stargazers_count: stars, forks_count: forks, pushed_at } = await response.json()
        const pushed = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
          new Date(pushed_at),
        )
        if (!Number.isInteger(stars) || !Number.isInteger(forks)) throw new Error()
        const result = { stars, forks, pushed }
        stats.set(url, result)
        if (current) setData(result)
      })
      .catch(() => {
        if (current) setData(null)
      })
      .finally(() => clearTimeout(timeout))
    return () => {
      current = false
      clearTimeout(timeout)
      abort.abort()
    }
  }, [url])
  return (
    <div
      className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted"
      role="status"
    >
      {data ? (
        <>
          <span className="inline-flex gap-2">
            <Star size={15} /> {data.stars} {data.stars === 1 ? 'star' : 'stars'}
          </span>
          <span className="inline-flex gap-2">
            <GitFork size={15} /> {data.forks} {data.forks === 1 ? 'fork' : 'forks'}
          </span>
          <span>Last push {data.pushed}</span>
        </>
      ) : data === null ? (
        'GitHub activity unavailable'
      ) : (
        'Checking GitHub activity…'
      )}
    </div>
  )
}

function Detail({ project: p }: { project: Project }) {
  return (
    <div className="project-detail space-y-5">
      <p className="label">
        {p.category}
        {p.internal && ' · Walmart internal'}
      </p>
      <h2 id="project-title">{p.title}</h2>
      <p>
        {p.description} {p.detail}
      </p>
      <Tags tech={p.tech} />
      {p.repoUrl && <RepositoryStats url={p.repoUrl} />}
      {(p.repoUrl || p.demoUrl) && (
        <div className="flex flex-wrap gap-3">
          {p.repoUrl && (
            <a href={p.repoUrl} target="_blank" rel="noreferrer" className="btn primary">
              Source code <ArrowUpRight size={16} />
            </a>
          )}
          {p.demoUrl && (
            <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn">
              {p.demoLabel === 'Video' ? 'Watch demo' : 'Live demo'} <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      )}
      {p.image && <img className="detail-image" src={p.image} alt={`${p.title} project preview`} />}
      {p.id === 'proton-pack' && (
        <img
          className="detail-image"
          src="/images/pack2.jpg"
          alt="Second view of the proton pack build"
        />
      )}
    </div>
  )
}

function Archive({ initial, close }: { initial: Project | null; close: () => void }) {
  const panel = useRef<HTMLDialogElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const previous = useRef<HTMLButtonElement | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [detail, setDetail] = useState(initial)
  const results = findProjects(query, filter)
  useEffect(() => {
    const dialog = panel.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    if (detail) {
      if (panel.current) panel.current.scrollTop = 0
      back.current?.focus()
    } else if (previous.current) {
      previous.current.focus()
    } else {
      search.current?.focus()
    }
  }, [detail])
  return (
    <dialog
      className="archive"
      ref={panel}
      aria-labelledby={detail ? 'project-title' : 'archive-title'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onPointerDown={(e) => {
        if (e.target === panel.current) close()
      }}
    >
      <div>
        <div className="archive-bar">
          {detail ? (
            <button
              type="button"
              className="flex items-center gap-2 text-sm hover:text-neon"
              ref={back}
              onClick={() => setDetail(null)}
            >
              <ArrowLeft size={16} /> All projects
            </button>
          ) : (
            <h2 id="archive-title">All projects</h2>
          )}
          <button type="button" onClick={close} className="icon" aria-label="Close projects">
            <X size={21} />
          </button>
        </div>
        <div className="archive-body" hidden={!!detail}>
          <label className="search">
            <Search size={17} />
            <input
              type="search"
              ref={search}
              aria-label="Search projects"
              placeholder="Search projects or technology"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <fieldset className="flex flex-wrap gap-2" aria-label="Filter projects">
            {categories.map((c) => (
              <button
                type="button"
                className="filter"
                key={c}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </fieldset>
          <p role="status" className="font-mono text-xs my-5">
            {results.length} {results.length === 1 ? 'project' : 'projects'}
          </p>
          {!results.length && (
            <div className="py-8 text-center">
              <p>No projects match that search.</p>
              <button
                type="button"
                className="line-link"
                onClick={() => {
                  setQuery('')
                  setFilter('All')
                  search.current?.focus()
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <ul>
            {results.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="result"
                  onClick={(e) => {
                    previous.current = e.currentTarget
                    setDetail(p)
                  }}
                >
                  <span>
                    {p.title}
                    <small>
                      {p.category}
                      {p.internal ? ' · Internal' : ''} · {p.tech.slice(0, 3).join(' / ')}
                    </small>
                  </span>
                  <ArrowRight size={18} />
                </button>
              </li>
            ))}
          </ul>
        </div>
        {detail && <Detail key={detail.id} project={detail} />}
      </div>
    </dialog>
  )
}

export default function Projects({ archiveOpen }: { archiveOpen: boolean }) {
  const [active, setActive] = useState(0)
  const current = selections[active]
  const [selected, setSelected] = useState<Project | null | undefined>(
    archiveOpen ? null : undefined,
  )
  const opener = useRef<HTMLButtonElement | null>(null)
  const archiveButton = useRef<HTMLButtonElement>(null)
  function show(button: HTMLButtonElement, project: Project | null) {
    opener.current = button
    setSelected(project)
  }
  function close() {
    setSelected(undefined)
    requestAnimationFrame(() =>
      (opener.current ?? archiveButton.current)?.focus({ preventScroll: true }),
    )
  }
  return (
    <section className="shell work" id="work" aria-labelledby="work-title">
      <div className="section-heading flex items-center justify-between gap-4">
        <h2 id="work-title">Selected work</h2>
        <button
          type="button"
          ref={archiveButton}
          className="line-link"
          onClick={(e) => show(e.currentTarget, null)}
          aria-haspopup="dialog"
        >
          All projects ({projects.length}) <ArrowUpRight size={17} />
        </button>
      </div>
      <div className="work-browser" data-reveal>
        <div className="work-index">
          {selections.map((p, i) => (
            <article key={p.id} data-selected={active === i}>
              <h3>
                <button
                  type="button"
                  aria-expanded={active === i}
                  aria-disabled={active === i}
                  aria-controls={`summary-${p.id}`}
                  onClick={() => setActive(i)}
                >
                  <span>0{i + 1}</span>
                  {p.title}
                  <ArrowRight className="ml-auto" size={19} />
                </button>
              </h3>
              <div hidden={active !== i} id={`summary-${p.id}`} className="summary">
                <p>{p.description}</p>
                <Tags tech={p.tech.slice(0, 3)} />
                <div className="project-actions">
                  <button
                    type="button"
                    className="line-link"
                    aria-haspopup="dialog"
                    onClick={(e) => show(e.currentTarget, p)}
                  >
                    Details
                  </button>
                  <a
                    href={p.repoUrl}
                    className="line-link"
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${p.title} source on GitHub`}
                  >
                    Source code <ArrowUpRight size={15} />
                  </a>
                </div>
                <button
                  type="button"
                  className="work-image md:hidden"
                  aria-haspopup="dialog"
                  aria-label={`View ${p.title}`}
                  onClick={(e) => show(e.currentTarget, p)}
                >
                  <img src={p.image} alt="" loading="lazy" />
                </button>
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          className="work-image hidden md:block"
          aria-haspopup="dialog"
          aria-label={`View ${current.title}`}
          onClick={(e) => show(e.currentTarget, current)}
        >
          <img key={current.id} src={current.image} alt="" loading="lazy" />
        </button>
      </div>
      {selected !== undefined && <Archive initial={selected} close={close} />}
    </section>
  )
}
