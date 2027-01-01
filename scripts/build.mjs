import { build } from 'esbuild'
import { readFileSync as read, readdirSync as files, writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const text = (file) => read(file, 'utf8')
const uri = (path, type) => 'data:' + type + ';base64,' + read('assets/' + path).toString('base64')
const licenses = () =>
  [
    'LICENSE',
    'licenses/THIRD_PARTY_NOTICES.md',
    ...files('licenses')
      .filter((f) => f !== 'THIRD_PARTY_NOTICES.md')
      .sort()
      .map((f) => 'licenses/' + f),
  ]
    .map(text)
    .join('\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
async function mediaViews() {
  const books = 'src/modules/books/shelf/'
  const movies = 'src/modules/movies/cinema/'
  const bundle = await build({
    entryPoints: [books + 'src/ReaderShelf.tsx'], bundle: true, minify: true,
    jsx: 'automatic', write: false, target: 'es2022', legalComments: 'inline',
  })
  const grain = 'data:image/png;base64,' + read(books + 'wood-grain.png').toString('base64')
  const script = code => '<script>' + code.replaceAll('</script', '<\\/script') + '</script>'
  const css = name => '<style>' + text(name) + '</style>'
  const cinema = text(movies + 'index.html')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => css(movies + file))
    .replace(/url\((newsreader-[^)]+)\)/g, (_, file) =>
      'url(data:font/woff2;base64,' + read(movies + file).toString('base64') + ')')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => script(text(movies + file)))
  return {
    BOOK_VIEW: JSON.stringify('<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
      css(books + 'theme.css') + css(books + 'room.css') + '<div id="root"></div>' +
      script(bundle.outputFiles[0].text.replaceAll('WOOD_TEXTURE', grain)) + '</html>'),
    MOVIE_VIEW: JSON.stringify(cinema),
  }
}

async function compile() {
  const shelf = await build({
    entryPoints: ['src/modules/music/shelf.js'], bundle: true, minify: true, write: false,
    target: 'es2022', legalComments: 'inline',
  })
  const { outputFiles } = await build({
    entryPoints: ['src/main.js'],
    define: {
      ...await mediaViews(),
      TRAVEL_JOURNAL: JSON.stringify(text('Travel-完整交接包-v1.0/Travel.html')),
      MUSIC_SHELF: JSON.stringify(text('src/modules/music/shelf.html') +
      '<script>' + shelf.outputFiles[0].text.replaceAll('</script', '<\\/script') + '</script>') },
    bundle: true,
    minify: true,
    write: false,
    target: 'es2022',
    legalComments: 'inline',
  })
  const models = Object.fromEntries(
    files('assets/glb')
      .sort()
      .filter((f) => f.endsWith('.glb'))
      .map((f) => [f.slice(0, -4), uri('glb/' + f, 'model/gltf-binary')]),
  )
  const samples = files('assets/photos')
    .filter((f) => /\.jpg$/i.test(f))
    .sort()
    .map((f) => uri('photos/' + f, 'image/jpeg'))
  const values = {
    STYLES: text('src/styles/main.css')
      .replace('WENKAI', uri('fonts/cafe-wenkai.woff2', 'font/woff2'))
      .replace('CAVEAT', uri('fonts/caveat.woff2', 'font/woff2')),
    MODELS: JSON.stringify(models),
    SAMPLEART: JSON.stringify(samples),
    MUSIC: uri('audio/bossa-antigua.mp3', 'audio/mpeg'),
    APP_CODE: outputFiles[0].text.replaceAll('</script', '<\\/script'),
    NOTICES: licenses(),
  }
  return text('src/index.html')
    .replace('/*STYLES*/', 'STYLES')
    .replace(/STYLES|MODELS|SAMPLEART|MUSIC|APP_CODE|NOTICES/g, (k) => values[k])
}
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 5173)
  createServer(async (req, res) => {
    if (!['/', '/index.html'].includes(req.url.split('?')[0])) return res.writeHead(404).end()
    try {
      const html = await compile()
      res
        .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        .end(html)
    } catch (e) {
      console.error(e)
      res.writeHead(500).end(String(e))
    }
  }).listen(port, '127.0.0.1', () => console.log('My Taste Space  http://127.0.0.1:' + port))
} else {
  mkdirSync('dist', { recursive: true })
  writeFileSync('dist/index.html', await compile())
  console.log('Built dist/index.html')
}
