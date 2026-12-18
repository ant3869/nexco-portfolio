import { useLayoutEffect } from 'react'
import { Header, Intro } from './components/Intro'
import News from './components/News'
import Projects from './components/Projects'
import Engineering from './components/Engineering'
import { Studio, Footer } from './components/Studio'
import Social from './components/Social'
import Contact from './components/Contact'
import { useMotion } from './useMotion'

const route = location.protocol === 'file:' ? '/' : location.pathname.replace(/\/+$/, '') || '/'
const legacy = new Map([
  ['/about', 'studio'],
  ['/projects', 'work'],
  ['/contact', 'contact'],
  ['/social', 'social'],
])
const landing = legacy.get(route)

export default function App() {
  useMotion()
  useLayoutEffect(() => {
    const anchor = location.hash.slice(1) || landing
    if (!anchor) return
    if (landing) history.replaceState(null, '', `/${location.search}#${anchor}`)
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  if (route !== '/' && !landing)
    return (
      <main className="shell py-32 space-y-8">
        <h1 className="text-3xl">Page not found</h1>
        <a className="btn primary" href="/">
          Back to Nexco Media
        </a>
      </main>
    )
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <News />
        <Intro />
        <Projects archiveOpen={landing === 'work'} />
        <Engineering />
        <Social />
        <Studio />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
