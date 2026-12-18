import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react'
import { builds, initialBuild, type Build } from '../data/builds'
import { projectUrl } from '../data/projects'

function BuildStudy({ build }: { build: Build }) {
  const [active, setActive] = useState(0)
  const { project, name, notes, media } = build
  return (
    <div className="study" id="build-study">
      <figure className="study-photo">
        <img src={project.image} alt={build.alt} loading="lazy" style={{ objectPosition: build.position }} />
        {notes.map(({ title, x, y }, i) => (
          <button
            key={title}
            type="button"
            className="photo-pin"
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            aria-controls={`build-note-${i}`}
            aria-label={`Inspect ${title}`}
            title={title}
          >
            <span>0{i + 1}</span>
          </button>
        ))}
      </figure>
      <div className="study-copy">
        <h3 aria-live="polite">{name}</h3>
        <p>{build.description}</p>
        <div className="build-notes">
          {notes.map(({ title, text }, i) => (
            <div key={title} className="build-note">
              <h4>
                <button type="button" aria-expanded={active === i} aria-disabled={active === i}
                  aria-controls={`build-note-${i}`} onClick={() => setActive(i)}>
                  <span>0{i + 1}</span>
                  {title}
                  {active === i ? <Minus size={17} /> : <Plus size={17} />}
                </button>
              </h4>
              <p id={`build-note-${i}`} hidden={active !== i}>{text}</p>
            </div>
          ))}
        </div>
        <div className="project-actions">
          <a href={media.url} className="line-link" target="_blank" rel="noreferrer">
            {media.label} <ArrowUpRight size={16} />
          </a>
          {project.repoUrl ? (
            <a className="line-link" href={project.repoUrl} target="_blank" rel="noreferrer">
              Source code <ArrowUpRight size={16} />
            </a>
          ) : (
            <a href={projectUrl(project)} className="line-link">
              Project details <ArrowRight size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Engineering() {
  const [build, setBuild] = useState(() => initialBuild(new URLSearchParams(location.search).get('build')))
  function select(next: Build) {
    const url = new URL(location.href)
    url.searchParams.set('build', next.project.id)
    url.hash = 'engineering'
    history.replaceState(history.state, '', url)
    setBuild(next)
  }
  return (
    <section id="engineering" className="engineering" aria-labelledby="engineering-title" data-reveal>
      <div className="shell">
        <div className="bench-top">
          <div>
            <span className="label mb-3">Engineering</span>
            <h2 id="engineering-title">On the workbench</h2>
          </div>
          <fieldset className="build-selector" aria-label="Explore prop builds">
            {builds.map((item) => (
              <button type="button" key={item.project.id} aria-controls="build-study"
                aria-pressed={item === build} onClick={() => select(item)}>
                <img src={item.project.image} alt="" loading="lazy" width="68" height="48" />
                {item.name}
              </button>
            ))}
          </fieldset>
        </div>
        <BuildStudy key={build.project.id} build={build} />
      </div>
    </section>
  )
}
