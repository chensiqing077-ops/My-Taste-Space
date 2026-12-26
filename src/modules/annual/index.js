import { selectYear, core } from '../../shared/schema.js'
const labels = ['阅读', '电影', '音乐', '旅行']
const colors = ['#483529', '#824630', '#344f48', '#775a42']
function crop(g, im, x, y, size) {
  const w = im.width,
    h = im.height,
    s = Math.min(w, h)
  g.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, x, y, size, size)
}
function line(g, text, x, y, w) {
  let s = Array.from(text)
  while (s.length && g.measureText(s.join('') + '…').width > w) s.pop()
  g.fillText(s.join('') + (s.length < Array.from(text).length ? '…' : ''), x, y)
}
export async function annual(items, year, capture) {
  if (!/^\d{4}$/.test(String(year))) throw Error('年份需要四位数字')
  const rows = selectYear(items, year)
  const tile = 480,
    gap = 12,
    side = tile * 3 + 4 * gap
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const g = canvas.getContext('2d')
  g.fillStyle = '#f5ebd9'
  g.fillRect(0, 0, side, side)
  const pos = (n) => [gap + (tile + gap) * (n % 3), gap + (tile + gap) * Math.floor(n / 3)]
  for (const [n, key] of [
    [0, 'books'],
    [2, 'movies'],
    [4, 'room'],
    [6, 'music'],
    [8, 'travel'],
  ]) {
    const [x, y] = pos(n)
    const im = await createImageBitmap(await capture(key, { width: 640, height: 640 }))
    crop(g, im, x, y, tile)
    im.close()
    if (n === 4) {
      g.fillStyle = '#24170dbb'
      g.fillRect(x, y + tile - 108, tile, 108)
      g.fillStyle = '#fff5e3'
      g.font = '36px Georgia'
      g.fillText(year + '   /   My Taste Space', x + 25, y + tile - 61)
      g.font = '22px k,serif'
      g.fillText('年度收藏   ' + rows.length + ' 件', x + 25, y + tile - 22)
    }
  }
  for (const [i, key] of core.entries()) {
    const [x, y] = pos([1, 5, 3, 7][i]),
      group = rows.filter((v) => v.module === key),
      entry = group[0]
    g.fillStyle = colors[i]
    g.fillRect(x, y, tile, tile)
    if (entry?.image) {
      const photo = new Image()
      photo.src = entry.image
      await photo.decode()
      crop(g, photo, x, y, tile)
      g.fillStyle = '#1b1511a8'
      g.fillRect(x, y, tile, tile)
    }
    g.fillStyle = '#f6d6a1'
    g.font = '24px Georgia'
    g.fillText('0' + (i + 1) + '   /   ' + key.toUpperCase(), x + 32, y + 55)
    g.fillRect(x + 32, y + 82, 65, 2)
    g.fillStyle = '#fff7e9'
    g.font = '32px k,serif'
    g.fillText(labels[i] + '   ·   ' + group.length + ' 件', x + 32, y + 151)
    g.font = 'bold 38px k,serif'
    line(g, entry?.title || '留给下一次发现', x + 32, y + 258, 418)
    g.font = '22px k,serif'
    line(g, entry?.note.split('\n')[0] || '', x + 32, y + 321, 415)
    g.font = '19px k,serif'
    line(g, entry?.tags.join('  /  ') || entry?.date || '', x + 32, y + 435, 410)
  }
  return canvas
}
export function renderAnnual({ panel, items, capture, node, btn, error }) {
  const year = node('select')
  year.setAttribute('aria-label', '年度')
  const years = new Set([
    String(new Date().getFullYear()),
    ...items.filter((v) => core.includes(v.module)).map((v) => v.date.slice(0, 4)),
  ])
  for (const y of [...years].sort().reverse()) node('option', y, year)
  node(
    'p',
    '四张收藏卡按收藏日期筛选，每类展示最近一件。中央全景与四角特写使用当前房间，可能包含其他年份的照片或海报。',
    panel,
    'muted',
  )
  const preview = node('div')
  year.onchange = () => preview.replaceChildren()
  let build = btn(
    '生成九图',
    async () => {
      const y = year.value
      preview.replaceChildren()
      year.disabled = build.disabled = true
      build.textContent = '正在拍摄房间…'
      error('')
      try {
        const canvas = await annual(items, y, capture)
        canvas.className = 'grid'
        preview.append(canvas)
        btn(
          '下载 PNG',
          () => {
            const a = document.createElement('a')
            a.download = 'My-Taste-Space-' + y + '.png'
            a.href = canvas.toDataURL()
            a.click()
          },
          preview,
          'solid',
        )
      } catch (e) {
        if (panel.contains(preview)) error(e.message)
      } finally {
        year.disabled = build.disabled = false
        build.textContent = '重新生成'
      }
    },
    panel,
    'solid',
  )
}
