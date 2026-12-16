import { describe, it } from 'node:test'
import { strictEqual } from 'node:assert'
import { toRelativeTimeString } from '../src/utils/dateUtils.ts'

describe('toRelativeTimeString', () => {
  it('returns "just now" for dates a few seconds in the past', () => {
    const date = new Date(Date.now() - 5000)
    strictEqual(toRelativeTimeString(date), 'just now')
  })

  it('formats minutes in the past', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000)
    strictEqual(toRelativeTimeString(date), '5 minutes ago')
  })

  it('formats seconds in the future', () => {
    const date = new Date(Date.now() + 30 * 1000)
    strictEqual(toRelativeTimeString(date), 'in a few seconds')
  })

  it('formats minutes in the future', () => {
    const date = new Date(Date.now() + 3 * 60 * 1000)
    strictEqual(toRelativeTimeString(date), 'in 3 minutes')
  })
})
