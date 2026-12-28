import test from 'node:test'
import assert from 'node:assert/strict'
import { journalRows } from '../src/modules/travel/bridge.js'
import { record, toRow, selectYear } from '../src/shared/schema.js'

const image = 'data:image/jpeg;base64,AAAA'
const entry = {
  id: '42', name: '杭州', land: '湖岸', x: 120, y: 30, date: '2026-08-01',
  note: '傍晚', items: [{ text: 'hello' }, { src: image }],
}

test('journal excludes examples and preserves older travel records', () => {
  const samples = ['hz2', 'ty2', 'bk3', 'fr2', 'sy2'].map(id => ({ ...entry, id }))
  assert.deepEqual(journalRows(samples, [{ type: 3, id: 'legacy' }]), { rows: [], stale: [] })
})

test('journal photo and stable id survive annual selection, edits and deletion', () => {
  const { rows } = journalRows([entry], [])
  const [v] = selectYear(rows.map(record), 2026)
  assert.equal(toRow(v).photo, image)
  assert.equal(v.id, 'journal:42')
  assert.equal(v.title, '湖岸')
  assert.deepEqual(v.location, { lat: 30, lon: 120 })
  assert.deepEqual(journalRows([entry], rows), { rows: [], stale: [] })
  const cover = 'data:image/png;base64,BBBB'
  const edit = journalRows([{ ...entry, land: '', cover }], rows)
  assert.equal(edit.rows[0].time, v.createdAt)
  assert.equal(edit.rows[0].photo, cover)
  assert.equal(edit.rows[0].title, entry.name)
  assert.deepEqual(journalRows([], edit.rows).stale, [v.id])
})
