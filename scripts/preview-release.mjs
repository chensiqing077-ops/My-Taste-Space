import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { pipeline } from 'node:stream'

const release = new URL('../published/index.html', import.meta.url)
const { size } = await stat(release)
const host = '127.0.0.1'
const port = Number(process.env.PORT ?? 8000)

const server = createServer((request, response) => {
  const pathname = new URL(request.url, `http://${host}`).pathname
  if (pathname !== '/' && pathname !== '/index.html') {
    response.writeHead(404).end()
    return
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': size,
  })
  if (request.method === 'HEAD') {
    response.end()
    return
  }
  pipeline(createReadStream(release), response, error => {
    if (error && error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error(error.message)
  })
})

server.listen(port, host, () => {
  console.log(`My Taste Space  http://${host}:${server.address().port}/`)
})
