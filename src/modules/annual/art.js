import { canvas, cover, latin, pad, print, rule, song, type } from './drawing.js'
import { scrapbook } from './scrapbook.js'
import { core, selectYear } from '../../shared/schema.js'

export const tiles = ['书架', '阅读', '放映机', '旅行', '房间全景', '电影', '地球仪', '音乐', '唱片机']
export const shots = { 0: 'books', 2: 'projector', 4: 'room', 6: 'travel', 8: 'music' }
export const slots = [1, 5, 7, 3]
export const styles = [
  '年度颁奖礼',
  '纸上档案',
  '幻灯转盘',
  '光影拼贴',
  '粉笔烟花',
  '时光叠卡',
  '活页手帐',
]
export const palettes = [
  ['美拉德', '#793628', '#433027', '#a56037', '#545334', '#fff0d1'],
  ['莫兰迪', '#bec8be', '#acaebe', '#d3bcb1', '#a8bdc2', '#302f35'],
  ['马卡龙', '#ffcccd', '#c7c1ff', '#ffe89a', '#aee4da', '#41244e'],
]
async function decode(entry) {
  if (entry.image) {
    const photo = new Image()
    photo.src = entry.image
    try {
      await photo.decode()
      return { ...entry, photo }
    } catch {
      /* use a title card */
    }
  }
  return entry
}
function poster(g, i, year, group, entries, { style = 0, palette = 0 }) {
  const count = group.length
  const colors = palettes[palette],
    bg = colors[i + 1],
    ink = colors[5]
  const title = tiles[slots[i]],
    key = core[i].toUpperCase()
  if (!entries.some(entry => entry.photo)) {
    g.fillStyle = '#eee5d6'
    g.fillRect(0, 0, 600, 600)
    g.strokeStyle = '#bcab93'
    g.strokeRect(26, 26, 548, 548)
    g.fillStyle = '#785841'
    type(g, title, 300, 278, 40, 460)
    type(g, count ? '等待上传图片' : '等待收藏', 300, 337, 22, 460)
    return
  }
  const grad = g.createLinearGradient(0, 0, 160, 600)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, style === 1 ? '#fff8eb' : colors[1 + ((i + 1) % 4)])
  g.fillStyle = grad
  g.fillRect(0, 0, 600, 600)
  if (style === 1) {
    g.fillStyle = '#fffaf0b8'
    g.fillRect(0, 0, 600, 600)
  }
  g.fillStyle = style === 1 ? '#332b25' : ink
  const first = entries[0]
  const caption = first?.title || '暂无收藏'
  const stats = title + '收藏  ·  ' + count + ' 件'
  if (style >= 3) {
    scrapbook(g, { style, palette, bg, ink, year, group, entries, title, caption, stats, i })
  } else if (style === 0) {
    type(g, year, 28, 51, 33, 130, latin, 'left')
    type(g, '年 度 颁 奖 礼', 572, 51, 28, 320, song, 'right')
    rule(g, 28, 70, 544)
    for (let j = 0; j < 2; j++) {
      g.save()
      g.translate(j ? 482 : 118, 263)
      g.scale(0.81, 1.45)
      type(g, title[j], 0, 0, 133, 177)
      g.restore()
    }
    if (first) print(g, first, 300, 190, 186, 188)
    else type(g, '—', 300, 210, 52, 140)
    type(g, caption, 300, 333, 26, 538)
    rule(g, 28, 363, 161)
    rule(g, 411, 363, 161)
    type(g, stats, 300, 371, 20, 208)
    const rest = entries.slice(1)
    rest.forEach((item, j) => {
      const w = Math.min(222, 506 / rest.length)
      print(
        g,
        item,
        300 + (j - (rest.length - 1) / 2) * w,
        478 + (j % 2 ? 12 : -10),
        w + 3,
        150,
        [0.066, -0.09, 0.028, -0.04, 0.08][j],
      )
    })
    if (!rest.length) {
      type(g, first?.note || key, 300, 468, 26, 496)
      type(g, first?.date || year, 300, 519, 21, 320, latin)
    }
  } else if (style === 1) {
    type(g, year, 28, 93, 86, 232, latin, 'left')
    type(g, 'A N N U A L   /   ' + key, 32, 124, 16, 254, latin, 'left')
    type(g, title + '手记', 568, 82, 42, 260, song, 'right')
    type(g, pad(count) + '   RECORDS', 568, 122, 17, 220, latin, 'right')
    rule(g, 30, 146, 540)
    g.beginPath()
    g.moveTo(0, 330)
    g.bezierCurveTo(143, 126, 379, 530, 600, 279)
    g.strokeStyle = '#785943'
    g.lineWidth = 1.5
    g.stroke()
    const layouts = [
      [[300, 327, 278, 284]],
      [
        [174, 302, 224, 241],
        [425, 363, 205, 224],
      ],
      [
        [154, 315, 220, 275],
        [403, 255, 198, 145],
        [425, 423, 174, 138],
      ],
      [
        [132, 277, 166, 181],
        [313, 245, 143, 120],
        [475, 306, 128, 206],
        [294, 409, 185, 152],
      ],
      [
        [122, 257, 168, 147],
        [320, 248, 152, 128],
        [480, 283, 123, 184],
        [173, 426, 156, 127],
        [383, 428, 175, 121],
      ],
      [
        [119, 248, 151, 126],
        [306, 269, 148, 177],
        [486, 244, 129, 141],
        [126, 410, 128, 145],
        [310, 437, 159, 106],
        [492, 418, 145, 154],
      ],
    ]
    entries.forEach((item, j) =>
      print(g, item, ...layouts[entries.length - 1][j], [-0.05, 0.04, -0.02, 0.03, -0.06, 0.05][j]),
    )
    rule(g, 30, 516, 540)
    type(g, caption, 30, 562, 27, 360, song, 'left')
    type(g, first?.date || year, 570, 562, 21, 170, latin, 'right')
  } else {
    if (first?.photo) {
      cover(g, first.photo, 0, 0, 600, 600)
      g.fillStyle = bg + 'aa'
      g.fillRect(0, 0, 600, 600)
    }
    g.fillStyle = '#fff7df'
    g.beginPath()
    g.arc(300, 300, 272, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#392923'
    for (let j = 0; j < 12; j++) {
      g.save()
      g.translate(300, 300)
      g.rotate((j * Math.PI) / 6)
      g.fillRect(-4, -261, 8, 15)
      const index = entries.findIndex((_, k) => Math.round((k * 12) / entries.length) === j)
      const item = entries[index]
      if (item) print(g, item, 0, -201, 85, 79)
      else type(g, pad(j + 1), 0, -193, 24, 65, latin)
      g.restore()
    }
    type(g, year + '   /   ' + key, 300, 215, 20, 241, latin)
    type(g, title, 300, 306, 78, 220)
    type(g, caption, 300, 355, 23, 240)
    type(g, stats, 300, 405, 19, 197)
  }
  // Fine deterministic paper grain, identical in previews and exports.
  let seed = 67
  for (let n = 0; n < 17000; n++) {
    seed = (seed * 16807) % 2147483647
    g.fillStyle = n % 2 ? '#ffffff24' : '#38200e12'
    g.fillRect(seed % 600, Math.floor(seed / 600) % 600, 1, 1)
  }
}

