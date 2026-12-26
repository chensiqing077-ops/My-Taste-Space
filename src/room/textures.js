import * as T from 'three'
import { feature } from 'topojson-client'
import land from 'world-atlas/land-110m.json'
let seed = 731
export function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function canvas(w, h, draw) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d', { willReadFrequently: true }), w, h)
  return c
}
export function texture(c) {
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function grain(g, w, h, n) {
  let d = g.getImageData(0, 0, w, h)
  for (let i = 0; i < d.data.length; i += 4) {
    let a = (rand() - 0.5) * n
    for (let j = 0; j < 3; j++) d.data[i + j] += a
  }
  g.putImageData(d, 0, 0)
}
function circle(g, x, y, r, c) {
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
export function wood(color) {
  return texture(
    canvas(1024, 256, (g, w, h) => {
      g.fillStyle = color
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 780; i++) {
        let y = rand() * h
        g.strokeStyle = rand() < 0.45 ? '#25110023' : '#ffdb9d19'
        g.lineWidth = rand() * 1.5
        g.beginPath()
        for (let x = 0; x <= w; x += 10)
          g.lineTo(
            x,
            y +
              3 * Math.sin(x * 0.008 + y * 0.013) +
              10 * Math.sin(x * 0.005 + y * 0.032) * Math.exp(-((x - 460) ** 2) / 38000),
          )
        g.stroke()
      }
      grain(g, w, h, 14)
    }),
  )
}
export function plaster() {
  return texture(
    canvas(512, 512, (g, w, h) => {
      g.fillStyle = '#e6c7a7'
      g.fillRect(0, 0, w, h)
      grain(g, w, h, 14)
    }),
  )
}
export function rug() {
  return texture(
    canvas(1024, 768, (g, w, h) => {
      g.fillStyle = '#752f26'
      g.fillRect(0, 0, w, h)
      function diamond(x, y, r, c) {
        g.save()
        g.translate(x, y)
        g.rotate(0.7854)
        g.fillStyle = c
        g.fillRect(-r, -r, 2 * r, 2 * r)
        g.restore()
      }
      for (let i = 0; i < 8; i++) {
        g.lineWidth = [6, 5, 3, 30, 4, 8, 4, 2][i]
        g.strokeStyle = [
          '#dfb883',
          '#403326',
          '#cc9a68',
          '#532c25',
          '#efba81',
          '#a56236',
          '#332822',
          '#edb474',
        ][i]
        let a = [4, 10, 18, 37, 56, 63, 70, 77][i]
        g.strokeRect(a, a, w - 2 * a, h - 2 * a)
      }
      for (let x = 38; x < 1000; x += 27)
        for (let y of [37, 731]) {
          diamond(x, y, 8, '#deb078')
          diamond(x, y, 4, '#823c28')
        }
      for (let y = 64; y < 720; y += 27) for (let x of [37, 987]) diamond(x, y, 7, '#deb078')
      for (let x = 108; x < 940; x += 40)
        for (let y = 104; y < 685; y += 40) {
          diamond(x, y, 10, '#ad6444')
          diamond(x, y, 6, '#5e3029')
          diamond(x, y, 2, '#e6bc85')
        }
      for (let k of [1, 0.76, 0.51, 0.29, 0.14]) {
        diamond(512, 384, 207 * k, '#d7a668')
        diamond(512, 384, 203 * k, k === 0.76 ? '#934e36' : '#3f3830')
      }
      for (let a = 0; a < 32; a++) {
        let x = 512 + Math.cos(a * 0.19635) * 142,
          y = 384 + Math.sin(a * 0.19635) * 142
        diamond(x, y, 9, '#dbaf79')
        diamond(x, y, 4, '#763d2e')
      }
      grain(g, w, h, 42)
    }),
  )
}
export function landscape(i = 0) {
  return canvas(720, 480, (g, w, h) => {
    let sky = g.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, ['#99765f', '#789293', '#cdbd9b', '#8a827a'][i % 4])
    sky.addColorStop(0.64, '#ffda9f')
    sky.addColorStop(1, '#ab754e')
    g.fillStyle = sky
    g.fillRect(0, 0, w, h)
    circle(g, 440 + 91 * Math.sin(i), 178, 54, '#fff1c3')
    for (let j = 0; j < 5; j++) {
      g.fillStyle = ['#b88366', '#955d42', '#764d3b', '#4b4031', '#2d2922'][j]
      g.beginPath()
      g.moveTo(0, h)
      for (let x = 0; x <= w; x++)
        g.lineTo(
          x,
          214 + 48 * j + Math.sin(i + j + x * 0.01) * 37 + Math.cos(x * 0.021 + j * i) * 15 + rand() * 5,
        )
      g.lineTo(w, h)
      g.fill()
    }
    function tree(x, y, l, a, d) {
      let x2 = x + l * Math.sin(a),
        y2 = y - l * Math.cos(a)
      g.strokeStyle = '#32241e'
      g.lineWidth = d * 1.25
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x2, y2)
      g.stroke()
      if (d > 0) {
        tree(x2, y2, l * 0.77, a - 0.26 - rand() * 0.45, d - 1)
        tree(x2, y2, l * 0.76, a + 0.18 + rand() * 0.6, d - 1)
      } else
        for (let j = 0; j < 16; j++)
          circle(g, x2 + rand() * 32 - 16, y2 + rand() * 23 - 13, rand() * 9, '#493126bb')
    }
    tree(i % 2 ? 565 : 171, 405, 95, 0.06, 7)
    grain(g, w, h, 22)
  })
}
export function windowView() {
  return texture(
    canvas(640, 800, (g, w, h) => {
      g.fillStyle = '#ffedc1'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 120; i++) {
        let x = rand() * w,
          y = rand() * h
        if (x > 190 && x < 460 && y < 490) continue
        for (let j = 0; j < 50; j++)
          circle(
            g,
            x + rand() * 125 - 60,
            y + rand() * 125 - 60,
            rand() * 14,
            ['#a3642755', '#c9984388', '#ffe296bb', '#83804577'][j % 4],
          )
      }
      g.filter = 'blur(3px)'
      g.drawImage(g.canvas, 0, 0)
    }),
  )
}
export const atlas = canvas(1536, 768, (g, w, h) => {
  g.fillStyle = '#82988a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#e0bd84'
  g.strokeStyle = '#785533'
  g.lineWidth = 1.2
  for (let f of feature(land, land.objects.land).features)
    for (let poly of f.geometry.type === 'MultiPolygon'
      ? f.geometry.coordinates
      : [f.geometry.coordinates]) {
      g.beginPath()
      for (let ring of poly) {
        ring.forEach(([x, y], i) =>
          g[i ? 'lineTo' : 'moveTo'](((x + 180) * w) / 360, ((90 - y) * h) / 180),
        )
        g.closePath()
      }
      g.fill('evenodd')
      g.stroke()
    }
  g.strokeStyle = '#56463155'
  for (let i = 0; i < w; i += 64) g.strokeRect(i, 0, 64, h), g.strokeRect(0, i, w, 64)
  grain(g, w, h, 13)
})
export function light() {
  return texture(
    canvas(512, 512, (g, w, h) => {
      g.filter = 'blur(6px)'
      g.fillStyle = '#ffe4a18f'
      g.transform(1, -0.28, 0.28, 1, -30, 108)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) g.fillRect(i * 95, j * 86, 87, 79)
      g.filter = 'none'
      g.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 540; i++) circle(g, rand() * 390, rand() * 415, rand() * 12, '#0008')
    }),
  )
}
