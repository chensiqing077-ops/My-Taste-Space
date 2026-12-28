import { test } from 'node:test'
import assert from 'node:assert/strict'
import { record, toRow, selectYear } from '../src/shared/schema.js'

test('edited music and travel cards retain media for annual export', () => {
  const image = 'data:image/jpeg;base64,/9j/2Q=='
  const audio = new Blob(['demo'], { type: 'audio/mpeg' })
  const common = { createdAt: 1, date: '2026-12-28', image }
  const entries = [
    { ...common, id: 'm', module: 'music', title: 'Low Sun', note: 'The Tides', audio },
    { ...common, id: 't', module: 'travel', title: '杭州', location: { lat: 30.25, lon: 120.16 } },
  ]
  const edited = entries.map(e => record(toRow({ ...record(toRow(e)), tags: ['冬日'] })))
  const cards = selectYear(edited, 2026)
  assert.deepEqual(cards.map(e => e.image), [image, image])
  assert.equal(cards[0].audio, audio)
  assert.equal(cards[0].note, 'The Tides')
  assert.equal(cards[1].title, '杭州')
  assert.deepEqual(cards[1].location, entries[1].location)
})