export async function photograph(capture, size) {
  const frames = {}
  for (const [n, key] of Object.entries(shots)) {
    const image = await createImageBitmap(await capture(key, { width: size, height: size }))
    frames[n] = canvas(size)
    cover(frames[n].getContext('2d'), image, 0, 0, size, size)
    image.close()
  }
  return frames
}
export async function compose(items, year, frames, size, options = {}) {
  if (options.style >= 3)
    await Promise.all([document.fonts.load('500 48px Caveat'), document.fonts.load('24px k')])
  const rows = selectYear(items, year)
  const full = canvas(size * 3)
  const ctx = full.getContext('2d')
  for (let n = 0; n < 9; n++) {
    const x = (n % 3) * size,
      y = Math.floor(n / 3) * size
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 600, size / 600)
    ctx.beginPath()
    ctx.rect(0, 0, 600, 600)
    ctx.clip()
    if (frames[n]) {
      ctx.drawImage(frames[n], 0, 0, 600, 600)
      if (n === 4) {
        const shade = ctx.createLinearGradient(0, 353, 0, 600)
        shade.addColorStop(0, '#1c0d0100')
        shade.addColorStop(1, '#170a01dc')
        ctx.fillStyle = shade
        ctx.fillRect(0, 353, 600, 247)
        ctx.fillStyle = '#fff8ea'
        type(ctx, year, 300, 503, 82, 350, latin)
        type(ctx, options.summary || '这一年，四个主题共收藏 ' + rows.length + ' 件', 300, 555, 24, 558)
      }
    } else {
      const i = slots.indexOf(n),
        key = core[i]
      const group = rows.filter((v) => v.module === key)
      const ids = options.picks?.[key]
      const selected = ids
        ? ids.map((id) => group.find((v) => v.id === id)).filter(Boolean)
        : group.filter(v => v.image).slice(0, 6)
      poster(ctx, i, year, group, await Promise.all(selected.map(decode)), options)
    }
    ctx.restore()
  }
  return full
}
