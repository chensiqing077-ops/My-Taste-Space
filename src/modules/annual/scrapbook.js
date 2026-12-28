import { cover, latin, print, rule, type } from './drawing.js'

const script = 'Caveat, cursive'
const names = ['Reading.', 'Cinema.', 'Music.', 'Travel.']
const months = 'Jan. Feb. Mar. Apr. May Jun. Jul. Aug. Sep. Oct. Nov. Dec.'.split(' ')

function handwriting(g, value, x, y, size, angle = -0.07) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.font = '500 ' + size + 'px ' + script
  g.textAlign = 'left'
  g.fillText(value, 0, 0)
  g.restore()
}

function heading(g, { i, year, stats }) {
  g.fillStyle = '#fff9ea'
  handwriting(g, names[i], 31, 76, 65)
  type(g, year + '   /   ' + stats, 567, 56, 21, 268, 'k,serif', 'right')
}

function collage(g, data) {
  const { entries, bg, caption, i } = data
  const hero = entries[0]
  if (hero?.photo) cover(g, hero.photo, 0, 0, 600, 600)
  g.fillStyle = bg + '85'
  g.fillRect(0, 0, 600, 600)
  const shade = g.createLinearGradient(0, 0, 0, 600)
  shade.addColorStop(0, '#100e16cb')
  shade.addColorStop(0.52, '#110b1652')
  shade.addColorStop(1, '#100c18eb')
  g.fillStyle = shade
  g.fillRect(0, 0, 600, 600)
  heading(g, data)
  const boxes = [
    [300, 307, 267, 315],
    [105, 206, 135, 170],
    [486, 418, 154, 160],
    [449, 159, 202, 112],
    [148, 450, 182, 121],
    [512, 265, 100, 114],
  ]
  entries.forEach((item, j) => {
    const [x, y, w, h] = boxes[j]
    const cx = i % 2 ? 600 - x : x
    if (!item.photo || j === 4) print(g, item, cx, y, w, h, j === 4 ? -0.09 : 0)
    else {
      g.save()
      g.shadowColor = '#0b091854'
      g.shadowBlur = 18
      cover(g, item.photo, cx - w / 2, y - h / 2, w, h)
      g.restore()
    }
  })
  g.fillStyle = '#fff7df'
  type(g, caption, 32, 567, 27, 355, 'k,serif', 'left')
  if (hero) handwriting(g, hero.date.replaceAll('-', ' / '), 394, 568, 31)
}

// Seed the chalk particles so preview and download use the same marks.
function fireworks(g, data) {
  const { entries, palette, caption, i } = data
  g.fillStyle = ['#221326c7', '#132339db', '#302049d4'][palette]
  g.fillRect(0, 0, 600, 600)
  let seed = 312 + i
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function dust(x, y, r) {
    g.fillRect(x + (random() - 0.5) * r, y + (random() - 0.5) * r, 1.6, 1.6)
  }
  const colors = [
    ['#f6ba95', '#ffe19b', '#e4b6d1', '#a7dfd8'],
    ['#b6d5ec', '#e1d7bf', '#ecc3c4', '#b4dac2'],
    ['#ffbad5', '#ffeb94', '#a6ebff', '#e2c5ff'],
  ][palette]
  const bursts = [
    [155, 205, 81],
    [398, 165, 73],
    [322, 320, 95],
    [477, 391, 68],
  ]
  bursts.forEach(([cx, cy, radius], j) => {
    g.fillStyle = colors[(j + i) % 4]
    for (let step = 0; step < 620; step++) {
      const t = step / 620
      dust(300 + (cx - 300) * t + Math.sin(t * Math.PI) * (j % 2 ? 46 : -52), 535 + (cy - 535) * t, 5)
    }
    for (let ray = 0; ray < 15; ray++) {
      const angle = (ray * 2 * Math.PI) / 15 + random() * 0.14
      const length = radius * (0.62 + random() * 0.45)
      for (let n = 0; n < 185; n++) {
        const t = random()
        dust(
          cx + Math.cos(angle) * length * t,
          cy + Math.sin(angle) * length * t + 12 * t * t,
          4 + t * 3,
        )
      }
    }
  })
  for (let n = 0; n < 66; n++) {
    g.fillStyle = colors[n % 4]
    const x = 24 + random() * 550,
      y = 90 + random() * 425
    if (n % 8 === 0) type(g, '✦', x, y, 20, 32, 'serif')
    else g.fillRect(x, y, 2, 2)
  }
  const boxes = [
    [190, 380, 136, 119],
    [492, 248, 111, 85],
    [78, 291, 95, 100],
    [302, 176, 99, 88],
    [404, 474, 88, 82],
    [73, 474, 92, 72],
  ]
  entries.forEach((item, j) => {
    const [x, y, w, h] = boxes[j]
    if (item.photo) cover(g, item.photo, x - w / 2, y - h / 2, w, h)
    else print(g, item, x, y, w, h)
  })
  heading(g, data)
  type(g, caption, 300, 571, 25, 520, 'k,serif')
}

