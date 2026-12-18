import { categories, findProjects, featured, type Filter } from './projects.ts'

export interface CatalogState {
  query: string
  filter: Filter
  selected: string
}

export function readCatalog(search: string): CatalogState {
  const params = new URLSearchParams(search)
  return {
    query: params.get('q') ?? '',
    filter: categories.find((name) => name === params.get('category')) ?? 'All',
    selected: params.get('project') ?? '',
  }
}

export function catalogUrl(state: CatalogState) {
  const params = new URLSearchParams()
  if (state.query) params.set('q', state.query)
  if (state.filter !== 'All') params.set('category', state.filter)
  if (state.selected) params.set('project', state.selected)
  return params.size ? `/projects?${params}` : '/projects'
}

export function catalogResults(state: CatalogState) {
  const results = findProjects(state.query, state.filter)
  const priority = (id: string) => {
    const index = featured.findIndex((p) => p.id === id)
    return index === -1 ? featured.length : index
  }
  results.sort((a, b) => priority(a.id) - priority(b.id))
  const current = results.find((p) => p.id === state.selected) ?? results[0]
  return { results, current }
}
