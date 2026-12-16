import { ArrowUp, ArrowUpRight, ChevronDown } from 'lucide-react'
import { Brand, github } from './Intro'

const profiles = [
  ['GitHub', github],
  ['Reddit', 'https://www.reddit.com/user/SuperHands3869/'],
  ['YouTube', 'https://www.youtube.com/@nexcomedia1697'],
  ['TikTok', 'https://www.tiktok.com/@nexcomedia'],
  ['Instagram', 'https://www.instagram.com/nexcomedia/'],
]
const films = [
  ['tJ2tKEvZGIw', 'Ghostbusters proton beam'],
  ['WZGYdTfGNgQ', 'Planet Vegeta mockup'],
  ['OwWkHsjrHbk', 'Planet Earth render'],
  ['-A7nD_mlL9w', 'Motion-tracked face test'],
]

export function Studio({ showMedia }: { showMedia: boolean }) {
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
      <details id="social" open={showMedia}>
        <summary>
          Artwork &amp; motion tests <ChevronDown size={18} />
        </summary>
        <div className="art">
          {[
            ['Earth Render', '/images/art-1.jpg'],
            ['Purple Nexco Layout', '/images/art-2.jpg'],
            ['Game Title', '/images/art-3.jpg'],
          ].map(([name, path]) => (
            <a key={name} href={path} target="_blank" rel="noreferrer">
              <img loading="lazy" src={path} alt={name} />
            </a>
          ))}
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {films.map(([id, title]) => (
            <li key={id}>
              <a
                className="result"
                href={`https://www.youtube.com/watch?v=${id}`}
                target="_blank"
                rel="noreferrer"
              >
                {title} <ArrowUpRight size={17} />
              </a>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="shell">
      <Brand />
      <nav className="flex flex-wrap items-center gap-x-6 gap-y-3" aria-label="Social profiles">
        {profiles.map(([name, url]) => (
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
