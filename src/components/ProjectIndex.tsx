import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, GitFork, Search, Star } from 'lucide-react'
import { catalogResults, catalogUrl, readCatalog, type CatalogState } from '../data/catalog'
import { categories, projects, type Project } from '../data/projects'
import { Tags } from './Projects'

const narrow = window.matchMedia('(max-width: 767px)')
function subscribe(onChange: () => void) {
  narrow.addEventListener('change', onChange)
  return () => narrow.removeEventListener('change', onChange)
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

function ProjectDetail({ project: p }: { project: Project }) {
  return (
    <article className="project-detail" id="project-detail" aria-label={p.title}>
      {p.image && (
        <div className="project-art">
          <a href={p.image} target="_blank" rel="noreferrer" aria-label={`Open full-size image of ${p.title}`}>
            <img src={p.image} alt={`${p.title} project preview`} />
          </a>
          {p.id === 'proton-pack' && (
            <a href="/images/pack2.jpg" target="_blank" rel="noreferrer">
              <img src="/images/pack2.jpg" alt="Second view of the proton pack build" />
            </a>
          )}
        </div>
      )}
      <p className="label">{p.category}{p.internal && ' · Walmart internal'}</p>
      <h2>{p.title}</h2>
      <p>{p.description} {p.detail}</p>
      <Tags tech={p.tech} />
      {(p.repoUrl || p.demoUrl || p.category === 'Hardware') && (
        <div className="project-actions">
          {p.repoUrl && (
            <a href={p.repoUrl} target="_blank" rel="noreferrer" className="line-link">
              Source code <ArrowUpRight size={15} />
            </a>
          )}
          {p.demoUrl && (
            <a href={p.demoUrl} target="_blank" rel="noreferrer" className="line-link">
              {p.demoLabel === 'Video' ? 'Watch demo' : 'Live demo'} <ArrowUpRight size={15} />
            </a>
          )}
          {p.category === 'Hardware' && (
            <a className="line-link" href={`/?build=${encodeURIComponent(p.id === 'proton-pack-2' ? 'proton-pack' : p.id)}#engineering`}>
              Explore builds <ArrowRight size={15} />
            </a>
          )}
        </div>
      )}
      {p.repoUrl && <RepositoryStats url={p.repoUrl} />}
    </article>
  )
}

export default function ProjectIndex() {
  const [state, setState] = useState(() => readCatalog(location.search))
  const { results, current } = catalogResults(state)
  const mobile = useSyncExternalStore(subscribe, () => narrow.matches)
  const search = useRef<HTMLInputElement>(null)
  const reveal = useRef(Boolean(state.selected))

  useLayoutEffect(() => {
    if (!reveal.current || !state.selected) return
    reveal.current = false
    const row = document.querySelector('.catalog-row[aria-pressed="true"]')
    if (!row) return
    const bounds = row.getBoundingClientRect()
    if (mobile || bounds.top < 80 || bounds.bottom > window.innerHeight) {
      row.scrollIntoView({ block: mobile ? 'start' : 'center', behavior: 'instant' })
    }
  }, [mobile, state.selected])

  useEffect(() => {
    function restore() {
      reveal.current = true
      setState(readCatalog(location.search))
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function update(next: CatalogState, pick = false) {
    if (pick) {
      if (next.selected === state.selected) return
      reveal.current = mobile
      history.pushState(null, '', catalogUrl(next))
    } else {
      history.replaceState(null, '', catalogUrl(next))
    }
    setState(next)
  }

  return (
    <section className="shell catalog" aria-labelledby="catalog-title">
      <a className="to-work" href="/#work"><ArrowLeft size={17} /> Selected work</a>
      <div className="catalog-top">
        <h1 id="catalog-title">All projects</h1>
        <label className="catalog-search">
          <Search size={18} />
          <input ref={search} type="search" value={state.query} autoComplete="off"
            aria-label="Search projects" placeholder="Search projects or technology"
            onChange={(e) => update({ ...state, query: e.target.value, selected: '' })} />
        </label>
      </div>
      <div className="catalog-tools">
        <fieldset aria-label="Filter projects">
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={state.filter === name}
              onClick={() => update({ ...state, filter: name, selected: '' })}>
              {name}
            </button>
          ))}
        </fieldset>
        <span role="status">{results.length} of {projects.length} projects</span>
      </div>
      {current ? (
        <div className="catalog-layout">
          <ul className="catalog-list" aria-label="Projects">
            {results.map((p) => (
              <li key={p.id}>
                <button type="button" className="catalog-row" aria-pressed={current.id === p.id}
                  aria-controls="project-detail" onClick={() => update({ ...state, selected: p.id }, true)}>
                  <span>
                    {p.title}
                    <small>{p.category}{p.internal && ' · Internal'} · {p.tech.slice(0, 3).join(' / ')}</small>
                  </span>
                  <ArrowRight size={18} />
                </button>
                {mobile && current.id === p.id && <ProjectDetail project={p} />}
              </li>
            ))}
          </ul>
          {!mobile && <div className="catalog-preview" aria-live="polite">
            <ProjectDetail key={current.id} project={current} />
          </div>}
        </div>
      ) : (
        <div className="catalog-empty">
          <h2>No projects match that search.</h2>
          <button className="line-link" type="button" onClick={() => {
            update(readCatalog(''))
            search.current?.focus()
          }}>Clear filters</button>
        </div>
      )}
    </section>
  )
}
