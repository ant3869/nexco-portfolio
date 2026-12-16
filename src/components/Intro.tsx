import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Github, Menu, X } from 'lucide-react'
import Field from './Field'

export const github = 'https://github.com/ant3869'
const links = ['Work', 'Engineering', 'Social', 'Studio']

export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Nexco Media home">
      <img src="/images/logo-mark.png" width="42" height="42" alt="" />
      Nexco Media
    </a>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section[id]')]
    function update() {
      const current = sections.filter((s) => s.getBoundingClientRect().top <= 130).at(-1)
      setActive(current?.id ?? '')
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
  }, [])
  return (
    <header ref={header}>
      <div className="shell bar">
        <Brand />
        <a className="btn btn-sm ml-auto md:hidden" href="#contact">
          Get in touch <ArrowUpRight size={17} />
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
              href={`#${label.toLowerCase()}`}
              aria-current={active === label.toLowerCase() ? 'location' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="btn btn-sm ml-auto hidden md:inline-flex" href="#contact" data-magnet>
          Get in touch <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  )
}

export function Intro() {
  return (
    <section className="shell intro" aria-label="Nexco Media">
      <div className="hero-copy">
        <h1>
          Software tools.
          <br />
          <span>AI systems.</span>
        </h1>
        <p>
          I’m Anthony Clark. I build tools that automate IT work, run AI locally, and bring movie
          props to life.
        </p>
        <div className="flex gap-3 sm:gap-4">
          <a className="btn primary" href="#work" data-magnet>
            Explore work <ArrowDown size={18} />
          </a>
          <a className="btn" href={github} target="_blank" rel="noreferrer" data-magnet>
            <Github className="mr-0.5" size={18} /> GitHub <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <Field />
    </section>
  )
}
