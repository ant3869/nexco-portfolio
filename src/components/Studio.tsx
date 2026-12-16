import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Brand } from './Intro'
import { channels } from '../data/social'

export function Studio() {
  return (
    <section className="shell studio" id="studio" aria-labelledby="studio-title" data-reveal>
      <div className="studio-row">
        <img
          className="portrait"
          src="/images/self.png"
          width="170"
          height="170"
          loading="lazy"
          alt="Anthony Clark"
        />
        <div>
          <span className="label mb-3">Studio</span>
          <h2 id="studio-title">Anthony Clark</h2>
        </div>
        <p>
          I started building tools to cut down on repetitive work in IT support at Walmart. Nexco
          Media is where I share those projects, my experiments with local AI, and the movie props I
          build after hours.
        </p>
        <a
          className="line-link"
          href="/docs/Anthony_Clark_Resume.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Résumé <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="shell">
      <Brand />
      <nav className="flex flex-wrap items-center gap-x-6 gap-y-3" aria-label="Social profiles">
        {channels.map(({ name, url }) => (
          <a href={url} key={name} target="_blank" rel="noreferrer">
            {name}
            <ArrowUpRight size={14} />
          </a>
        ))}
      </nav>
      <a href="#top" className="top-link">
        Back to top <ArrowUp size={16} />
      </a>
    </footer>
  )
}