function cards(g, { entries, caption, year, i, bg, ink, palette, stats }) {
  g.fillStyle = ['#312020', '#364354', '#746a9b'][palette]
  g.fillRect(0, 0, 600, 600)
  const papers = ['#192131', '#f5d7ab', '#80513e', '#bfd0bd', '#252737', bg]
  papers.forEach((color, j) => {
    g.save()
    g.shadowColor = '#09051277'
    g.shadowBlur = 18
    g.shadowOffsetY = -4
    g.beginPath()
    g.roundRect(99 - j * 8, 35 + j * 21, 332 + j * 16, 525 - j * 42, 17)
    g.fillStyle = color
    g.fill()
    g.strokeStyle = '#fff8de99'
    g.stroke()
    g.restore()
  })
  g.fillStyle = ink
  handwriting(g, names[i], 82, 205, 51)
  type(g, stats, 447, 185, 17, 178, 'k,serif', 'right')
  g.save()
  g.translate(514, 215)
  g.rotate(Math.PI / 2)
  type(g, year, 80, 0, 77, 210, latin)
  g.restore()
  const boxes = [
    [267, 308, 146, 154],
    [130, 267, 88, 81],
    [395, 347, 94, 88],
    [396, 245, 81, 61],
    [133, 369, 81, 64],
    [225, 222, 64, 42],
  ]
  if (entries.length === 1) boxes[0] = [264, 303, 217, 162]
  entries.forEach((item, j) => print(g, item, ...boxes[j], [-0.045, 0.1, -0.08, 0.07, -0.13, 0.09][j]))
  type(g, caption, 265, 433, 22, 358, 'k,serif')
}

function diary(g, { entries, year, group, stats, caption, bg, palette }) {
  const first = entries[0]
  if (first?.photo) cover(g, first.photo, 0, 0, 600, 600)
  g.fillStyle = bg + '99'
  g.fillRect(0, 0, 600, 600)
  g.save()
  g.shadowColor = '#0e09064d'
  g.shadowBlur = 16
  g.fillStyle = '#fffaf0'
  g.fillRect(38, 16, 524, 561)
  g.restore()
  const accent = ['#95452c', '#416362', '#8a4971'][palette]
  const month = first ? Number(first.date.slice(5, 7)) : null
  g.fillStyle = accent
  handwriting(g, month ? months[month - 1] : year, 71, 82, 65)
  type(g, stats, 535, 63, 21, 260, 'k,serif', 'right')
  if (month) {
    const start = new Date(first.date.slice(0, 7) + '-01T00:00:00Z')
    const offset = (start.getUTCDay() + 6) % 7
    start.setUTCMonth(start.getUTCMonth() + 1, 0)
    const dates = new Set(
      group
        .filter((item) => item.date.slice(0, 7) === first.date.slice(0, 7))
        .map((item) => Number(item.date.slice(8))),
    )
    Array.from('一二三四五六日').forEach((d, j) => type(g, d, 195 + j * 35, 107, 15, 30))
    for (let day = 1; day <= start.getUTCDate(); day++) {
      const n = offset + day - 1,
        x = 195 + (n % 7) * 35,
        y = 133 + Math.floor(n / 7) * 25
      g.fillStyle = '#433732'
      if (dates.has(day)) {
        g.fillStyle = accent
        g.beginPath()
        g.ellipse(x, y - 6, 14, 11, -0.25, 0, 2 * Math.PI)
        g.fill()
        g.fillStyle = '#fffaf0'
      }
      type(g, String(day), x, y, 16, 30, latin)
    }
  }
  const boxes = [
    [146, 431, 144, 163, -0.07],
    [110, 165, 93, 115, 0.05],
    [482, 147, 101, 89, -0.07],
    [490, 239, 80, 67, 0.05],
    [229, 486, 79, 81, 0.1],
    [119, 254, 79, 56, -0.08],
  ]
  entries.forEach((item, j) => print(g, item, ...boxes[j]))
  const seam = g.createLinearGradient(0, 280, 0, 326)
  ;['#fffaf0', '#dad2c3', '#514840', '#ddd5c9', '#fffaf0'].forEach((color, j) =>
    seam.addColorStop(j / 4, color),
  )
  g.fillStyle = seam
  g.fillRect(38, 280, 524, 46)
  for (const x of [78, 137, 251, 349, 463, 522]) {
    g.fillStyle = '#594d3d'
    for (const y of [284, 322]) {
      g.beginPath()
      g.arc(x, y, 6, 0, 2 * Math.PI)
      g.fill()
    }
    g.fillStyle = '#514e4a'
    g.fillRect(x - 4, 282, 8, 42)
    g.fillStyle = '#d4d2c9'
    g.fillRect(x - 2, 282, 3, 40)
  }
  g.fillStyle = accent
  type(g, first?.date || year, 289, 373, 22, 250, latin, 'left')
  type(g, caption, 289, 412, 24, 250, 'k,serif', 'left')
  g.fillStyle = '#564437'
  const rest = entries.slice(1, 5)
  rest.forEach((entry, j) => {
    const y = 445 + j * 30
    rule(g, 290, y + 6, 240)
    type(
      g,
      entry.date.slice(5).replace('-', '.') + '   ' + entry.title,
      291,
      y,
      16,
      232,
      'k,serif',
      'left',
    )
  })
  if (!rest.length && first)
    type(g, first.note || first.tags?.join(' · ') || '', 290, 453, 18, 242, 'k,serif', 'left')
}

export function scrapbook(g, data) {
  const render = [collage, fireworks, cards, diary][data.style - 3]
  render(g, data)
}
