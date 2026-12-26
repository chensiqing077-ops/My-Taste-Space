// Array positions preserve the existing IndexedDB v1 numeric type. Append only.
export const keys = Object.freeze(['books', 'music', 'movies', 'travel', 'life'])
export const core = ['books', 'movies', 'music', 'travel']
export function record(v) {
  const module = keys[v.type]
  if (!module || !v.id || !Number.isFinite(v.time) || !v.title?.trim()) throw Error('无效的收藏记录')
  if (
    module === 'travel' &&
    (!Number.isFinite(v.lat) || !Number.isFinite(v.lon) || Math.abs(v.lat) > 90 || Math.abs(v.lon) > 180)
  )
    throw Error('无效的城市坐标')
  return {
    id: v.id,
    module,
    title: v.title.trim(),
    note: v.text || '',
    tags: (v.tags || '').split(/[,，、\s#]+/).filter(Boolean),
    date: v.date || localDate(v.time),
    createdAt: v.time,
    image: v.photo ?? null,
    audio: v.audio ?? null,
    location: module === 'travel' ? { lat: v.lat, lon: v.lon } : null,
    kind: v.kind ?? null,
  }
}
export function localDate(ms = Date.now()) {
  const d = new Date(ms)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function toRow(v) {
  const row = {
    id: v.id,
    type: keys.indexOf(v.module),
    time: v.createdAt,
    title: v.title,
    text: v.note || '',
    tags: (v.tags || []).join('，'),
    date: v.date,
    photo: v.image ?? null,
    audio: v.audio ?? null,
    lat: v.location?.lat,
    lon: v.location?.lon,
    kind: v.kind,
  }
  record(row)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(v.date) ||
    !Number.isFinite(Date.parse(v.date)) ||
    new Date(v.date).toISOString().slice(0, 10) !== v.date
  )
    throw Error('无效的收藏日期')
  if (v.image && !/^data:image\/(jpeg|png|webp);base64,/.test(v.image)) throw Error('请使用本机图片')
  if (v.module === 'books' && !row.text.trim()) throw Error('请填写摘抄')
  if (v.module === 'music' && !(row.audio instanceof Blob)) throw Error('请选择音频')
  if (['movies', 'life'].includes(v.module) && !v.image) throw Error('请选择图片')
  return row
}
export function selectYear(records, year) {
  return records
    .filter((x) => x.date.slice(0, 4) === String(year) && core.includes(x.module))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
}
