import test from 'node:test'
import assert from 'node:assert/strict'
import { letterData, letterText, readLetter, textThemes } from '../src/shared/letter-export.js'

test('TXT and letter JSON agree on the year and preserve notes without embedded photos', () => {
  const book = {title:'窗边', note:'海边\n海边的风', tags:['风景'], module:'books', date:'2026-04-12', image:'photo'}
  const data = letterData([book, {...book, date:'2024-01-01'}], {year:'2026'})
  assert.equal(data.entries.length, 1)
  const text = letterText(data.entries)
  assert.match(text, /窗边\n标签　风景\n海边\n海边的风/)
  assert.ok(!text.includes('photo'))
  assert.equal(readLetter(JSON.stringify(data), true), text)
  assert.equal(readLetter(text, false), text)
  assert.throws(() => readLetter('{"entries":[]}', true))
})

test('keyword evidence counts a repeated term once per line', () => {
  const text = 'Cloud cloud\nCloud by the sea'
  const [term, lines] = textThemes(text)[0]
  assert.equal(term, 'cloud')
  assert.deepEqual(lines, text.split('\n'))
})
