import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../', import.meta.url))
const published = join(project, 'published', 'index.html')
const [action, sourcePath = join(project, 'dist', 'release-source')] = process.argv.slice(2)
const source = resolve(sourcePath)
const htmlParts = [
  ['ROOM_STYLE', 'room.css'],
  ['INTRO_MARKUP', 'intro-attribute.txt'],
  ['INTRO_BOOTSTRAP', 'intro.js'],
  ['ROOM_AUDIO', 'room.mp3'],
  ['ROOM_ASSETS', 'room-assets.js'],
  ['ROOM_APP', 'room-app.js'],
]
const marker = name => `__MY_TASTE_SPACE_${name}__`

function takeSection(text, startTag, endTag, sectionMarker, from = 0) {
  const opening = text.indexOf(startTag, from)
  const start = opening + startTag.length
  const end = text.indexOf(endTag, start)
  if (opening < 0 || end < start || text.includes(sectionMarker)) {
    throw new Error(`Could not locate the release section ${sectionMarker}`)
  }
  return [text.slice(0, start) + sectionMarker + text.slice(end), text.slice(start, end)]
}

function putSection(text, name, contents) {
  const token = marker(name)
  const offset = text.indexOf(token)
  if (offset < 0 || text.indexOf(token, offset + token.length) >= 0) {
    throw new Error(`Expected exactly one ${token} in the template`)
  }
  return text.slice(0, offset) + contents + text.slice(offset + token.length)
}

function extract() {
  let html = readFileSync(published, 'utf8')
  const sections = new Map()
  function take(name, start, end, from) {
    const [template, content] = takeSection(html, start, end, marker(name), from)
    html = template
    sections.set(name, content)
  }

  take('ROOM_STYLE', '<style>', '</style>')
  take('INTRO_MARKUP', 'data-intro="', '"></iframe>', html.indexOf('<iframe id="introGate"'))
  take('INTRO_BOOTSTRAP', '<script>', '</script>')
  take('ROOM_AUDIO', '<audio hidden id="player" src="data:audio/mpeg;base64,', '" preload="none"')
  take('ROOM_ASSETS', '<script>\n    ', '</script>', html.indexOf('window.models = ') - '<script>\n    '.length)
  take('ROOM_APP', '<script>', '</script>', html.indexOf(marker('ROOM_ASSETS')))

  const [room, travel] = takeSection(sections.get('ROOM_APP'), 'H8.srcdoc=', ',mW.after(H8)', marker('TRAVEL_PAGE'))
  sections.set('ROOM_APP', room)
  const audio = Buffer.from(sections.get('ROOM_AUDIO'), 'base64')
  if (audio.toString('base64') !== sections.get('ROOM_AUDIO')) throw new Error('Could not recover the exact room audio')

  mkdirSync(join(source, '..'), { recursive: true })
  mkdirSync(source)
  writeFileSync(join(source, 'index.template.html'), html)
  writeFileSync(join(source, 'travel.template.js'), travel)
  for (const [name, filename] of htmlParts) {
    writeFileSync(join(source, filename), name === 'ROOM_AUDIO' ? audio : sections.get(name))
  }
  console.log(`Editable release files: ${source}`)
}

function build() {
  let html = readFileSync(join(source, 'index.template.html'), 'utf8')
  for (const [name, filename] of htmlParts) {
    const bytes = readFileSync(join(source, filename))
    let contents = bytes.toString(name === 'ROOM_AUDIO' ? 'base64' : 'utf8')
    if (name === 'ROOM_APP') {
      contents = putSection(contents, 'TRAVEL_PAGE', readFileSync(join(source, 'travel.template.js'), 'utf8'))
    }
    html = putSection(html, name, contents)
  }
  const output = join(project, 'dist', 'rebuilt-release')
  mkdirSync(output, { recursive: true })
  writeFileSync(join(output, 'index.html'), html)
  console.log(`Built ${join(output, 'index.html')}`)
  console.log(`SHA-256 ${createHash('sha256').update(html).digest('hex')}`)
}

if (action === 'extract') extract()
else if (action === 'build') build()
else {
  console.error('Usage: node scripts/release-source.mjs <extract|build> [source-directory]')
  process.exitCode = 1
}
