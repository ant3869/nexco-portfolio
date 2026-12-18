import { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { featured, projects, projectUrl, type Project } from '../data/projects'

export function Tags({ tech }: { tech: string[] }) {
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

function Preview({ project }: { project: Project }) {
  return (
    <a className="work-image" href={projectUrl(project)} aria-label={`View ${project.title}`}>
      <img key={project.id} src={project.image} alt="" loading="lazy" />
      <span>Open project <ArrowRight size={16} /></span>
    </a>
  )
}

export default function Projects() {
  const [active, setActive] = useState(() => {
    const selected = featured.findIndex((p) => p.id === history.state?.selectedWork)
    return Math.max(0, selected)
  })
  function select(i: number) {
    setActive(i)
    history.replaceState({ ...history.state, selectedWork: featured[i].id }, '')
  }
  return (
    <section className="shell work" id="work" aria-labelledby="work-title">
      <div className="section-heading flex items-center justify-between gap-4">
        <h2 id="work-title">Selected work</h2>
        <a className="line-link all-projects" href="/projects">
          All projects ({projects.length}) <ArrowRight size={18} />
        </a>
      </div>
      <div className="work-browser" data-reveal>
        <div className="work-index">
          {featured.map((p, i) => (
            <article key={p.id} data-selected={active === i}>
              <h3>
                <button
                  type="button"
                  aria-expanded={active === i}
                  aria-disabled={active === i}
                  aria-controls={`summary-${p.id}`}
                  onClick={() => select(i)}
                >
                  <img src={p.image} alt="" loading="lazy" width="58" height="40" />
                  {p.title}
                  <ArrowRight className="ml-auto" size={19} />
                </button>
              </h3>
              <div hidden={active !== i} id={`summary-${p.id}`} className="summary">
                <p>{p.description} {p.detail}</p>
                <Tags tech={p.tech.slice(0, 3)} />
                <div className="project-actions">
                  <a className="line-link" href={projectUrl(p)}>Details <ArrowRight size={15} /></a>
                  <a className="line-link" href={p.repoUrl} target="_blank" rel="noreferrer"
                    aria-label={`${p.title} source on GitHub`}>
                    Source code <ArrowUpRight size={15} />
                  </a>
                </div>
                <div className="md:hidden"><Preview project={p} /></div>
              </div>
            </article>
          ))}
        </div>
        <div className="hidden md:block"><Preview project={featured[active]} /></div>
      </div>
    </section>
  )
}
