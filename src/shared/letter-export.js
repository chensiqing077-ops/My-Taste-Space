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
