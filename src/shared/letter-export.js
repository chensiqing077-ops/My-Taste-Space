export function letterData(records, { year = '', images = true, room = null } = {}) {
  const entries = records
    .filter((item) => !year || item.date.startsWith(year + '-'))
    .map(({ module, title, note, tags, date, image, kind }) => ({
      module,
      title,
      note,
      tags,
      date,
      ...(kind ? { kind } : {}),
      ...(images && image ? { image } : {}),
    }))
  return {
    format: 'my-taste-space-letter',
    version: 1,
    source: 'personal-collection',
    dateMeaning: 'collection-date',
    year: year || null,
    entries,
    ...(room ? { room } : {}),
  }
}

export function asDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

const labels = { books:'阅读', movies:'电影', music:'音乐', travel:'旅行', life:'生活' }

export function letterText(entries) {
  return entries.map(({module, date, title, note, tags}) => [
    '【' + labels[module] + '】' + date + '　' + title,
    tags?.length ? '标签　' + tags.join('、') : '',
    note,
  ].filter(Boolean).join('\n')).join('\n\n')
}

export function readLetter(input, json) {
  if (!json) return input
  const data = JSON.parse(input)
  if (data.format !== 'my-taste-space-letter' || !Array.isArray(data.entries) ||
    !data.entries.every(v => v && Object.hasOwn(labels,v.module) &&
      typeof v.title === 'string' && typeof v.date === 'string' &&
      typeof v.note === 'string' && Array.isArray(v.tags))) {
    throw Error('请选择本项目导出的来信 JSON 或纯文本文件。')
  }
  return letterText(data.entries)
}

// Count distinct lines of evidence for each term, preserving the source sentences.
export function textThemes(text) {
  const lines = text.split(/\r?\n/).filter(line => line.trim())
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', {granularity:'word'}) : null
  const stop = new Set('我们 你们 他们 一个 一种 这个 那个 这些 自己 真的 还是 可以 时候 感觉 觉得 因为 所以 已经 就是 但是 没有 让我 喜欢 标签 that this the and for with'.split(' '))
  const words = new Map()
  for (const line of lines) {
    const body = line.replace(/^【[^】]+】\d{4}-\d{2}-\d{2}\s*/, '').toLowerCase()
    const tokens = segmenter
      ? Array.from(segmenter.segment(body), t => t.isWordLike ? t.segment : '')
      : body.match(/[\p{L}]{2,}/gu) || []
    for (const word of new Set(tokens)) {
      if (word.length < 2 || stop.has(word) || !/\p{L}/u.test(word)) continue
      if (!words.has(word)) words.set(word, [])
      words.get(word).push(line)
    }
  }
  return [...words].sort((a,b) => b[1].length - a[1].length).slice(0, 10)
}
