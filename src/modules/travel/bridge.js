// Reserved by Travel v1.0. Sample cards stay browsable only inside the handoff.
const examples = new Set(['hz2', 'ty2', 'bk3', 'fr2', 'sy2'])
export const isJournal = v => v?.type === 3 && v.id.startsWith('journal:')

export function journalRows(entries, existing) {
  const previous = new Map(existing.filter(isJournal).map(v => [v.id, v]))
  const rows = []
  for (const p of entries) {
    if (examples.has(p.id)) continue
    const id = 'journal:' + p.id
    const old = previous.get(id)
    previous.delete(id)
    const photos = [p.cover, ...(p.items || []).map(item => item.src)]
    const row = {
      id, type: 3, time: old?.time ?? Date.now(),
      title: p.land?.trim() || p.name, tags: p.name, date: p.date,
      lat: p.y, lon: p.x, text: p.note || '',
      photo: photos.find(src => /^data:image\/(jpeg|png|webp);base64,/.test(src)) || null,
    }
    if (!old || Object.keys(row).some(k => old[k] !== row[k])) rows.push(row)
  }
  return { rows, stale: [...previous.keys()] }
}
