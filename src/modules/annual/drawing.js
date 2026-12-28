export const latin = 'Georgia, "Times New Roman", serif'
export const song = '"Songti SC","Noto Serif CJK SC","SimSun",k,serif'
export const pad = (n) => String(n).padStart(2, '0')
export function canvas(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c
}
export function cover(g, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height)
  const a = w / s,
    b = h / s
  g.drawImage(img, (img.width - a) / 2, (img.height - b) / 2, a, b, x, y, w, h)
}
export function type(g, str, x, y, size, max, font = song, align = 'center') {
  g.font = size + 'px ' + font
  g.textAlign = align
  let t = Array.from(String(str).split('\n')[0]).slice(0, 60)
  while (t.length && g.measureText(t.join('')).width > max) t.pop()
  if (t.length < Array.from(String(str)).length) t = t.slice(0, -1).concat('…')
  g.fillText(t.join(''), x, y, max)
}
export function rule(g, x, y, w) {
  g.save()
  g.globalAlpha = 0.48
  g.fillRect(x, y, w, 1.4)
  g.restore()
}
export function print(g, item, x, y, w, h, angle = 0) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.fillStyle = '#fffbef'
  g.shadowColor = '#1c0f0755'
  g.shadowBlur = 12
  g.shadowOffsetY = 5
  g.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8)
  g.shadowColor = 'transparent'
  if (item.photo) cover(g, item.photo, -w / 2, -h / 2, w, h)
  else {
    g.fillStyle = '#eae1cd'
    g.fillRect(-w / 2, -h / 2, w, h)
    g.fillStyle = '#47352b'
    type(g, item.title, 0, 0, Math.min(w * 0.17, 30), w - 6)
    type(g, item.date.slice(5), 0, h * 0.29, Math.min(w * 0.12, 17), w, latin)
  }
  g.restore()
}
