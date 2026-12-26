import test from 'node:test'
import assert from 'node:assert/strict'
import { keys, record, toRow, selectYear } from '../src/shared/schema.js'
import { views } from '../src/room/capture.js'
const base = {
  id: 'fixture',
  module: 'books',
  title: '雾',
  date: '2024-02-29',
  createdAt: 1,
  note: '一句话',
  tags: ['冬季', '散步'],
}
test('storage IDs remain compatible', () =>
  assert.deepEqual(keys, ['books', 'music', 'movies', 'travel', 'life']))
test('old rows have a derived date', () =>
  assert.match(record({ id: 'a', title: '旧书', time: 1, type: 0 }).date, /^19(69|70)-/))
test('valid leap day, tags and year survive storage', () => {
  const v = record(toRow(base))
  assert.deepEqual(v.tags, base.tags)
  assert.equal(v.date, base.date)
  assert.throws(() => toRow({ ...base, date: '2025-02-29' }))
})
test('coordinates and files are required where applicable', () => {
  for (const module of ['movies', 'music', 'travel', 'unknown'])
    assert.throws(() => toRow({ ...base, module }))
  assert.throws(() => toRow({ ...base, module: 'travel', location: { lat: 91, lon: 40 } }))
  assert.equal(
    record(toRow({ ...base, module: 'travel', location: { lat: 0, lon: 0 } })).location.lon,
    0,
  )
})
test('annual filter omits other years and life, sorts by collection date', () => {
  const more = { ...base, date: '2024-08-05' }
  assert.deepEqual(
    selectYear([base, { ...base, module: 'life' }, more, { ...base, date: '2023-08-10' }], 2024),
    [more, base],
  )
})
test('all room cameras have distinct positions and subjects', () => {
  for (const id of ['room', 'books', 'projector', 'movies', 'travel', 'music']) {
    const [from, to] = views[id]
    assert.notDeepEqual(from, to)
  }
})
