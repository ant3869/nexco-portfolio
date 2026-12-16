import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { channels, collections, filters, reposFrom, threadsFrom } from '../src/data/social.ts'
import { topUploads } from '../functions/api/youtube.ts'

test('all six channels have a profile and four featured posts open real media', () => {
  assert.equal(new Set(filters).size, 7)
  assert.equal(new Set(channels.map((c) => c.url)).size, 6)
  assert.equal(collections.Featured.length, 4)
  assert.equal(collections.YouTube.length, 4)
  for (const posts of Object.values(collections)) {
    assert.equal(new Set(posts.map((p) => p.url)).size, posts.length)
    for (const post of posts) {
      if (post.image?.startsWith('/')) assert.ok(existsSync(`public${post.image}`))
      if (post.artwork) assert.equal(post.url, post.image)
      else {
        const channel = channels.find((c) => c.name === post.network)
        assert.ok(channel)
        assert.equal(new URL(post.url).origin, new URL(channel.url).origin)
      }
      if (post.player)
        assert.ok(
          ['www.youtube-nocookie.com', 'www.tiktok.com'].includes(new URL(post.player).hostname),
        )
    }
  }
})

test('repository ranking accepts only original public work by ant3869', () => {
  const r = {
    owner: { login: 'ant3869' },
    fork: false,
    private: false,
    name: 'first',
    stargazers_count: 1,
    forks_count: 0,
  }
  const items = [
    r,
    { ...r, name: 'second', stargazers_count: 4 },
    { ...r, name: '../bad' },
    { ...r, private: true },
    { ...r, fork: true },
    { ...r, owner: { login: 'other' } },
  ]
  assert.deepEqual(
    reposFrom({ items }).map((repo) => repo.name),
    ['second', 'first'],
  )
  assert.deepEqual(reposFrom({ message: 'Rate limit' }), [])
})

test('top threads exclude deleted, mature, spoiler, third-party and malformed posts', () => {
  const p = {
    title: 'meter',
    author: 'SuperHands3869',
    over_18: false,
    subreddit: 'electronics',
    score: 14,
    num_comments: 4,
    permalink: '/r/electronics/comments/1a2bc3/meter/',
  }
  const children = [
    p,
    { ...p, title: 'prop', score: 32, permalink: '/r/electronics/comments/ab01/prop/' },
    { ...p, over_18: true },
    { ...p, author: 'other' },
    { ...p, removed_by_category: 'moderator' },
    { ...p, spoiler: true },
    { ...p, permalink: '//example.com' },
  ].map((data) => ({ data }))
  assert.deepEqual(
    threadsFrom({ data: { children } }).map((t) => t.title),
    ['prop', 'meter'],
  )
  assert.deepEqual(threadsFrom(null), [])
})

test('recent YouTube ranking checks owner and views and preserves XML titles', () => {
  const entry = (id: string, views: string, channel = 'UCIVPok4QVfmvv-UqZo7RRhw') =>
    `<entry><yt:videoId>${id}</yt:videoId><yt:channelId>${channel}</yt:channelId><title>Light &amp; sound</title><media:statistics views="${views}"/></entry>`
  const data =
    entry('OwWkHsjrHbk', '32') +
    entry('tJ2tKEvZGIw', '52') +
    entry('WZGYdTfGNgQ', '13', 'other') +
    entry('bad', '23') +
    entry('-A7nD_mlL9w', '?')
  assert.deepEqual(
    topUploads(data).map((v) => v.views),
    [52, 32],
  )
  assert.equal(topUploads(data)[0].title, 'Light & sound')
  assert.deepEqual(topUploads('<html>Unavailable</html>'), [])
})
