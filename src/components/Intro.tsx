import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react'
import Field from './Field'

export const github = 'https://github.com/ant3869'
export const resume = '/docs/Anthony_Clark_Resume.pdf'
const links = ['Work', 'Engineering', 'Social', 'Studio', 'Contact']

export function Brand() {
  return (
    <a className="brand" href={location.pathname.startsWith('/projects') ? '/' : '#top'} aria-label="Nexco Media home">
      <img src="/images/logo-mark.png" width="42" height="42" alt="" />
      Nexco Media
    </a>
  )
}

export function Header({ catalog }: { catalog: boolean }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')]
    function update() {
      const current = sections.filter((s) => s.getBoundingClientRect().top <= 130).at(-1)
      setActive(catalog ? 'work' : current?.id ?? '')
    }
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape' && toggle.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    function follow(e: MouseEvent) {
      if ((e.target as Element).closest('header a')) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('click', follow)
    window.addEventListener('scroll', update, { passive: true })
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    update()
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('click', follow)
      window.removeEventListener('scroll', update)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [catalog])
  return (
    <header ref={header}>
      <div className="shell bar">
        <Brand />
        <a
          className="btn btn-sm ml-auto md:hidden"
          href={resume}
          target="_blank"
          rel="noreferrer"
          aria-label="Résumé (PDF)"
        >
          Résumé <ArrowUpRight size={16} />
        </a>
        <button
          type="button"
          ref={toggle}
          className="icon md:hidden"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav aria-label="Sections" id="navigation" data-open={open}>
          {links.map((label) => (
            <a
              key={label}
              href={`${catalog ? '/' : ''}#${label.toLowerCase()}`}
              aria-current={active === label.toLowerCase() ? 'location' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          className="btn btn-sm hidden md:inline-flex"
          href={resume}
          target="_blank"
          rel="noreferrer"
          aria-label="Résumé (PDF)"
        >
          Résumé <ArrowUpRight size={16} />
        </a>
      </div>
    </header>
  )
}

export function Intro() {
  return (
    <section className="shell intro" aria-label="Nexco Media">
      <div className="hero-copy">
        <span className="author">Anthony Clark</span>
        <h1>
          Software engineer
          <br />
          <span>&amp;</span> prop builder
        </h1>
        <p>
          I automate IT support, run AI models locally, and build movie props with sensors, servos,
          and sound.
        </p>
        <div className="flex items-center gap-7">
          <a className="btn primary" href="#work" data-magnet>
            Explore work <ArrowDown size={18} />
          </a>
          <a className="line-link" href={github} target="_blank" rel="noreferrer" data-magnet>
            GitHub <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <Field />
    </section>
  )
}
