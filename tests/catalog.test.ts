import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { catalogResults, catalogUrl, readCatalog } from '../src/data/catalog.ts'
import { projects, projectUrl, featured } from '../src/data/projects.ts'
import { builds, initialBuild } from '../src/data/builds.ts'

test('every detail link selects its own project on the full index', () => {
  const origin = 'https://nexcomedia.com'
  for (const p of projects) {
    const link = new URL(projectUrl(p), origin)
    assert.equal(link.pathname, '/projects')
    const { current, results } = catalogResults(readCatalog(link.search))
    assert.equal(current, p)
    assert.equal(results.length, projects.length)
  }
  assert.equal(new Set(featured).size, 4)
  assert.ok(featured.every((p) => p.image && p.repoUrl && !p.internal))
})

test('technology search and category selection round-trip in shareable URLs', () => {
  const state = { query: 'C++', filter: 'Hardware', selected: 'ghost-trap' } as const
  const roundTrip = readCatalog(new URL(catalogUrl(state), 'https://nexcomedia.com').search)
  assert.deepEqual(roundTrip, state)
  assert.equal(catalogResults(roundTrip).current.id, 'ghost-trap')
  assert.equal(catalogResults({ ...state, query: 'missing-build' }).current, undefined)
  assert.equal(readCatalog('?category=unknown').filter, 'All')
  assert.equal(catalogResults(readCatalog('?project=missing')).current, featured[0])
  assert.equal(catalogUrl(readCatalog('')), '/projects')
})

test('all three workbench builds have real media and three distinct controls within the image', () => {
  assert.deepEqual(new Set(builds.map((b) => b.project.id)), new Set(['proton-pack', 'pke-meter', 'ghost-trap']))
  for (const b of builds) {
    assert.equal(initialBuild(b.project.id), b)
    assert.ok(b.project.image && existsSync(`public${b.project.image}`))
    assert.equal(new URL(b.media.url).protocol, 'https:')
    assert.equal(new Set(b.notes.map((n) => n.title)).size, 3)
    for (const { x, y, text } of b.notes) {
      assert.ok(x >= 10 && x <= 90 && y >= 12 && y <= 88 && text)
    }
  }
  assert.equal(initialBuild('teensy-magnetometer').project.id, 'pke-meter')
  assert.equal(initialBuild('unknown'), builds[0])
})
