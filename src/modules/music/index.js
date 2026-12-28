export default {
  id: 'music',
  label: '音乐',
  station: '唱片机',
  title: '歌名',
  note: '歌手、专辑或听歌时的故事',
  file: '本地音频',
  render({ entry, index, play, node, panel, records, collect }) {
    const frame = node('iframe', '', panel, 'music-shelf')
    frame.title = '唱片架、专辑曲目和唱片机'
    const sample = { title: 'Bossa Antigua' }
    let player
    frame.shelf = {
      selected: index < records.length ? index : 0,
      records: records.map(row => ({
        saved: true,
        name: row.title,
        artist: row.text?.slice(0, 35) || '个人收藏',
        year: row.date?.slice(0, 4),
        tracks: [row.title],
        img: row.photo,
      })),
      collect,
      play(n) {
        player = play(records[n] || sample)
        player.play().catch(() => frame.contentWindow?.setSpinning?.(false))
      },
      pause() { player?.pause() },
      toggle(on) {
        if (on) player?.play().catch(() => frame.contentWindow?.setSpinning?.(false))
        else player?.pause()
      },
    }
    frame.srcdoc = MUSIC_SHELF
    node('small', '左右翻选，点封面选歌。未绑定音频的专辑使用 Bossa Antigua 演示。草稿需存入房间才纳入年度九图。', panel)
    node('p', entry.note, panel, 'muted')
  },
}
